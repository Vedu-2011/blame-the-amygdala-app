# Results
Written by `scripts/results.py` from the result files. The rules were fixed in [PREREG.md](PREREG.md) before any of this was run. Ranges in brackets are 95% intervals.

## 1. The headline
**Of 1,580 brain-scan studies that reported a point within 8 mm of the center of the amygdala, 76.5% never mention fear, threat or anxiety in the title or abstract.** Only 371 do. At 6, 10 and 12 mm the answer stays between 75.3% and 81.5%.

**The other half, which has to be shown with it:** those words are 2.67 times as common in amygdala studies as in all studies (23.5% against 8.8%). The link is real. But these counts don't support reading a feeling from a lit-up amygdala.

**Fear or emotion (added after the results, `checks/soft_spots.py`):** of the 1,209 amygdala studies that never mention fear, threat or anxiety, 416 do mention an emotion word. Count either one and it is 787 of 1,580 (49.8%), against 22.9% of all studies (3,080).

Going the other way, the amygdala was lit in 31.4% of the 1,183 studies that mention those words, against 11.7% of all studies.

| Claim | Studies with the area lit | Also mention it | Share | Share of all studies | Times as common | Times as common at 6, 10, 12 mm |
|---|---|---|---|---|---|---|
| Amygdala: fear, threat or anxiety | 1,580 | 371 | 23.5% (21.5% to 25.6%) | 8.8% | 2.67 | 2.81, 2.36, 2.11 |
| Amygdala: fear or threat only | 1,580 | 257 | 16.3% (14.5% to 18.2%) | 5.3% | 3.06 | 3.25, 2.70, 2.39 |
| Insula: love | 2,916 | 28 | 1.0% (0.7% to 1.4%) | 0.8% | 1.19 | 1.31, 1.34, 1.25 |
| Front insula: love | 2,228 | 23 | 1.0% (0.7% to 1.5%) | 0.8% | 1.27 | 1.55, 1.42, 1.31 |
| Hippocampus: memory | 1,138 | 403 | 35.4% (32.7% to 38.2%) | 20.1% | 1.77 | 1.93, 1.64, 1.49 |
| Nucleus accumbens: reward | 1,008 | 296 | 29.4% (26.6% to 32.3%) | 7.5% | 3.91 | 4.47, 3.18, 2.69 |
| Broca's area: language | 1,743 | 719 | 41.3% (39.0% to 43.6%) | 19.9% | 2.07 | 2.29, 1.86, 1.71 |
| Fusiform gyrus: faces | 915 | 160 | 17.5% (15.2% to 20.1%) | 9.7% | 1.80 | 1.75, 1.73, 1.72 |

Insula and love rests on 28 studies, and its range includes the share for all studies, so at 8 mm we can't say love is more common there. At 10 mm it is 48 of 4,409, just above the usual share. At any distance about 99% of these studies never mention love. The insula is lit in 21.7% of all studies at 8 mm and 32.8% at 10 mm.

"Mention" means the words appear in the study's title or abstract. It does not mean the study is about that topic.

## 2. The trained model
It gets a study's points and nothing else, and names one of eight topics. Trained on 4,428 studies. Scored on 1,459 studies it had never seen. The settings were fixed before that score, and running `run.sh` again repeats the same score.

**Added after the results (`checks/no_repeats.py`):** 51,060 rows in the released file repeat a point already listed for the same study. Without them, a newly trained model scores 44.0% on the same studies (642 right, against 641). The table below is the first score.

| | All 1,459 test studies | The 1,244 with a point near a named area |
|---|---|---|
| **The model** | **43.9% (41.4% to 46.5%)** | **43.7% (40.9% to 46.5%)** |
| Always say "memory" | 19.7% (17.7% to 21.9%) | 18.5% (16.3% to 20.7%) |
| One area, the best one | | 31.6% (29.0% to 34.2%) |
| One area, average | | 27.2% (25.3% to 29.1%) |

The model beats the most common topic by 24.2 points (21.3 to 27.1), the best single area by 12.1 points (9.2 to 15.0), and the average single area by 16.5 points (14.0 to 19.0). All three ranges are above zero, which was the win rule.

**It is still wrong more often than right.** This model often can't tell the topic even from a study's whole pattern of points, and one area alone does worse. Its first two guesses include the right one 59.7% of the time.

| Topic | Right | Of | Share |
|---|---|---|---|
| fear | 19 | 116 | 16.4% |
| pain | 11 | 73 | 15.1% |
| reward | 34 | 125 | 27.2% |
| memory | 193 | 288 | 67.0% |
| language | 143 | 258 | 55.4% |
| movement | 128 | 218 | 58.7% |
| vision | 96 | 242 | 39.7% |
| social | 17 | 139 | 12.2% |

