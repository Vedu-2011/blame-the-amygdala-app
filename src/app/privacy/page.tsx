import { tags } from "@/lib/site";

export const metadata = tags("/privacy/", "What happens to the text you paste, what the site’s host can see, and what the Chrome extension reads.", "Privacy");

export default function Privacy() {
  return (
    <>
      <section className="method-top">
        <div className="w"><h1>Privacy</h1></div>
      </section>

      <section className="method plain">
        <h2>What you paste stays with you</h2>
        <div className="prose">
          <p>The lookup runs in your browser. The text you paste, the choices you tap and the words you search for are not sent to me or to anyone else, and the site doesn’t save them. They are gone when you reload or close the page. If you press Back, or reopen a tab you closed, your browser may bring them back.</p>
          <p>Your guesses and your score in the game work the same way. The trained model runs on your device too.</p>
          <p>There is no account, no cookie, no ad and no tracker. The site saves nothing in your browser’s storage.</p>
          <p>If you press Copy, the sentence goes to your clipboard, like any other copy.</p>
        </div>
      </section>

      <section className="method pink">
        <h2>What the host sees</h2>
        <div className="prose">
          <p>The site’s files sit on Vercel, a web hosting company. Like any web host, it gets your IP address, the kind of browser and device you use, your browser’s language, the address of each page and file your browser asks for, the page you came from, and the time. Your browser asks for some of the other pages here early, so they open fast. It asks for some pictures and fonts only when they are about to show, so the host could tell that you scrolled or opened an answer.</p>
          <p>What you paste, pick or search for is not part of that. I add no logging of my own. What Vercel does with its records, and how long it keeps them, is up to Vercel: see <a href="https://vercel.com/legal/privacy-notice">its privacy notice</a>.</p>
          <p>The site’s fonts, pictures and study data all come from this site, so opening a page contacts no other company. Letters its fonts don’t have use the fonts on your device. If you tap a link to another site, that site can see you came from here, but not what you pasted.</p>
        </div>
      </section>

      <section className="method plain">
        <h2>The Chrome extension</h2>
        <div className="prose">
          <p>It does nothing until you click its icon. Then it reads the text that is selected on that page, and what is selected next, until it is turned off. It works on your device, and it sends and saves nothing.</p>
          <p>Its icon is an on and off switch. Pressing Clear, reloading the page or going to another page should turn it off too, but a website can get in the way, or hide the bar that shows it is on. If you want to be sure, close the tab. Some sites change what you see without loading a new page, and there it stays on.</p>
          <p>If you update the extension, switch it off or remove it in Chrome, close or reload the pages you used it on too. The copy there may keep reading until you do.</p>
          <p>It asks Chrome for two permissions. <strong>activeTab</strong> lets it work on the page where you click it. <strong>scripting</strong> lets it put the note there. It doesn’t ask for your history or your other tabs.</p>
          <p>The note sits inside the page you are reading, so that website could see the note and what you tap or type in it.</p>
        </div>
      </section>

      <section className="method pink">
        <h2>What I can’t control</h2>
        <div className="prose">
          <p>Your browser, your keyboard and other extensions follow their own rules. A translation tool or a writing helper may read what you type on any site. I turned off spell check and form memory for the boxes here, so your browser is asked not to send or keep that text.</p>
          <p>Your browser may keep copies of this site’s own files, and the page’s address in your history. This site puts your text in neither.</p>
        </div>
      </section>

      <section className="method plain">
        <h2>Kids, removing data, and questions</h2>
        <div className="prose">
          <p>Anyone can use this site, kids and teens too. It never asks for a name, an age or an email.</p>
          <p>The site keeps nothing about you, so there is nothing for me to delete. To remove the extension, open <code>chrome://extensions</code> and press Remove. Then close or reload the pages you used it on.</p>
          <p>Questions or a problem? <a href="https://github.com/Vedu-2011/blame-the-amygdala-app/issues">Write on the project’s GitHub page</a>. Anyone can read what is posted there, so leave out private things.</p>
          <p>If the site changes what it does with data, I will change this page first. Last updated December 24, 2026.</p>
        </div>
      </section>
    </>
  );
}
