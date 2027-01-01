import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { ConfettiCanvas } from './ConfettiCanvas';
import {
  ACCENT_PALETTES,
  type EquippedGadgets,
  type GadgetId,
  type MatchWinnerPhaseState,
  type Player,
  type TargetWins,
} from '../game/types';
import {
  equipGadget,
  GADGET_BY_ID,
  GadgetPreviewIcon,
  TrophyIcon,
  willGadgetReplaceExisting,
} from '../game/avatarGadgets';
import {
  playClick,
  playGadgetEquipSparkle,
  playGadgetPreviewPop,
  playMatchVictoryFanfare,
} from '../game/audioEngine';
import {
  playVoiceClip,
  playVoiceClipWithCompletion,
  stopLongSpeech,
} from '../audio/mascotVoiceEngine';

interface MatchWinnerScreenProps {
  players: Player[];
  phase: MatchWinnerPhaseState;
  targetWins: TargetWins;
  tournamentWinsByPlayer: Record<string, number>;
  equippedGadgetsByPlayer: Record<string, EquippedGadgets>;
  isRevealed?: boolean;
  onClaimReward: (playerId: string, gadgetId: GadgetId) => void;
  onNextMatch: () => void;
  onFinishTournament: () => void;
}

function joinNames(players: Player[]): string {
  if (players.length <= 1) return players[0]?.name ?? '';
  if (players.length === 2) return `${players[0].name} & ${players[1].name}`;
  return `${players.slice(0, -1).map((p) => p.name).join(', ')} & ${players[players.length - 1].name}`;
}

