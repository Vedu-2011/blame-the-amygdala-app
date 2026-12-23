import { expect, test } from "vitest";
import { read } from "@/lib/reader/entry";
import open from "./open40.json";
// Built with these, so this guards against going backwards. It is not a score. The fair score is on the 40 sealed ones.
test("the 40 open sentences: at least 36 right", () => {
  const right = (open as { text: string; label: string }[]).filter((s) => read(s.text).label === s.label).length;
  expect(right).toBeGreaterThanOrEqual(36);
});
