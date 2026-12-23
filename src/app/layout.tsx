import type { Metadata, Viewport } from "next";
import "@fontsource-variable/epilogue/wght.css";
import "@fontsource-variable/literata/wght.css";
import "@fontsource-variable/literata/wght-italic.css";
import "./globals.css";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: { default: "Blame the Amygdala", template: "%s | Blame the Amygdala" },
  description: "Fix sentences that say one brain area lit up, so someone felt something. Counts from published brain-scan studies.",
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
          <p>About published, group-level studies. Not health advice, and not a test of anyone’s brain.</p>
          <p>Study data: <a href="https://github.com/neuroquery/neuroquery_data">NeuroQuery</a>, by Jérôme Dockès and colleagues. They did not review this site.</p>
        </footer>
      </body>
    </html>
  );
}
