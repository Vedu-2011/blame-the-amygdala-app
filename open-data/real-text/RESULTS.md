# What the reader does on real text

Done after the main test. The sealed 40 sentences and their score (29 of 40) were not opened or changed.
**An AI made every label here. No person has checked them.**

## The short answer

- I ran the app's reader on **1,199 real sentences** that name a brain area, from 507 open pages.
- It flagged **38 of them as too strong: 3.2%** (95% range 2.3% to 4.3%).
- **25 of those 38 flags were wrong.** Only 13 were right: 34% (21% to 50%).
- Put the other way round, about **2.2% of the sentences that are not too strong get a false alarm** (1.4% to 3.1%).
- It misses most of the real ones. In the random 150, 6 sentences were too strong and it **caught 1 of 6**.

So the reader is quiet on this kind of text, but when it does speak up here it is wrong more often than right.
On the sealed 40 it did better on both counts:

| | Sealed 40 | Real text |
|---|---|---|
| Flags that were right | 8 of 11 | 13 of 38 |
| Too-strong sentences it caught | 8 of 13 | 1 of 6 |

Part of the reason is that a third of the sealed sentences were too strong, against about 4% here, so there are far more chances for a wrong flag. That does not explain why it catches fewer. Both samples are small.

How the 2.2% is worked out: the 25 false alarms, divided by my estimate of how many of the 1,199 are not too strong (1,146). That estimate adds the 25 to the unflagged sentences, using the share of unflagged ones in the random 150 that were not too strong (140 of 145).

## Flags by source

| Source | Flagged | Share | 95% range |
|---|---|---|---|
| Research papers (PubMed Central) | 11 of 651 | 1.7% | 0.9% to 3.0% |
| Wikipedia | 15 of 352 | 4.3% | 2.6% to 6.9% |
| NIH pages | 12 of 196 | 6.1% | 3.5% to 10.4% |

These are all flags, right and wrong.

## Flags by brain area

Areas named in at least 20 sentences. A sentence that names two areas counts for both. 25 smaller areas are left out of the table.

| Area | Flagged | Share | 95% range |
|---|---|---|---|
| Hippocampus | 5 of 413 | 1.2% | 0.5% to 2.8% |
| Amygdala | 8 of 125 | 6.4% | 3.3% to 12.1% |
| Cerebellum | 6 of 107 | 5.6% | 2.6% to 11.7% |
| Thalamus | 2 of 98 | 2.0% | 0.6% to 7.1% |
| Hypothalamus | 1 of 81 | 1.2% | 0.2% to 6.7% |
| Striatum | 4 of 70 | 5.7% | 2.2% to 13.8% |
| Motor cortex | 1 of 50 | 2.0% | 0.4% to 10.5% |
| Primary visual cortex | 0 of 48 | 0.0% | 0.0% to 7.4% |
| Insula | 3 of 44 | 6.8% | 2.3% to 18.2% |
| Nucleus accumbens | 4 of 44 | 9.1% | 3.6% to 21.2% |
| Caudate | 0 of 28 | 0.0% | 0.0% to 12.1% |
| Orbitofrontal cortex | 2 of 26 | 7.7% | 2.1% to 24.1% |
| Anterior cingulate | 2 of 26 | 7.7% | 2.1% to 24.1% |
| Auditory cortex | 1 of 22 | 4.5% | 0.8% to 21.8% |
| Putamen | 1 of 22 | 4.5% | 0.8% to 21.8% |
| Dorsolateral prefrontal cortex | 1 of 21 | 4.8% | 0.8% to 22.7% |

Most of the ranges overlap. The hippocampus is flagged less often than the amygdala and the nucleus accumbens. I compared many areas, and these are all flags, right and wrong, so treat that as a hint only.

## The random 150

| | Count | Share | 95% range |
|---|---|---|---|
| Labelled too strong / fair / neither | 6 / 48 / 96 | | |
| Flagged | 5 of 150 | | |
| Flags that were right | 1 of 5 | 20% | 4% to 62% |
| False alarms, of the 144 not too strong | 4 of 144 | 2.8% | 1.1% to 6.9% |
| Missed, of the 6 too strong | 5 of 6 | 83% | 44% to 97% |
| Right one of the three labels | 105 of 150 | 70% | 62% to 77% |

Five flags is too few to judge by, so the plan also had the other 33 flagged sentences labelled, mixed in with the 150. The 34% above uses all 38.

Two AI sessions labelled the 183 sentences apart from each other. They saw the rules and the sentences, not the reader's answers. They agreed on 167 of 183 (kappa 0.84). The first session's labels are the ones used. With the second session's labels, 12 of 38 flags are right instead of 13, and it still catches 1 of 6.

Some sentences report someone else's claim. Without those, 13 of 35 flags are right (37%) and it catches 1 of 4.

## Which rules cause the false alarms

| Reader rule | Flags | Wrong |
|---|---|---|
| `hint`: names a job beside the area | 16 | 14 |
| `one-job`: gives the area the whole job | 14 | 7 |
| `area-so-feeling`: goes from the area to the feeling | 6 | 4 |
| `nickname`: "fear center" | 2 | 0 |

The `hint` rule disagrees with my own written labelling rules. The rules say "involved in" is fair. The reader flags it when the sentence also says the area was active. The same goes for "associated with" and "linked to". That choice causes 8 of the 25 false alarms. The other 6 from this rule are plain mistakes, such as numbers 3, 5 and 6 below.

## The 10 worst mistakes

