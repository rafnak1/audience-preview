// Synthetic audience data for the exercise. No real people: everything is generated
// from a fixed seed, so counts are the same on every reload.

export const REGIONS = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'] as const;
export const INTERESTS = [
  'Viagens',
  'Tecnologia',
  'Esportes',
  'Investimentos',
  'Moda',
  'Games',
  'Culinária',
  'Automóveis',
] as const;

export type Region = (typeof REGIONS)[number];
export type Interest = (typeof INTERESTS)[number];

export interface Member {
  id: number;
  region: Region;
  age: number;
  interests: Interest[];
}

// Small deterministic PRNG (mulberry32).
function rng(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Rough population weights, so the counts by region look plausible.
const REGION_WEIGHTS: Record<Region, number> = {
  Norte: 0.09,
  Nordeste: 0.27,
  'Centro-Oeste': 0.08,
  Sudeste: 0.42,
  Sul: 0.14,
};

function generate(n: number, seed: number): Member[] {
  const r = rng(seed);
  const members: Member[] = [];
  for (let id = 1; id <= n; id++) {
    let x = r();
    let region: Region = 'Sudeste';
    for (const reg of REGIONS) {
      x -= REGION_WEIGHTS[reg];
      if (x < 0) {
        region = reg;
        break;
      }
    }
    const age = 18 + Math.floor(r() * r() * 70); // skewed towards younger ages
    const interests = INTERESTS.filter(() => r() < 0.22);
    members.push({ id, region, age, interests });
  }
  return members;
}

export const MEMBERS: readonly Member[] = generate(12000, 2026);
