import { expect, it } from "vitest";
import data from "./first20.json";
import { read } from "../../src/lib/reader/read";
import { lex } from "./lex";
for (const s of data.items)
  it(`${s.id} ${s.label}: ${s.text}`, () => {
    const r = read(s.text, lex);
    expect(`${r.verdict}`, r.rule).toBe(s.label);
  });
