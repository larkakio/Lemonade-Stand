'use client';

import { useMemo, useState } from 'react';
import { base } from 'wagmi/chains';
import {
  useConnection,
  useReadContract,
  useSwitchChain,
  useWriteContract,
} from 'wagmi';
import { getCheckInDataSuffix } from '@/lib/builder/attribution';
import {
  checkInAbi,
  getCheckInContractAddress,
  utcDayIndexNow,
} from '@/lib/contracts/checkIn';

export function CheckInPanel() {
  const { address, isConnected, chainId } = useConnection();
  const contractAddress = getCheckInContractAddress();
  const dataSuffix = useMemo(() => getCheckInDataSuffix(), []);
  const { switchChainAsync, isPending: isSwitching } = useSwitchChain();
  const { writeContractAsync, isPending: isWriting } = useWriteContract();
  const [error, setError] = useState<string | null>(null);

  const { data: lastDay } = useReadContract({
    address: contractAddress,
    abi: checkInAbi,
    functionName: 'lastDayIndex',
    args: address ? [address] : undefined,
    query: { enabled: Boolean(contractAddress && address) },
  });

  const { data: streakOnChain } = useReadContract({
    address: contractAddress,
    abi: checkInAbi,
    functionName: 'streak',
    args: address ? [address] : undefined,
    query: { enabled: Boolean(contractAddress && address) },
  });

  const today = utcDayIndexNow();
  const alreadyToday =
    lastDay !== undefined && lastDay !== 0n && lastDay === today;

  const busy = isSwitching || isWriting;
  const wrongNetwork =
    isConnected && chainId !== undefined && chainId !== base.id;

  if (!contractAddress) {
    return (
      <section className="rounded-2xl border border-slate-600/50 bg-slate-900/40 p-4 text-sm text-slate-400">
        On-chain check-in is not configured (set{' '}
        <code className="text-slate-300">NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS</code>
        ).
      </section>
    );
  }

  async function onCheckIn() {
    setError(null);
    if (!address || !contractAddress) return;
    const baseId = base.id;
    const addr = contractAddress;
    try {
      if (chainId !== baseId) {
        await switchChainAsync({ chainId: baseId });
      }
      await writeContractAsync({
        address: addr,
        abi: checkInAbi,
        functionName: 'checkIn',
        chainId: baseId,
        value: 0n,
        ...(dataSuffix ? { dataSuffix } : {}),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Check-in failed');
    }
  }

  return (
    <section className="rounded-2xl border border-cyan-500/30 bg-[#0a1020]/80 p-4 shadow-[0_0_24px_rgba(34,211,238,0.08)] backdrop-blur-md">
      <h3 className="font-[var(--font-display)] text-sm tracking-wide text-cyan-200">
        Daily chain check-in
      </h3>
      <p className="mt-1 text-xs text-slate-400">
        Free on Base — you only pay L2 gas. Streak builds when you check in
        consecutive UTC days.
      </p>
      {!dataSuffix && (
        <p className="mt-2 text-xs text-amber-300/90">
          Builder attribution disabled: set{' '}
          <code className="text-amber-100">NEXT_PUBLIC_BUILDER_CODE</code>.
        </p>
      )}
      {streakOnChain !== undefined && address && (
        <p className="mt-2 font-mono text-xs text-lime-300">
          On-chain streak: {String(streakOnChain)}
        </p>
      )}
      {alreadyToday && (
        <p className="mt-2 text-xs text-fuchsia-300">
          You already checked in today. Come back after the next UTC day rolls
          over.
        </p>
      )}
      {error && (
        <p className="mt-2 text-xs text-red-400" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        className="mt-3 w-full rounded-xl bg-gradient-to-r from-lime-500 via-cyan-500 to-fuchsia-500 py-3 text-sm font-bold text-black disabled:opacity-50"
        disabled={
          !isConnected ||
          !address ||
          busy ||
          alreadyToday ||
          wrongNetwork
        }
        onClick={() => void onCheckIn()}
      >
        {!isConnected
          ? 'Connect wallet to check in'
          : wrongNetwork
            ? 'Switch to Base first'
            : busy
              ? 'Confirm in wallet…'
              : alreadyToday
                ? 'Checked in today'
                : 'Check in on Base'}
      </button>
    </section>
  );
}
