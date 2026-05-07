'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import { GameField } from '@/components/game/GameField';
import {
  LEVELS,
  randomWeather,
  weatherDemand,
  type Customer,
  type Lane,
  type LevelConfig,
} from '@/lib/game/levels';
import {
  readProgress,
  unlockLevel2IfNeeded,
  type StoredProgress,
} from '@/lib/game/progress';

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

function reducedMotionSnapshot() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const subscribeNever = () => () => {};
const clientTrue = () => true;
const serverFalse = () => false;

type Phase = 'menu' | 'playing' | 'daySummary' | 'levelWon' | 'levelLost';

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return `c-${Date.now()}-${idCounter}`;
}

function canServe(lemons: number, sugar: number, cups: number) {
  return lemons > 0 && sugar > 0 && cups > 0;
}

export function LemonadeGame() {
  const [progress, setProgress] = useState<StoredProgress>(() =>
    typeof window === 'undefined'
      ? { maxUnlockedLevel: 1 }
      : readProgress(),
  );
  const [levelId, setLevelId] = useState<1 | 2>(1);
  const [phase, setPhase] = useState<Phase>('menu');
  const [day, setDay] = useState(1);
  const [money, setMoney] = useState(0);
  const [startMoney, setStartMoney] = useState(0);
  const [lemons, setLemons] = useState(0);
  const [sugar, setSugar] = useState(0);
  const [cups, setCups] = useState(0);
  const [priceCents, setPriceCents] = useState(250);
  const [weather, setWeather] = useState(() => randomWeather(0.2));
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [flash, setFlash] = useState<'hit' | 'miss' | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [summaryLines, setSummaryLines] = useState<string[]>([]);

  const cfg: LevelConfig = LEVELS[levelId];
  const profit = money - startMoney;
  const menu = phase === 'menu';

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    reducedMotionSnapshot,
    () => false,
  );

  const portalMounted = useSyncExternalStore(
    subscribeNever,
    clientTrue,
    serverFalse,
  );

  const hud = useMemo(
    () => ({
      day,
      maxDays: cfg.maxDays,
      weather,
      money,
      profit,
      goal: cfg.profitGoal,
    }),
    [day, cfg.maxDays, cfg.profitGoal, weather, money, profit],
  );

  const rafRef = useRef<number>(0);
  const lastTsRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== 'playing') {
      lastTsRef.current = null;
      return;
    }
    const speedMult = weatherDemand(weather);

    const tick = (ts: number) => {
      if (lastTsRef.current == null) lastTsRef.current = ts;
      const dt = ts - lastTsRef.current;
      lastTsRef.current = ts;
      const step = cfg.advancePerMs * speedMult * dt;
      setCustomers((prev) =>
        prev
          .map((c) => ({ ...c, progress: c.progress + step }))
          .filter((c) => c.progress < 1.12),
      );
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, cfg.advancePerMs, weather]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const t = setInterval(() => {
      const cap = levelId === 1 ? 5 : 7;
      setCustomers((prev) => {
        if (prev.length >= cap) return prev;
        const lane = Math.floor(Math.random() * 3) as Lane;
        return [...prev, { id: nextId(), lane, progress: 0 }];
      });
    }, cfg.spawnIntervalMs);
    return () => clearInterval(t);
  }, [phase, cfg.spawnIntervalMs, levelId]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), reducedMotion ? 80 : 220);
    return () => clearTimeout(t);
  }, [flash, reducedMotion]);

  function startGame(selected: 1 | 2) {
    const p = readProgress();
    setProgress(p);
    if (selected === 2 && p.maxUnlockedLevel < 2) return;
    const c = LEVELS[selected];
    setStartMoney(c.startCash);
    setLevelId(selected);
    setDay(1);
    setMoney(c.startCash);
    setLemons(8);
    setSugar(8);
    setCups(12);
    setPriceCents(selected === 1 ? 240 : 260);
    setWeather(randomWeather(c.stormChance));
    setCustomers([]);
    setPhase('playing');
    setSummaryLines([]);
    setShopOpen(false);
  }

  const serveLane = (lane: Lane) => {
    if (phase !== 'playing') return;
    if (!canServe(lemons, sugar, cups)) {
      setFlash('miss');
      return;
    }
    const inBand = customers.filter(
      (c) => c.lane === lane && c.progress > 0.32 && c.progress < 0.92,
    );
    if (inBand.length === 0) {
      setFlash('miss');
      setMoney((m) => Math.max(0, m - 0.35));
      return;
    }
    const target = inBand.reduce((a, b) =>
      Math.abs(a.progress - 0.62) <= Math.abs(b.progress - 0.62) ? a : b,
    );
    setCustomers((prev) => prev.filter((c) => c.id !== target.id));
    setLemons((n) => n - 1);
    setSugar((n) => n - 1);
    setCups((n) => n - 1);
    const pay = priceCents / 100;
    setMoney((m) => m + pay);
    setFlash('hit');
  };

  function endDay() {
    if (phase !== 'playing') return;
    const spoil = customers.length;
    const penalty = spoil * 0.4;
    const newMoney = Math.max(0, money - penalty);
    setCustomers([]);
    setMoney(newMoney);

    const lines: string[] = [];
    if (spoil > 0) {
      lines.push(`Unresolved queue (${spoil}): −${penalty.toFixed(2)} cr`);
    }

    const prof = newMoney - startMoney;
    if (prof >= cfg.profitGoal) {
      if (cfg.id === 1) {
        unlockLevel2IfNeeded();
        setProgress(readProgress());
      }
      setPhase('levelWon');
      return;
    }

    const nextDay = day + 1;
    if (nextDay > cfg.maxDays) {
      setPhase('levelLost');
      setSummaryLines([
        ...lines,
        'Out of days — district contract expired.',
      ]);
      return;
    }

    setDay(nextDay);
    setWeather(randomWeather(cfg.stormChance));
    setPhase('daySummary');
    setSummaryLines([
      ...lines,
      `Net profit so far: ${prof.toFixed(2)} / ${cfg.profitGoal} cr`,
    ]);
  }

  function buyPack(key: 'starter' | 'cups' | 'citrus') {
    if (phase !== 'playing') return;
    if (key === 'starter') {
      const cost = 5.2;
      if (money < cost) return;
      setMoney((m) => m - cost);
      setLemons((n) => n + 5);
      setSugar((n) => n + 5);
      setCups((n) => n + 10);
    }
    if (key === 'cups') {
      const cost = 3.1;
      if (money < cost) return;
      setMoney((m) => m - cost);
      setCups((n) => n + 14);
    }
    if (key === 'citrus') {
      const cost = 5.8;
      if (money < cost) return;
      setMoney((m) => m - cost);
      setLemons((n) => n + 12);
    }
    setShopOpen(false);
  }

  const supplyOverlay =
    shopOpen &&
    phase === 'playing' &&
    portalMounted &&
    createPortal(
      <SupplyModal
        money={money}
        onClose={() => setShopOpen(false)}
        onBuy={buyPack}
      />,
      document.body,
    );

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      {menu && (
        <div className="rounded-2xl border border-fuchsia-500/30 bg-[#080c18]/90 p-4 backdrop-blur-md">
          <h2 className="font-[var(--font-display)] text-lg tracking-wide text-fuchsia-200">
            Select sector
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Swipe on the field toward a lane to pour neon lemonade when
            silhouettes enter the sweet band.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              className="rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-3 text-left hover:bg-cyan-500/20"
              onClick={() => startGame(1)}
            >
              <span className="font-[var(--font-display)] text-sm text-cyan-100">
                Level 1 · {LEVELS[1].title}
              </span>
              <p className="text-[11px] text-slate-400">{LEVELS[1].blurb}</p>
            </button>
            <button
              type="button"
              disabled={progress.maxUnlockedLevel < 2}
              className="rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/10 px-4 py-3 text-left hover:bg-fuchsia-500/20 disabled:cursor-not-allowed disabled:opacity-40"
              onClick={() => startGame(2)}
            >
              <span className="font-[var(--font-display)] text-sm text-fuchsia-100">
                Level 2 · {LEVELS[2].title}
              </span>
              <p className="text-[11px] text-slate-400">
                {progress.maxUnlockedLevel < 2
                  ? 'Clear level 1 to decrypt this route.'
                  : LEVELS[2].blurb}
              </p>
            </button>
          </div>
        </div>
      )}

      {!menu && (
        <>
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-cyan-500/25 bg-[#070b14]/90 p-3 font-mono text-[11px] text-slate-200 backdrop-blur-sm">
            <div>
              Day {hud.day}/{hud.maxDays}{' '}
              <span className="text-slate-500">·</span>{' '}
              <span className="uppercase text-cyan-300">{hud.weather}</span>
            </div>
            <div className="text-right text-lime-300">
              {hud.money.toFixed(2)} cr
            </div>
            <div className="col-span-2 text-fuchsia-200/90">
              Profit {hud.profit.toFixed(2)} / {hud.goal} cr
            </div>
            <div className="col-span-2 text-slate-400">
              Stock · lemons {lemons} · sugar {sugar} · cups {cups}
            </div>
          </div>

          <GameField
            customers={customers}
            weather={weather}
            flash={flash}
            disabled={phase !== 'playing'}
            onSwipeLane={serveLane}
            reducedMotion={reducedMotion}
          />

          {phase === 'playing' && (
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 rounded-xl border border-slate-600/50 bg-slate-900/50 px-3 py-2 text-xs">
                <span className="text-slate-400">Price</span>
                <input
                  type="range"
                  min={150}
                  max={420}
                  step={5}
                  value={priceCents}
                  onChange={(e) => setPriceCents(Number(e.target.value))}
                  className="w-28 accent-cyan-400"
                />
                <span className="font-mono text-cyan-200">
                  {(priceCents / 100).toFixed(2)}
                </span>
              </label>
              <button
                type="button"
                className="rounded-xl border border-lime-400/50 bg-lime-500/10 px-3 py-2 text-xs text-lime-200 hover:bg-lime-500/20"
                onClick={() => setShopOpen(true)}
              >
                Supply uplink
              </button>
              <button
                type="button"
                className="rounded-xl border border-fuchsia-500/50 bg-fuchsia-500/10 px-3 py-2 text-xs text-fuchsia-200 hover:bg-fuchsia-500/20"
                onClick={endDay}
              >
                End day
              </button>
            </div>
          )}

          {phase === 'daySummary' && (
            <div className="rounded-2xl border border-amber-400/35 bg-amber-500/5 p-4 text-sm">
              <h3 className="font-[var(--font-display)] text-amber-200">
                Day closed
              </h3>
              <ul className="mt-2 list-inside list-disc text-xs text-slate-300">
                {summaryLines.map((l, i) => (
                  <li key={`${i}-${l.slice(0, 24)}`}>{l}</li>
                ))}
              </ul>
              <button
                type="button"
                className="mt-3 w-full rounded-xl bg-gradient-to-r from-amber-500 to-fuchsia-600 py-2 text-sm font-bold text-black"
                onClick={() => setPhase('playing')}
              >
                Resume night market · day {day}
              </button>
            </div>
          )}

          {phase === 'levelWon' && (
            <div className="rounded-2xl border border-lime-400/50 bg-lime-500/10 p-4 text-center">
              <h3 className="font-[var(--font-display)] text-lg text-lime-200">
                Sector cleared
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                Profit {profit.toFixed(2)} cr — archives updated.
                {cfg.id === 1 && (
                  <span className="block pt-2 text-fuchsia-200">
                    Level 2 route is now unlocked.
                  </span>
                )}
              </p>
              <button
                type="button"
                className="mt-4 w-full rounded-xl border border-cyan-400/40 py-2 text-sm text-cyan-100 hover:bg-cyan-500/10"
                onClick={() => {
                  setPhase('menu');
                  setProgress(readProgress());
                }}
              >
                Return to map
              </button>
            </div>
          )}

          {phase === 'levelLost' && (
            <div className="rounded-2xl border border-red-500/40 bg-red-950/30 p-4 text-center">
              <h3 className="font-[var(--font-display)] text-lg text-red-200">
                Blackout
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                You missed the quota under contract time.
              </p>
              <div className="mt-2 space-y-2 text-left text-xs text-slate-400">
                {summaryLines.map((l, i) => (
                  <p key={`${i}-loss`}>{l}</p>
                ))}
              </div>
              <button
                type="button"
                className="mt-4 w-full rounded-xl border border-slate-500 py-2 text-sm text-slate-200 hover:bg-slate-800/50"
                onClick={() => startGame(levelId)}
              >
                Retry sector
              </button>
              <button
                type="button"
                className="mt-2 w-full rounded-xl border border-slate-700 py-2 text-xs text-slate-400 hover:bg-slate-900/50"
                onClick={() => setPhase('menu')}
              >
                Return to map
              </button>
            </div>
          )}
        </>
      )}

      {supplyOverlay}
    </div>
  );
}

