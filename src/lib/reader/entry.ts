import { check, headline } from "../check";
const LABEL = { "too-strong": "too_strong", fair: "fair", "not-this-kind": "neither", "cant-tell": "cant_tell" } as const;
/** What the app would answer for one sentence, in the data repo's labels. */
export function read(sentence: string) {
  const c = headline(check(sentence));
  return { label: c ? LABEL[c.reading.verdict] : "neither", rule: c?.reading.rule ?? "empty" };
}
