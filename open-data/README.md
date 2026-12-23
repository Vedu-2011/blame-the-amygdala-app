# Open data: the plan, the counts and the test

Everything behind the numbers in Blame the Amygdala, so you can read it and run it again.

## What to open first

- `docs/PREREG.md`: the plan I set before counting. Sections 0 to 8 are the plan. Section 9 was added later and says so.
- `docs/RESULTS.md`: every result, with its limits.
- `data/counts.csv`: one row for each area, topic and distance.
- `eval/final_score.json`: the 40 sealed sentences, row by row. Under `rows`: the label, what my reader said, and what the simple rule said.
- `eval/open_score.json`: the same for the 40 sentences the reader was built with. That isn't a fair test.

## Run it again

You need Python 3.12 and Node. From the top folder of this repo:

```
bash open-data/run.sh
```

It installs the Python packages in `open-data/.venv`, counts, trains the model, checks that the browser model gives the same answers, and writes `docs/RESULTS.md`. Then `git diff --stat open-data` shows what changed. On my kind of computer (a Mac with an Apple chip) nothing does. On another kind, the last digits of the model may differ.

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

## What you can't check from here

- **That the plan came first.** The dates are in the history of a private repo. There, sections 0 to 8 were committed on Dec 23, 2026 at 7:10 AM Pacific, before the counts, and haven't changed since. This public repo can't prove that, so you have my word for it.
- **The sealed score.** The texts of those 40 sentences aren't here, so you can read each row but not score it again. The reader that was scored is an earlier version. Its rules for reading a sentence are the same today. Only the code that writes the fairer sentence changed, so its fingerprint (`reader_sha256`) is different now.
- **The labels.** An AI session wrote them, and a second one agreed on 76 of 80. No person has checked them.

The plan wasn't blind either. A rough trial earlier that day had already shown which way the answer went. The plan says this too.

## What I changed for this copy

- In the plan, my name became "the student", twice. Nothing else in it changed.
- The second count and the sentence scorer now find their files inside this repo. The scorer also saves its rows for the open sentences.

## What I left out

| Left out | Why | Where to get it |
|---|---|---|
| The 40 sealed sentences | They are other people's words | The pages I searched are in `eval/pages.txt` |
| The web pages | They belong to their publishers | Same list |
| The AAL3 brain atlas | It has its own license | [GIN, the lab that makes it](https://www.gin.cnrs.fr/en/tools/aal/) |
| The CIT168 brain atlas | It has its own license (CC BY 4.0) | [OSF](https://osf.io/jkzwp/) |

You don't need the atlases to run anything above. The area centers I took from them are in `config/areas.json`. `scripts/build_areas.py` downloads both and works the centers out again: `cd open-data && .venv/bin/python scripts/build_areas.py`.

The 40 open sentences are in `tests/unit/open40.json`, each with its link.

## Whose is what

- **NeuroQuery**, BSD-3-Clause, copyright 2019 jeromedockes. License in `raw/NEUROQUERY-LICENSE.txt`. The five data files in `raw/` are exact copies from [neuroquery_data](https://github.com/neuroquery/neuroquery_data/tree/4580f86267fb7c14ac1f601e298cbed898d79f2d). Everything in `data/`, and `eval/browser_check.json`, is built from them.
- **My code** is under the MIT License at the top of this repo. I built it with Claude Code, an AI coding tool.

The people behind this data haven't reviewed my work.
