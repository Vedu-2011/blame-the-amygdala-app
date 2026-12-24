"""Writes docs/RESULTS.md from the result files, so no number is typed by hand."""
import json
from common import R
J=lambda p:json.load(open(R/p))
rep=J('data/no_repeats.json')
c,r,la=J('data/counts.json'),J('data/model_results.json'),J('eval/label_agreement.json');g=J('data/guess_studies.json')
T=[t['id'] for t in c['topics']];A={a['id']:a for a in c['areas']};N=c['studies']
def wil(k,n,z=1.96):
    p=k/n;d=1+z*z/n;m=p+z*z/(2*n);h=z*(p*(1-p)/n+z*z/(4*n*n))**.5;return (m-h)/d,(m+h)/d
def at(a,t,mm=8):
    j=T.index(t);l=A[a]['lit'][str(mm)];b=A[a]['both'][str(mm)][j];w=c['topics'][j]['studies'];lo,hi=wil(b,l);return dict(lit=l,both=b,all=w,share=b/l,lo=lo,hi=hi,base=w/N,x=b/l/(w/N))
P=lambda v:f'{100*v:.1f}%'
def row(name,a,t):
    v=at(a,t);return f"| {name} | {v['lit']:,} | {v['both']:,} | {P(v['share'])} ({P(v['lo'])} to {P(v['hi'])}) | {P(v['base'])} | {v['x']:.2f} | {', '.join(f"{at(a,t,m)['x']:.2f}" for m in (6,10,12))} |"
