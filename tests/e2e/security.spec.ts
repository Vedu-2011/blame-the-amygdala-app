import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const PAGES = ["/", "/guess/", "/method/", "/extension/", "/privacy/", "/no-such-page/"];
const MARK = "ZEBRAMARK";

/** Everything the browser complains about. A page that does not exist is allowed to say so. */
function complaints(page: Page) {
  const out: string[] = [];
  page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/status of 404/.test(m.text())) out.push(m.text()); });
  page.on("pageerror", (e) => out.push(e.message));
  return out;
}

for (const path of PAGES) test(`${path} has the headers, one privacy link, and a quiet console`, async ({ page }) => {
  const said = complaints(page), res = (await page.goto(path, { waitUntil: "networkidle" }))!;
  for (const { key, value } of JSON.parse(readFileSync("vercel.json", "utf8")).headers[0].headers) expect(res.headers()[key.toLowerCase()], key).toBe(value);
  const link = page.locator("footer").getByRole("link", { name: "Privacy", exact: true });
  await expect(link).toHaveCount(1);
  await link.click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Privacy");
  expect(said).toEqual([]);
});

test("no page can put the site in a frame", async ({ page }) => {
  await page.route("**/framer.html", (r) => r.fulfill({ contentType: "text/html", body: `<iframe src="/"></iframe>` }));
  const refused = page.waitForEvent("console", (m) => /frame-ancestors|X-Frame-Options/.test(m.text()));
  await page.goto("/framer.html");
  await refused;
  expect(await page.frames()[1]!.getByRole("heading").count()).toBe(0);
});

test("pasted text is in no request, no storage, and gone after a reload", async ({ page, context, baseURL }) => {
  const sent: string[] = [];
  context.on("request", (r) => sent.push([r.url(), r.postData() ?? "", JSON.stringify(r.headers())].join(" ")));
  await page.goto("/", { waitUntil: "networkidle" });
  const box = page.locator("#claim");
  // Off: Firefox refills a box after a reload, and some browsers send typed words to an online spell checker.
  await expect(box).toHaveAttribute("autocomplete", "off");
  await expect(box).toHaveAttribute("spellcheck", "false");
  await expect(box).toHaveAttribute("writingsuggestions", "false");
  await box.fill(`The ${MARK} fear center lit up, so the voters were afraid.`);
  await page.getByRole("button", { name: "Look it up" }).click();
  await page.locator(".results").getByRole("button", { name: /show all/ }).click();
  const find = page.locator(".results input[type=search]");
  await expect(find).toHaveAttribute("spellcheck", "false");
  await find.fill(MARK);
  await expect(page.locator(".results")).toContainText(`I don’t have counts for “${MARK}”`);
  expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, (await indexedDB.databases()).length, (await caches.keys()).length, (await navigator.serviceWorker.getRegistrations()).length, document.cookie])).toEqual([0, 0, 0, 0, 0, ""]);
  expect(await context.cookies()).toEqual([]);
  expect(page.url()).toBe(`${new URL(baseURL!).origin}/`);
  await page.reload({ waitUntil: "networkidle" });
  await expect(box).toHaveValue("");
  await expect(page.locator("body")).not.toContainText(MARK);
  expect(sent.length).toBeGreaterThan(5);
  expect(sent.filter((s) => s.includes(MARK))).toEqual([]);
  expect(sent.filter((s) => !s.startsWith(new URL(baseURL!).origin))).toEqual([]);
});

test("markup in the box, the list search or the address stays plain text", async ({ page }) => {
  const said = complaints(page), bad = `"><img src=x onerror=window.got=1><script>window.got=1</script>`;
  await page.goto(`/?q=${encodeURIComponent(bad)}#${encodeURIComponent(bad)}`, { waitUntil: "networkidle" });
  await page.locator("#claim").fill(`The fear center lit up ${bad} so they were afraid. The insula lit up ${bad} so they were in love.`);
  await page.getByRole("button", { name: "Look it up" }).click();
  await expect(page.locator(".results")).toContainText("onerror");
  await page.locator("#claim").fill(`The fear center lit up ${bad} so they were afraid`);
  await page.getByRole("button", { name: "Look it up" }).click();
  await page.locator(".results").getByRole("button", { name: /show all/ }).click();
  await page.locator(".results input[type=search]").fill(bad);
  await expect(page.locator(".results")).toContainText("I don’t have counts for");
  await page.goto(`/guess/#${encodeURIComponent(bad)}`, { waitUntil: "networkidle" });
  expect(await page.evaluate(() => [(window as { got?: number }).got, document.querySelectorAll("img[src=x]").length])).toEqual([undefined, 0]);
  expect(said).toEqual([]);
});

test("the files the browser asks for don't depend on what is pasted or picked", async ({ browser, baseURL, viewport, hasTouch }) => {
  test.slow();
  // Fonts split by alphabet told the host which alphabet was pasted. Each text gets a fresh browser, with nothing kept from the one before.
  const asked = async (text: string, area?: string) => {
    const ctx = await browser.newContext({ baseURL, viewport, hasTouch }), page = await ctx.newPage(), got = new Set<string>();
    await page.goto("/", { waitUntil: "networkidle" });
    // Walk the page once, so what it loads for everyone is out of the way first.
    for (let y = 0; y < await page.evaluate(() => document.body.scrollHeight); y += 700) { await page.evaluate((to) => scrollTo(0, to), y); await page.waitForTimeout(60); }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForLoadState("networkidle"); await page.waitForTimeout(500);
    page.on("request", (r) => { const u = new URL(r.url()); got.add(u.pathname + u.search); });
    const box = page.locator("#claim");
    await box.fill(text);
    await page.getByRole("button", { name: "Look it up" }).click();
    if (area) await page.locator(".results").getByRole("button", { name: area, exact: true }).click();
    await expect(page.locator(".results")).not.toBeEmpty();
    await page.waitForLoadState("networkidle");
    // Letters that show but aren't in the site's fonts would be asked for a moment after they are drawn.
    await page.waitForTimeout(400);
    await ctx.close();
    // Pages behind links are fetched early when a link scrolls into view, and the brain pictures load when they come near the screen: both are the same files for every text.
    return [...got].filter((f) => !/\/__next\.[^?]*\.txt(\?_rsc=\w+)?$|^\/brain\/(side|side-small|top)\.webp$/.test(f));
  };
  for (const more of ["", " The β-amyloid and ἀμυγδάλη study.", " Миндалина зажглась, Ѣ.", " Hạch hạnh nhân sáng lên.", " Łukasz Şahin said so.", " 杏仁核 اللوزة 🧠"]) expect(await asked(`The amygdala lit up, so the voters were afraid.${more}`), more).toEqual([]);
  for (const area of ["Nucleus accumbens", "Striatum"]) expect(await asked("The brain’s reward center lit up when shoppers saw the sale sign.", area), area).toEqual([]);
});
