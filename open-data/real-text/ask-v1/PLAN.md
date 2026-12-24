# The fifth test: does it ask instead of guessing?
Frozen Dec 24, 2026, before any new sentence was collected. Written by Claude Code in the same session that built the change, so the screen and the labels come from other sessions.

## Why
In the fourth test (`../lookup-v4/`) the lookup got 28 of 100 right and 8 wrong, and had no full answer for 64. It picked an area and a feeling by itself. Now it shows what it read, with a way to change each half. When a sentence isn't plain it asks, and it shows no number until both halves are settled.

This is not a second try at the same test. The four earlier ones stay as they were scored, two of them missed. "Right" means something else here: the visitor can reach the right counts, with their own taps. So these numbers must not be set beside the old 28 as if the lookup had learned to read better. The old way is also run on the same 100, and both are published.

## What is tested
`src/lib/ask.ts` in the app at commit 9671b4a, bundled with esbuild, sha256 16ea436eef0e911a6bd7668429a9f37c74b41e923f3f3afb5efdacc8829dfd75. Nothing in it is changed because of what this test finds, unless that is said next to the number.

## How a sentence is scored
`follow.mjs` follows a careful reader who knows what both labellers accepted. It uses the same lists, in the same order, that the page shows.
- **Wrong without asking**: the app settled an area or a feeling by itself, and the two labellers don't both accept it. One wrong half is enough, even if the other half would still be asked. The reader is not expected to notice.
- **Right in N taps**: the reader reaches an area and a feeling that both labellers accept. A half the app settled costs 0 taps. One of the 6 buttons on show costs 1. One from the full list costs 2: open it, then pick. Typing in the search box is not counted.
- **No pair both labellers accept**: there is no listed area, or no listed feeling, that both accept. The right thing to tap is "None of these". This is never counted as right.

## The target
**At most 2 wrong without asking, and at least 60 of the 100 right in 2 taps or fewer.** HIT needs both. Scored once and published either way.

**The second half may be out of reach, and I know that before starting.** On the 400 old sentences, used as practice, both labellers share an area and a feeling for only 232 (58 in 100). For the rest there is no pair to reach, whatever the app does. Practice gave 226 of 400 right in 2 taps or fewer (56 to 57 in 100), 6 more in 3 taps, and none wrong without asking. The target came with the task, before I counted that, so it stays.

The word lists and the rules for when to ask were tuned on those 400, so practice is not a result.

## Also reported
Right in any number of taps, how many have the right pair among the buttons shown, taps needed, how often it settles without asking, the share that could be answered at all, each source, each labeller alone, how often the labellers agree, and the old lookup on the same 100. Ranges are 95% Wilson.

## The sentences
100 new ones: 40 from NIH pages, 40 from plain-words summaries in eLife and PLOS journals, 20 from English Wikipedia. The children's journal used before has no unread articles left, so NIH health and news pages (public domain) take its 40. Everything else is copied from test 4: the word list that finds sentences, one sentence a page picked by hash, the screen question, and `LABEL-RULES.md` word for word. New order (seed `ask-v1`). Left out: every page in `../lookup-v4/read-before.txt`, every page that gave a sentence to an earlier test, and every page of the main test. Pages test 4 opened that had no usable sentence were not listed, so they may be opened again.

## The sessions
Three fresh AI sessions, none told about the app, its word lists, the target or the earlier tests.
1. The screen: bare sentences in random order. "Does this sentence tie a place in the brain to a feeling, sense, thought, ability or behaviour? Yes or no."
2. Two labellers, apart: `LABEL-RULES.md`, the names of the areas and topics, and the bare sentences.

If a source has too few yes sentences, more pages are read in the same order and only the new sentences are screened. Labels are committed before anything is scored. `score.mjs` runs only on the frozen version and won't write over a result.

## What this can't show
**AI makes the labels. No person has checked them, and no person took this test.** A real visitor may not know which area a story means, and may tap the wrong button. The reader here always taps the right one, so the result says what the page makes possible, not what people will do.
