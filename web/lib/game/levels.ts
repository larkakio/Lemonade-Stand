export type Lane = 0 | 1 | 2;

export type Weather = 'sunny' | 'cloudy' | 'storm';

export type Customer = {
  id: string;
  lane: Lane;
  /** 0 = top / approaching, 1 = at stand */
  progress: number;
};

export type LevelConfig = {
  id: 1 | 2;
  title: string;
  blurb: string;
  startCash: number;
  maxDays: number;
  profitGoal: number;
  spawnIntervalMs: number;
  advancePerMs: number;
  stormChance: number;
};

export const LEVELS: Record<1 | 2, LevelConfig> = {
  1: {
    id: 1,
    title: 'Neon Spine Alley',
    blurb: 'Learn the swipe rhythm — earn 40 credits profit before day 6.',
    startCash: 24,
    maxDays: 6,
    profitGoal: 40,
    spawnIntervalMs: 2100,
    advancePerMs: 0.038,
    stormChance: 0.12,
  },
  2: {
    id: 2,
    title: 'Flux Arcade Row',
    blurb: 'Faster crowds, volatile weather — bank 95 credits profit in 6 days.',
    startCash: 30,
    maxDays: 6,
    profitGoal: 95,
    spawnIntervalMs: 1450,
    advancePerMs: 0.055,
    stormChance: 0.38,
  },
};

export function randomWeather(stormChance: number): Weather {
  const r = Math.random();
  if (r < stormChance) return 'storm';
  if (r < stormChance + 0.35) return 'cloudy';
  return 'sunny';
}

export function weatherDemand(weather: Weather): number {
  switch (weather) {
    case 'sunny':
      return 1.15;
    case 'cloudy':
      return 1;
    case 'storm':
      return 0.72;
    default:
      return 1;
  }
}
