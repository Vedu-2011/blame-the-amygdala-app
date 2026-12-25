import { readdirSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import counts from "../../src/data/counts.json" with { type: "json" };

const SITE = "https://blame-the-amygdala.vercel.app";
const PAGES = ["/", "/extension/", "/guess/", "/method/", "/privacy/"];
/** Tests read tags from the file the server sends, because that is what a search engine or a link preview reads. */
type Doc = { canonical: string[]; title: string[]; meta: Record<string, string[]>; links: string[]; ids: string[] };
const read = (html: string): Doc => {
  const attrs = (tag: string) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1].toLowerCase(), m[2].replaceAll("&amp;", "&")]));
  const all = (name: string) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map((m) => attrs(m[0]));
  const meta: Doc["meta"] = {};
  for (const m of all("meta")) (meta[m.property ?? m.name] ??= []).push(m.content);
  const page = html.replace(/<script\b[\s\S]*?<\/script>/g, "");
  return {
    canonical: all("link").filter((l) => l.rel === "canonical").map((l) => l.href), meta,
    title: [...page.matchAll(/<title>([^<]*)/g)].map((m) => m[1]),
    links: [...page.matchAll(/\s(href|src|srcset)="([^"]*)"/gi)].flatMap((m) => (m[1].toLowerCase() === "srcset" ? m[2].split(",").map((x) => x.trim().split(/\s+/)[0]) : [m[2].replaceAll("&amp;", "&")])),
    ids: [...page.matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]),
  };
};

for (const path of PAGES) test(`${path} has one full address, a title, a description and share tags`, async ({ request }) => {
  const d = read(await (await request.get(`${path}?from=somewhere`)).text()), one = (k: string) => { expect(d.meta[k], k).toHaveLength(1); return d.meta[k][0]; };
  expect(d.canonical).toEqual([SITE + path]);
  expect(d.title).toHaveLength(1);
  expect(d.title[0]).toContain("Blame the Amygdala");
  expect(one("description").length).toBeGreaterThan(40);
  expect(one("og:url")).toBe(SITE + path);
  expect(one("og:title")).toBe(d.title[0]);
  expect(one("og:description")).toBe(one("description"));
  expect(one("og:type")).toBe("website");
  expect(one("og:site_name")).toBe("Blame the Amygdala");
  expect(one("twitter:card")).toBe("summary_large_image");
  expect(one("twitter:title")).toBe(d.title[0]);
  expect(d.meta.robots).toBeUndefined();
  // The picture and its words carry two counted numbers. If the counts change, both need a new version.
  const of = (part: number, all: number) => `${((100 * part) / all).toFixed(1)}%`, insula = counts.areas.find((a) => a.id === "insula")!, love = counts.topics.find((t) => t.id === "love")!;
  expect(one("og:image:alt")).toBe(`${of(counts.both.insula.love, insula.lit)} of insula studies mention ${love.label}, against ${of(love.mention, counts.studies)} of all studies. Too close to call.`);
  const image = one("og:image");
  expect(image.startsWith(`${SITE}/`)).toBe(true);
  const got = await request.get(image.slice(SITE.length));
  expect(got.status()).toBe(200);
  expect(got.headers()["content-type"]).toBe("image/jpeg");
});

test("no two pages share a title or a description, and a wrong address claims no place in search", async ({ request }) => {
  const docs = await Promise.all(PAGES.map(async (p) => read(await (await request.get(p)).text())));
  expect(new Set(docs.map((d) => d.title[0])).size).toBe(PAGES.length);
  expect(new Set(docs.map((d) => d.meta.description[0])).size).toBe(PAGES.length);
  const lost = await request.get("/no-such-page/"), d = read(await lost.text());
  expect(lost.status()).toBe(404);
  expect(d.canonical).toEqual([]);
  expect(d.meta.robots).toContain("noindex");
});

test("robots.txt names the sitemap and no private path", async ({ request }) => {
  const r = await request.get("/robots.txt");
  expect(r.status()).toBe(200);
  expect((await r.text()).trim().split("\n").filter(Boolean)).toEqual(["User-agent: *", "Allow: /", `Sitemap: ${SITE}/sitemap.xml`]);
});

test("the sitemap lists every real page and nothing else", async ({ request }) => {
  const r = await request.get("/sitemap.xml");
  expect(r.status()).toBe(200);
  const built = readdirSync("out", { recursive: true, encoding: "utf8" }).filter((f) => /(^|\/)index\.html$/.test(f) && !/^(404|_not-found)\//.test(f)).map((f) => `/${f.replace(/index\.html$/, "")}`);
  expect(built.sort()).toEqual(PAGES);
  expect([...(await r.text()).matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]).sort()).toEqual(PAGES.map((p) => SITE + p).sort());
});

test("no link inside the site is broken", async ({ request, baseURL }) => {
  const docs = new Map<string, Doc>(), broken: string[] = [], seen = new Set<string>();
  const load = async (p: string) => { if (!docs.has(p)) docs.set(p, read(await (await request.get(p)).text())); return docs.get(p)!; };
  for (const page of [...PAGES, "/no-such-page/"]) for (const link of (await load(page)).links) {
    const u = new URL(link, new URL(page, baseURL));
    if (u.origin === SITE) u.protocol = new URL(baseURL!).protocol, u.host = new URL(baseURL!).host;
    if (u.origin !== new URL(baseURL!).origin || seen.has(u.href)) continue;
    seen.add(u.href);
    const r = await request.get(u.pathname + u.search);
    // The page for a wrong address answers 404 by design, so its own "skip to the page" link is checked by its part only.
    if (u.pathname === page && u.hash) { if (!(await load(page)).ids.includes(u.hash.slice(1))) broken.push(`${page} → ${link}: no such part`); }
    else if (r.status() !== 200) broken.push(`${page} → ${link}: ${r.status()}`);
    // A page link without its last slash works on the live site only through a redirect.
    else if (/html/.test(r.headers()["content-type"]) && !u.pathname.endsWith("/")) broken.push(`${page} → ${link}: no last slash`);
    // "#next" on the game is read by the page's code, not an id.
    else if (u.hash && u.pathname + u.hash !== "/guess/#next" && !(await load(u.pathname)).ids.includes(decodeURIComponent(u.hash.slice(1)))) broken.push(`${page} → ${link}: no such part`);
  }
  expect(seen.size).toBeGreaterThan(20);
  expect(broken).toEqual([]);
});

// The five real pages have their own axe test in site.spec.ts.
test("the page for a wrong address has no axe problems", async ({ page }) => {
  await page.goto("/no-such-page/", { waitUntil: "networkidle" });
  expect((await new AxeBuilder({ page: page as never }).analyze()).violations.map((v) => v.id)).toEqual([]);
});
