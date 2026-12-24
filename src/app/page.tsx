import Link from "next/link";
import { Brain } from "@/components/Brain";
import { Hero } from "@/components/Hero";
import { Paste } from "@/components/Paste";
import { Reveal } from "@/components/Reveal";
import { counts, halves } from "@/lib/counts";
import type { P3 } from "@/lib/model";
import { place } from "@/lib/view";
import pack from "../../public/data/studies.json";

const num = (n: number) => n.toLocaleString("en-US");
/** The first study in the guessing game, and one more whose title can be shown. */
const first = pack.studies[0].points as P3[];
const shown = pack.studies.find((s) => s.title.startsWith("Contextual Fear Conditioning in Humans"))!;

/** One dot per study, filled column by column, so the split lines up with the two blocks above it. */
function Strip({ total, never, rows, className }: { total: number; never: number; rows: number; className: string }) {
  const path = (from: number, to: number) => { let d = ""; for (let i = from; i < to; i++) d += `M${Math.floor(i / rows) * 10 + 5} ${(i % rows) * 10 + 5}h0`; return d; };
  return (
    <svg className={`strip ${className}`} viewBox={`0 0 ${Math.ceil(total / rows) * 10} ${rows * 10}`} role="img" aria-label={`${num(total)} dots, one for each study. ${num(total - never)} are blue: they mention fear, threat or anxiety.`}>
      <path d={path(0, never)} className="cold" /><path d={path(never, total)} className="hot" />
    </svg>
  );
}

export default function Home() {
  const fear = halves("amygdala", "fear_anxiety")!, never = fear.area.lit - fear.both;
  const center = fear.area.centers[1] as P3, c = place("top", center);
  return (
    <>
      <Hero />
      <Paste />

      <section className="story">
        <div className="w">
          <h2>What was written, and what scientists answered</h2>
          <div className="sheet wrote">
            <p className="said">“But most striking of all was the flurry of activation in the insular cortex of the brain, which is associated with feelings of love and compassion. … Instead, <span className="struck">they loved their iPhones</span>.”</p>
            <p>Martin Lindstrom, writing in The New York Times in 2011 about 16 people who heard and saw a ringing iPhone. I read the passage as <a href="https://talyarkoni.org/blog/2011/10/01/the-new-york-times-blows-it-big-time-on-brain-imaging/">quoted by Tal Yarkoni</a>.</p>
          </div>
          <div className="sheet answered">
            <p className="said">The insula is active in <mark>“as many as one third of all brain imaging studies.”</mark></p>
            <p>Russell Poldrack and 44 other neuroscientists, in a letter to the paper, <a href="https://www.research-live.com/article/news/lindstrom-brain-science-claims-unsupported/id/4006159">reported by Research Live</a>. They also said it is more often tied to negative emotion than positive.</p>
          </div>
        </div>
      </section>

      <section className="fear">
        <div className="w">
          <Reveal className="split">
            <div className="blocks" style={{ gridTemplateColumns: `${never}fr ${fear.both}fr` }}>
              <p className="huge">{fear.never}%</p>
              <p className="rest" aria-hidden>{fear.mention}%</p>
            </div>
            <Strip total={fear.area.lit} never={never} rows={10} className="wide-strip" />
            <Strip total={fear.area.lit} never={never} rows={26} className="tall-strip" />
          </Reveal>
          <h2>of studies reporting the amygdala never mention fear, threat or anxiety</h2>
          <div className="fear-text">
            <p>The other half of the truth: {fear.mention}% do, against {fear.all}% of all {num(counts.studies)} studies. So a lit-up amygdala is a clue. It isn’t an answer.</p>
            <p className="small">Each dot is one study. “Mention” means the word is in the title or abstract.</p>
          </div>
        </div>
      </section>

      <section className="how">
        <div className="w">
          <h2>How I counted</h2>
          <ol className="steps3">
            <li>
              <div className="draw spot" aria-hidden>
                <div className="zoom" style={{ left: `${50 - 340 * c.x}%`, top: `${50 - 340 * (980 / 800) * c.y * (4 / 3)}%` }}><img src="/brain/top.webp" width={800} height={980} alt="" loading="lazy" /></div>
                <i className="ring" /><b>8 mm</b>
              </div>
              <h3>Find the spot</h3>
              <p>A study counts for an area if it reported a point within {counts.mm} mm of the area’s center.</p>
            </li>
            <li>
              <div className="draw title" aria-hidden><p>{shown.title.split(/(Fear)/).map((t, i) => (t === "Fear" ? <mark key={i}>{t}</mark> : t))}</p></div>
              <h3>Find the word</h3>
              <p>It mentions a feeling if one of that feeling’s words is in its title or abstract.</p>
            </li>
            <li>
              <div className="draw two-bars" aria-hidden>
                <p><b>{fear.mention}%</b> of amygdala studies</p><span><i style={{ width: `${fear.mention}%` }} /></span>
                <p><b>{fear.all}%</b> of all studies</p><span><i style={{ width: `${fear.all}%` }} /></span>
              </div>
              <h3>Show both halves</h3>
              <p>The share that mention it and the share that never do, next to all {num(counts.studies)} studies.</p>
            </li>
          </ol>
          <div className="limit-box">
            <h3>What this can’t tell you</h3>
            <p><b>What brains do.</b> These are shares of studies, and researchers choose what to study.</p>
            <p><b>What a study left out.</b> It can use scary pictures and never write “fear”.</p>
            <p><b>Anything about you.</b> Nothing here is health advice. <Link href="/method/">See the full method</Link>.</p>
          </div>
        </div>
      </section>

      <section className="last">
        <div className="w">
          <Brain view="top" className="last-brain" spots={first} glow={0} label={`An average brain seen from above, with the ${first.length} points one real study reported`} />
          <div className="last-words">
            <h2>Now try it backwards</h2>
            <p>One real study reported these {first.length} points. Can you tell what it was about? Guess first, then see what the trained model said.</p>
            <Link className="btn big" href="/guess/">Guess a study from its spots</Link>
          </div>
        </div>
      </section>
    </>
  );
}
