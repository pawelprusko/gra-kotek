#!/usr/bin/env node
import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { GoogleGenAI } from '@google/genai';

const ROOT_DIR = process.cwd();
const CONFIG_PATH = path.join(ROOT_DIR, 'src/config/voiceConfig.ts');
const MANIFEST_PATH = path.join(ROOT_DIR, 'src/data/voiceManifest.ts');

const DELAY_BETWEEN_CALLS_MS = 6800;
const RPM_RETRY_DELAY_MS = 18000;
const MAX_RPM_RETRIES = 3;
const ALLOWED_CATEGORIES = new Set(['core', 'rounds', 'bonuses', 'tasks', 'events']);

function parseArgs(argv) {
  let category = null;
  let onlyIds = null;
  let force = false;
  let cleanOrphans = false;
  let autoDelete = false;

  for (const arg of argv) {
    if (arg.startsWith('--category=')) {
      category = arg.slice('--category='.length).trim();
    } else if (arg.startsWith('--only=')) {
      const list = arg
        .slice('--only='.length)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      onlyIds = new Set(list);
    } else if (arg === '--force') {
      force = true;
    } else if (arg === '--clean-orphans') {
      cleanOrphans = true;
    } else if (arg === '--delete') {
      autoDelete = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log(`Użycie: node scripts/generate-mascot-audio.mjs [opcje]
Opcje:
  --category=core|rounds|bonuses|tasks|events   Przetwarzaj tylko wybraną kategorię
  --only=id1,id2                                Przetwarzaj tylko wskazane ID
  --force                                       Nadpisz pliki mimo zgodnego hasha
  --clean-orphans                               Wypisz osierocone pliki .wav i wpisy w hashach
  --delete                                      Z --clean-orphans: usuń bez pytania interaktywnego`);
      process.exit(0);
    }
  }

  if (category && !ALLOWED_CATEGORIES.has(category)) {
    console.error(`Nieznana kategoria: "${category}". Dozwolone: core, rounds, bonuses, tasks, events.`);
    process.exit(1);
  }

  return { category, onlyIds, force, cleanOrphans, autoDelete };
}

function readVoiceConfig() {
  const src = fs.readFileSync(CONFIG_PATH, 'utf8');
  const readConst = (name) => {
    const m = src.match(new RegExp(`export\\s+const\\s+${name}\\s*=\\s*['"\`]([^'"\`]+)['"\`]`));
    if (!m) throw new Error(`Nie znaleziono stałej ${name} w src/config/voiceConfig.ts`);
    return m[1];
  };
  return {
    MASCOT_VOICE: readConst('MASCOT_VOICE'),
    TTS_MODEL: readConst('TTS_MODEL'),
    VOICE_DIR: readConst('VOICE_DIR'),
    VOICE_HASHES_PATH: readConst('VOICE_HASHES_PATH'),
  };
}

