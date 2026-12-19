import { useEffect, useRef } from 'react';

interface ConfettiCanvasProps {
  activeKey: number;
  durationMs?: number;
}

const PASTEL_COLORS = [
  '#3CA69B',
  '#5DA6E2',
  '#F4C04A',
  '#7CA879',
  '#EC955D',
  '#9684D9',
  '#E8A828',
  '#FAF7F0',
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
  shape: 'rect' | 'circle';
  life: number;
  maxLife: number;
}

export function ConfettiCanvas({ activeKey, durationMs = 2400 }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (activeKey <= 0) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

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

    const count = 88;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const fromLeft = i % 2 === 0;
      const startX = width * (0.2 + Math.random() * 0.6);
      const startY = -10 - Math.random() * 90;
      return {
        x: fromLeft ? startX * 0.8 : width - (width - startX) * 0.8,
        y: startY,
        vx: (Math.random() - 0.5) * 260,
        vy: 120 + Math.random() * 240,
        size: 6 + Math.random() * 7,
        color: PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        shape: Math.random() < 0.35 ? 'circle' : 'rect',
        life: 0,
        maxLife: durationMs * (0.75 + Math.random() * 0.35),
      };
    });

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
        p.life += dt * 1000;
        if (p.life > p.maxLife || p.y > height + 40) continue;
        alive += 1;
        p.vy += 320 * dt;
        p.vx *= 0.992;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        const fade = Math.max(0, 1 - Math.max(0, p.life - p.maxLife * 0.65) / (p.maxLife * 0.35));
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
        }
        ctx.restore();
      }

      if (alive > 0 && elapsed < durationMs + 700) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [activeKey, durationMs]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none w-full h-full"
    />
  );
}