I picked these after seeing the results, to cover different causes. The rule names are in `src/lib/reader/read.ts` at commit 4d91640. The reader was not changed for this test. `v2/` has what changed after it.

| # | Pattern | What the sentence says | What went wrong |
|---|---|---|---|
| 1 | Animal study | "blocking Arc eRNA in the amygdala of **control rats** led to anxiety-like behaviors" (`43b012a2fb`) | `one-job`: `WHOLE_JOB` reads "control" as a verb, so the amygdala "controls" anxiety |
| 2 | Lesion | Damage to Broca's area "**produces** symptoms like omitting functional **words**" (`d76b15d21c`) | `one-job`: "produces" is in `WHOLE_JOB`, and "words" is on the topic list. The rule never checks for damage |
| 3 | Lesion | Heat can injure the hippocampus "through **processes** like … **oxidative stress**" (`7d7d981a2f`) | `hint`: `GLOSS` takes the noun "processes" as a verb, and "oxidative stress" counts as the feeling |
| 4 | Noun read as a verb | Areas linked to "motor **control**, cognition, **emotions**, and learning" (`4bec708f09`) | `one-job`: "control" again, in a sentence that lists many jobs. `bc0e6f26f6` is the same mistake |
| 5 | Place read as a job | "the dorsal **part of** the agranular insular cortex, were more activated after **cocaine**" (`b86522a2bb`) | `hint`: `GLOSS` accepts "part of" as if it gave the area a job |
| 6 | Wrong thing described | "gene cluster (which **is associated with nicotine** dependence)" (`e545227c21`) | `hint`: the words describe a gene, but the rule never checks what they describe |
| 7 | Result word | Recording "**revealed that** these projection neurons convey **odor** signals" (`5a55996c55`) | `area-so-feeling`: any `INFER` word followed by a topic counts as a leap |
| 8 | Careful wording | Opioid receptors "**may be responsible for some of** the pleasure" (`c9c716d815`) | `one-job`: this rule never looks at `MAYBE`, and "some of" is not in `PART_OF` |
| 9 | Someone else's idea, missed | Broca's area used "as a **biological marker of** speech production" (`4f60edfc4a`) | `background` says fair: `INFER` knows "a marker of" but not "a biological marker of", and it leads to a flag only when a word for activity is also there |
| 10 | Quote, missed | A part of the hypothalamus is "**the mind's clock**" (`fcd573b1e6`) | `no-feeling` says neither: `PET_NAME` knows only "the brain's …" after words like "is" or "called", not "calls", and no topic covers body clocks. The labellers were unsure about this one |

The four patterns I was asked to check, found by word search:

| Pattern | Sentences | Flagged | False alarms | Misses in the random 150 |
|---|---|---|---|---|
| Negation | 90 | 0 | 0 | 0 (of 18 there) |
| Lesion or damage | 71 | 3 | 2 | 0 (of 7 there) |
| Animal study | 180 | 2 | 1 | 0 (of 22 there) |
| Quote marks | 36 | 0 | 0 | 1 (of 5 there) |

**Negation caused no false alarm at all.** None of the sentences with a "not" or "no" was flagged. About 7 of the 25 false alarms came from words with two meanings, such as "control", "processes" and "part of".

## Limits

- The labels are by an AI, and both labellers are the same kind of AI. They can agree and both be wrong. The first session marked 37 of the 183 as unsure, including 6 of the 13 right flags and 4 of the 5 misses.
- Only 6 sentences in the random 150 were too strong, so the share it catches is very rough. My best estimate over all 1,199 is 25%, with a range of 11% to 59%.
- This is careful writing: papers, Wikipedia and NIH pages. It has **no news stories, ads or social posts**, which is where I would expect more strong claims. These numbers do not say how the reader does there.
- More than half of the sentences come from papers, so the overall 3.2% depends on this mix.
- Pages gave up to 3 sentences each. The ranges for the 2.2% and the 25% allow for that. The others do not, and may be a little too narrow. For the 3.2% it makes almost no difference (2.2% to 4.3%).
- Wikipedia articles came from one search per area, capped at 10,000 results. The insula search had more than that.
- 70 NIH pages refused to load or were PDFs. Another 43 of the 385 pages from NIDCD (the hearing and speech institute) were never read, because the collector stopped on a dead link there and I did not add pages after the reader had run.
- At least 8 sentences are not about a brain area at all: a germ and a fern named *pallidum*, "fusiform" spores and fingers, and "ACC" the heart group. None was flagged or in the random 150.
- One NIH page is in Spanish, though the plan said English. It gave 3 sentences, one of them in the random 150. None was flagged.
- One NIH page was also on the main test's page list and should have been left out. It gave 3 sentences, none of them a main-test sentence, none flagged and none in the random 150. Without them it is 38 of 1,196, still 3.2%.
- NIH sentences are marked public domain because they are on US government sites. I did not check each page for exceptions, and the author given is the institute, not a person.

## Check it

`python3 -I open-data/real-text/analyse.py` makes `results.json`. `python3 -I open-data/real-text/recount.py` is a second script, written by another session from the plan without reading the first, and it counts the same totals again. It first worked out the 1,146 a simpler way and got 1,151, which gives the same 2.2%. The method used here was then added to it.
Sentences, links, authors and licences are in `sentences.json`. The plan is in `PLAN.md`. I froze it before collecting anything and changed it during collecting, before the reader was run. The changes are listed at its end.
The reader is the same one that was scored on the sealed 40 (public app commit 21f2052). The app's reader at the time of this test (4d91640) gives the same answer on all 1,199 sentences.
