# Does the fixed reader make fewer wrong flags on new real sentences?
Frozen Dec 23, 2026, after the reader was changed and before any new sentence was collected. **Done after the main test.** The sealed 40 and their score (29 of 40) stay as they are.

## The two readers
- **Old:** the app's reader at 4d91640, sha256 f33033e7fd5225ee910b8bdca135bb59a8232a87557ed4a3fed894898f1cee0f.
- **New:** a first draft that isn't in this repo, sha256 d1114d48b631902d6295b5f33c8ae835ce306c38f96446c5c12b4843bf40ff47. Not changed again after this point, whatever comes out.

## The new sentences
At least 1,000, aiming for about 2,000 so there are enough flags to compare. Same way of picking as `../PLAN.md` (area name, 5 to 60 words, at most 3 a page, by hash). Any page read last time is left out, whether or not it gave a sentence, and so is any page or sentence of the main test and any sentence among the 1,199.

| Source | What is new |
|---|---|
| PubMed Central, CC BY only | 60 other days drawn at random from 2015 to 2025, first 500 articles by hash |
| English Wikipedia, CC BY-SA 4.0 | The next 1,600 pages in last time's order |
| NIH (NICHD and the NIH intramural blog and Catalyst) | The next 700 pages of each in last time's order. The other three NIH sites were used up. Spanish pages are dropped |

## The labels
Both readers run on everything, and their answers go to a file that is not opened. **Every sentence that either reader flags** is mixed with a **random 150** of all the sentences. Two fresh AI sessions label the mixed list on their own, by the rules in `docs/PREREG.md`, section 6. They get the bare sentences only: no source, no reader, no answers, and not told that some were flagged. The first session's labels are the ones used. Labels are committed before anything is scored. **An AI makes the labels. No person has checked them.**

## What is reported
1. Old and new: flags, wrong flags, right flags, with 95% Wilson ranges for the share of flags that are wrong and the share of all sentences wrongly flagged.
2. New minus old for wrong flags and for right flags, with a 95% range from resampling whole pages 4,000 times.
3. Misses in the random 150 for both. Because every flag is labelled, the change in right flags is exact for all the sentences, even though the total number of misses is only an estimate.
4. The same with the second session's labels, and the agreement between the two.
5. By source.
6. The 80 older sentences, old against new. Both halves have been seen or scored before, so this only checks that nothing got worse. It is **not a new blind score**.

## Ship or do not ship
Ship only if all four hold:
- wrong flags drop, and the whole 95% range of the drop is on the right side of zero;
- the new reader has at least as many right flags as the old one;
- on the 80 older sentences it catches no fewer too-strong ones and makes no more wrong flags;
- every example on the home, guess and extension pages gets the same answer as today.
If one fails, the answer is do not ship. A result that depends on which session's labels are used is said plainly.

## Changes to this plan
**Dec 23, before either reader had run on any new sentence and before anyone had read one.** Pages were still being collected.
1. **The new reader is now the one in this repo, sha256 365805368c4da82f0cf4d99615670cf34f9a55dda3c6fba2490cb3aee9e63f3c.** It replaces the first draft. A code review, using made-up sentences only, found that the first draft let common label wordings through, such as "which has long been associated with disgust" and "the part of the brain that makes you feel fear". Those are caught again. The review had no access to the new sentences. The rule above still holds from here: not changed again, whatever comes out.
2. Wikipedia pages are read more slowly than first set, because the site asked for it (HTTP 429).
