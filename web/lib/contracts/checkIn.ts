import type { Address } from 'viem';

export const checkInAbi = [
  {
    type: 'function',
    name: 'checkIn',
    inputs: [],
    outputs: [],
    stateMutability: 'payable',
  },
  {
    type: 'function',
    name: 'lastDayIndex',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'streak',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'event',
    name: 'CheckedIn',
    inputs: [
      { name: 'user', type: 'address', indexed: true },
      { name: 'dayIndex', type: 'uint256', indexed: false },
      { name: 'streak', type: 'uint256', indexed: false },
    ],
  },
] as const;

export function getCheckInContractAddress(): Address | undefined {
  const raw = process.env.NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS?.trim();
  if (!raw || !/^0x[a-fA-F0-9]{40}$/.test(raw)) return undefined;
  return raw as Address;
}

/** UTC day index consistent with `block.timestamp / 1 days` on-chain */
export function utcDayIndexNow(tsSeconds = Math.floor(Date.now() / 1000)): bigint {
  return BigInt(Math.floor(tsSeconds / 86_400));
}
