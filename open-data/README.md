# Open data: the plan, the counts and the test

Everything behind the numbers in Blame the Amygdala, so you can read it and run it again.

## What to open first

- `docs/PREREG.md`: the plan, written before the counting. Sections 0 to 8 are the plan. Section 9 was added later and says so.
- `docs/RESULTS.md`: the results, with their limits. A few numbers were added after the first results, and each one says so or comes from `checks/soft_spots.py`.
- `data/counts.csv`: one row for each area, topic and distance.
- `eval/final_score.json`: the 40 sealed sentences, row by row. Under `rows`: the label, what my reader said, and what the simple rule said.
- `eval/open_score.json`: the same for the 40 sentences the reader was built with. That isn't a fair test.
- The reader is no longer used. The site and the extension now only look a sentence up. These tests are why.
- `real-text/ask-v1/RESULTS.md`: the test of the lookup in the app now, which asks when it isn't sure.
- `real-text/lookup-v4/RESULTS.md`: how often the old lookup, which guessed, found the right area and feeling, on 400 sentences. All four tests are in one table.
- `real-text/lookup-v2/RESULTS.md` and `real-text/lookup-v3/RESULTS.md`: two changed lookups that missed their targets. They aren't in the app.
- `real-text/lookup/RESULTS.md`: the first test.
- `real-text/v2/RESULTS.md`: the newer reader against the older one on 2,326 new real sentences. Most flags there are wrong.

In the plan and the results, "I" is Claude Code, the AI tool that wrote them.

## Run it again

You need Python 3.12 and Node. From the top folder of this repo:

```
bash open-data/run.sh
```

It installs the Python packages in `open-data/.venv`, counts, trains the model, checks that the browser model gives the same answers, runs the extra counts, and writes `docs/RESULTS.md`. Then `git diff --stat open-data` shows what changed. On my kind of computer (a Mac with an Apple chip) nothing does. On another kind, the last digits of the model may differ.

To score the 40 open sentences:

```
npm ci
npm run reader
node open-data/eval/score_reader.mjs dist/reader.mjs
```

To run the second count, written separately from the first:

```
cd open-data
.venv/bin/python checks/recount/a.py
.venv/bin/python checks/recount/b.py an
.venv/bin/python checks/recount/r.py
```

To train the model again without repeated points:

```
cd open-data
.venv/bin/python checks/no_repeats.py
```

To see if all the named areas together explain the model's lead over one area:

```
cd open-data
.venv/bin/python -W ignore checks/all_areas.py
```

They don't. On the 1,244 test studies with a point near a named area, the best single area gets 31.6%, all 42 together 32.6%, and the model 43.7%. The answer is saved in `data/all_areas.json`. I added this after the results.

The released file has 469,260 rows of points. The paper counts 418,772. Without exact repeats within a study, 418,200 rows are left, and the model scores 44.0% instead of 43.9%. The answer is saved in `data/no_repeats.json`.

## Real text

Done after the main test, to see how the reader does on ordinary text. An AI labelled every flagged sentence and a random 150 in each round, and no person has checked the labels.

| Folder | What it is | Flags | Wrong flags |
|---|---|---|---|
| `real-text/` | 1,199 sentences, the reader that got the sealed score | 38 | 25 |
| `real-text/v2/` | 2,326 other sentences, the same rules | 62 | 52 |
| `real-text/v2/` | the same 2,326, the reader in this repo now | 46 | 36 |

I changed the rules after reading the first 1,199, so those can't score the new reader. `real-text/v2/CHANGES.md` lists each change. In each folder, `PLAN.md` was written before collecting (this repo can't prove that, so you have my word for it) and lists what changed later, and `RESULTS.md` has the limits.

To count it all again from the saved answers and labels:

```
python3 -I open-data/real-text/analyse.py
python3 -I open-data/real-text/recount.py
python3 -I open-data/real-text/v2/analyse.py
```

`npm test` also runs the reader in this repo on the 2,326 sentences and checks that it gives the saved answers.

### The lookup tests

The app now asks when it isn't sure. That test is in `real-text/ask-v1/`: `PLAN.md` came before the sentences, and `RESULTS.md` has the score. The rest of this part is about the old lookup, which guessed. `real-text/lookup-v4/first-lookup-all.json` is its score on all four sets of 100: 124 right, 20 wrong, 256 with no full answer. To run it again on the 400 and check every answer against the saved ones:

```
npx esbuild src/lib/lookup.ts --bundle --format=esm --alias:@=./src --outfile=dist/lookup.mjs
node open-data/real-text/lookup-v4/first-lookup-all.mjs dist/lookup.mjs
```

