# The fourth test: the lookup after two outside readers tried to break it
Frozen Dec 24, 2026, before any new sentence was collected. Written by Claude Code in the same session that changed the lookup, so the screen and the labels come from other sessions.

## Why a fourth test
| Test | Lookup | Right | Wrong | Shows both | No answer | Target |
|---|---|---|---|---|---|---|
| 1 (`../lookup/`) | the first one | 28 | 4 | - | 68 | none set |
| 2 (`../lookup-v2/`) | the wider one | 44 | 10 | - | 46 | 50 right, at most 5 wrong: **missed** |
| 3 (`../lookup-v3/`) | 338fea7 | 38 | 4 | 8 | 50 | 40 right, at most 4 wrong: **missed by 2** |

After test 3 was scored, two fresh sessions read the code and wrote their own sentences to break it. They found confident wrong answers no test had caught ("The insula sends signals to the motor cortex" was read as movement in the insula). Those are fixed, so test 3's score no longer describes the lookup that would ship. **Test 3 stays missed.** This is a new test of a changed lookup, not a second try at the same one, and a reader should know it is the fourth: with several tries, one can come out well by luck.

The 300 old sentences are practice now. On them the changed lookup gets 144 right, 4 wrong, shows both for 16 and has no answer for 136, counted by `practice.mjs`. That is practice, not a result.

## What is tested
The lookup in the app at commit 75ddab9, bundled with esbuild, sha256 65aa8f0407ba7f9be695601a577db7cc8f740531ff310b4f3c21628a4d95cbf9. Nothing in it is changed because of what this test finds, unless that is said next to the number.

## How an answer counts
- **Right**: the lookup picks one answer, and both sessions accept the area and the feeling of the first one shown.
- **Wrong**: it picks one, and they don't both accept it. Also wrong: it "shows both", and not one pair on the screen is accepted by both sessions.
- **Shows both**: it says it can't tell and picks none, and at least one pair shown is accepted by both. This is its own line. **It is never counted as right.**
- **No answer**: no area, or no feeling. Naming the nearest place that has a count is still no answer.
The score with "shows both" counted as if the first one shown had been picked is published too (`if_the_first_shown_were_picked`), so nobody has to trust the new line.

## The target
**At most 4 wrong and at least 40 right, out of 100.** HIT needs both. Published either way, next to the other three. There is no fifth test tonight, whatever this one says.

The lookup at 7072e9c is scored once on the same 100, into `results-old.json`. To replace it, the new one must have more right **and** no more wrong. If not, 7072e9c is the one to ship.

## What stays the same
Copied from tests 2 and 3: the three sources and their 40, 40 and 20 sentences, the licences, one sentence a page, the word list that finds sentences, the screen question, `LABEL-RULES.md` word for word, two blind AI sessions. Ranges are 95% Wilson. New order (seed `lookup-v4`), and none of the 3515 pages read before (`read-before.txt`).

## The sessions
Three fresh AI sessions, none told about the app, the lookup, its word lists, the target or the earlier tests.
1. The screen: bare sentences in random order. "Does this sentence tie a place in the brain to a feeling, sense, thought, ability or behaviour? Yes or no."
2. Two labellers, apart: `LABEL-RULES.md`, the names of the areas and topics, and the bare sentences.

If a source has too few yes sentences, more pages are read in the same order and only the new sentences are screened. Labels are committed before anything is scored. **AI makes the labels. No person has checked them.** `score.mjs` won't write over a result.

## One change, made after the pages were read and before anything was screened, labelled or scored
The children's journal ran out. It has 2,013 articles, 1,793 were read before, and the 220 left gave 41 sentences, of which about half should pass the screen. The plan needs 40. So the missing ones come from children's articles read for tests 1 to 3 that **never gave a sentence to a scored test**. Each gives a different sentence from the one kept back then, picked by the same hash. All passing sentences from never-read articles are taken first. They are marked `again` in `sentences.json`, and the score is also given without them. The person changing the lookup had seen one other sentence from some of these articles, never these ones.
