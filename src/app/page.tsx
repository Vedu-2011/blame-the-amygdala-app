import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Paste } from "@/components/Paste";
import { counts, halves } from "@/lib/counts";

export default function Home() {
  const fear = halves("amygdala", "fear_anxiety")!;
  return (
    <>
      <Hero />
      <section className="story">
        <h2>What was written, and what scientists answered</h2>
        <div className="two">
          <div>
            <p className="said">“But most striking of all was the flurry of activation in the insular cortex of the brain, which is associated with feelings of love and compassion. … Instead, they loved their iPhones.”</p>
            <p>Martin Lindstrom, writing in The New York Times in 2011 about 16 people who heard and saw a ringing iPhone. I read the passage as <a href="https://talyarkoni.org/blog/2011/10/01/the-new-york-times-blows-it-big-time-on-brain-imaging/">quoted by Tal Yarkoni</a>.</p>
          </div>
          <div>
            <p className="said">The insula is active in “as many as one third of all brain imaging studies.”</p>
            <p>Russell Poldrack and 44 other neuroscientists, in a letter to the paper, <a href="https://www.research-live.com/article/news/lindstrom-brain-science-claims-unsupported/id/4006159">reported by Research Live</a>. They also said it is more often tied to negative emotion than positive.</p>
          </div>
        </div>
      </section>
      <Paste />
      <section className="fear">
        <p className="huge">{fear.never}%</p>
        <div>
          <h2>of studies reporting the amygdala never mention fear, threat or anxiety</h2>
          <p>The other half of the truth: {fear.mention}% do, against {fear.all}% of all {counts.studies.toLocaleString("en-US")} studies. So a lit-up amygdala is a clue. It isn’t an answer.</p>
          <p>“Mention” means the word is in the title or abstract. These are shares of published studies, and researchers choose what to study.</p>
          <p className="row"><Link className="btn" href="/guess/">Guess a study from its spots</Link><Link className="btn quiet" href="/method/">How I counted</Link></p>
        </div>
      </section>
    </>
  );
}
