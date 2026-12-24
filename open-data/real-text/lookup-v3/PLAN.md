# Fewer wrong answers: does the lookup say so when it can't tell?
Frozen Dec 24, 2026, before any new sentence was collected. Written by Claude Code in the same session that changed the lookup, so the screen and the labels come from other sessions.

## Why a third test
| Test | Lookup | Right | Wrong | No answer |
|---|---|---|---|---|
| 1 (`../lookup/`) | the first one | 28 | 4 | 68 |
| 2 (`../lookup-v2/`), target 50 right and at most 5 wrong: **missed** | the wider one | 44 | 10 | 46 |

A wrong answer costs more than a missing one. So the 10 wrong ones were read by reason and the lookup was changed: no guess for "reward system", feelings the sentence ties to the area come first, places only passed by are skipped, and when it can't tell which feeling goes with the area it shows both and says so. The 200 old sentences are practice now. On them the changed lookup gets 104 right, 4 wrong, and shows both for 8, counted by the rules below. That is practice, not a result.

## What is tested
The lookup in the app at commit 338fea7, bundled with esbuild, sha256 82e993e0b365d075cba4879f8f707c6bdb292a9245f04b99a33b213452adf18f. Nothing in it is changed because of what this test finds, unless that is said next to the number.

## How an answer counts
- **Right**: the lookup picks one answer, and both sessions accept the area and the feeling of the first one shown.
- **Wrong**: it picks one, and they don't both accept it. Also wrong: it "shows both", and not one pair on the screen is accepted by both sessions.
- **Shows both**: it says it can't tell and picks none, and at least one pair shown is accepted by both. This is its own line. **It is never counted as right.**
- **No answer**: no area, or no feeling. Naming the nearest place that has a count is still no answer.
The score with "shows both" counted as if the first one shown had been picked is published too (`if_the_first_shown_were_picked`), so nobody has to trust the new line.

## The target
**At most 4 wrong and at least 40 right, out of 100.** HIT needs both. Published either way, next to the other two.

The lookup at 7072e9c is scored once on the same 100, into `results-old.json`. To replace it, the new one must have more right **and** no more wrong. If not, 7072e9c is the one to ship.

## What stays the same
Copied from test 2: the three sources and their 40, 40 and 20 sentences, the licences, one sentence a page, the word list that finds sentences, the screen question, `LABEL-RULES.md` word for word, two blind AI sessions. Ranges are 95% Wilson. New order (seed `lookup-v3`), and none of the 2319 pages read before (`read-before.txt`).

## The sessions
Three fresh AI sessions, none told about the app, the lookup, its word lists, the target or the earlier tests.
1. The screen: bare sentences in random order. "Does this sentence tie a place in the brain to a feeling, sense, thought, ability or behaviour? Yes or no."
2. Two labellers, apart: `LABEL-RULES.md`, the names of the areas and topics, and the bare sentences.

If a source has too few yes sentences, more pages are read in the same order and only the new sentences are screened. Labels are committed before anything is scored. **AI makes the labels. No person has checked them.** `score.mjs` won't write over a result.
