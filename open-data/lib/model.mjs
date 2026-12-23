// Runs the topic model in a browser or in Node. No network, no saved data.
// model = data/model.json; points = [[x,y,z], ...] in MNI millimetres.
export function guessTopic(model, points) {
  if (!points?.length || !points.every((p) => p.length === 3 && p.every(Number.isFinite))) return null; // nothing to go on
  const { grid, weights, intercept, labels, blur } = model;
  const d2 = 2 * blur * blur;
  const x = grid.map(([a, b, c]) => {
    let sum = 0;
    for (const [p, q, r] of points) sum += Math.exp(-((p - a) ** 2 + (q - b) ** 2 + (r - c) ** 2) / d2);
    return 1 - Math.exp(-sum);
  });
  const z = weights.map((w, k) => { let t = intercept[k]; for (let i = 0; i < x.length; i++) t += w[i] * x[i]; return t; });
  const top = Math.max(...z), e = z.map((v) => Math.exp(v - top)), total = e.reduce((a, b) => a + b, 0);
  const chances = e.map((v) => v / total);
  const order = chances.map((_, i) => i).sort((a, b) => chances[b] - chances[a]);
  return { topic: labels[order[0]], chances, ranked: order.map((i) => ({ topic: labels[i], chance: chances[i] })) };
}
// Same rule as the counts: a point within `mm` of any center of the area.
export function litAreas(areas, points, mm = 8) {
  return areas.filter((a) => a.centers.some(([x, y, z]) => points.some(([p, q, r]) => (p - x) ** 2 + (q - y) ** 2 + (r - z) ** 2 <= mm * mm))).map((a) => a.id);
}
