# How often does the reader flag a sentence it shouldn't, on real text?
Plan frozen Dec 23, 2026, before any sentence was collected for it and before the reader was run on any of them.
**This work was done after the main test.** The sealed 40 sentences and their score (29 of 40) are not touched, reopened or replaced. The reader's rules are not changed, whatever comes out.

## What was already measured (not repeated)
On the 40 sealed sentences the reader caught 8 of 13 too strong ones and wrongly flagged 3 of the other 27. Those 40 were picked to fill three groups, so they can't say how often a flag appears in ordinary text. This does.

## The reader
The one scored on the sealed set: app commit 21f2052, bundle sha256 e80b12c1f4f3efc8c5836e2d3bb969601db2ef923d9f55796979e41b6e81b3c3. The app's current bundle (4d91640, f33033e7…) is run too, and any different answer is reported.

## The sentences
At least 1,000. A sentence counts if it holds one of the area names in `config/areas.json`, has 5 to 60 words and ends like a sentence. At most 3 from one page, picked by a hash of the sentence. No repeats. Any sentence whose id is among the 80 of the main test is dropped, and so is any page listed in `eval/pages.txt`.

| Source | Licence | How pages are picked |
|---|---|---|
| PubMed Central research articles | CC BY only, checked in the article file | 40 days drawn at random from 2015 to 2025. Every open-access CC BY article first published that day whose abstract names one of 20 common areas goes into a pool. The first 220 by hash are read: abstract and body, no captions, tables or reference lists |
| English Wikipedia | CC BY-SA 4.0 | Every article the search finds for each area name goes into a pool. The first 260 by hash are read. Pages that never say brain, cortex or neuro are dropped (insula is also a Roman building) |
| NIH pages (NIDA, NICHD, NIAAA, NIDCD, NIH intramural blog and Catalyst) | US government work, public domain unless a page says otherwise | From each site's own sitemap, English pages that are news, health topics, blog or publications. Staff, grant, meeting and "in the news" pages are left out. Read in hash order, up to 700 per site |

Only the sentence, its link, the page title and the licence are saved. Whole pages are not kept.

## What counts as a false alarm
- **Flagged** = the reader answers "too strong".
- **False alarm** = flagged, but the sentence is not "too strong" by the rules in `docs/PREREG.md`, section 6. Fair and neither both count as "not too strong".
- **Miss** = too strong by those rules, but the reader says anything else.
- A sentence that reports someone else's claim is labelled by the claim itself, as in the main test, unless the sentence itself rejects the claim. These are marked, and the numbers are also given without them.

## The labels
A random 150 of all the sentences are labelled. Precision from 150 would rest on a handful of flags, so up to 150 more flagged sentences (all of them if there are fewer) are mixed in, in random order. Two fresh AI sessions label the mixed file on their own. They get the rules and the bare sentences. They don't get the source, the reader, its answers, or the fact that some were added because they were flagged. The first session's labels are the ones used. Agreement with the second is reported. **An AI makes the labels. No person has checked them.**

## What is reported
1. Share flagged: all, by source, by area (areas with 20 or more sentences; a sentence naming two areas counts in both). 95% Wilson ranges. For the total, also a range that resamples whole pages, because sentences from one page are alike.
2. **Headline:** of the sentences that are not too strong, the share the reader flags. False alarms come from the labelled flags. The number of sentences that are not too strong comes from the random 150.
3. Precision (labelled flags that are really too strong), and misses in the random 150.
4. The 10 worst mistakes by pattern, with the rule in the reader behind each.
5. A second script, written apart from the first, recounts the totals.

## Changes, all made before the reader was run on any sentence (Dec 23, 2026)
- Wikipedia: 800 pages by hash, not 260. Most hits for "insula" and "insular" are Latin names and islands, so more than half the pages dropped out and 1,000 sentences were in doubt. The order stayed the same.
- Wikipedia is searched once per area (all its names together), not once per name. The search shows at most 10,000 pages, so some of the 14,708 hits for the insula were never in the pool.
- NIH: 138 NIDA pages failed to load the first time and were read again. A few pages that forward to nih.gov, which refuses scripts, or to a PDF are counted as skipped.
