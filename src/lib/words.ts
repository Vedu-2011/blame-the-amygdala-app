import type { Halves } from "./counts";

export const the = (label: string) => (/^(Broca|Wernicke)/.test(label) ? label : `the ${label}`);
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Both halves, always: how often the topic comes up here and overall, and the share that never mention it. */
export function bothHalves(h: Halves): { odds: string; rest: string } {
  return {
    odds: `Of published brain-scan studies with a result there, ${h.mention}% mention ${h.topic.label} in the title or abstract, against ${h.all}% of all studies.`,
    rest: `The other ${h.never}% never mention it.`,
  };
}

/** What the two shares do and don't show, in one line. */
export const compareLine = (h: Halves) =>
  h.compare === "more" ? `The area is a real clue: the topic comes up ${h.times} times as often. It is still a weak one.`
    : h.compare === "less" ? "A result there points slightly away from the topic, not toward it."
    : h.compare === "few" ? "There are too few studies of that pair to compare the two shares."
    : "These counts can’t show a clear difference between the two.";

