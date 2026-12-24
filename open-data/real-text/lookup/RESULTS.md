# The lookup test: results
Scored once, Dec 23, 2026, on the lookup in app commit 40e46c7. The plan is in `PLAN.md`, written before any sentence was collected. The numbers are in `results.json`, and `answers.json` has each sentence's answer.

## The result
100 new sentences that tie a place in the brain to a feeling or ability. The answer tested is the first one the app shows.

| | Sentences | 95% range |
|---|---|---|
| Right area and right feeling | **28 of 100** | 20% to 37% |
| Wrong | **4 of 100** | 2% to 10% |
| No answer | **68 of 100** | 58% to 76% |

**It is usually right when it answers, and most of the time it doesn't answer.** Of the 32 answers, 28 were right: 88%, range 72% to 95%. The area was right in 30 of 32, and the feeling in 29 of 32.

| Text | Right | Wrong | No answer |
|---|---|---|---|
| Articles written for children | 8 | 2 | 30 of 40 |
| Plain summaries of papers | 12 | 2 | 26 of 40 |
| Wikipedia | 8 | 0 | 12 of 20 |

## Why there was no answer
- 35 of the 68: both labellers also found nothing the app could count, such as "the frontal lobe" or "a part of the brain".
- 23: it found no area, but at least one labeller matched the place to one of the app's areas. In 21 of the 23 both did. For some of these the app says it has no counts, or that the place is too big, such as "occipital lobe" or "reward system".
- 10: it found the area and missed the feeling.

So the labellers could answer 33 that the lookup couldn't. In 12 of the 68 it did find an area, and the page then shows what that area's studies mention most.

## What it missed
Nothing in the lookup's word lists was changed after this test. Any fix needs a new test on new sentences.

- **Area words:** reward system or circuits (with no "brain" near it), PFC, S1, motor areas, auditory cortices, suprachiasmatic nucleus, entorhinal cortex, medial temporal areas, occipital lobe, ventrolateral prefrontal cortex, planum temporale, lateral occipital complex. The app has no counts for some of these.
- **Feeling and ability words:** see, eyes, pitch, fall asleep, moves, social connections, vibrations.
- **The 4 wrong ones:** "pain center" picked out of a list of nicknames. "Words printed in bold" read as language. "Regions within visual cortex" read as the primary visual area. "Growing understanding" of methods read as learning.

One message was changed because of this test. With no area found, the page said "It doesn't name a brain area", and that was false for sentences naming places like S1. It now says it can't find an area it knows. This does not change any answer.

## Limits
- **AI made the labels, and no person has checked them.** Two separate sessions agreed on the areas in 97 and the main topic in 98 of 100. They are the same kind of model, and the same kind that wrote the lookup, so they can share a mistake.
- AI also chose which sentences count as tying a brain place to a feeling or ability. 120 of the 327 read did. The score is about that kind of sentence only.
- None of it is news, ads or social posts, which is what the app is for.
- "Right" accepts a second topic the labellers allowed, as the plan says. 7 of the 28 matched that one, not the main one. For "imagining movements activates the primary motor cortex", the lookup said imagination and the labels' main topic was movement.
- Nicknames are barely tested. Only 1 of the 32 answers used one, "pain center", and it was wrong.
- 100 sentences is small, so the ranges are wide.
- It tests the area and the feeling only. It doesn't test the counts, or whether the fair sentence helps a reader.
- It is a test of the first answer. The page can show up to four.
