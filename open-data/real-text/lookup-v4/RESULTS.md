# The fourth lookup test: results
**Target missed. The app keeps its first lookup.** The target was at least 40 right and at most 4 wrong. The changed lookup got 32 right and 14 wrong.

Scored once, Dec 24, 2026, on the lookup in app commit 75ddab9. The plan and the target are in `PLAN.md`, committed before any sentence was collected. The labels were committed before the scoring. The numbers are in `results.json`, and `answers.json` has each sentence's answer.

## All four tests
Each is 100 different sentences that tie a place in the brain to a feeling or ability. The last column is the first lookup (app commit 7072e9c) on the same 100.

| Test | Lookup tested | Right | Wrong | Shows more than one, picks none | No full answer | Target | First lookup on the same 100 |
|---|---|---|---|---|---|---|---|
| 1 | the first one | 28 | 4 | - | 68 | none set | the same |
| 2 | many more names (6255a34) | 44 | 10 | - | 46 | 50 right, 5 wrong at most: **missed** | 34 right, 4 wrong, 62 none |
| 3 | says when it can't tell (338fea7) | 38 | 4 | 8 | 50 | 40 right, 4 wrong at most: **missed** | 34 right, 4 wrong, 62 none |
| **4** | **fixed after two outside reads (75ddab9)** | **32** (24% to 42%) | **14** (9% to 22%) | **3** | **51** | 40 right, 4 wrong at most: **missed** | 28 right, 8 wrong, 64 none |

## Why the first lookup stays
The plan said a new lookup must have more right **and** no more wrong. This one had 4 more right and 6 more wrong. So the app goes back to the first lookup, 7072e9c.

The third version did pass that rule in test 3, 38 right and 4 wrong against 34 and 4. It isn't used because two fresh AI sessions then found confident wrong answers in it, which is why it was changed. After this test I also ran it on this 100, which wasn't planned: 32 right, 16 wrong, 3 with more than one, 49 none (`results-338fea7-after.json`). So it does no better on new sentences either.

The plan also said no fifth test tonight.

## The first lookup on all 400
**124 right (31%, range 27% to 36%), 20 wrong (5%, range 3% to 8%), 256 with no full answer (64%, range 59% to 69%).** Of its 144 full answers, 124 were right.
- `first-lookup-all.mjs` adds up the four saved scores into `first-lookup-all.json`. It also ran the 7072e9c lookup on all 400 again: every answer matched the saved one.
- This sum wasn't in any plan. I added it after the fourth test. It is fair to add them, because that lookup was finished before the first of the 400 was scored, and none of them changed it. One message was reworded after test 1, which changes no answer.
- Its worst set is the newest one: 8 wrong.
- Of the 256, 153 had nothing the app counts. In 103 a labeller matched the sentence to something the app counts, and the lookup didn't: 53 areas and 50 feelings.

## New against first, on this 100
- 6 went from no answer to right. 7 went from no answer to wrong. 2 went from wrong to showing more than one. 1 went from right to showing more than one, and 1 from right to wrong.
- If it had always picked the first one shown: 33 right and 16 wrong.

## The 14 wrong ones
8 had the wrong area, 4 the wrong feeling, 2 both. The most common one, 3 of the 14, was the plain words "visual cortex". The new lookup answered with the primary visual cortex. One labeller gave no area, because the visual cortex is bigger than any one I count. The other gave the primary and outer visual areas. By the plan that is wrong, and I didn't change a label after seeing it. The two labellers agreed on the areas in 93 of 100, less than in test 3 (96).

## The 14 repeat articles
The children's journal ran out of unread articles, so 14 of the 100 come from articles read before that never gave a sentence to a scored test (see the plan). Without them, on 86 sentences: 29 right, 12 wrong, 2 with more than one and 43 with none. The first lookup: 25 right, 6 wrong, 55 none. The answer is the same.

## What it says
The lookup did well on practice, 144 right and 5 wrong of the 300 old sentences (the plan says 4, because its script missed one), and much worse on new ones. More word rules fixed the sentences I had seen, and not the next ones.

## Limits
- **AI made the labels, and no person has checked them.** The labellers are the same kind of model that wrote the lookup, so they can share a mistake.
- AI also chose which sentences count as tying a brain place to a feeling or ability. The score is about that kind of sentence only.
- None of it is news, ads or social posts, which is what the app is for.
- "Right" accepts a second topic the labellers allowed. That was 4 of the 32 here, and 20 of the 124 for the first lookup on all 400.
- It tests the area and the feeling only. It doesn't test the counts, or whether the fair sentence helps a reader.