The average over the eight topics is 36.5%. The model is weak on fear, pain and social, and leans towards memory: it gave that answer for 542 of the 1,459. Leave out the 288 memory studies and it gets 448 of 1,171 (38.3%), against 22.0% for always saying "language" (added after the results, `checks/soft_spots.py`). In the training studies, "fear" is the best single guess for a lit amygdala, and it is right for only 20.6% of them.

The browser version gives the same answer as the Python one on all 3,373 held-out studies (`node eval/check_browser_model.mjs`). In the 80 studies of the guessing game, drawn at random from held-out studies with 3 to 60 points, the model gets 37 right.

Settings were picked by cross-validation inside the training studies. A first round tried penalties from 0.03 to 1 and picked the edge, so a second round tried 0.001 to 1. It picked the same setting. I also started a run with a finer grid, saw that PREREG doesn't allow it, and stopped it before it gave any result.

## 3. The sentence test
80 real sentences from 46 public pages, each with its link: 27 too strong, 27 fair, 26 neither. The labels were made by an AI session before any reader was run on them. A second AI session labelled them without seeing the first labels and agreed on 76 of 80 (kappa 0.925). **No expert and no person has checked the labels.** The two labellers are the same kind of AI, so their agreement says less than two people agreeing would. PREREG has no rule for a sentence that reports someone else's claim; I labelled the claim itself, so two of the open "too strong" sentences come from writers who are criticizing it.

Sentences were taken in hash order, at most the first three from a page. I skipped 15 that were not statements: headings, questions, titles of papers, a menu line, a sentence stuck to a footnote, and one repeat of a press release. The "too strong" group needed the whole pool to fill, and the other two filled early, so the mix is not the mix you'd meet in the news.

**Final score on the 40 sealed sentences, run once:** the reader gets 29 of 40 right (57.2% to 83.9%). The simple rule, "flag any sentence naming an area and a feeling", gets 17 of 40. That rule never says "fair", so it can't get those right. The difference is 30.0 points (12.5 to 47.5), so by the rule fixed in advance this is a win.
Too strong sentences: caught 8, missed 5, and 3 wrong flags (simple rule: 9, 4 and 19). "Can't tell": 1. Counting only "too strong" against the rest, which is a fairer match, the reader gets 32 of 40 and the simple rule 17: a difference of 37.5 points (20.0 to 55.0). This last comparison was added after a review and before the sealed score. With 40 sentences the range is wide.

One of the 40, the well-known "love your iPhone" line, was not new to the reader: the app's builder had picked it independently as the home-page example and a test. I found this before scoring. On the other 39, the reader gets 28 right and the simple rule 16.

By label: on the 14 fair sentences the reader gets 12 and the simple rule 0. On the other 26, the ones the rule could get right, they tie: 17 each.

## 4. Checked by a second session
A separate AI session recounted everything from the raw files with its own code (`checks/recount/`). All 8,280 count cells matched. So did the model's score, the baselines, the ranges and the score for each topic. It also retrained on the training studies alone and got the same answers. It is an AI check, not an expert's. It did not check the area centers against the atlas, the settings search, or the sentence labels.

It found two small overlaps between training and test. One paper and its reprint fall on different sides of the split, but neither one is used in the score. And 6 of the 1,459 test studies list exactly the same points as a training study, too few to change the result.

## 5. Limits
- **Researchers choose what to study.** These are shares of published studies, not of what brains do. If fear studies are popular, fear looks more tied to the amygdala than it is, and the other way round.
- A study that mentions no fear word may still have used fearful pictures and called them something else, such as "negative" or "emotional". 674 of the 1,580 amygdala studies mention an emotion word.
- Only titles and abstracts were counted, and only words in the NeuroQuery word list.
- Points were pulled out of papers by software, so some are wrong. Some studies report where activity went down.
- Each area is one or a few center spots, taken from an atlas. Some big areas are poorly covered: the motor cortex spot sits near its front edge, and the fusiform spot is not the exact spot known as the fusiform face area. I didn't move them after seeing results.
- Some names mean an exact spot that is away from my centers, such as the fusiform face area, the primary motor cortex and the intraparietal sulcus. The app used to answer them with the wider area's count. Since Dec 24, 2026 it says it has no count for them (`no_count` in `config/areas.json`). No count changed.
- There are 2,070 area and topic pairs. With that many, some look different by luck. The amygdala and fear pair was chosen in advance.
- Studies that report more points light up more areas.
- The data is NeuroQuery's 13,459 studies. It is an archived release, so it holds no recent papers.
- The model isn't told how many points a study has, but its map gives that away to some degree.
- The model saw only studies that mention exactly one of the eight topics. Real studies are messier.
- This was not blind to the direction: a rough trial earlier the same day had already shown it (see PREREG.md).
- Nothing here is about any one person's brain, and it is not health advice.

Data: NeuroQuery (BSD-3-Clause, `raw/NEUROQUERY-LICENSE.txt`).
