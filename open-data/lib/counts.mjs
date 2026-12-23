// Looks up the counts behind one area and one topic. counts = data/counts.json
// 95% range for a share (Wilson).
const range95 = (k, n) => { const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [(c - h) / d, (c + h) / d]; };
export function lookUp(counts, areaId, topicId, mm = counts.main_distance) {
  const a = counts.areas.find((v) => v.id === areaId), j = counts.topics.findIndex((v) => v.id === topicId);
  if (!a || j < 0 || !counts.distances.includes(mm)) return null;
  const at = (r) => { const lit = a.lit[r], both = a.both[r][j]; return { mm: r, lit, both, share: both / lit, neverMention: 1 - both / lit }; };
  const t = counts.topics[j], all = t.studies / counts.studies, main = at(mm), range = counts.distances.map(at), [shareLow, shareHigh] = range95(main.both, main.lit);
  const small = main.lit < 100 || t.studies < 100 || main.both < 10;
  return {
    area: a.label, topic: t.label, studies: counts.studies, mention: t.studies, ...main, shareLow, shareHigh, shareOfAll: all,
    // use these before saying "more" or "less": true only when the whole 95% range is on that side
    clearlyMore: !small && shareLow > all, clearlyLess: !small && shareHigh < all,
    timesAsCommon: main.share / all, litShareOfAll: main.lit / counts.studies, litShareWhenMentioned: main.both / t.studies,
    range, neverMentionLow: Math.min(...range.map((v) => v.neverMention)), neverMentionHigh: Math.max(...range.map((v) => v.neverMention)),
    // too few studies to say anything: show the counts, not a "times as common" claim
    small,
  };
}
