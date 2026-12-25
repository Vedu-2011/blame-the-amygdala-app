# Blame the Amygdala

Paste a sentence that blames one brain area for a feeling. It shows what share of the published brain-scan studies with a result there mention that feeling, next to the share of all 13,459 studies, and gives you a fair sentence to copy.

"The amygdala lit up, so they were afraid" reads a scan backwards. Scientists call that reverse inference. A study near the amygdala mentions fear, threat or anxiety 23% of the time, against 8.8% of all studies. So it's a real clue, and 77% never mention it. Every fair sentence gives both halves.

It doesn't say whether your sentence is right. I tried automatic flags, most were wrong, so I took them out.

## What's here

- **Home:** look up a famous 2011 claim, and the area it names lights up on a brain. Then look up your own. It shows the area and feeling it read, with a button to change each. If it isn't sure, it asks before it shows a number.
- **Guess the study:** a real study's points light up. You guess the topic, then a trained model guesses, in your browser.
- **Chrome extension:** click it, then select a sentence about the brain. A note shows what it read, asks if it isn't sure, then shows the counts and the fair sentence. It marks nothing by itself.
- **/method:** how it counts, how it looks up a sentence, the flags I took out, the test results, and the limits.

No language model, no API key, no account. What you paste stays in your browser. The privacy page (`/privacy/`) says what the host sees and what the extension reads.

## Results

| Test | Score | Compared with |
|---|---|---|
| Topic model, 1,459 unseen studies | 43.9% right | 19.7% for always saying "memory" |
| Topic model, the 1,244 of them with a point near a named area | 43.7% right | 31.6% from the best single area |
| Sentence lookup that asks, 100 new sentences | 36 right in 2 taps or fewer, 0 wrong without asking | 22 right and 5 wrong for the old lookup, which guessed |
| The old lookup, which guessed, 400 other sentences | 124 right, 20 wrong, 256 no full answer | nothing |
| Automatic flags (taken out), first version, 40 sealed sentences, scored once | 29 right | 17 for flagging any sentence with an area and a feeling |

The study file lists some points more than once. I took out the exact repeats within each study and trained again: 44.0%, against 43.9%.

The 42 named areas put together reach only 32.6% on those 1,244 studies, so the model's lead isn't just from using many areas at once. Only 15% of the points in the 1,459 test studies fall inside an area I count. I ran this check after the results: [`open-data/checks/all_areas.py`](open-data/checks/all_areas.py).

The topic model was trained and tested only on studies that mention exactly one of its eight topics. Real studies are often messier.

### The lookup

It shows the area and the feeling it read. If it isn't sure of one, it asks, and shows no number until both are settled.

- A nickname like "reward center" always gets asked about the area. It asks for the feeling too, unless the sentence says nothing more than that it lit up, or names the same feeling again in plain words.
- Some names mean an exact spot away from where I count, like the fusiform face area. For those it says it has no count, and offers the wider area nearby.

**It never showed a wrong number without asking, and it still missed its target.** On 100 new sentences: 36 right in 2 taps or fewer, 0 wrong without asking. The target, set first, was at least 60 right and at most 2 wrong. The 95% ranges are 27% to 46% right and 0% to 4% wrong.

- For 62 of the 100 there was nothing right to tap, because the two labellers shared no area and feeling that I count. Most name no exact area, or one too big for a single count.
- For the other 38, 36 took 2 taps or fewer and 2 took 3.
- It settled both halves by itself on only 5 of the 100, so the 0 comes mostly from asking.
- The old lookup got 22 right and 5 wrong on the same 100, and had no full answer for 73.
- I changed the lookup a little after this test (nicknames and exact spots). I ran the new one on the same 100 and every result was the same. That only checks nothing broke. It isn't a new score.

No person took this test. A script tapped the choices that two AI labellers both accepted, so it shows what the page makes possible, not what people will do. Details: [`open-data/real-text/ask-v1/RESULTS.md`](open-data/real-text/ask-v1/RESULTS.md).

#### Before, it guessed

The old lookup picked an area and a feeling by itself. On 400 new sentences it was right on 124, wrong on 20, and had no full answer for 256. The 95% ranges are 27% to 36% right, 3% to 8% wrong and 59% to 69% no full answer.

I tried three times to make it answer more. Each version was tested once, on 100 new sentences, with the target set first. The first lookup ran on the same sentences.

| Test | Lookup | Right | Wrong | Shows more than one | No full answer | Target | First lookup, same sentences |
|---|---|---|---|---|---|---|---|
| 1 | the first one | 28 | 4 | - | 68 | none set | - |
| 2 | many more names | 44 | 10 | - | 46 | 50 right, 5 wrong at most: missed | 34 right, 4 wrong |
| 3 | says when it can't tell | 38 | 4 | 8 | 50 | 40 right, 4 wrong at most: missed | 34 right, 4 wrong |
| 4 | more fixes | 32 | 14 | 3 | 51 | 40 right, 4 wrong at most: missed | 28 right, 8 wrong |

