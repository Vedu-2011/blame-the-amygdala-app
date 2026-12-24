import type { Metadata } from "next";
import Link from "next/link";
import { counts, halves } from "@/lib/counts";
import { Brain } from "@/components/Brain";
import { TOPIC, type P3 } from "@/lib/model";
import results from "@/data/model-results.json";
import readerResults from "@/data/reader-results.json";
import lookupResults from "@/data/lookup-results.json";
import askResults from "@/data/ask-results.json";

export const metadata: Metadata = { title: "Method", description: "Why one brain area can’t name a feeling, how the counts, the sentence lookup and the model work, and where they fail." };

const test = readerResults as unknown as { sealed: { right: number; total: number; baseline: number; strong: number; caught: number; wrong_flags: number } };
const real = readerResults.real_text;
const looked = lookupResults.main, [wider, unsure, last] = lookupResults.tried;
const asked = askResults.main, goal = askResults.target, nobody = asked.no_pair_both_accept.count;
const pc = (x: number) => Math.round(100 * x);
const one = (x: number) => (100 * x).toFixed(1);
const num = (n: number) => n.toLocaleString("en-US");
const span = (v: { low: number; high: number }) => `${pc(v.low)}% to ${pc(v.high)}%`;

type Score = { value: number; low: number; high: number };
/** One bar per way of guessing. The first one is the model. */
const Bars = ({ rows }: { rows: [string, Score][] }) => (
  <dl className="scores">
    {rows.map(([k, v], i) => (
      <div key={k}><dt>{k}</dt><dd><span className={`bar ${i ? "" : "win"}`} aria-hidden><i style={{ transform: `scaleX(${v.value})` }} /></span><b>{one(v.value)}%</b><span className="range">{span(v)}</span></dd></div>
    ))}
  </dl>
);

/** One dot per study. The first `hot` dots mention the topic. */
function Dots({ total, hot, label }: { total: number; hot: number; label: string }) {
  const cols = 79, rows = Math.ceil(total / cols);
  const path = (from: number, to: number) => { let d = ""; for (let i = from; i < to; i++) d += `M${(i % cols) * 10 + 5} ${Math.floor(i / cols) * 10 + 5}h0`; return d; };
  return (
    <svg className="dots" viewBox={`0 0 ${cols * 10} ${rows * 10}`} role="img" aria-label={label}>
      <path d={path(hot, total)} className="cold" /><path d={path(0, hot)} className="hot" />
    </svg>
  );
}

/** One result, big, for the side of a long part. `goal` draws the target I set on the bar. */
function Big({ n, of, goal, children }: { n: number; of: number; goal?: number; children: React.ReactNode }) {
  return (
    <div className="big-one">
      <p><b>{n} of {of}</b> {children}</p>
      <span className="big-bar" aria-hidden><i style={{ width: `${(100 * n) / of}%` }} />{goal && <u style={{ left: `${(100 * goal) / of}%` }} />}</span>
      {goal && <p className="small">The mark is my target, {goal}.</p>}
    </div>
  );
}

const EVERY_CENTER = counts.areas.flatMap((a) => a.centers as P3[]);

