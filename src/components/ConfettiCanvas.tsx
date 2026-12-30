import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type ConfettiVariant = 'default' | 'triple' | 'quad' | 'twoPairs' | 'victory';

interface ConfettiCanvasProps {
  activeKey: number;
  durationMs?: number;
  variant?: ConfettiVariant;
  inline?: boolean;
  zIndexClass?: string;
}

const PASTEL_COLORS = [
  '#0D7794',
  '#1D4ED8',
  '#F4C04A',
  '#2E8B63',
  '#D47032',
  '#6B5AA6',
  '#F48FB1',
  '#FDE047',
];

const GOLD_COLORS = [
  '#FDE047',
  '#F5C74F',
  '#E8A828',
  '#FFF4C9',
  '#D99B26',
  '#FFFFFF',
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vrot: number;
  shape: 'rect' | 'circle' | 'star';
  life: number;
  maxLife: number;
  delayMs: number;
}

function createRainParticle(
  width: number,
  durationMs: number,
  palette: string[],
  delayMs = 0
): Particle {
  return {
    x: Math.random() * width,
    y: -14 - Math.random() * 110,
    vx: (Math.random() - 0.5) * 190,
    vy: 110 + Math.random() * 230,
    size: 6 + Math.random() * 8,
    color: palette[Math.floor(Math.random() * palette.length)],
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 10,
    shape: Math.random() < 0.2 ? 'star' : Math.random() < 0.4 ? 'circle' : 'rect',
    life: 0,
    maxLife: durationMs * (0.72 + Math.random() * 0.36),
    delayMs,
  };
}

function createCannonParticle(
  width: number,
  height: number,
  side: 'left' | 'right',
  durationMs: number,
  palette: string[],
  delayMs = 0,
  originYRatio = 0.72
): Particle {
  const fromLeft = side === 'left';
  const speed = 360 + Math.random() * 340;
  const angleDeg = fromLeft ? -(42 + Math.random() * 38) : -(100 + Math.random() * 38);
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: fromLeft ? -6 : width + 6,
    y: height * (originYRatio + (Math.random() - 0.5) * 0.14),
    vx: Math.cos(rad) * speed,
    vy: Math.sin(rad) * speed,
    size: 6.5 + Math.random() * 8.5,
    color: palette[Math.floor(Math.random() * palette.length)],
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 12,
    shape: Math.random() < 0.24 ? 'star' : Math.random() < 0.4 ? 'circle' : 'rect',
    life: 0,
    maxLife: durationMs * (0.68 + Math.random() * 0.34),
    delayMs,
  };
}

function createCenterBurstParticle(
  width: number,
  height: number,
  durationMs: number,
  palette: string[],
  delayMs = 0
): Particle {
  const angle = Math.random() * Math.PI * 2;
  const speed = 150 + Math.random() * 360;
  return {
    x: width * 0.5,
    y: height * 0.48,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 120,
    size: 6 + Math.random() * 8,
    color: palette[Math.floor(Math.random() * palette.length)],
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 12,
    shape: Math.random() < 0.35 ? 'star' : Math.random() < 0.55 ? 'circle' : 'rect',
    life: 0,
    maxLife: durationMs * (0.58 + Math.random() * 0.28),
    delayMs,
  };
}

