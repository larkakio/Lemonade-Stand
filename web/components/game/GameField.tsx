'use client';

import {
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { Customer, Lane, Weather } from '@/lib/game/levels';
import { weatherDemand } from '@/lib/game/levels';

type Props = {
  customers: Customer[];
  weather: Weather;
  flash: 'hit' | 'miss' | null;
  disabled: boolean;
  onSwipeLane: (lane: Lane) => void;
  reducedMotion: boolean;
};

function laneFromDelta(dx: number, dy: number): Lane | null {
  const dist = Math.hypot(dx, dy);
  if (dist < 32) return null;
  if (Math.abs(dx) < 48) return 1;
  return dx < 0 ? 0 : 2;
}

export function GameField({
  customers,
  weather,
  flash,
  disabled,
  onSwipeLane,
  reducedMotion,
}: Props) {
  const start = useRef<{ x: number; y: number } | null>(null);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || !start.current) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    start.current = null;
    const lane = laneFromDelta(dx, dy);
    if (lane !== null) onSwipeLane(lane);
  };

  const demand = weatherDemand(weather);

  return (
    <div
      className={`relative isolate h-[min(52vh,420px)] w-full max-w-lg touch-none select-none overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#040814] shadow-[0_0_32px_rgba(236,72,153,0.12),inset_0_0_80px_rgba(34,211,238,0.06)] ${
        flash === 'hit'
          ? 'ring-2 ring-lime-400/90'
          : flash === 'miss'
            ? 'ring-2 ring-fuchsia-600/80'
            : ''
      }`}
      style={{ touchAction: 'none' }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        start.current = null;
      }}
    >
      {!reducedMotion && (
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(0,255,255,0.9) 1px, transparent 1px), linear-gradient(90deg, rgba(255,0,255,0.85) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-fuchsia-600/25 via-transparent to-transparent" />
      <div className="pointer-events-none absolute bottom-4 left-1/2 flex w-[88%] -translate-x-1/2 flex-col items-center gap-1">
        <div className="h-2 w-[70%] rounded-full bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-lime-400 opacity-80 shadow-[0_0_18px_rgba(0,255,255,0.7)]" />
        <p className="font-[var(--font-display)] text-[10px] tracking-[0.35em] text-cyan-200/90">
          SWIPE · SERVE
        </p>
      </div>

      <div className="pointer-events-none absolute left-2 top-2 rounded-lg border border-cyan-500/30 bg-black/40 px-2 py-1 text-[10px] text-cyan-100">
        Demand ×{demand.toFixed(2)}
      </div>

      {customers.map((c) => {
        const colPct = c.lane === 0 ? 22 : c.lane === 1 ? 50 : 78;
        const topPct = 8 + c.progress * 72;
        return (
          <div
            key={c.id}
            className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5"
            style={{ left: `${colPct}%`, top: `${topPct}%` }}
          >
            <div className="h-7 w-5 rounded-md border border-fuchsia-400/70 bg-gradient-to-b from-fuchsia-500/90 to-purple-900/90 shadow-[0_0_12px_rgba(217,70,239,0.65)]" />
            <div className="h-1.5 w-6 rounded-full bg-lime-400/80 shadow-[0_0_8px_#84cc16]" />
          </div>
        );
      })}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-around pb-[env(safe-area-inset-bottom)] text-[10px] text-slate-500">
        <span className="text-cyan-400/80">← Lane A</span>
        <span className="text-lime-300/80">Lane B ↑</span>
        <span className="text-fuchsia-400/80">Lane C →</span>
      </div>
    </div>
  );
}