export default function Method() {
  const fear = halves("amygdala", "fear_anxiety")!;
  const forward = fear.both / fear.topic.mention, usual = fear.area.lit / counts.studies;
  const all = results.all_test, named = results.named_area_test;
  const recall = Object.entries(results.recall_by_topic as Record<string, { right: number; studies: number; share: number }>).sort((a, b) => b[1].share - a[1].share);
  const weakest = recall.slice(-3).map(([t]) => TOPIC[t].toLowerCase());
  return (
    <>
      <section className="method-top">
        <div className="w">
          <h1>Reading a scan backwards</h1>
          <Brain first className="method-brain" spots={halves("amygdala", "fear_anxiety")!.area.centers as P3[]} tag="Amygdala" label="An average brain from the side, with the amygdala lit up" />
        </div>
      </section>

      <section className="method plain">
        <h2>The mistake</h2>
        <div className="prose">
          <p>Scientists show people something scary and see which areas get busier. The amygdala often does. That runs forward, from the fear to the area.</p>
          <p>A headline runs it backwards: the amygdala got busy, so the person was afraid. That only works if the amygdala gets busy for fear and little else. It doesn’t. Scientists call this <em>reverse inference</em>, and Russell Poldrack <a href="https://doi.org/10.1016/j.tics.2005.12.004">warned about it in 2006</a>: it gives some information, but how much depends on how selective the area is.</p>
        </div>
      </section>

      <section className="method dark">
        <h2>{num(fear.area.lit)} studies reported a point near the amygdala. {num(fear.both)} mention fear, threat or anxiety.</h2>
        <Dots total={fear.area.lit} hot={fear.both} label={`${num(fear.area.lit)} dots, one for each study. ${num(fear.both)} are bright: they mention fear, threat or anxiety.`} />
        <div className="prose">
          <p>Each dot is a study. That is {fear.mention}%, against {fear.all}% of all {num(counts.studies)} studies, so the link is real: {fear.times} times as common. The other {fear.never}% never mention it.</p>
          <p>Forwards, {pc(forward)}% of the studies that mention those words report the amygdala, against {pc(usual)}% of all studies.</p>
        </div>
      </section>

      <section className="method plain">
        <div className="side">
          <h2>How I count</h2>
          <Brain className="all-areas" view="top" glow={0} spots={EVERY_CENTER} label={`An average brain from above, with the centers of the ${counts.areas.length} areas lit up`} />
          <p className="small">The centers of the {counts.areas.length} areas I count.</p>
        </div>
        <div className="prose">
          <p>The data is NeuroQuery: {num(counts.studies)} published brain-scan studies, with the points each one reported and the words in its title and abstract.</p>
          <p>A study counts for an area if it reported a point within {counts.mm} mm of the area’s center. Each result also shows how the answer moves from 6 to 12 mm.</p>
          <p>A study mentions a topic if one of the topic’s words is in its title or abstract. That doesn’t mean the study is about it. I say a topic is more common near an area only when the whole 95% range is above the usual share.</p>
          <p>The areas, word lists and tests were written down before the counts were run. An early trial had already shown which way the answer leaned, so this was not a blind test.</p>
        </div>
        <details>
          <summary>The {counts.areas.length} areas</summary>
          <p>{counts.areas.map((a) => a.label).join(", ")}.</p>
        </details>
      </section>

      <section className="method pink parts" id="sentences">
        <h2>How it looks up a sentence</h2>
        <div className="prose">
          <p>Plain word lists, no language model. They look for the brain area in your sentence, and the feeling or ability it names. It shows you what it read, with a button to change each one.</p>
          <p><strong>If it isn’t sure, it asks.</strong> You see no number until both are settled. A nickname like “fear center” could mean more than one area, so it asks. If I have no counts for what you mean, it says so.</p>
          <p>Then I show how many studies with a result there mention it, next to all studies. It doesn’t say whether your sentence is right.</p>
          <p>The lookup runs on your device. What you paste is never sent or saved.</p>
        </div>
        <div className="side">
          <h3>Does asking work?</h3>
          <Big n={asked.right_in_2_taps.count} of={askResults.sentences} goal={goal.right_in_2_taps_at_least}>got to the right counts in 2 taps or fewer</Big>
        </div>
        <div className="prose">
          <p><strong>On {askResults.sentences} new sentences it never showed a wrong number without asking first. But only {asked.right_in_2_taps.count} could get to the right counts in 2 taps or fewer. My target was {goal.right_in_2_taps_at_least}, so it missed.</strong> The 95% ranges are 0% to {pc(asked.wrong_without_asking.high)}% wrong and {span(asked.right_in_2_taps)} right.</p>
          <p>No person took this test. A script tapped the choices that two AI labellers both accepted. You might not know which area a story means, and you can still pick the wrong one. The sentences came from NIH pages, plain summaries of papers, and Wikipedia. None were news, ads or social posts. An AI chose them, and no person has checked the labels.</p>
          <details>
            <summary>More from this test</summary>
            <p>For {nobody} of the {askResults.sentences} sentences there was nothing right to tap. Most name no exact area, like “brain circuits”, or one too big for a single count, like the prefrontal cortex. Of the other {askResults.both_labellers_share_a_pair}, {askResults.of_those_right_in_2_taps.count} took 2 taps or fewer.</p>
            <p>The old lookup, which guessed, got {askResults.guessed.right} right and {askResults.guessed.wrong} wrong on the same sentences, and had no full answer for {askResults.guessed.none}.</p>
          </details>
        </div>
        <div className="side">
          <h3>Before, it guessed</h3>
          <Big n={looked.right.count} of={lookupResults.sentences}>sentences it got right by guessing</Big>
        </div>
        <div className="prose">
          <p>The old lookup picked an area and a feeling by itself. On {lookupResults.sentences} other sentences it got {looked.right.count} right ({span(looked.right)}) and {looked.wrong.count} wrong ({span(looked.wrong)}), and had no full answer for {looked.none.count}.</p>
          <p>I tried three times to make it answer more. Each version was tested on 100 new sentences, and each missed its target.</p>
          <p>So I stopped trying to guess better, and made it ask.</p>
          <details>
            <summary>The three tries</summary>
            <ul className="limits">
              <li>Many more names: {wider.right} right and {wider.wrong} wrong. The target was {wider.target.right} and at most {wider.target.wrong}.</li>
              <li>Saying when it couldn’t tell: {unsure.right} right and {unsure.wrong} wrong. The target was {unsure.target.right} and at most {unsure.target.wrong}.</li>
              <li>More fixes: {last.right} right and {last.wrong} wrong. The target was the same.</li>
            </ul>
          </details>
        </div>
        <div className="side">
          <h3>What I took out</h3>
          <Big n={real.now.wrong} of={real.now.flags}>automatic flags were wrong</Big>
        </div>
        <div className="prose">
          <p><strong>I tried automatic flags. Most were wrong, so I took them out.</strong> An earlier version read each sentence and marked the ones it thought went too far.</p>
          <p>I ran it on {num(real.sentences)} new sentences from papers, Wikipedia and NIH pages. It flagged {real.now.flags}, and {real.now.wrong} of those flags were wrong. The version before that was wrong on {real.before.wrong} of {real.before.flags}. Both got the same {real.now.right} right.</p>
          <p>An AI wrote the labels in all of the flag tests too, and no person has checked them.</p>
          <details>
            <summary>Two other tests of the flags</summary>
            <p>An earlier test looked better. On {test.sealed.total} sentences kept sealed until the first rules were finished, it got {test.sealed.right} right, against {test.sealed.baseline} for flagging any sentence with an area and a feeling. But it caught only {test.sealed.caught} of the {test.sealed.strong} that went too far, and wrongly flagged {test.sealed.wrong_flags}. One of the {test.sealed.total} was the iPhone claim on the home page, which I had already seen. I changed some rules after that test, so its score belongs to the first version.</p>
            <p>A later version flagged only when it was sure. On 4,487 new pages, mostly web posts, 39 of the 41 flags I checked were right. But all 41 were nicknames like “the brain’s fear center”. It never met a sentence like “the amygdala lit up, so they were afraid”, and by a rough estimate it catches about 1 in 20 of the sentences that go too far. Silence could look like an all-clear, so I left it out too.</p>
          </details>
        </div>
      </section>

      <section className="method dark" id="model">
        <h2>The trained model is right {pc(all.model.value)}% of the time</h2>
        <div className="prose">
          <p>This one is AI. It learned from {num(results.train_studies)} studies to name a study’s topic, out of eight, from its points alone. I scored it on {num(results.test_studies)} studies it had never seen. I only used studies that mention exactly one of the eight topics, and real studies are often messier.</p>
        </div>
        <Bars rows={[["The model, using every point", all.model], [`Always saying “${results.most_common_topic}”`, all.most_common_topic]]} />
        <div className="prose">
          <p>Both bars use all {num(results.test_studies)} studies, with 95% ranges. “{TOPIC[results.most_common_topic]}” is the most common topic. The model is still wrong more often than right.</p>
          <h3>Does the whole pattern beat one area?</h3>
          <p>One area can only guess when a study has a point near it. So these bars use the {num(results.test_with_named_area)} test studies with a point near a named area, and the model’s score shifts a little.</p>
        </div>
        <Bars rows={[["The model, using every point", named.model], ["One area, the best one lit", named.one_area_best], ["One area, picked at random", named.one_area_average]]} />
        <div className="prose">
          <h3>Where it misses</h3>
          <p>It leans on “memory”. It is weakest on {weakest.slice(0, 2).join(", ")} and {weakest[2]}. These bars go back to all {num(results.test_studies)} studies.</p>
        </div>
        <dl className="scores">
          {recall.map(([t, r]) => (
            <div key={t}><dt>{TOPIC[t]}</dt><dd><span className="bar" aria-hidden><i style={{ transform: `scaleX(${r.share})` }} /></span><b>{pc(r.share)}%</b><span className="range">{r.right} of {r.studies}</span></dd></div>
          ))}
        </dl>
        <p><Link className="btn quiet" href="/guess/">Try to beat it</Link></p>
      </section>

      <section className="method plain">
        <h2>What this can’t tell you</h2>
        <ul className="limits">
          <li>Researchers choose what to study. These are shares of published studies, not of what brains do.</li>
          <li>A study can use scary pictures and never write “fear”. It might say “negative” or “emotional”.</li>
          <li>Software pulled the points out of the papers, so some are wrong. Some mark where activity went down.</li>
          <li>One or a few center spots stand in for a whole area. That is rough for big ones like the motor cortex.</li>
          <li>The data is an archived release, so recent papers are missing.</li>
          <li>With this many area and topic pairs, a few will look linked by luck.</li>
          <li>Nothing here is about your brain. It is not health advice.</li>
        </ul>
      </section>

      <section className="method pink">
        <h2>Where it comes from</h2>
        <ul className="sources">
          <li><a href="https://doi.org/10.7554/eLife.53385">Dockès and colleagues, 2020</a>. NeuroQuery, the study data. <a href="/data/NEUROQUERY-LICENSE.txt">BSD-3 license</a>.</li>
          <li><a href="https://doi.org/10.1016/j.tics.2005.12.004">Poldrack, 2006</a>. Can cognitive processes be inferred from neuroimaging data?</li>
          <li><a href="https://doi.org/10.1016/j.neuron.2011.11.001">Poldrack, 2011</a>. From reverse inference to large-scale decoding.</li>
          <li><a href="https://doi.org/10.1038/nmeth.1635">Yarkoni and colleagues, 2011</a>. Neurosynth did this kind of counting and guessing first. My part is the sentence lookup and the fair sentence.</li>
          <li><a href="https://doi.org/10.1016/j.neuroimage.2019.116189">Rolls and colleagues, 2020</a>. The AAL3 atlas, for area centers. The hypothalamus comes from <a href="https://doi.org/10.1038/sdata.2018.63">Pauli and colleagues, 2018</a>, and the temporoparietal junction from <a href="https://doi.org/10.1371/journal.pone.0075468">Dufour and colleagues, 2013</a>.</li>
          <li><a href="https://nist.mni.mcgill.ca/icbm-152-nonlinear-atlases-2009/">ICBM 152, 2009</a>, from the Montreal Neurological Institute. The brain pictures are drawn from this average of 152 brains. <a href="/brain/ICBM152-LICENSE.txt">Copyright and license</a>.</li>
          <li>The 2011 iPhone claim, <a href="https://talyarkoni.org/blog/2011/10/01/the-new-york-times-blows-it-big-time-on-brain-imaging/">as quoted by Tal Yarkoni</a>, and the scientists’ letter, <a href="https://www.research-live.com/article/news/lindstrom-brain-science-claims-unsupported/id/4006159">as reported by Research Live</a>.</li>
        </ul>
        <p className="prose">I built this with Claude Code, an AI coding tool. It wrote the code, ran the counts and labelled the test sentences. None of the people named here reviewed this site.</p>
      </section>
    </>
  );
}
