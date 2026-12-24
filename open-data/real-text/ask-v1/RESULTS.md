# The fifth test: results
**Target missed. It got one half of it.** The target was at most 2 wrong without asking, and at least 60 of 100 right in 2 taps or fewer. It got **0 wrong without asking** (range 0% to 4%) and **36 right in 2 taps or fewer** (range 27% to 46%).

Scored once, Dec 24, 2026, on the frozen version named in `PLAN.md`. The plan was committed before any sentence was collected, the sentences before any label, and the labels before the score. The numbers are in `results.json`, and `answers.json` has each sentence.

## What happened to the 100
| Result | Sentences |
|---|---|
| Right with 0 taps | 5 |
| Right with 1 tap | 12 |
| Right with 2 taps | 19 |
| Right with 3 taps | 2 |
| Nothing right to tap | 62 |
| Wrong without asking | 0 |

- **There was a right pair to reach for 38, and 36 of those took 2 taps or fewer.** All 36 were on the buttons shown first. The other 2 needed the full list.
- For the other 62, the two labellers shared no listed area (54), no listed feeling (5), or neither (3). So 60 was out of reach on this set, whatever the app did. The plan warned about that: 58 in 100 of the practice sentences had a shared pair. This set had fewer, 38.
- It settled the area by itself on 17, the feeling on 7, and both on 5. So the 0 comes mostly from asking, not from reading better.

## The old way on the same 100
The lookup that guessed got 22 right, 5 wrong, and had no full answer for 73 (`results-old.json`). The two "rights" are not the same thing. The old one had to be right by itself. In the new one a reader can tap.

## By source
| Source | Sentences | Had a right pair | Right in 2 taps or fewer |
|---|---|---|---|
| NIH pages | 40 | 8 | 8 |
| Plain summaries of papers | 40 | 18 | 18 |
| Wikipedia | 20 | 12 | 10 |

NIH pages are new in this test. They talk about "the brain" and "brain circuits" more than named areas, which is part of why fewer sentences could be answered than in practice.

With one labeller alone it is 39 or 38 right in 2 taps or fewer, and 0 wrong. The two labellers gave the same areas on 94 and the same main topic on 91.

## What it said when it had no answer
I looked at this after the score, so it wasn't in the plan. Of the 62, 34 name no place the app knows, 13 name one too big for one count, 11 name one that isn't on the list, and 4 name one that is, but the labellers shared no feeling or area for it. The app says which of these it is, and shows no number.

## The app changed after this score
Later on Dec 24 the lookup got two changes. A nickname that is plain about its feeling asks only for the area. A name for an exact spot I don't count, like the fusiform face area, says so instead of using the wider area.

I ran that version on the same 100 with `recheck.mjs`: still 36 right in 2 taps or fewer and 0 wrong without asking, with no sentence changed. These sentences had been seen by then, so this shows nothing broke and is not a new score. It is in `recheck-dec24.json`. Only one of the 100 names such a spot. It was asked about before and still is, now with the reason, and it had no right pair either way. So this test says little about how well the changes work. The unit tests in `tests/unit/ask.test.ts` cover them.

## What changed along the way
- The paper index was slow, so the collector asked for smaller pieces, year by year. The pieces added up to the whole list, 3,895 papers. NIH pages with dead links were skipped. Neither changes which sentences come first.
- NIH was 3 sentences short after the first screen, so 13 more were read and screened by the same session, as the plan allows.

## Limits
- **No person took this test.** A script tapped the choices both labellers accepted. A real visitor may not know which area a story means, and can tap the wrong one. Then the page shows a real count for the wrong thing.
- **AI made the labels, and no person has checked them.** The labellers are the same kind of model that wrote the app, so they can share a mistake.
- 0 of 100 doesn't mean never. Before this test a reviewer wrote odd sentences to break it, and a few still settle both halves wrongly: a stone called amygdala, the insula of ancient Rome, the VTA light rail, and "the so-called love hormone".
- None of the sentences are news, ads or social posts, which is what the app is for.
