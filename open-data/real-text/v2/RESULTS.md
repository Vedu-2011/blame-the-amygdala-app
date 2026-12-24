# Does the fixed reader make fewer wrong flags?
Done after the main test. The sealed 40 and their score (29 of 40) stay as they are, and belong to the older reader.
**An AI made every label here. No person has checked them.**

## The short answer: ship, by the rule frozen in PLAN.md
On **2,326 new real sentences** from 948 open pages, none used before:

| | Old reader | New reader |
|---|---|---|
| Flags | 62 | 46 |
| **Wrong flags** | **52** | **36** |
| Right flags | 10 | 10 |
| Share of flags that are wrong (95% range) | 84% (73% to 91%) | 78% (64% to 88%) |
| Share of all sentences wrongly flagged (95% range) | 2.2% (1.7% to 2.9%) | 1.5% (1.1% to 2.1%) |
| Missed, of the 2 too-strong sentences in the random 150 | 2 | 2 |

- **16 fewer wrong flags** (95% range 9 to 24 fewer, resampling whole pages). It added none.
- It lost no right flag and gained none.
- **Most flags on this kind of text are still wrong: 36 of 46.** The fix makes the reader quieter. It does not make a flag something to trust here.

| Frozen rule | Result |
|---|---|
| Wrong flags drop, whole range on the right side of zero | Yes: 9 to 24 fewer |
| At least as many right flags | Yes: 10 and 10 |
| 80 older sentences: no fewer caught, no more wrong flags | Yes, see below |
| Home, guess and extension examples give the same answers | Yes: all 159 site and test texts compared came out exactly the same |

## The 80 older sentences: only a check that nothing got worse
Both halves were seen or scored before. **This is not a new blind score.**

| | Old | New |
|---|---|---|
| 40 it was built with: right / caught / wrong flags | 39 / 14 of 14 / 0 | 39 / 14 of 14 / 0 |
| 40 that used to be sealed: right / caught / wrong flags | 29 / 8 of 13 / 3 | 30 / 8 of 13 / 2 |

## By source

| Source | Sentences | Wrong flags, old to new | Right flags, old and new |
|---|---|---|---|
| Research papers (PubMed Central) | 1,474 | 25 to 20 | 2 |
| Wikipedia | 741 | 22 to 13 | 5 |
| NIH pages | 111 | 5 to 3 | 3 |

## What still goes wrong

| Reader rule | Wrong flags, old | Wrong flags, new |
|---|---|---|
| `hint`: names a job beside the area | 25 | 9 |
| `one-job`: gives the area the whole job | 15 | 15 |
| `area-so-feeling`: goes from the area to the feeling | 9 | 9 |
| `feeling-because-area` | 2 | 2 |
| `nickname` | 1 | 1 |

All of the gain is in `hint`. The control fix removed no wrong flag here: "control and cocaine-exposed rats", "control (stress naïve) mice" and "balance control" still get through. Others are "found in", "encoded in", "thus" and "reveal that". I did not fix these after seeing them. That would need new sentences again.

## Two labelling sessions
They labelled 208 sentences (every flag, plus a random 150) apart from each other. They saw only the sentences and the rules. They agreed on 201 of 208 (kappa 0.94). With the second session's labels, wrong flags go from 55 to 39 and right flags are 7 and 7. The change is the same: 16 fewer, range 9 to 24.

## Limits
- Both labellers are the same kind of AI, so they can agree and both be wrong.
- Only 2 of the random 150 were too strong and both readers missed both, so this says almost nothing about the total number of misses.
- Right flags are few (10), so "no fewer" rests on a small count.
- This is careful writing. There are no news stories, ads or social posts, where I would expect more strong claims.
- Nearly two thirds of the sentences come from papers, so the totals depend on that mix.
- The new reader was changed once while pages were being collected, after a code review with made-up sentences. Neither reader had run on the new sentences and nobody had read them. PLAN.md says so, but git can't prove it.
- Known new misses on made-up sentences: "Seeing their loved one's phone lit up the insula, a region associated with disgust", "The ad lit up the reward area associated with pleasure, the nucleus accumbens" and "The amygdala is the area of the fear response" were flagged before and are now called fair.

## Check it
`python3 -I open-data/real-text/v2/analyse.py` makes `results.json`. A separate review session wrote its own count from the data files and got the same totals and ranges. `run_reader.mjs` and `check80.mjs` say how to run the readers again.
