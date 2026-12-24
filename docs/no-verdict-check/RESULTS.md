# Is the no-verdict version good enough for NeuroQuest?
Checked Dec 23, 2026, by a session that did not build it. App branch `no-verdict-check`, from 40e46c7.

**FALLS SHORT on one line of five, Potential Impact. The other four lines fit.**

The line names and weights come from `GIL-RULES-READ-DEC22.md`, read live on Dec 23. The Devpost page blocks scripts, so I could not read the descriptions under each line again.

## The rubric
| Line | Result | Proof | Smallest fix |
|---|---|---|---|
| Scientific Accuracy, 30 | **FITS** | The home page strikes out only what a scan can't show. Each fair sentence gives the share at the area, the share for all studies, and the share that never mention it. A nickname is called a guess. The flags that were mostly wrong are gone and reported. One false message ("It doesn't name a brain area", shown for areas the lookup doesn't know) is fixed here. | None left. A scientist's read would help. |
| Innovation, 25 | **FITS** | Starts from a news sentence, where Neurosynth and NeuroQuery start from a term or a map. The Chrome extension does it on the page. The trained model runs in the browser at /guess. The write-up credits the older tools. | None. |
| Potential Impact, 20 | **FALLS SHORT** | On 100 new real sentences the lookup gave a full answer on 32. The reader has to suspect a sentence first. The extension installs by hand from a zip. Nobody has tested whether it changes what a reader believes. | A follow-up job: add the missed words in `open-data/real-text/lookup/RESULTS.md`, then score once on 100 new sentences. |
| Research and Execution, 15 | **FITS** | A plan before the counts, 1,459 unseen studies, baselines, a second recount, failed features reported, and now a score for the lookup. | None. |
| Presentation, 10 | **FITS** | One claim fixed in one tap, a plain method page, public code, 11 cards that match the app (card 5 was retaken with the new message). | None. |

| Rule or item | Result | Proof |
|---|---|---|
| Title, description (background, motivation, methodology, findings), materials, references, link | **FITS** | Each has its own section in `story/SUBMIT-neuroquest.md`. The live link must first be this version. |
| Made during the event | **FITS** | First commits Dec 23. |
| AI use disclosed | **FITS** | "How I used AI" in the write-up. |
| No human or animal testing without permission | **FITS** | Published data only. |
| No misleading claims | **FITS** | The lookup score and its limits are now in the write-ups and on /method. |

## Ten seconds
Cold load, no cache, processor slowed 4 times, three runs each, slowest shown. Run on the Netlify preview with `ten-seconds.mjs`.

| | One tap, 375 | One tap, 1440 | Paste, 375 | Paste, 1440 |
|---|---|---|---|---|
| Slow 3G (400 kb/s, 400 ms) | **8.6 s** | 8.5 s | 8.6 s | 8.6 s |
| Slow 4G (1.6 Mb/s, 150 ms) | 2.9 s | 3.0 s | 2.6 s | 3.0 s |

The slowest is 8.625 seconds. These runs act as fast as the page allows. With time to look and scroll first, a paste on slow 4G took 6.2 s at most. It acts: the tap strikes out the claim and writes a fair sentence to copy.

**Bug found and fixed:** on slow 3G, a paste sent before the page's code had loaded was lost, in 3 of 3 runs at both widths. The page now keeps it and answers when the code arrives.

## The lookup
28 right, 4 wrong, 68 with no full answer, of 100. See `open-data/real-text/lookup/RESULTS.md`. AI made the labels, and no person has checked them.