function SupplyModal({
  money,
  onClose,
  onBuy,
}: {
  money: number;
  onClose: () => void;
  onBuy: (k: 'starter' | 'cups' | 'citrus') => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[8888] flex items-end justify-center bg-black/60 p-3 backdrop-blur-sm sm:items-center"
      role="presentation"
      onClick={onClose}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="supply-title"
        className="w-full max-w-md rounded-2xl border border-cyan-400/30 bg-[#0a0f1c] p-4 shadow-[0_0_40px_rgba(34,211,238,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="supply-title" className="font-[var(--font-display)] text-cyan-200">
          Supply uplink
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Credits available:{' '}
          <span className="text-lime-300">{money.toFixed(2)}</span>
        </p>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            className="rounded-xl border border-lime-400/40 bg-lime-500/5 px-3 py-3 text-left text-sm hover:bg-lime-500/15"
            disabled={money < 5.2}
            onClick={() => onBuy('starter')}
          >
            Neon starter · 5.20 cr — +5 citrus +5 synth-sugar +10 cups
          </button>
          <button
            type="button"
            className="rounded-xl border border-cyan-400/40 bg-cyan-500/5 px-3 py-3 text-left text-sm hover:bg-cyan-500/15"
            disabled={money < 3.1}
            onClick={() => onBuy('cups')}
          >
            Cup lattice · 3.10 cr — +14 cups
          </button>
          <button
            type="button"
            className="rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/5 px-3 py-3 text-left text-sm hover:bg-fuchsia-500/15"
            disabled={money < 5.8}
            onClick={() => onBuy('citrus')}
          >
            Voltage citrus · 5.80 cr — +12 lemons
          </button>
        </div>
        <button
          type="button"
          className="mt-3 w-full rounded-lg border border-slate-600 py-2 text-xs text-slate-300"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}