The third version did a little better than the first, but two AI sessions that tried to break it then found confident wrong answers, so I fixed those and tested again. The fourth got more right but also more wrong, so I put the first lookup back, and then built the one that asks. Afterwards I ran the third version on the test 4 sentences too: 32 right and 16 wrong, no better. A wrong answer is worse here than no answer. The 400 is the first lookup on all four sets, and I decided to add them up after test 4.

The sentences tie a place in the brain to a feeling or ability, and come from children's articles, paper summaries and Wikipedia, not news. An AI chose and labelled them, and no person has checked them. Details: [`open-data/real-text/lookup-v4/RESULTS.md`](open-data/real-text/lookup-v4/RESULTS.md).

### The flags I took out

An earlier version read each sentence and flagged the ones it thought went too far. These are its tests. The site and the extension no longer use it. The code stays in `src/lib/reader/` so the tests can be run again.

The simple check caught 9 of the 13 sentences that were too strong, and the reader caught 8. But the simple check wrongly flagged 19 others, against 3, and it can never answer "fair".

Forty sentences is a small test, and an AI wrote the labels. One of the 40 was the home page claim, which the reader had already seen. Without it: 28 and 16 of 39. On the 40 sentences the rules were built with, the reader gets 39, which isn't a fair score.

So there are two 39s: 39 right out of the 40 it was built with, and the 40 sealed sentences minus the home page claim.

After that test I changed some rules, because the reader flagged too many fair sentences in real text. The 29 of 40 belongs to the version before the change. I later ran the new reader on the same 40, only to check that nothing got worse. It got 30, but that isn't a blind score.

**On new real text, 36 of the 46 flags were wrong.** I ran both versions on 2,326 new sentences from papers, Wikipedia and NIH pages. Before the change it was 62 flags and 52 wrong. Right flags stayed at 10. An AI labelled every flagged sentence and a random 150, and no person has checked the labels. The sentences, labels and scripts are in [`open-data/real-text/`](open-data/README.md#real-text).

**A later version was right on 39 of 41 checked flags, and I still left it out.** It ran on 4,487 new pages, mostly web posts. All 41 flags were nicknames like "the brain's fear center", it never met "it lit up, so they were afraid", and by a rough estimate it catches about 1 in 20 of the sentences that go too far. AI made those labels too. Its code and files aren't in this version.

## Run it

You need Node 22.12 or newer (but not 23).

```
npm ci
npx playwright install chromium   # a test browser, which also draws the extension's icons
npm run ext                       # builds the extension and its zip
npm run build                     # writes the site to out/
npm start                         # http://127.0.0.1:3180
```

`npm start` keeps running, so open a second terminal in the same folder for the tests:

```
npm test         # lookup, counts, the old flags, and the model on all 80 studies
npm run e2e      # the site and the extension in the test browser
```

If port 3180 is taken, put `PORT=3181` in front of `npm start` and `npm run e2e`.

The plan, the counting and training scripts, and the row-by-row sentence scores are in [`open-data/`](open-data/README.md), with how to run them again. `npm run data` copies the numbers from there into the app. The copies are already here, so you can skip it.

## Sources

Study data: [NeuroQuery](https://github.com/neuroquery/neuroquery_data) by Jérôme Dockès and colleagues, BSD-3-Clause ([paper](https://elifesciences.org/articles/53385)). The license is in `public/data/NEUROQUERY-LICENSE.txt`. The idea of counting backwards from area to topic comes from [Poldrack, 2006](https://doi.org/10.1016/j.tics.2005.12.004) and [Neurosynth](https://doi.org/10.1038/nmeth.1635). The rest are on /method. None of them reviewed this.

## License

My code is under the [MIT License](LICENSE).

The study data isn't mine. It comes from NeuroQuery and stays under its own BSD-3-Clause license, copyright 2019 jeromedockes. These files hold it or are built from it:

- `public/data/studies.json`: study titles and points
- `public/brain.bin`: the reported points drawn where an area lights up
- `src/data/counts.json`: counts I made from it. The extension and `public/extension-page.js` carry a copy.
- `public/data/model.json`: the model I trained on it
- `open-data/raw/`, `open-data/data/` and `open-data/eval/browser_check.json`: the data files I used, and what I made from them

The extension zip holds both license texts. The 40 sentences in `tests/unit/open40.json` are short quotes from public web pages, each with its link. They belong to their authors, not to me. The sentences in `open-data/real-text/` are quotes too, each with its link, author and license: CC BY for papers and CC BY-SA 4.0 for Wikipedia. NIH pages are public domain unless a page says otherwise.

The brain pictures in `public/brain/` are drawn from the ICBM 152 2009a average brain, from the Montreal Neurological Institute, McGill University. Its copyright notice is in `public/brain/ICBM152-LICENSE.txt`, and `scripts/brain/render.py` draws them.

The fonts, Epilogue and Literata, are under the SIL Open Font License. The papers and atlases behind the area centers are credited on /method.

## How AI was used

I built this with Claude Code, an AI coding tool. It wrote the code, ran the counts and labelled the test sentences. The trained model is a small classifier that runs in the browser.

About published, group-level studies only. Not health advice.
