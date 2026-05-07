import { CheckInPanel } from '@/components/CheckInPanel';
import { LemonadeGame } from '@/components/game/LemonadeGame';
import { WalletBar } from '@/components/WalletBar';

export default function Home() {
  return (
    <div className="scanlines flex min-h-dvh flex-col">
      <div className="pointer-events-none fixed inset-0 -z-10 holo-beam opacity-[0.06] bg-gradient-to-b from-fuchsia-600/50 via-transparent to-cyan-500/40" />
      <WalletBar />

      <main className="relative flex flex-1 flex-col items-center overflow-y-auto px-3 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="mb-4 w-full max-w-lg text-center">
          <h1 className="neon-flicker font-[var(--font-display)] text-2xl font-black tracking-tight text-transparent sm:text-3xl bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-lime-300 bg-clip-text">
            NEON LEMONADE SYNDICATE
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Mobile field · serve with directional swipes · hedge weather ·
            stack on-chain streaks
          </p>
        </div>

        <LemonadeGame />

        <div className="mt-8 w-full max-w-lg">
          <CheckInPanel />
        </div>
      </main>
    </div>
  );
}
