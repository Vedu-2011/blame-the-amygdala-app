# The second lookup test: results
**Target missed.** The target was at least 50 right and at most 5 wrong. It got 44 right and 10 wrong.

Scored once, Dec 24, 2026, on the lookup in app commit 6255a34, after its word lists were widened. The plan and the target are in `PLAN.md`, committed before any sentence was collected. The numbers are in `results.json`, and `answers.json` has each sentence's answer.

## The result
100 new sentences that tie a place in the brain to a feeling or ability. The answer tested is the first one the app shows.

| | This test | 95% range | First test, 100 other sentences | Earlier lookup on these 100 |
|---|---|---|---|---|
| Right area and right feeling | **44** | 35% to 54% | 28 (20% to 37%) | 34 (25% to 44%) |
| Wrong | **10** | 6% to 17% | 4 (2% to 10%) | 4 (2% to 10%) |
| No full answer | **46** | 37% to 56% | 68 (58% to 76%) | 62 (52% to 71%) |

**The wider lists got 10 more right and 6 more wrong on the same sentences.** The other 6 of the rise from 28 to 44 come from the new sentences, not the lookup.

Of the 54 full answers, 44 were right: 81%, range 69% to 90%. The first test had 28 of 32. The area was right in 49 of 54, and the feeling in 48 of 54.

| Text | Right | Wrong | No full answer |
|---|---|---|---|
| Articles written for children | 18 | 4 | 18 of 40 |
| Plain summaries of papers | 20 | 5 | 15 of 40 |
| Wikipedia | 6 | 1 | 13 of 20 |

## Why there was no full answer
- 30 of the 46: there was nothing the app could count.
- 7: it missed the area. Examples: "sensorimotor cortex", "retrosplenial cortex", "midbrain dopamine neurons".
- 9: it found the area and missed the feeling. Examples: "inhibition", "focus", "motivation", "ataxia".

On 13 of the 46 the app named the nearest places it does count. That is not scored as an answer.

## The 10 wrong ones
- **Reward (2):** "reward circuits" and "the brain's reward system" were guessed to be the nucleus accumbens. The labellers said they name no single area.
- **Place (2):** the visual cortex was in the sentence, but the sentence was about the parietal cortex, or the thalamus.
- **Feeling (5):** "pleasant" pictures read as happiness, "freely moving" rodents as movement, emotions belonging to the frontal lobe pinned on the auditory cortex, and two about speech read as hearing and as seeing. On those last two, one labeller accepted the app's answer and the other didn't, so they count as wrong.
- **Both (1):** the cingulate cortex and liking faces, read as one part of it and faces.

Nothing in the lookup was changed after this test. Any fix needs a new test on new sentences.

## Practice, not a result
The first test's 100 sentences were used to widen the lists. On them the wider lookup now gets 55 right, 3 wrong and 42 with no full answer. `PRACTICE-SORT.md` sorts the old 68 by reason.

## Limits
- **AI made the labels, and no person has checked them.** Two separate sessions agreed on the areas in 99 and the main topic in 91 of 100. They are the same kind of model that wrote the lookup, so they can share a mistake.
- AI also chose which sentences count as tying a brain place to a feeling or ability: 182 of the 370 read. The score is about that kind of sentence only.
- None of it is news, ads or social posts, which is what the app is for.
- "Right" accepts a second topic the labellers allowed. 7 of the 44 matched that one, not the main one.
- 100 sentences is small, so the ranges are wide and they overlap.
- It tests the area and the feeling only. It doesn't test the counts, or whether the fair sentence helps a reader.
- It is a test of the first answer. The page can show up to four.