export function MatchWinnerScreen({
  players,
  phase,
  targetWins,
  tournamentWinsByPlayer,
  equippedGadgetsByPlayer,
  isRevealed = true,
  onClaimReward,
  onNextMatch,
  onFinishTournament,
}: MatchWinnerScreenProps) {
  const [confettiKey, setConfettiKey] = useState(0);
  const [selectedGadgetId, setSelectedGadgetId] = useState<GadgetId | null>(null);
  const [isConfirmingGadget, setIsConfirmingGadget] = useState(false);
  const [isSlideLocked, setIsSlideLocked] = useState(false);
  const claimingRef = useRef(false);
  const gadgetVoiceTimerRef = useRef<number | null>(null);
  const cancelGadgetWaitRef = useRef<(() => void) | null>(null);

  const rewardQueue = phase.pendingRewardPlayerIds ?? [];
  const nextPickerId = rewardQueue[0] ?? null;
  const activeReward = nextPickerId
    ? phase.rewards.find((r) => r.playerId === nextPickerId && !r.claimedGadgetId) ?? null
    : null;

  const isPickingReward = Boolean(
    rewardQueue.length > 0 && activeReward && activeReward.choices.length > 0
  );
  const pickerStep = Math.min(
    phase.winnerIds.length,
    Math.max(1, phase.winnerIds.length - rewardQueue.length + 1)
  );

  const fanfarePlayedRef = useRef(false);
  const voicePlayedRef = useRef(false);

  useEffect(() => {
    setSelectedGadgetId(null);
    setIsConfirmingGadget(false);
    claimingRef.current = false;
    if (pickerStep > 1 && isPickingReward) {
      setIsSlideLocked(true);
      const lockTimer = window.setTimeout(() => {
        setIsSlideLocked(false);
      }, 220);
      return () => {
        window.clearTimeout(lockTimer);
      };
    }
    setIsSlideLocked(false);
  }, [activeReward?.playerId, rewardQueue.length, pickerStep, isPickingReward]);

  useEffect(() => {
    if (!isRevealed) return;
    const isTie = phase.winnerIds.length > 1;
    const fanfareTimer = window.setTimeout(() => {
      if (fanfarePlayedRef.current) return;
      fanfarePlayedRef.current = true;
      setConfettiKey(1);
      playMatchVictoryFanfare();
    }, 120);
    const voiceTimer = window.setTimeout(() => {
      if (voicePlayedRef.current) return;
      voicePlayedRef.current = true;
      playVoiceClip(isTie ? 'match_tie' : 'match_winner');
    }, 820);
    return () => {
      window.clearTimeout(fanfareTimer);
      window.clearTimeout(voiceTimer);
    };
  }, [isRevealed, phase.winnerIds.length]);

  useEffect(() => {
    return () => {
      if (gadgetVoiceTimerRef.current !== null) {
        window.clearTimeout(gadgetVoiceTimerRef.current);
        gadgetVoiceTimerRef.current = null;
      }
      cancelGadgetWaitRef.current?.();
      cancelGadgetWaitRef.current = null;
      stopLongSpeech();
    };
  }, []);

  const winnerPlayers = phase.winnerIds
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));

  const rewardPlayer = activeReward
    ? players.find((p) => p.id === activeReward.playerId) ?? null
    : null;

  // Compact tournament standings sorted by cups (descending), then match score
  const standings = [...players].sort((a, b) => {
    const wa = tournamentWinsByPlayer[a.id] ?? 0;
    const wb = tournamentWinsByPlayer[b.id] ?? 0;
    if (wb !== wa) return wb - wa;
    return (phase.finalScoresByPlayer[b.id] ?? b.score) - (phase.finalScoresByPlayer[a.id] ?? a.score);
  });

  const livePreviewEquipped: EquippedGadgets | undefined =
    rewardPlayer && selectedGadgetId
      ? equipGadget(equippedGadgetsByPlayer[rewardPlayer.id], selectedGadgetId)
      : rewardPlayer
      ? equippedGadgetsByPlayer[rewardPlayer.id]
      : undefined;

  const stopPendingGadgetVoice = () => {
    if (gadgetVoiceTimerRef.current !== null) {
      window.clearTimeout(gadgetVoiceTimerRef.current);
      gadgetVoiceTimerRef.current = null;
    }
    cancelGadgetWaitRef.current?.();
    cancelGadgetWaitRef.current = null;
    stopLongSpeech();
  };

  const handleConfirmGadget = () => {
    if (!rewardPlayer || !selectedGadgetId || claimingRef.current || isSlideLocked) return;
    claimingRef.current = true;
    setIsConfirmingGadget(true);

    const playerId = rewardPlayer.id;
    const chosenId = selectedGadgetId;
    const hasNextWinnerWaiting = rewardQueue.length > 1;

    // Gentle sparkle leads briefly so the opening word "Świetny" stays crystal clear
    playGadgetEquipSparkle({ soft: true });

    if (gadgetVoiceTimerRef.current !== null) {
      window.clearTimeout(gadgetVoiceTimerRef.current);
      gadgetVoiceTimerRef.current = null;
    }
    cancelGadgetWaitRef.current?.();
    cancelGadgetWaitRef.current = null;

    if (hasNextWinnerWaiting) {
      // Keep the dressed cat visible & button locked until "Świetny wybór! Pięknie wyglądasz!" finishes
      let advanced = false;
      const advance = () => {
        if (advanced) return;
        advanced = true;
        cancelGadgetWaitRef.current = null;
        onClaimReward(playerId, chosenId);
      };
      gadgetVoiceTimerRef.current = window.setTimeout(() => {
        gadgetVoiceTimerRef.current = null;
        cancelGadgetWaitRef.current = playVoiceClipWithCompletion(
          'gadget_equipped',
          advance,
          2500
        );
      }, 180);
      return;
    }

    // Last / single winner: show celebration & unlock next button immediately while compliment finishes cleanly
    onClaimReward(playerId, chosenId);
    gadgetVoiceTimerRef.current = window.setTimeout(() => {
      gadgetVoiceTimerRef.current = null;
      playVoiceClip('gadget_equipped');
    }, 180);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden board-canvas paper-grain flex flex-col">
      <ConfettiCanvas
        activeKey={confettiKey}
        durationMs={2600}
        variant="victory"
        inline
        zIndexClass="z-0"
      />

      <div className="relative z-10 app-shell flex-1 min-h-0 safe-pt safe-pb flex flex-col justify-between gap-2.5">
        {/* Top match header */}
        <header className="shrink-0 text-center">
          <p className="text-sm font-extrabold text-[#453870] tabular-nums">
            Partia {phase.matchNumber} zakończona
          </p>
          <h1 className="font-display font-extrabold text-[26px] sm:text-[28px] text-[#263038] leading-tight mt-0.5">
            {winnerPlayers.length > 1
              ? `Remis: ${joinNames(winnerPlayers)}!`
              : `Wygrywa ${winnerPlayers[0]?.name ?? ''}!`}
          </h1>
          <div className="inline-flex items-center gap-1.5 mt-1 px-3 py-1 rounded-full bg-[#FFF4C9] border-2 border-[#E6BD5A] text-[#6E4500] text-sm font-extrabold leading-none">
            <TrophyIcon className="w-4 h-4 shrink-0" />
            <span>+1 puchar turniejowy!</span>
          </div>
        </header>

        <main className="flex-1 min-h-0 flex flex-col justify-center gap-2.5 py-1.5 overflow-y-auto overflow-x-hidden no-scrollbar">
          {isPickingReward && rewardPlayer && activeReward ? (
            /* Sequential gadget reward picker with live avatar preview */
            <section
              key={`reward-${rewardPlayer.id}`}
              aria-label="Wybór nagrody dla kotka"
              className={`bg-white rounded-3xl border-2 border-[#E6BD5A] border-b-[5px] border-b-[#C99B2E] p-3.5 flex flex-col items-center gap-2.5 shadow-[0_14px_30px_-14px_rgba(110,69,0,0.26)] ${
                pickerStep > 1 ? 'animate-slide-fade-fwd' : 'animate-modal-spring'
              }`}
            >
              <div className="text-center">
                <p className="text-xs font-extrabold text-[#6E4500] uppercase tracking-wide flex items-center justify-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#C98A18] shrink-0" />
                  <span>
                    {phase.winnerIds.length > 1
                      ? `Remis w partii! Wybiera: ${rewardPlayer.name} (${pickerStep}/${phase.winnerIds.length})`
                      : `Nagroda dla: ${rewardPlayer.name}`}
                  </span>
                </p>
                <p className="text-sm font-bold text-[#3D4A54] mt-0.5 leading-snug">
                  Wybierz 1 nowy gadżet dla swojego kotka!
                </p>
              </div>

              {/* Large live dressed cat preview */}
              <div
                style={{
                  borderColor: ACCENT_PALETTES[rewardPlayer.color].accent,
                  backgroundColor: ACCENT_PALETTES[rewardPlayer.color].soft,
                }}
                className="w-[148px] h-[148px] sm:w-[158px] sm:h-[158px] rounded-full border-[3px] flex items-center justify-center p-0.5 shadow-inner"
              >
                <CatAvatar
                  style={rewardPlayer.cat}
                  color={rewardPlayer.color}
                  equipped={livePreviewEquipped}
                  gadgetMode="full"
                  className="w-full h-full animate-gentle-bob"
                />
              </div>

              {/* 3 random unowned gadget tiles */}
              <div className="grid grid-cols-3 gap-2 w-full">
                {activeReward.choices.map((gid, tileIdx) => {
                  const meta = GADGET_BY_ID[gid];
                  const isSelected = selectedGadgetId === gid;
                  const replaces = willGadgetReplaceExisting(
                    equippedGadgetsByPlayer[rewardPlayer.id],
                    gid
                  );
                  const ariaDetails = `${meta.name} (${meta.slotLabel}) — ${
                    replaces ? 'zamieni obecny gadżet' : 'dodaje się do kotka'
                  }${isSelected ? ', wybrane' : ''}`;
                  return (
                    <button
                      key={gid}
                      type="button"
                      disabled={isConfirmingGadget || isSlideLocked}
                      onClick={() => {
                        if (isConfirmingGadget || isSlideLocked) return;
                        playGadgetPreviewPop(tileIdx);
                        setSelectedGadgetId(gid);
                      }}
                      aria-label={ariaDetails}
                      aria-pressed={isSelected}
                      className={`rounded-2xl border-2 border-b-[4px] px-1.5 py-2.5 flex flex-col items-center justify-between gap-1.5 text-center cursor-pointer transition-all active:translate-y-[1px] min-h-[126px] disabled:cursor-not-allowed ${
                        isSelected
                          ? 'bg-[#FFF5CC] border-[#C98A18] border-b-[#9E6E08] ring-2 ring-[#6B5AA6]'
                          : 'bg-[#FAF8FD] border-[#D6CEE8] border-b-[#BDB2D8] hover:bg-[#F2EEF9]'
                      }`}
                    >
                      <GadgetPreviewIcon
                        gadgetId={gid}
                        className="w-[72px] h-[72px] sm:w-[78px] sm:h-[78px] shrink-0"
                      />
                      <span className="text-[13px] sm:text-[14px] font-semibold text-[#263038] leading-tight text-center">
                        {meta.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!selectedGadgetId || isConfirmingGadget || isSlideLocked}
                onClick={handleConfirmGadget}
                className="w-full h-13 rounded-2xl token-btn token-primary font-display font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-5 h-5" />
                <span>Zakładam i dalej!</span>
              </button>
            </section>
          ) : (
            /* Post-reward match celebration showing all winner(s) dressed up */
            <section
              aria-label="Zwycięzcy partii"
              className="bg-white rounded-3xl border-2 border-[#E6BD5A] border-b-[5px] border-b-[#C99B2E] p-4 flex flex-col items-center gap-2.5 shadow-[0_14px_30px_-14px_rgba(110,69,0,0.24)] animate-podium-rise"
            >
              <div className="flex items-center justify-center gap-3 flex-wrap">
                {winnerPlayers.map((w) => (
                  <div key={w.id} className="flex flex-col items-center gap-1">
                    <div
                      style={{
                        borderColor: ACCENT_PALETTES[w.color].accent,
                        backgroundColor: ACCENT_PALETTES[w.color].soft,
                      }}
                      className={`${
                        winnerPlayers.length === 1
                          ? 'w-[136px] h-[136px]'
                          : winnerPlayers.length === 2
                          ? 'w-[116px] h-[116px]'
                          : 'w-[96px] h-[96px]'
                      } rounded-full border-[3px] flex items-center justify-center p-0.5`}
                    >
                      <CatAvatar
                        style={w.cat}
                        color={w.color}
                        equipped={equippedGadgetsByPlayer[w.id]}
                        gadgetMode="full"
                        className="w-full h-full animate-gentle-bob"
                      />
                    </div>
                    <p className="font-display font-extrabold text-lg text-[#263038] leading-none">
                      {w.name}
                    </p>
                    <p className="text-xs font-extrabold text-[#6E4500] tabular-nums leading-none">
                      {phase.finalScoresByPlayer[w.id] ?? w.score} pkt w partii
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Compact Tournament Standings Table (shown only after all winners pick their gadget) */}
          {!isPickingReward && (
            <section
              aria-label="Tabela turnieju"
              className="shrink-0 bg-white/95 rounded-2xl border-2 border-[#D2C9E8] px-3 py-2 flex flex-col gap-1.5"
            >
              <p className="text-xs font-extrabold text-[#453870] uppercase tracking-wide leading-none">
                Tabela turnieju
              </p>
              <div className="flex flex-col gap-1">
                {standings.map((p) => {
                  const wins = tournamentWinsByPlayer[p.id] ?? 0;
                  const isWinnerHere = phase.winnerIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className={`rounded-xl px-2 py-1 flex items-center justify-between gap-2 ${
                        isWinnerHere
                          ? 'bg-[#FFF8DF] border border-[#E6BD5A]'
                          : 'bg-[#F8F6FC] border border-[#E5DFF0]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CatAvatar
                          style={p.cat}
                          color={p.color}
                          equipped={equippedGadgetsByPlayer[p.id]}
                          gadgetMode="compact"
                          className="w-8 h-8 shrink-0"
                        />
                        <span className="text-sm font-extrabold text-[#263038] truncate">
                          {p.name}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-extrabold text-[#6E4500] tabular-nums shrink-0">
                        <TrophyIcon className="w-4 h-4" />
                        {wins}/{targetWins}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>

        {/* Bottom CTA shown once all winner(s) have claimed their gadget */}
        {!isPickingReward && (
          <footer className="shrink-0">
            {phase.isTournamentFinal ? (
              <button
                type="button"
                onClick={() => {
                  stopPendingGadgetVoice();
                  playClick();
                  onFinishTournament();
                }}
                className="w-full h-14 rounded-2xl token-btn token-primary font-display font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <TrophyIcon className="w-5 h-5" />
                <span>
                  {players.filter((p) => (tournamentWinsByPlayer[p.id] ?? 0) >= targetWins).length >= 2
                    ? 'Zobacz zwycięzców turnieju!'
                    : 'Zobacz zwycięzcę turnieju!'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  stopPendingGadgetVoice();
                  playClick();
                  onNextMatch();
                }}
                className="w-full h-14 rounded-2xl token-btn token-primary font-display font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Następna partia ({phase.matchNumber + 1})</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </footer>
        )}
      </div>
    </div>
  );
}