Each test has its own folder. `PLAN.md` was written before collecting, `LABEL-RULES.md` is what the AI labellers were given, and `answers.json` has every answer. In tests 2 to 4, `results.json` is a changed lookup that isn't in the app, and `results-old.json` is the first lookup on the same sentences.

- `real-text/lookup/`: the first lookup, 28 right and 4 wrong.
- `real-text/lookup-v2/`: many more names, 44 right and 10 wrong. Target 50 and 5, missed.
- `real-text/lookup-v3/`: says when it can't tell, 38 right and 4 wrong. Target 40 and 4, missed.
- `real-text/lookup-v4/`: more fixes, 32 right and 14 wrong. Target 40 and 4, missed.

You can't score the changed lookups from here, because their code isn't in this repo's files any more. The results of test 3 say "the one in the app now" about a lookup I later took out. I left them as written. Commits named in the plans, like `7072e9c` and `75ddab9`, are from the private repo.

## What you can't check from here

- **That the plan came first.** The dates are in the history of a private repo. There, sections 0 to 8 were committed on Dec 23, 2026 at 7:10 AM Pacific, before the counts, and haven't changed since. This public repo can't prove that, so you have my word for it.
- **The sealed score.** The texts of those 40 sentences aren't in this folder, so you can read each row but not score it again. One of them, the iPhone line, is on the home page. The reader that was scored is an earlier version, commit `21f2052` in the public repo (the plan calls it `05049d9`, its name in the private one). Run `npm run reader` there and you get the fingerprint in `final_score.json`. Since then I changed some of the rules, so that the reader flags fewer fair sentences, and the code that writes the fairer sentence. The sealed score is for the version before that.
- **The 80 older sentences in `real-text/v2/check80.json`.** Half of them are the sealed ones, so `check80.mjs` needs a file I don't share.
- **Collecting the second round again.** `real-text/v2/collect.py` needs the first round's saved pages list, which isn't here.
- **The labels.** An AI session wrote them, and a second one agreed on 76 of 80. No person has checked them.

The plan wasn't blind either. A rough trial earlier that day had already shown which way the answer went. The plan says this too.

## What I changed for this copy

- In the plan, my name became "the student", twice, and I added a dated note at the end about the number of points. Nothing else in it changed.
- The second count and the sentence scorer now find their files inside this repo. The scorer also saves its rows for the open sentences.
- In `real-text/`, commit names are the ones in this public repo, and the commands start from its top folder. One draft of the new reader was never public, so it has no name. The three scripts that read the 40 open sentences now read `eval/open_score.json`. The sentences, answers, labels and results are exact copies.

## What I left out

| Left out | Why | Where to get it |
|---|---|---|
| The 40 sealed sentences | They are other people's words | The pages I searched are in `eval/pages.txt` |
| The key and the locked file for those 40 | They would open the sentences | Not shared. `eval/seal.mjs` shows how the 80 were split, but it needs these files to run |
| Five scratch scripts from the second count | Nothing here needs them | Not shared |
| The web pages | They belong to their publishers | Same list |
| The AAL3 brain atlas | It has its own license (GNU GPL) | [GIN, the lab that makes it](https://www.gin.cnrs.fr/en/tools/aal/) |
| The CIT168 brain atlas | It has its own license (CC BY 4.0) | [OSF](https://osf.io/jkzwp/) |

You don't need the atlases to run anything above. The area centers I took from them are in `config/areas.json`. `scripts/build_areas.py` downloads both and works the centers out again: `cd open-data && .venv/bin/python scripts/build_areas.py`.

The 40 open sentences are in `tests/unit/open40.json`, each with its link.

## Whose is what

- **NeuroQuery**, BSD-3-Clause, copyright 2019 jeromedockes. License in `raw/NEUROQUERY-LICENSE.txt`. The five data files in `raw/` are exact copies from [neuroquery_data](https://github.com/neuroquery/neuroquery_data/tree/4580f86267fb7c14ac1f601e298cbed898d79f2d). Everything in `data/`, and `eval/browser_check.json`, is built from them.
- **My code** is under the MIT License at the top of this repo. I built it with Claude Code, an AI coding tool.
- **The sentences in `real-text/`** are not mine and not under the MIT License. `sentences.json` in each folder gives the link, author and license of every one. Papers from PubMed Central and articles from Frontiers for Young Minds are [CC BY](https://creativecommons.org/licenses/by/4.0/), at the version each paper names. Wikipedia sentences are [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). NIH pages are US government work, in the public domain unless a page says otherwise. I cut single sentences out of the pages, took out many of the reference marks, and tidied the spaces. The words are the authors'.

The people behind this data haven't reviewed my work.
