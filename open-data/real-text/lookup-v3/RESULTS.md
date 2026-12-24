# The third lookup test: results
**Target missed, by 2.** The target was at least 40 right and at most 4 wrong. It got 38 right and 4 wrong.

Scored once, Dec 24, 2026, on the lookup in app commit 338fea7, after it was changed to say so when it can't tell. The plan and the target are in `PLAN.md`, committed before any sentence was collected. The labels were committed before the scoring. The numbers are in `results.json`, and `answers.json` has each sentence's answer.

## All three tests
Each is 100 different sentences that tie a place in the brain to a feeling or ability.

| Test | Lookup | Right | Wrong | Shows more than one, picks none | No full answer | Target |
|---|---|---|---|---|---|---|
| 1 | the first one | 28 | 4 | - | 68 | none set |
| 2 | with many more names | 44 | 10 | - | 46 | 50 right, 5 wrong at most: **missed** |
| **3** | **the one in the app now** | **38** (29% to 48%) | **4** (2% to 10%) | **8** (4% to 15%) | **50** (40% to 60%) | 40 right, 4 wrong at most: **missed** |

The sentences differ, so the rows can't be compared straight down. This can be: **the first lookup (app commit 7072e9c) on the same 100 as test 3 gets 34 right, 4 wrong and 62 with no full answer.**

## New against first, on the same 100
- 4 more right (38 against 34) and the same number wrong (4 and 4). By the rule in the plan, the new one replaces the old one.
- It is a small gain. 8 sentences became right, and 4 that were right now show more than one answer. A gap that size can be luck.
- 3 of the 4 wrong ones are new mistakes. 3 of the first lookup's 4 were fixed or now show more than one.
- On the children's articles it got 11 right and the first one got 12.

## If it had picked
When it can't tell, it shows each pair and picks none. That was 8 sentences, and the accepted pair was on the screen in all 8, because that is what the class means. In 5 it was the first one shown. Had the app picked the first one every time, the score would be **43 right and 7 wrong**. So saying "I can't tell" took away 5 right answers and 3 wrong ones.

| Text | Right | Wrong | More than one | No full answer |
|---|---|---|---|---|
| Articles written for children | 11 | 1 | 3 | 25 of 40 |
| Plain summaries of papers | 18 | 2 | 3 | 17 of 40 |
| Wikipedia | 9 | 1 | 2 | 8 of 20 |

## Why there was no full answer
- 39 of the 50: there was nothing the app could count.
- 7: it missed the area. 4: it found the area and missed the feeling.

On 10 of the 50 the app named the nearest places it does count. That is not scored as an answer.

## The 4 wrong ones
- **Area:** "a part of the brain responsible for movement" was guessed to be the motor cortex. The sentence was about Parkinson's disease. One labeller said the substantia nigra, and the other named no area.
- **Feeling:** speech arriving at the auditory cortex, read as language, not hearing. One labeller accepted language and the other didn't.
- **Feeling:** visual areas and how we see flow, read as movement, because "body motion" was in the sentence.
- **Feeling:** the intraparietal sulcus and numbers, read as language, because "word" was in the sentence.

Nothing in the lookup was changed after this test. Any fix needs a new test on new sentences.

## Practice, not a result
The 200 sentences of tests 1 and 2 were used to make the changes. On them the lookup gets 104 right, 4 wrong, 8 with more than one, and 84 with no full answer. On new sentences it did worse, as expected.

## Limits
- **AI made the labels, and no person has checked them.** Two separate sessions agreed on the areas in 96 and the main topic in 98 of 100. They are the same kind of model that wrote the lookup, so they can share a mistake.
- AI also chose which sentences count as tying a brain place to a feeling or ability: 182 of the 372 read. The score is about that kind of sentence only.
- None of it is news, ads or social posts, which is what the app is for.
- "Right" accepts a second topic the labellers allowed. 1 of the 38 matched that one, not the main one.
- 100 sentences is small, so the ranges are wide and they overlap.
- It tests the area and the feeling only. It doesn't test the counts, or whether the fair sentence helps a reader.
