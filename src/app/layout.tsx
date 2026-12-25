import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./fonts.css";
import "./globals.css";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: { default: "Blame the Amygdala", template: "%s | Blame the Amygdala" },
  description: "A brain area lit up, so someone felt something? See what published brain-scan studies with a result there really mention.",
};
export const viewport: Viewport = { themeColor: "#ffc4bc" };

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to the page</a>
        <Nav />
        <main id="main">{children}</main>
        <footer>
          <p className="foot-name">Blame the Amygdala</p>
          <p>About published, group-level studies. Not health advice, and not a test of anyone’s brain.</p>
          <p>Study data: <a href="https://github.com/neuroquery/neuroquery_data">NeuroQuery</a>, by Jérôme Dockès and colleagues. They did not review this site.</p>
          <p><Link href="/privacy/" prefetch={false}>Privacy</Link></p>
        </footer>
      </body>
    </html>
  );
}