function createGentleTripleParticle(
  width: number,
  height: number,
  durationMs: number,
  palette: string[],
  kind: 'burst' | 'sprinkle'
): Particle {
  if (kind === 'burst') {
    const angle = Math.random() * Math.PI * 2;
    const speed = 95 + Math.random() * 145;
    return {
      x: width * (0.5 + (Math.random() - 0.5) * 0.22),
      y: height * 0.42,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 95,
      size: 5 + Math.random() * 4.5,
      color: palette[Math.floor(Math.random() * palette.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 7,
      shape: Math.random() < 0.35 ? 'star' : Math.random() < 0.65 ? 'circle' : 'rect',
      life: 0,
      maxLife: durationMs * (0.74 + Math.random() * 0.26),
      delayMs: Math.random() * 80,
    };
  }
  return {
    x: width * (0.16 + Math.random() * 0.68),
    y: -10 - Math.random() * 36,
    vx: (Math.random() - 0.5) * 90,
    vy: 140 + Math.random() * 140,
    size: 5 + Math.random() * 4,
    color: palette[Math.floor(Math.random() * palette.length)],
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 6,
    shape: Math.random() < 0.25 ? 'star' : Math.random() < 0.55 ? 'circle' : 'rect',
    life: 0,
    maxLife: durationMs * (0.76 + Math.random() * 0.24),
    delayMs: Math.random() * 120,
  };
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const rad = (i * Math.PI) / 4;
    const dist = i % 2 === 0 ? r : r * 0.38;
    const x = Math.cos(rad) * dist;
    const y = Math.sin(rad) * dist;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

export function ConfettiCanvas({
  activeKey,
  durationMs = 2400,
  variant = 'default',
  inline = false,
  zIndexClass = 'z-[9600]',
}: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mountedKey, setMountedKey] = useState(0);

  useEffect(() => {
    if (activeKey <= 0) {
      setMountedKey(0);
      return;
    }
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMountedKey(0);
      return;
    }
    setMountedKey(activeKey);
  }, [activeKey]);

  useEffect(() => {
    if (mountedKey <= 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles: Particle[] = [];
    const effectiveDuration = variant === 'triple' ? Math.min(durationMs, 900) : durationMs;

    if (variant === 'triple') {
      // Subtle celebratory puff for Trójka (level 1: 40 particles, ~34% of Czwórka, calm spread, no cannons)
      const triplePalette = [...PASTEL_COLORS, '#FDE047', '#F5C74F'];
      for (let i = 0; i < 24; i += 1) {
        particles.push(createGentleTripleParticle(width, height, effectiveDuration, triplePalette, 'burst'));
      }
      for (let i = 0; i < 16; i += 1) {
        particles.push(createGentleTripleParticle(width, height, effectiveDuration, triplePalette, 'sprinkle'));
      }
    } else if (variant === 'quad') {
      // Enriched celebratory burst for Czwórka (level 2)
      for (let i = 0; i < 68; i += 1) {
        particles.push(createRainParticle(width, effectiveDuration, PASTEL_COLORS, Math.random() * 140));
      }
      for (let i = 0; i < 24; i += 1) {
        particles.push(createCannonParticle(width, height, 'left', effectiveDuration, GOLD_COLORS, 0, 0.65));
        particles.push(createCannonParticle(width, height, 'right', effectiveDuration, GOLD_COLORS, 0, 0.65));
      }
    } else if (variant === 'twoPairs') {
      // Biggest in-game burst for 2 PARY (level 3)
      for (let i = 0; i < 64; i += 1) {
        particles.push(createCenterBurstParticle(width, height, effectiveDuration, GOLD_COLORS, 0));
      }
      for (let i = 0; i < 36; i += 1) {
        particles.push(
          createCannonParticle(width, height, 'left', effectiveDuration, [...GOLD_COLORS, ...PASTEL_COLORS], 60, 0.72)
        );
        particles.push(
          createCannonParticle(width, height, 'right', effectiveDuration, [...GOLD_COLORS, ...PASTEL_COLORS], 60, 0.72)
        );
      }
    } else if (variant === 'victory') {
      // Multi-wave finale celebration: side cannons + top rain + 2nd cannon wave + late shimmer
      for (let i = 0; i < 72; i += 1) {
        particles.push(createRainParticle(width, effectiveDuration, PASTEL_COLORS, Math.random() * 350));
      }
      for (let i = 0; i < 34; i += 1) {
        particles.push(createCannonParticle(width, height, 'left', effectiveDuration * 0.9, [...PASTEL_COLORS, ...GOLD_COLORS], 0, 0.78));
        particles.push(createCannonParticle(width, height, 'right', effectiveDuration * 0.9, [...PASTEL_COLORS, ...GOLD_COLORS], 0, 0.78));
      }
      for (let i = 0; i < 26; i += 1) {
        particles.push(createCannonParticle(width, height, 'left', effectiveDuration * 0.85, GOLD_COLORS, 760, 0.66));
        particles.push(createCannonParticle(width, height, 'right', effectiveDuration * 0.85, GOLD_COLORS, 760, 0.66));
      }
      for (let i = 0; i < 42; i += 1) {
        particles.push(createRainParticle(width, effectiveDuration * 0.85, [...GOLD_COLORS, ...PASTEL_COLORS], 1450 + Math.random() * 420));
      }
    } else {
      for (let i = 0; i < 88; i += 1) {
        particles.push(createRainParticle(width, effectiveDuration, PASTEL_COLORS, 0));
      }
    }

    const totalMaxMs =
      variant === 'victory'
        ? effectiveDuration + 2200
        : variant === 'triple'
        ? effectiveDuration + 180
        : effectiveDuration + 750;
    const gravity = variant === 'triple' ? 280 : 340;
    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now - startTime;

      ctx.clearRect(0, 0, width, height);

      let alive = 0;
      for (const p of particles) {
        if (elapsed < p.delayMs) {
          alive += 1;
          continue;
        }
        p.life += dt * 1000;
        if (p.life > p.maxLife || p.y > height + 50) continue;
        alive += 1;
        p.vy += gravity * dt;
        p.vx *= 0.99;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        const fade = Math.max(0, 1 - Math.max(0, p.life - p.maxLife * 0.66) / (p.maxLife * 0.34));
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.44, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'star') {
          drawFourPointStar(ctx, p.size * 0.62);
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
        }
        ctx.restore();
      }

      if (alive > 0 && elapsed < totalMaxMs) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
        setMountedKey(0);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [mountedKey, durationMs, variant]);

  if (mountedKey <= 0 || typeof document === 'undefined') {
    return null;
  }

  const canvas = (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${inline ? 'absolute' : 'fixed'} inset-0 ${zIndexClass} pointer-events-none w-full h-full`}
    />
  );

  return inline ? canvas : createPortal(canvas, document.body);
}
