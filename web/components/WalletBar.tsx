'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { base } from 'wagmi/chains';
import {
  useConnection,
  useConnect,
  useDisconnect,
  useConnectors,
  useSwitchChain,
} from 'wagmi';

function shortenAddress(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

const subscribeNothing = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function WalletBar() {
  const { address, isConnected, chainId } = useConnection();
  const connectors = useConnectors();
  const { connect, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();

  const mounted = useSyncExternalStore(
    subscribeNothing,
    getClientSnapshot,
    getServerSnapshot,
  );

  const [sheetOpen, setSheetOpen] = useState(false);
  const prevOverflow = useRef<string | null>(null);

  useEffect(() => {
    if (!sheetOpen || typeof document === 'undefined') return;
    prevOverflow.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow.current ?? '';
    };
  }, [sheetOpen]);

  const wrongNetwork =
    isConnected && chainId !== undefined && chainId !== base.id;

  const sheet =
    mounted &&
    sheetOpen &&
    createPortal(
      <div
        className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/70 backdrop-blur-sm"
        onClick={() => setSheetOpen(false)}
      >
        <div
          className="w-full max-h-[70vh] overflow-hidden rounded-t-2xl border border-cyan-400/40 bg-[#070b12] shadow-[0_0_40px_rgba(0,255,255,0.15)]"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="wallet-sheet-title"
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 px-4 py-3">
            <h2 id="wallet-sheet-title" className="font-[var(--font-display)] text-sm tracking-wide text-cyan-200">
              Connect wallet
            </h2>
            <button
              type="button"
              className="rounded-lg px-3 py-1 text-sm text-fuchsia-300 hover:bg-fuchsia-500/10"
              onClick={() => setSheetOpen(false)}
              aria-label="Close wallet picker"
            >
              Close
            </button>
          </div>
          <div className="max-h-[55vh] overflow-y-auto px-3 py-2 mb-[env(safe-area-inset-bottom)]">
            {connectors.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-slate-400">
                No wallet connectors in this environment. Open in a wallet
                browser or install a wallet extension.
              </p>
            ) : (
              <ul className="flex flex-col gap-2 py-2">
                {connectors.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      disabled={isConnecting}
                      className="flex w-full items-center justify-between rounded-xl border border-cyan-500/25 bg-cyan-500/5 px-4 py-3 text-left text-sm text-cyan-100 transition hover:border-fuchsia-400/50 hover:bg-fuchsia-500/10 disabled:opacity-50"
                      onClick={() => {
                        connect(
                          { connector: c, chainId: base.id },
                          {
                            onSettled: () => setSheetOpen(false),
                          },
                        );
                      }}
                    >
                      <span>{c.name}</span>
                      <span className="text-xs text-slate-500">{c.type}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>,
      document.body,
    );

  return (
    <header className="shrink-0 border-b border-cyan-500/20 bg-[#050810]/90 px-3 py-3 backdrop-blur-md">
      {wrongNetwork && (
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-center text-xs text-amber-100">
          <span>Wrong network — switch to Base to check in.</span>
          <button
            type="button"
            disabled={isSwitching}
            className="rounded-md bg-amber-400 px-2 py-1 font-medium text-black hover:bg-amber-300 disabled:opacity-50"
            onClick={() => switchChain({ chainId: base.id })}
          >
            {isSwitching ? 'Switching…' : 'Switch to Base'}
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-[var(--font-display)] text-xs tracking-[0.2em] text-fuchsia-400">
            NEON LEMONADE
          </p>
          <p className="truncate text-[10px] text-slate-500">Base · mobile field ops</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {isConnected && address ? (
            <>
              <span className="hidden max-w-[140px] truncate rounded-md border border-cyan-500/30 bg-cyan-500/5 px-2 py-1 font-mono text-[11px] text-cyan-200 sm:inline">
                {shortenAddress(address)}
              </span>
              <button
                type="button"
                className="rounded-lg border border-slate-600 px-3 py-2 text-xs text-slate-300 hover:border-fuchsia-400/60 hover:text-fuchsia-200"
                onClick={() => disconnect()}
              >
                Disconnect
              </button>
            </>
          ) : (
            <button
              type="button"
              className="rounded-lg bg-gradient-to-r from-fuchsia-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(236,72,153,0.4)] hover:brightness-110"
              onClick={() => setSheetOpen(true)}
            >
              Connect wallet
            </button>
          )}
        </div>
      </div>
      {sheet}
    </header>
  );
}