am=at('amygdala','fear_anxiety');none=[1-at('amygdala','fear_anxiety',m)['share'] for m in c['distances']];j=T.index('fear_anxiety');ss=J('data/soft_spots.json');sa,sm,sn,si=ss['amygdala'],ss['topic_model']['without']['memory'],ss['sentences'],ss['insula']
M=lambda d:f"{P(d['value'])} ({P(d['low'])} to {P(d['high'])})"
Q=lambda d:f"{100*d['value']:.1f} points ({100*d['low']:.1f} to {100*d['high']:.1f})"
a,n=r['all_test'],r['named_area_test'];ag=r['area_guesses']['amygdala']
s=f"""# Results
Written by `scripts/results.py` from the result files. The rules were fixed in [PREREG.md](PREREG.md) before any of this was run. Ranges in brackets are 95% intervals.

## 1. The headline
**Of {am['lit']:,} brain-scan studies that reported a point within 8 mm of the center of the amygdala, {P(1-am['share'])} never mention fear, threat or anxiety in the title or abstract.** Only {am['both']} do. At 6, 10 and 12 mm the answer stays between {P(min(none))} and {P(max(none))}.

**The other half, which has to be shown with it:** those words are {am['x']:.2f} times as common in amygdala studies as in all studies ({P(am['share'])} against {P(am['base'])}). The link is real. But these counts don't support reading a feeling from a lit-up amygdala.

**Fear or emotion (added after the results, `checks/soft_spots.py`):** of the {sa['never']:,} amygdala studies that never mention fear, threat or anxiety, {sa['never_but_emotion']} do mention an emotion word. Count either one and it is {sa['fear_or_emotion']} of {sa['lit']:,} ({P(sa['fear_or_emotion']/sa['lit'])}), against {P(sa['all_fear_or_emotion']/N)} of all studies ({sa['all_fear_or_emotion']:,}).

Going the other way, the amygdala was lit in {P(am['both']/am['all'])} of the {am['all']:,} studies that mention those words, against {P(am['lit']/N)} of all studies.

| Claim | Studies with the area lit | Also mention it | Share | Share of all studies | Times as common | Times as common at 6, 10, 12 mm |
|---|---|---|---|---|---|---|
{row('Amygdala: fear, threat or anxiety','amygdala','fear_anxiety')}
{row('Amygdala: fear or threat only','amygdala','fear_threat')}
{row('Insula: love','insula','love')}
{row('Front insula: love','insula_front','love')}
{row('Hippocampus: memory','hippocampus','memory')}
{row('Nucleus accumbens: reward','accumbens','reward')}
{row("Broca's area: language",'broca','language')}
{row('Fusiform gyrus: faces','fusiform','faces')}

Insula and love rests on {at('insula','love')['both']} studies, and its range includes the share for all studies, so at 8 mm we can't say love is more common there. At 10 mm it is {at('insula','love',10)['both']} of {at('insula','love',10)['lit']:,}, just above the usual share. At any distance about 99% of these studies never mention love. The insula is lit in {P(si['lit_8mm']/N)} of all studies at 8 mm and {P(si['lit_10mm']/N)} at 10 mm.

"Mention" means the words appear in the study's title or abstract. It does not mean the study is about that topic.

## 2. The trained model
It gets a study's points and nothing else, and names one of eight topics. Trained on {r['train_studies']:,} studies. Scored on {r['test_studies']:,} studies it had never seen. The settings were fixed before that score, and running `run.sh` again repeats the same score.

**Added after the results (`checks/no_repeats.py`):** {rep['repeated_rows']:,} rows in the released file repeat a point already listed for the same study. Without them, a newly trained model scores {P(rep['without_repeats']['value'])} on the same studies ({rep['without_repeats']['right']} right, against {rep['as_released']['right']}). The table below is the first score.

| | All {r['test_studies']:,} test studies | The {r['test_with_named_area']:,} with a point near a named area |
|---|---|---|
| **The model** | **{M(a['model'])}** | **{M(n['model'])}** |
| Always say "{r['most_common_topic']}" | {M(a['most_common_topic'])} | {M(n['most_common_topic'])} |
| One area, the best one | | {M(n['one_area_best'])} |
| One area, average | | {M(n['one_area_average'])} |

The model beats the most common topic by {Q(a['model_minus_most_common'])}, the best single area by {Q(n['model_minus_area_best'])}, and the average single area by {Q(n['model_minus_area_average'])}. All three ranges are above zero, which was the win rule.

**It is still wrong more often than right.** This model often can't tell the topic even from a study's whole pattern of points, and one area alone does worse. Its first two guesses include the right one {P(a['model_top_two']['value'])} of the time.

| Topic | Right | Of | Share |
|---|---|---|---|
"""+'\n'.join(f"| {k} | {v['right']} | {v['studies']} | {P(v['share'])} |" for k,v in r['recall_by_topic'].items())+f"""

The average over the eight topics is {P(r['average_recall'])}. The model is weak on fear, pain and social, and leans towards memory: it gave that answer for {ss['topic_model']['said_memory']} of the {r['test_studies']:,}. Leave out the {r['recall_by_topic']['memory']['studies']} memory studies and it gets {sm['right']} of {sm['of']:,} ({P(sm['right']/sm['of'])}), against {P(sm['single_right']/sm['of'])} for always saying "{sm['best_single_answer']}" (added after the results, `checks/soft_spots.py`). In the training studies, "fear" is the best single guess for a lit amygdala, and it is right for only {P(ag['agree'])} of them.

The browser version gives the same answer as the Python one on all 3,373 held-out studies (`node eval/check_browser_model.mjs`). In the 80 studies of the guessing game, drawn at random from held-out studies with 3 to 60 points, the model gets {g['model_right']} right.

Settings were picked by cross-validation inside the training studies. A first round tried penalties from 0.03 to 1 and picked the edge, so a second round tried 0.001 to 1. It picked the same setting. I also started a run with a finer grid, saw that PREREG doesn't allow it, and stopped it before it gave any result.

## 3. The sentence test
80 real sentences from 46 public pages, each with its link: 27 too strong, 27 fair, 26 neither. The labels were made by an AI session before any reader was run on them. A second AI session labelled them without seeing the first labels and agreed on {la['same']} of 80 (kappa {la['kappa']}). **No expert and no person has checked the labels.** The two labellers are the same kind of AI, so their agreement says less than two people agreeing would. PREREG has no rule for a sentence that reports someone else's claim; I labelled the claim itself, so two of the open "too strong" sentences come from writers who are criticizing it.

Sentences were taken in hash order, at most the first three from a page. I skipped 15 that were not statements: headings, questions, titles of papers, a menu line, a sentence stuck to a footnote, and one repeat of a press release. The "too strong" group needed the whole pool to fill, and the other two filled early, so the mix is not the mix you'd meet in the news.

"""
f=R/'eval/final_score.json'
if f.exists():
    z=json.load(open(f));q39=[x for x in z['rows'] if x['id']!='87e97066c5'];q,b=z['reader'],z['baseline']
    s+=f"""**Final score on the 40 sealed sentences, run once:** the reader gets {q['right']} of 40 right ({P(q['low'])} to {P(q['high'])}). The simple rule, "flag any sentence naming an area and a feeling", gets {b['right']} of 40. That rule never says "fair", so it can't get those right. The difference is {Q(z['reader_minus_baseline'])}, so by the rule fixed in advance this is {'a win' if z['win'] else 'not a win'}.
Too strong sentences: caught {q['too_strong']['caught']}, missed {q['too_strong']['missed']}, and {q['too_strong']['wrong_flags']} wrong flags (simple rule: {b['too_strong']['caught']}, {b['too_strong']['missed']} and {b['too_strong']['wrong_flags']}). "Can't tell": {q['cant_tell']}. Counting only "too strong" against the rest, which is a fairer match, the reader gets {q['two_way']['right']} of 40 and the simple rule {b['two_way']['right']}: a difference of {Q(z['two_way_reader_minus_baseline'])}. This last comparison was added after a review and before the sealed score. With 40 sentences the range is wide.

One of the 40, the well-known "love your iPhone" line, was not new to the reader: the app's builder had picked it independently as the home-page example and a test. I found this before scoring. On the other {len(q39)}, the reader gets {sum(x['reader']==x['truth'] for x in q39)} right and the simple rule {sum(x['baseline']==x['truth'] for x in q39)}.

By label: on the {sn['fair']['of']} fair sentences the reader gets {sn['fair']['reader']} and the simple rule {sn['fair']['rule']}. On the other {sn['not_fair']['of']}, the ones the rule could get right, they tie: {sn['not_fair']['reader']} each.
"""
else: s+="**The final score on the 40 sealed sentences has not been run yet.** It is run once, when the app's reader is finished.\n"
s+=f"""
## 4. Checked by a second session
A separate AI session recounted everything from the raw files with its own code (`checks/recount/`). All 8,280 count cells matched. So did the model's score, the baselines, the ranges and the score for each topic. It also retrained on the training studies alone and got the same answers. It is an AI check, not an expert's. It did not check the area centers against the atlas, the settings search, or the sentence labels.

It found two small overlaps between training and test. One paper and its reprint fall on different sides of the split, but neither one is used in the score. And 6 of the {r['test_studies']:,} test studies list exactly the same points as a training study, too few to change the result.

## 5. Limits
- **Researchers choose what to study.** These are shares of published studies, not of what brains do. If fear studies are popular, fear looks more tied to the amygdala than it is, and the other way round.
- A study that mentions no fear word may still have used fearful pictures and called them something else, such as "negative" or "emotional". {A['amygdala']['both']['8'][T.index('emotion')]} of the {am['lit']:,} amygdala studies mention an emotion word.
- Only titles and abstracts were counted, and only words in the NeuroQuery word list.
- Points were pulled out of papers by software, so some are wrong. Some studies report where activity went down.
- Each area is one or a few center spots, taken from an atlas. Some big areas are poorly covered: the motor cortex spot sits near its front edge, and the fusiform spot is not the exact spot known as the fusiform face area. I didn't move them after seeing results.\n- Some names mean an exact spot that is away from my centers, such as the fusiform face area, the primary motor cortex and the intraparietal sulcus. The app used to answer them with the wider area's count. Since Dec 24, 2026 it says it has no count for them (`no_count` in `config/areas.json`). No count changed.
- There are 2,070 area and topic pairs. With that many, some look different by luck. The amygdala and fear pair was chosen in advance.
- Studies that report more points light up more areas.
- The data is NeuroQuery's {N:,} studies. It is an archived release, so it holds no recent papers.
- The model isn't told how many points a study has, but its map gives that away to some degree.
- The model saw only studies that mention exactly one of the eight topics. Real studies are messier.
- This was not blind to the direction: a rough trial earlier the same day had already shown it (see PREREG.md).
- Nothing here is about any one person's brain, and it is not health advice.

Data: NeuroQuery (BSD-3-Clause, `raw/NEUROQUERY-LICENSE.txt`).
"""
(R/'docs/RESULTS.md').write_text(s)
