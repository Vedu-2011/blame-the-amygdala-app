# Does the wider lookup pick the right brain area and the right feeling?
Frozen Dec 24, 2026, before any new sentence was collected. Written by Claude Code in the same session that widened the lookup, so the labels and the screen come from other sessions.

## Why again
On Dec 23 the lookup gave a right area and a right feeling for 28 of 100 new sentences, a wrong one for 4, and none for 68 (`../lookup/`). Its word lists were then widened. Those 100 sentences were the practice set, so they can't score it any more. On them the wider lookup now gets 55 right and 3 wrong. That number is practice, not a result.

## What is tested
The lookup in the app at commit 6255a34: `src/lib/lookup.ts` and the lists it uses, bundled with esbuild, sha256 96972ce20ff8f8f899be7f0c31ea2b403c88bca8945f1566fc48143e871f0d41. Nothing in the lookup is changed because of what this test finds, unless that is said next to the number.

The answer tested is **the first one the app shows**: one brain area and one feeling or ability. An answer that says "best guess" (a nickname), or "this is one part of that place", counts as an answer, right or wrong like any other.

## The target
**At least 50 right and at most 5 wrong, out of 100.** Set before collecting. HIT needs both. The number is published either way, next to the 28.

## What stays the same
Everything else is copied from the first test, so the two numbers can sit side by side: the three sources and their 40, 40 and 20 sentences, the licences, one sentence a page, the word list that finds sentences (`PLACE`), the screen question, `LABEL-RULES.md` word for word, two fresh blind AI sessions, and the main score, which accepts an answer only when both sessions accept it. Ranges are 95% Wilson.

## What is different
- A new order (the seed is `lookup-v2`), and none of the 1,046 pages read for the first test (`read-before.txt`) or used in any earlier test.
- The old lookup (commit 40e46c7) is also scored on the new 100, once, into `results-old.json`. That shows how much of any change comes from the lookup and how much from easier or harder sentences.
- When a place has no count, the app now names the nearest places that do. That still counts as **no answer**. How often it happens is reported apart.

## The sessions
Three fresh AI sessions. None is told about the app, the lookup, its word lists, the target or the first test.
1. The screen: bare sentences in random order. "Does this sentence tie a place in the brain to a feeling, sense, thought, ability or behaviour? Yes or no."
2. Two labellers, apart: `LABEL-RULES.md`, the names of the areas and topics, and the bare sentences.

If a source has too few yes sentences, more pages are read in the same order and only the new sentences are screened. Labels are committed before anything is scored. **AI makes the labels. No person has checked them.** `score.mjs` won't write over a result.