function readVoiceManifest() {
  const localTsx = path.join(ROOT_DIR, 'node_modules/.bin/tsx');
  const cmd = fs.existsSync(localTsx) ? localTsx : 'npx';
  const args = fs.existsSync(localTsx)
    ? ['-e', "import { VOICE_MANIFEST } from './src/data/voiceManifest.ts'; process.stdout.write(JSON.stringify(VOICE_MANIFEST));"]
    : ['tsx', '-e', "import { VOICE_MANIFEST } from './src/data/voiceManifest.ts'; process.stdout.write(JSON.stringify(VOICE_MANIFEST));"];
  const output = execFileSync(cmd, args, {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
  const entries = JSON.parse(output);
  if (!Array.isArray(entries)) {
    throw new Error('VOICE_MANIFEST nie jest tablicą.');
  }
  return entries;
}

function loadHashes(hashesFile) {
  try {
    if (!fs.existsSync(hashesFile)) return {};
    const parsed = JSON.parse(fs.readFileSync(hashesFile, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveHashes(hashesFile, hashes) {
  fs.mkdirSync(path.dirname(hashesFile), { recursive: true });
  const sorted = Object.fromEntries(
    Object.keys(hashes)
      .sort()
      .map((k) => [k, hashes[k]])
  );
  fs.writeFileSync(hashesFile, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');
}

function computeClipHash(clip, mascotVoice, model) {
  const payload = JSON.stringify({
    voice: mascotVoice,
    model,
    parts: clip.parts.map((p) => ({ text: p.text, style: p.style })),
  });
  return crypto.createHash('sha256').update(payload, 'utf8').digest('hex');
}

function isValidWavFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) return false;
    const stat = fs.statSync(filePath);
    if (stat.size < 100) return false;
    const fd = fs.openSync(filePath, 'r');
    const head = Buffer.alloc(12);
    fs.readSync(fd, head, 0, 12, 0);
    fs.closeSync(fd);
    return head.subarray(0, 4).toString('ascii') === 'RIFF' && head.subarray(8, 12).toString('ascii') === 'WAVE';
  } catch {
    return false;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function askConfirm(question) {
  return new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      resolve(false);
      return;
    }
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (answer) => {
      rl.close();
      const norm = answer.trim().toLowerCase();
      resolve(norm === 't' || norm === 'tak' || norm === 'y' || norm === 'yes');
    });
  });
}

async function handleCleanOrphans({ manifest, voiceDirAbs, hashesAbs, autoDelete }) {
  const validFilenames = new Set(manifest.map((m) => m.filename));
  const validIds = new Set(manifest.map((m) => m.id));
  const hashes = loadHashes(hashesAbs);

  const orphanFiles = [];
  if (fs.existsSync(voiceDirAbs)) {
    for (const entry of fs.readdirSync(voiceDirAbs)) {
      if (entry.toLowerCase().endsWith('.wav') && !validFilenames.has(entry)) {
        orphanFiles.push(entry);
      }
    }
  }

  const orphanHashKeys = Object.keys(hashes).filter((id) => !validIds.has(id));

  if (orphanFiles.length === 0 && orphanHashKeys.length === 0) {
    console.log('Brak osieroconych plików .wav ani wpisów w .voice-hashes.json.');
    return;
  }

  console.log('Znalezione osierocone elementy:');
  if (orphanFiles.length > 0) {
    console.log(`  Pliki .wav (${orphanFiles.length}): ${orphanFiles.join(', ')}`);
  }
  if (orphanHashKeys.length > 0) {
    console.log(`  Wpisy hash (${orphanHashKeys.length}): ${orphanHashKeys.join(', ')}`);
  }

  const confirmed =
    autoDelete || (await askConfirm('Usunąć powyższe osierocone pliki i wpisy? [t/N]: '));

  if (!confirmed) {
    console.log('Nie usunięto żadnych plików (uruchom z --clean-orphans --delete, aby usunąć bez pytania).');
    return;
  }

  for (const filename of orphanFiles) {
    const full = path.join(voiceDirAbs, filename);
    fs.unlinkSync(full);
    console.log(`Usunięto plik: ${filename}`);
  }
  for (const key of orphanHashKeys) {
    delete hashes[key];
    console.log(`Usunięto hash: ${key}`);
  }
  saveHashes(hashesAbs, hashes);
  console.log('Czyszczenie zakończone.');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const config = readVoiceConfig();
  const manifest = readVoiceManifest();
  const voiceDirAbs = path.join(ROOT_DIR, config.VOICE_DIR);
  const hashesAbs = path.join(ROOT_DIR, config.VOICE_HASHES_PATH);

  if (args.cleanOrphans) {
    await handleCleanOrphans({ manifest, voiceDirAbs, hashesAbs, autoDelete: args.autoDelete });
    if (!args.category && !args.onlyIds && !args.force) {
      return;
    }
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Brak zmiennej środowiskowej GEMINI_API_KEY.');
    process.exit(1);
  }

  const selected = manifest.filter((entry) => {
    if (args.category && entry.category !== args.category) return false;
    if (args.onlyIds && !args.onlyIds.has(entry.id)) return false;
    return true;
  });

  if (selected.length === 0) {
    console.log('Brak klipów spełniających kryteria filtru.');
    return;
  }

  fs.mkdirSync(voiceDirAbs, { recursive: true });
  const hashes = loadHashes(hashesAbs);

  const ai = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  let generated = 0;
  let skipped = 0;
  let hadRateLimitRetry = 0;

  for (let i = 0; i < selected.length; i += 1) {
    const clip = selected[i];
    const targetPath = path.join(voiceDirAbs, clip.filename);
    const desiredHash = computeClipHash(clip, config.MASCOT_VOICE, config.TTS_MODEL);
    const existingHash = hashes[clip.id]?.hash ?? hashes[clip.id];
    const upToDate = !args.force && existingHash === desiredHash && isValidWavFile(targetPath);

    if (upToDate) {
      skipped += 1;
      console.log(`[SKIP] ${clip.id} (${clip.filename}) — aktualny.`);
      continue;
    }

    if (generated > 0) {
      await sleep(DELAY_BETWEEN_CALLS_MS);
    }

    console.log(`[GEN ] ${clip.id} (${clip.filename})...`);

    let attempt = 0;
    let saved = false;
    while (!saved) {
      attempt += 1;
      try {
        const interaction = await ai.interactions.create({
          model: config.TTS_MODEL,
          input: clip.parts.map((part) => ({
            type: 'text',
            text: part.text,
            annotations: [
              {
                type: 'speech_metadata',
                style: part.style,
              },
            ],
          })),
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: 'pl-PL',
                voice: config.MASCOT_VOICE,
              },
            ],
          },
          store: false,
        });

        const base64Audio = interaction.output_audio?.data;
        if (!base64Audio) {
          throw new Error(`Brak danych audio w odpowiedzi dla ${clip.id}`);
        }

        const wavBuffer = Buffer.from(base64Audio, 'base64');
        if (
          wavBuffer.length < 100 ||
          wavBuffer.subarray(0, 4).toString('ascii') !== 'RIFF' ||
          wavBuffer.subarray(8, 12).toString('ascii') !== 'WAVE'
        ) {
          throw new Error(`Otrzymano niepoprawny bufor WAV dla ${clip.id} (${wavBuffer.length} B)`);
        }

        fs.writeFileSync(targetPath, wavBuffer);
        hashes[clip.id] = {
          hash: desiredHash,
          filename: clip.filename,
          voice: config.MASCOT_VOICE,
          model: config.TTS_MODEL,
          bytes: wavBuffer.length,
          updatedAt: new Date().toISOString(),
        };
        saveHashes(hashesAbs, hashes);
        generated += 1;
        saved = true;
        console.log(`[OK  ] ${clip.id} -> ${clip.filename} (${wavBuffer.length} B)`);
      } catch (err) {
        const status = err?.status ?? err?.code;
        const msg = String(err?.message ?? err);
        const isRateLimit = status === 429 || /\b429\b|RESOURCE_EXHAUSTED/i.test(msg);
        const isDailyOrBilling = /per day|RPD|daily|billing|insufficient|credit|quota.*day/i.test(msg);

        if (isRateLimit && !isDailyOrBilling && attempt <= MAX_RPM_RETRIES) {
          hadRateLimitRetry += 1;
          console.warn(
            `[429-RPM] ${clip.id} (próba ${attempt}/${MAX_RPM_RETRIES}): czekam ${RPM_RETRY_DELAY_MS / 1000}s i ponawiam...`
          );
          await sleep(RPM_RETRY_DELAY_MS);
          continue;
        }

        if (isRateLimit) {
          const remaining = selected
            .slice(i)
            .map((c) => c.id)
            .join(',');
          const reason = isDailyOrBilling ? 'limit dzienny / brak środków' : 'limit RPM po ponowieniach';
          console.error(`\n[429-STOP] Zatrzymano (${reason}) przy ID: ${clip.id}`);
          console.error(`Szczegóły: ${msg}`);
          console.error(`Wygenerowano w tym przebiegu: ${generated}, pominięto aktualnych: ${skipped}, ponowienia 429: ${hadRateLimitRetry}.`);
          console.error(`Wznów poleceniem: node scripts/generate-mascot-audio.mjs --only=${remaining}`);
          process.exit(1);
        }

        console.error(`\n[ERR ] Błąd podczas generowania ${clip.id}: ${msg}`);
        process.exit(1);
      }
    }
  }

  console.log(`\nZakończono: wygenerowano ${generated}, pominięto aktualnych ${skipped}, ponowienia 429: ${hadRateLimitRetry} (łącznie ${selected.length}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
