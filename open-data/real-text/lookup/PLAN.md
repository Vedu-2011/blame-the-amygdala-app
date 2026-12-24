# Does the lookup pick the right brain area and the right feeling?
Frozen Dec 23, 2026, before any sentence was collected and before the lookup was run on any of them. Written by Claude Code, in a session that did not build this version of the app.

## What is tested
The lookup in the no-verdict app at commit 40e46c7: `src/lib/lookup.ts` and the word lists it uses, bundled with esbuild, sha256 6692f11da4f5c0f9ab38c8307ed027fec747dc4ed6b804b971a1387de13ef0b7. If a later commit in this job changes those files, the test still runs on 40e46c7 and that is said. Nothing in the lookup is changed because of what this test finds.

The answer tested is **the first one the app shows** for a sentence: one brain area and one feeling or ability. The page can show up to four. Later ones are reported apart.

## The 100 sentences
New text, openly licensed, not used in any earlier test. One sentence a page.

| Source | Licence | Sentences | Which pages |
|---|---|---|---|
| Frontiers for Young Minds, articles written for children | CC BY, checked on each page | 40 | Every English article in the site's own sitemap, in hash order |
| eLife digests and PLOS author summaries, the plain-words part of a paper | CC BY only, checked in the article file | 40 | Papers whose abstract names a brain place, in hash order |
| English Wikipedia | CC BY-SA 4.0 | 20 | Pages a search finds for 16 brain-place words, in hash order |

NIH news sites were tried first. They refuse scripts, so they are left out.

**The frame.** A sentence is kept if it has 5 to 60 words and names some place in the brain. The word list for that (`PLACE` in `collect.py`) is wider than the app's own list on purpose. It holds places the app has no counts for (cortex, lobe, brainstem, "brain region") and nicknames ("reward center"). If the app's list were used, the app could never miss an area.

**The screen.** The app is for sentences that tie a brain place to a feeling or ability, and most sentences about the brain don't. So one fresh AI session reads the bare sentences in random order and says yes or no: does this sentence tie a place in the brain to a feeling, sense, thought, ability or behaviour? The first yes sentences by hash fill each source's number. If one runs short, more pages are read in the same order. The screener doesn't know about the app or its lists. So the score is about sentences **of that kind**, not about any sentence with a brain word.

## The labels
Two fresh AI sessions, apart from each other. They get `LABEL-RULES.md`, the names of the app's 45 areas and its topics (not its word lists; one topic, "other people", is one the lookup never gives), and the bare sentences. No source, no lookup answer, and no mention of what is tested. Labels are committed before the lookup is run. **AI makes the labels. No person has checked them.** They are the same kind of model that wrote the lookup.

## The score
For each sentence, one of three:
- **Right:** the first answer has an area and a feeling, and both are among those the label accepts.
- **Wrong:** it has an area and a feeling, and at least one of them isn't.
- **No answer:** it gives no pair. Either no area to count, or an area with no feeling.

**The main score accepts an answer only when both sessions' labels accept it.** Reported with 95% Wilson ranges, out of 100. Also reported:
1. Right as a share of the times it gave an answer.
2. Wrong ones split: area wrong, feeling wrong, both.
3. No answers split: both labels say there is nothing the app could count, or something was missed.
4. How many wrong or missed ones have the right pair further down the page.
5. By source, each session's labels alone, either session accepting, and how often the sessions agree.

There is no pass mark. The number goes on the method page and in both write-ups, good or bad. **Scored once.** `score.mjs` won't write over a result.

## Notes added while it ran, before any score
- Dec 23, 10:08 PM PT. The first 78 children's-article sentences gave 31 yes, and 40 were needed. As planned, more pages were read in the same order: 542 in all, 115 sentences. The new 37 sentences were screened by a second fresh AI session with the same question. It didn't see the first answers.
- After 350 children's pages, `collect.py` was changed to read three pages at a time. That changes the speed, not which pages or sentences are picked.
