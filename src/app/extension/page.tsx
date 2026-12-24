import type { Metadata } from "next";
import { RunHere } from "@/components/RunHere";
export const metadata: Metadata = { title: "Chrome extension", description: "Select a sentence about the brain in any article, and see what published studies of that area mention." };

export default function Extension() {
  return (
    <>
      <section className="ext-top">
        <div className="w">
          <div className="ext-words">
            <h1>Look it up as you read</h1>
            <p>Select a sentence in any article. A note shows what studies of that area mention.</p>
            <RunHere />
          </div>
          <picture className="ext-shot">
            <source media="(max-width: 760px)" srcSet="/ext-note-phone.webp" width={1125} height={1698} />
            <img src="/ext-note.webp" width={1400} height={1216} alt="The extension running on the article below: one sentence is selected, and a note under it shows the counts." fetchPriority="high" />
          </picture>
        </div>
      </section>
      <section className="ext-page">
        <div className="w">
          <header>
            <h2>Try it on this article</h2>
            <p>Press the button above, then select any sentence here.</p>
            <p className="small">A made-up article for testing. The study in it isn’t real.</p>
          </header>
          <article className="sample">
            <h3>What your brain does in the checkout line</h3>
            <p>Twenty shoppers were scanned while they looked at photos of sale signs. <span data-try>The nucleus accumbens lit up, proving that they were addicted to discounts.</span></p>
            <p>Next they saw pictures of long lines. <span data-try>When shoppers felt anxious about the wait, their amygdala became more active.</span></p>
            <p>Then came the store’s logo. The insula, which is associated with disgust, flared up at the sight of it.</p>
            <p>The hippocampus is a small curved structure deep in the temporal lobe. It got its name from the Greek word for seahorse.</p>
            <p><span data-try>The sound of a cash register set off the brain’s fear center.</span></p>
          </article>
        </div>
      </section>
      <section className="ext-how">
        <div className="w">
        <h2>Add it to Chrome</h2>
        <ol className="steps">
          <li><a href="/blame-the-amygdala-extension.zip" download>Download the extension</a> and unzip it.</li>
          <li>Open <code>chrome://extensions</code> and turn on Developer mode.</li>
          <li>Press Load unpacked and pick the unzipped folder.</li>
          <li>Open an article, click the struck-out A in the toolbar, and select a sentence.</li>
        </ol>
        <p className="why">It reads only the text you select, only after you click it, and only on your device. It marks nothing by itself and doesn’t judge the sentence. It asks for no access to your history or your other tabs, and it sends nothing anywhere. Click again to turn it off.</p>
        </div>
      </section>
    </>
  );
}
