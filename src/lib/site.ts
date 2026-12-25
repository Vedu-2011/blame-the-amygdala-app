import type { Metadata } from "next";

export const SITE = "https://blame-the-amygdala.vercel.app";
const NAME = "Blame the Amygdala";

/** The tags search engines and link previews read. The home page passes no title and uses the site's name. */
export function tags(path: string, description: string, title?: string): Metadata {
  const url = SITE + path, full = title ? `${title} | ${NAME}` : NAME;
  return {
    ...(title && { title }), description,
    alternates: { canonical: url },
    openGraph: {
      type: "website", siteName: NAME, locale: "en_US", url, title: full, description,
      images: [{ url: `${SITE}/share.jpg`, width: 1500, height: 1000, alt: "1.0% of insula studies mention love or attachment, against 0.8% of all studies. Too close to call." }],
    },
    twitter: { card: "summary_large_image", title: full, description },
  };
}
