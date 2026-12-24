# What changed in the reader (v2), and why
The new version is the reader in this repo, `src/lib/reader/`. Only the causes listed in `../RESULTS.md` were touched. The 1,199 sentences there were read while fixing, so they are **practice data** now and can't score this version.

| Change | Why |
|---|---|
| "Involved in" is never a hint on its own. | My labelling rules (`docs/PREREG.md`, section 6) say "involved in" is fair: the area is one part of it. The reader disagreed with my own rules. |
| "Associated with" and "linked to" are a hint only when they sit beside the area as its label ("the insula, which is associated with disgust, flared up"), the label is a feeling or memory or attention, and the sentence names no other feeling or task before it. | "Activity was linked to learning" reports a finding. The label form still pushes the reader to the leap, and it is the form of the iPhone claim on the front page. A thing people were only shown (a picture, a song, food) doesn't count as a tested task. |
| "Mainly", "primarily" and the like before those words keep the hint. | That gives the area one chief job, not a part in it. |
| "Control" is not a verb in "control rats", "control group", "motor control", "compared with controls" and similar. | "The amygdala of control rats" was read as "the amygdala controls". "Motor control" was the same mistake. |
| "Part of", "area of" and "region of" followed by "the", "a", "our" and similar are a place, not a job. | "The dorsal part of the insular cortex" was read as if it gave a job. |
| "Oxidative stress" is not a feeling. | It is chemistry inside cells. |

A code review of the first version, on made-up sentences, led to these repairs before any test: the label check now allows longer wording ("which has long been", "which previous studies have", "a small region", a label after the verb or between hyphens); "the part of the brain that ..." is a job again; "control children's fear" is a verb again; and an "involved in" aside no longer gets the reason "the feeling came first".

Left as they are: "Seeing their loved one's phone lit up the insula, a region associated with disgust" is now called fair, because a feeling word comes before the area. The old reader flagged it.

Known causes left alone, because they were not on the list: damage sentences ("damage produces symptoms"), "processes" as a noun, "revealed that", "thus", words that describe a gene or a cell, and "may be responsible for some of". The rule still flags some fair asides, such as "stingy offers activated the insula, a region associated with disgust".

On the practice sentences: 25 wrong flags became 15, and 13 right flags stayed 13. **That is not a score.** The rules were changed by looking at them.
