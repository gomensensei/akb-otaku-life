// Versioned FNV-1a + avalanche counter streams. No Math.random/clock in simulation.
export const RNG_VERSION = 'fnv-avalanche-counter-1';
export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b); return (h ^ (h >>> 16)) >>> 0;
}
export type RandomState = {seed: string; counters: Record<string, number>};
export function draw(r: RandomState, stream: string): number {
  const counter = r.counters[stream] ?? 0;
  r.counters[stream] = counter + 1;
  return hash(JSON.stringify([RNG_VERSION, r.seed, stream, counter])) / 4294967296;
}
export function weighted<T extends string>(r: RandomState, stream: string, weights: Record<T, number>): T {
  const entries = Object.entries(weights) as [T, number][];
  if (!entries.length || entries.some(([,w]) => !Number.isSafeInteger(w) || w <= 0)) throw new Error('權重必須是正整數');
  const total = entries.reduce((sum, [,w]) => sum + w, 0);
  if (!Number.isSafeInteger(total)) throw new Error('權重總和過大');
  let roll = draw(r, stream) * total;
  for (const [key, weight] of entries) { roll -= weight; if (roll < 0) return key; }
  return entries.at(-1)![0];
}
