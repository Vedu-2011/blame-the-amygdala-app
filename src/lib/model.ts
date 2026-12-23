export type Model = { labels: string[]; blur: number; grid: number[][]; weights: number[][]; intercept: number[] };
export type P3 = [number, number, number];

export const TOPIC: Record<string, string> = {
  fear: "Fear", pain: "Pain", reward: "Reward", memory: "Memory", language: "Language", movement: "Movement", vision: "Seeing", social: "Other people",
};

/** The trained topic model, run on this device. It sees only where the points are. Same arithmetic as lib/model.mjs in the data repo. */
export function guessTopic(m: Model, points: P3[]): { topic: string; ranked: { topic: string; chance: number }[] } | null {
  if (!points?.length || !points.every((p) => p.length === 3 && p.every(Number.isFinite))) return null;
  const d2 = 2 * m.blur * m.blur;
  const x = m.grid.map(([a, b, c]) => {
    let sum = 0;
    for (const [p, q, r] of points) sum += Math.exp(-((p - a) ** 2 + (q - b) ** 2 + (r - c) ** 2) / d2);
    return 1 - Math.exp(-sum);
  });
  const z = m.weights.map((w, k) => w.reduce((t, v, i) => t + v * x[i], m.intercept[k]));
  const top = Math.max(...z), e = z.map((v) => Math.exp(v - top)), total = e.reduce((a, b) => a + b, 0);
  const ranked = m.labels.map((topic, i) => ({ topic, chance: e[i] / total })).sort((a, b) => b.chance - a.chance);
  return { topic: ranked[0].topic, ranked };
}
