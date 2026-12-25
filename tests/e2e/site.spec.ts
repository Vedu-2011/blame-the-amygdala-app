import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import counts from "../../src/data/counts.json" with { type: "json" };
import model from "../../src/data/model-results.json" with { type: "json" };

const area = (id: string) => counts.areas.find((a) => a.id === id)!;
const watch = (page: Page) => { const bad: string[] = []; page.on("pageerror", (e) => bad.push(String(e))); page.on("console", (m) => m.type() === "error" && bad.push(m.text())); return bad; };
const noSideways = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
const clean = async (page: Page) => expect((await new AxeBuilder({ page: page as never }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);

const choice = (page: Page, name: string) => page.locator(".results .choice", { hasText: new RegExp(`^${name}`) }).first();

test("one tap fixes the famous claim, with both halves, and it copies", async ({ page, context, baseURL }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: baseURL });
  const bad = watch(page), start = Date.now();
  await page.goto("/");
  await page.getByRole("button", { name: "Look up this claim" }).click();
  const honest = page.locator(".honest-text");
  await expect(honest).toBeVisible();
  await expect(page.getByRole("button", { name: /copy/i }).first()).toBeEnabled();
  expect(Date.now() - start).toBeLessThan(10_000);
  const said = (await honest.innerText()).replace(/\s+/g, " ").trim();
  const both = (counts.both as Record<string, Record<string, number>>).insula.love, lit = area("insula").lit, all = counts.topics.find((t) => t.id === "love")!.mention;
  const pct = (x: number) => x.toFixed(1);
  expect(said).toContain(`${pct((100 * both) / lit)}%`);
  expect(said).toContain(`${pct((100 * all) / counts.studies)}%`);
  expect(said).toMatch(/never|don.t mention/i);
  await page.getByRole("button", { name: /copy/i }).first().click();
  expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\s+/g, " ")).toContain(said.slice(0, 60));
  await noSideways(page);
  expect(bad).toEqual([]);
});

test("a tap that lands before the page's code has loaded still fixes the claim", async ({ page }) => {
  const bad = watch(page);
  let send = () => {}; const held = new Promise<void>((r) => (send = r));
  await page.route("**/*.js", async (r) => { await held; await r.continue(); });
  await page.goto("/", { waitUntil: "commit" });
  const button = page.getByRole("button", { name: "Look up this claim" });
  await button.click();
  await expect(page.locator(".honest-text")).toHaveCount(0);
  send();
  await expect(page.locator(".honest-text")).toBeFocused();
  expect(bad).toEqual([]);
});

test("a tap on the brain before the page's code has loaded still looks the claim up", async ({ page }) => {
  const bad = watch(page);
  let send = () => {}; const held = new Promise<void>((r) => (send = r));
  await page.route("**/*.js", async (r) => { await held; await r.continue(); });
  await page.goto("/", { waitUntil: "commit" });
  await page.locator(".hero-brain").click();
  await expect(page.locator(".honest-text")).toHaveCount(0);
  send();
  await expect(page.locator(".honest-text")).toBeFocused();
  expect(bad).toEqual([]);
});

test("a tap on the brain picture looks the claim up too", async ({ page }) => {
  await page.goto("/");
  const canvas = page.locator(".hero-brain canvas"), before = await canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  await expect(async () => {
    await page.locator(".hero-brain").click();
    await expect(page.locator(".honest-text")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page.locator(".hero-brain .tag")).toHaveText("Insula");
  expect(await canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL())).not.toBe(before);
});

test("a remembered tap does not pull someone out of the box they are typing in", async ({ page }) => {
  let send = () => {}; const held = new Promise<void>((r) => (send = r));
  await page.route("**/*.js", async (r) => { await held; await r.continue(); });
  await page.goto("/", { waitUntil: "commit" });
  await page.getByRole("button", { name: "Look up this claim" }).click();
  const box = page.getByLabel(/Paste a sentence/);
  await box.click();
  send();
  await expect(page.locator(".honest-text")).toBeVisible();
  await page.waitForTimeout(300);
  await expect(box).toBeFocused();
});

test("words typed after an early press are kept", async ({ page }) => {
  let send = () => {}; const held = new Promise<void>((r) => (send = r));
  await page.route("**/*.js", async (r) => { await held; await r.continue(); });
  await page.goto("/", { waitUntil: "commit" });
  const box = page.locator("#claim"), first = "The insula lit up when they heard the phone, so they were in love.";
  await box.fill(first);
  await page.getByRole("button", { name: "Look it up" }).click();
  await box.fill(`${first} And more`);
  send();
  await choice(page, "Love or attachment").click();
  await expect(page.locator(".results .honest-text").first()).toContainText("love or attachment");
  await expect(box).toHaveValue(`${first} And more`);
});

for (const how of ["Look it up", "an example"]) test(`${how}, pressed before the page's code has loaded, still gets its answer`, async ({ page }) => {
  let send = () => {}; const held = new Promise<void>((r) => (send = r));
  await page.route("**/*.js", async (r) => { await held; await r.continue(); });
  await page.goto("/", { waitUntil: "commit" });
  const mine = "The insula lit up when they heard the phone, so they were in love.", example = page.getByRole("button", { name: /^A feeling/ });
  if (how === "an example") await example.click();
  else { await page.locator("#claim").fill(mine); await page.getByRole("button", { name: "Look it up" }).click(); }
  await expect(page.locator(".results .result")).toHaveCount(0);
  send();
  if (how !== "an example") await choice(page, "Love or attachment").click();
  await expect(page.locator(".results .honest-text").first()).toContainText(how === "an example" ? "fear, threat or anxiety" : "love or attachment");
  await expect(page.locator("#claim")).toHaveValue(how === "an example" ? /voters/ : mine);
  expect(new URL(page.url()).search).toBe("");
});

test("coming back to the front page shows the claim unfixed again", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const button = page.getByRole("button", { name: "Look up this claim" });
  await expect(button).toBeVisible();
  await button.click();
  await expect(page.locator(".honest-text")).toBeVisible();
  await page.evaluate(() => ((window as any).same = true));
  await page.getByRole("button", { name: "Memory", exact: true }).click();
  await expect(page.locator(".last .verdicts")).toHaveText("You said memory. It was fear.");
  await expect(page.locator(".last .verdicts")).toBeFocused();
  await page.getByRole("link", { name: "Guess more, against the trained model" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "What was this study about?" })).toBeVisible();
  await expect(page.locator(".game-words")).toContainText("these 6 points");
  await page.getByRole("link", { name: "Blame the Amygdala" }).first().click();
  await expect(button).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator(".honest-text")).toHaveCount(0);
  expect(await page.evaluate(() => (window as any).same)).toBe(true);
});

test("a pasted sentence is looked up and nothing leaves the browser", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  // The page's own pictures load as they come near the screen, so load them all before listening.
  await page.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = "eager"; return i.decode(); })));
  const sent: string[] = []; page.on("request", (r) => sent.push(r.url()));
  await page.getByLabel(/Paste a sentence/).fill("The amygdala lit up, so the voters were afraid of the candidate.");
  await page.getByRole("button", { name: "Look it up" }).click();
  await expect(page.locator(".results")).toContainText("% mention fear, threat or anxiety");
  await expect(page.locator(".results")).toContainText(area("amygdala").lit.toLocaleString("en-US"));
  await page.waitForTimeout(500);
  expect(sent).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, ""]);
  await page.getByLabel(/Paste a sentence/).fill("");
  await page.getByRole("button", { name: "Look it up" }).click();
  await expect(page.getByText("Paste a sentence first.")).toBeInViewport();
});

test("when a sentence isn't plain it asks first, shows no number until both are picked, and never judges", async ({ page, context, baseURL }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: baseURL });
  await page.goto("/", { waitUntil: "networkidle" });
  const out = page.locator(".results"), ask = out.locator(".ask");
  await page.getByRole("button", { name: /Two areas/ }).click();
  await expect(ask.getByRole("heading")).toHaveText("Which part of the brain?");
  await expect(out.locator(".choice")).toHaveCount(6);
  expect((await out.locator(".choice").allInnerTexts()).slice(0, 2)).toEqual(["Insula", "Amygdala"]);
  await expect(out.locator(".honest-text")).toHaveCount(0);
  expect(await out.innerText()).not.toContain("%");
  await noSideways(page); await clean(page);
  await choice(page, "Insula").click();
  await expect(ask.getByRole("heading")).toHaveText("Which feeling or ability?");
  await expect(ask.getByRole("heading")).toBeFocused();
  expect(await out.innerText()).not.toContain("%");
  await choice(page, "Disgust").click();
  await expect(out.locator(".honest-text")).toContainText("% mention disgust");
  await expect(out.locator(".result h3")).toBeFocused();
  await out.getByRole("button", { name: "Copy the sentence" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await out.locator(".honest-text").innerText());
  // Changing one half keeps the other.
  await out.getByRole("button", { name: "Change the part of the brain" }).click();
  await expect(out.locator(".honest-text")).toHaveCount(0);
  await choice(page, "Amygdala").click();
  await expect(out.locator(".read")).toContainText("Amygdala");
  await expect(out.locator(".honest-text")).toContainText("amygdala");
  await expect(out.locator(".honest-text")).toContainText("% mention disgust");
  await noSideways(page); await clean(page);

  await page.getByRole("button", { name: /A nickname/ }).click();
  await expect(ask).toContainText("is a nickname, not the name of an area");
  await expect(out.locator(".honest-text")).toHaveCount(0);
  await page.getByRole("button", { name: /No area named/ }).click();
  await expect(ask).toContainText("I don’t see an area");
  await out.getByRole("button", { name: /None of these/ }).click();
  await out.getByRole("button", { name: "It’s not here" }).click();
  await expect(out).toContainText("Nothing to count here");
  await page.getByLabel(/Paste a sentence/).fill("When volunteers looked at fearful faces, their amygdala became more active.");
  await page.getByRole("button", { name: "Look it up" }).click();
  await choice(page, "Fear, threat or anxiety").click();
  await expect(out).toContainText("% mention fear, threat or anxiety");
  await out.getByRole("button", { name: "Change the feeling or ability" }).click();
  await out.getByRole("button", { name: /None of these/ }).click();
  await out.getByRole("button", { name: "It’s not here" }).click();
  await expect(out).toContainText("I don’t have counts for that feeling or ability.");
  await expect(out.locator(".result h3")).toHaveText("What studies of the amygdala mention");
  expect(await page.locator("body").innerText()).not.toMatch(/too strong|too far|fair as written/i);
});

test("a nickname takes one tap when its feeling is plain, and a spot without a count says so", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const out = page.locator(".results").first();
  await page.getByRole("button", { name: /A nickname/ }).click();
  await expect(out.getByRole("heading").first()).toHaveText("Which part of the brain?");
  await expect(out.locator(".honest-text")).toHaveCount(0);
  await choice(page, "Nucleus accumbens").click();
  await expect(out.locator(".honest-text")).toContainText("nucleus accumbens");
  await expect(out.locator(".honest-text")).toContainText("% mention reward");
  // The feeling it used is on show, with a way to change it.
  await expect(out.getByRole("button", { name: "Change the feeling or ability" })).toBeVisible();
  await noSideways(page); await clean(page);

  await page.getByLabel(/Paste a sentence/).fill("The fusiform face area lit up when they fell in love.");
  await page.getByRole("button", { name: "Look it up" }).click();
  await expect(out.locator(".ask")).toContainText("I have no count for that exact spot");
  expect(await out.innerText()).not.toMatch(/\d%/);
  await expect(choice(page, "Fusiform gyrus")).toBeVisible();
  await noSideways(page); await clean(page);
  await page.screenshot({ path: `test-results/spot-${page.viewportSize()!.width}.png` });
  await out.getByRole("button", { name: /None of these/ }).click();
  await out.getByRole("button", { name: "It’s not here" }).click();
  await expect(out).toContainText("Nothing to count here");
  await expect(out).toContainText("I have no count for that exact spot");
});

test("the whole list can be searched with the keyboard, and says so when there is nothing", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByLabel(/Paste a sentence/).fill("The prefrontal cortex lit up when they lied.");
  await page.getByRole("button", { name: "Look it up" }).click();
  const out = page.locator(".results"), all = counts.areas.length;
  await expect(out.locator(".ask")).toContainText("too big for one count");
  await out.getByRole("button", { name: `None of these, show all ${all}` }).click();
  const box = out.getByLabel(`Search the ${all} areas I have counts for`);
  await expect(box).toBeFocused();
  await expect(out.locator(".choice")).toHaveCount(all);
  await noSideways(page); await clean(page);
  await box.fill("zzz");
  await expect(out.locator(".ask")).toContainText("I don’t have counts for “zzz”.");
  await box.fill("hippo");
  await page.keyboard.press("Tab");
  await expect(choice(page, "Hippocampus")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(out.locator(".ask").getByRole("heading")).toHaveText("Which feeling or ability?");
});

test("a pasted article lists the sentences it can look up, in order, and a tap opens the counts", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const out = page.locator(".results").first(), picks = out.locator(".pick");
  await page.getByRole("button", { name: /An article/ }).click();
  await expect(out).toContainText("It doesn’t say which sentences are wrong.");
  await expect(out.getByRole("heading").first()).toHaveText(`I can look up ${await picks.count()} of 10 sentences.`);
  expect(await picks.locator("b").allInnerTexts()).toEqual(["Nucleus accumbens", "Amygdala", "Insula", "Hippocampus", "Fear center"]);
  await expect(out.locator(".result")).toHaveCount(0);
  await picks.nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(picks.nth(1)).toHaveAttribute("aria-expanded", "true");
  await expect(out.locator(".result")).toHaveCount(1);
  await expect(out.locator(".result")).toContainText("% mention anxiety");
  await noSideways(page);
  await clean(page);
  await picks.nth(1).click();
  await expect(out.locator(".result")).toHaveCount(0);
  expect(await page.locator("body").innerText()).not.toMatch(/too strong|too far|fair as written/i);
});

test("a very long paste is read to 20,000 characters, says so, and doesn't freeze the page", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const line = "When shoppers felt anxious about the wait, their amygdala became more active. The shop was busy that day, and nobody minded. ";
  await page.getByLabel(/Paste a sentence/).fill(line.repeat(200));
  const slow = await page.context().newCDPSession(page);
  await slow.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const ms = await page.evaluate(async () => {
    const from = performance.now();
    document.querySelector<HTMLButtonElement>(".yours form button")!.click();
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
    return performance.now() - from;
  });
  await expect(page.locator(".results").first()).toContainText("I read the first 20,000 characters.");
  expect(await page.locator(".pick").count()).toBeGreaterThan(150);
  expect(ms).toBeLessThan(2500);
  console.log(`20,000 characters at a quarter of the speed: ${Math.round(ms)} ms`);
});

test("the extension page's button shows a note for a selected sentence, then the next one", async ({ page }) => {
  const bad = watch(page);
  await page.goto("/extension/", { waitUntil: "networkidle" });
  const go = page.getByRole("button", { name: "Try it on this page" }), note = page.locator(".note");
  await go.click();
  await expect(note).toContainText("nucleus accumbens");
  await expect(note).toBeInViewport({ ratio: 0.95 });
  await page.evaluate(() => scrollTo(0, 0));
  await go.click();
  await expect(note).toContainText("% mention anxiety");
  await expect(note).toHaveCount(1);
  await page.locator(".bar").getByRole("button", { name: "Clear" }).click();
  await expect(note).toHaveCount(0);
  expect(bad).toEqual([]);
});

test("on a small phone, Copy and Hide are both in sight in the extension note", async ({ page }) => {
  for (const height of [812, 667, 553]) {
    await page.setViewportSize({ width: 375, height });
    await page.goto("/extension/", { waitUntil: "networkidle" });
    for (const says of ["nucleus accumbens", "% mention anxiety"]) {
      await page.getByRole("button", { name: "Try it on this page" }).click();
      const note = page.locator(".note");
      await expect(note).toContainText(says);
      // What a finger would hit at the middle of each button is that button, not something lying over it.
      for (const name of ["Copy", "Hide"])
        await expect.poll(() => note.getByRole("button", { name, exact: true }).evaluate((b) => { const r = b.getBoundingClientRect(); return (b.getRootNode() as ShadowRoot).elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b; }), { message: `${name} at ${height}` }).toBe(true);
    }
    // Back to a question: there is nothing to copy. Back to the counts: one Copy, not two.
    const note = page.locator(".note");
    await note.getByRole("button", { name: "Change the feeling or ability" }).click();
    await expect(note.getByRole("button", { name: "Copy", exact: true })).toHaveCount(0);
    await note.getByRole("button", { name: "Keep it" }).click();
    await expect(note.getByRole("button", { name: "Copy", exact: true })).toHaveCount(1);
  }
  // A window that gets shorter moves Copy down beside Hide. A keyboard user on Copy stays on it.
  await page.setViewportSize({ width: 1000, height: 1000 });
  await page.goto("/extension/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Try it on this page" }).click();
  const copy = page.locator(".note").getByRole("button", { name: "Copy", exact: true });
  await copy.focus();
  await expect(page.locator(".note .end .copy")).toHaveCount(0);
  await page.setViewportSize({ width: 1000, height: 480 });
  await expect(page.locator(".note .end .copy")).toHaveCount(1);
  await expect(copy).toBeFocused();
});

test("guess the study: the brain never covers the words on a tablet", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/guess/");
  const over = () => page.evaluate(() => {
    const c = document.querySelector(".game-brain")!.getBoundingClientRect(), r = document.createRange(), w = document.createTreeWalker(document.querySelector(".game-words")!, NodeFilter.SHOW_TEXT);
    const boxes = [...document.querySelectorAll(".picks button, .chances i")].map((e) => e.getBoundingClientRect());
    while (w.nextNode()) { r.selectNodeContents(w.currentNode); boxes.push(...r.getClientRects()); }
    // Headings are set tight, so a line's box may reach a few pixels past its letters.
    return boxes.filter((q) => Math.min(q.right, c.right) - Math.max(q.left, c.left) > 0 && Math.min(q.bottom, c.bottom) - Math.max(q.top, c.top) > 6).length;
  });
  const sizes = [[700, 1000], [761, 1000], [768, 1024], [820, 1180], [912, 1368], [1024, 768], [1024, 1366], [1100, 900], [1160, 900], [1161, 900]];
  for (const step of ["question", "answer"]) {
    if (step === "answer") await page.getByRole("button", { name: "Fear", exact: true }).click();
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      expect(await over(), `${step} at ${width}`).toBe(0);
      await noSideways(page);
    }
  }
});

test("guess the study: a whole lap of the 80 studies, and the page still answers", async ({ page }) => {
  test.setTimeout(90000);
  const bad = watch(page);
  await page.goto("/guess/");
  await expect(page.locator(".picks button").first()).toBeEnabled();
  // Everything happens inside the page, so a step that never ends or keeps getting slower shows up here.
  const run = await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame), left: string[] = [];
    let worst = 0;
    const press = async (sel: string, then: string) => {
      const t = performance.now(); (document.querySelector(sel) as HTMLButtonElement).click();
      for (let i = 0; i < 60 && !document.querySelector(then); i++) await frame();
      worst = Math.max(worst, performance.now() - t);
      if (!document.querySelector(then)) left.push(sel);
    };
    for (let i = 0; i < 81; i++) { await press(`.picks button:nth-child(${(i % 8) + 1})`, ".game .btn"); await press(".game .btn", ".picks button:not(:disabled)"); }
    return { left, worst, canvases: document.querySelectorAll("canvas").length };
  });
  expect(run.left).toEqual([]);
  expect(run.canvases).toBe(1);
  expect(run.worst).toBeLessThan(1000);
  await page.locator(".picks button").first().click();
  await expect(page.locator(".game-words")).toContainText("out of 82");
  expect(bad).toEqual([]);
});

test("guess the study: you, then the model, then the next one", async ({ page }) => {
  const bad = watch(page);
  await page.goto("/guess/");
  const pick = page.getByRole("group", { name: "Pick a topic" }).getByRole("button");
  await expect(pick.first()).toBeEnabled();
  await noSideways(page);
  await pick.first().click();
  await expect(page.locator(".verdicts")).toContainText("You said");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fear");
  await expect(page.locator(".paper a")).toHaveAttribute("href", "https://pubmed.ncbi.nlm.nih.gov/22227141/");
  await expect(page.locator(".game-words")).toContainText("with words on its list in this title or abstract");
  await expect(page.locator(".chances li").first()).toContainText("%");
  await clean(page);
  await page.getByRole("button", { name: "Next study" }).click();
  await expect(page.getByRole("heading", { name: "What was this study about?" })).toBeFocused();
  expect(bad).toEqual([]);
});

for (const path of ["/", "/guess/", "/method/", "/extension/", "/privacy/"])
  test(`${path} has no axe problems and no sideways scroll`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const bad = watch(page);
    await page.goto(path, { waitUntil: "networkidle" });
    await clean(page); await noSideways(page);
    if (path === "/") {
      await page.getByRole("button", { name: "Look up this claim" }).click();
      await page.getByRole("button", { name: /A feeling/ }).click();
      await expect(page.locator(".results")).toContainText("never mention it.");
      await clean(page);
    }
    expect(bad).toEqual([]);
  });

test("the method page compares the model and always saying memory on the same studies", async ({ page }) => {
  await page.goto("/method/");
  const one = (x: number) => `${(100 * x).toFixed(1)}%`;
  const bars = page.locator("#model dl.scores").first();
  await expect(bars.locator("b")).toHaveText([one(model.all_test.model.value), one(model.all_test.most_common_topic.value)]);
  await expect(page.locator("#model")).toContainText(`all ${model.test_studies.toLocaleString("en-US")} studies`);
  await expect(page.getByText(/always saying .memory/i)).toHaveCount(1);
});

test("reduced motion shows the fixed sentence at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Look up this claim" }).click();
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && Number(a.effect?.getTiming().duration) > 50).length)).toBe(0);
  expect(await page.locator(".honest-text .line").evaluateAll((l) => l.map((e) => getComputedStyle(e).opacity))).toEqual(["1", "1", "1"]);
});

test("the tap draws the pencil line and lights the area, and nothing else on the page moves by itself", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const brain = () => page.locator("canvas").first().evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
  const before = await brain();
  await page.mouse.move(20, 300); await page.waitForTimeout(400);
  expect(await brain()).toBe(before);
  // Read in the same task as the tap, so a slow machine can't miss the line being drawn.
  const moving = await page.evaluate(async () => {
    const seen = new Set<string>();
    const name = (e: Element) => (e.closest(".hero-brain") ? `brain ${e.tagName.toLowerCase()}` : e.className);
    document.addEventListener("transitionrun", (e) => { if (!(e.target as Element).closest("button, a")) seen.add(name(e.target as Element)); });
    document.addEventListener("animationstart", (e) => seen.add(e.animationName));
    [...document.querySelectorAll("button")].find((b) => b.textContent === "Look up this claim")!.click();
    await new Promise((r) => setTimeout(r, 1200));
    return [...seen].sort();
  });
  expect(moving).toEqual(["brain canvas", "brain img", "line-out"]);
  expect(await brain()).not.toBe(before);
  await expect(page.locator(".hero .tag")).toHaveText("Insula");
  await page.getByRole("button", { name: /A feeling/ }).click();
  await expect(page.locator(".result h3")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".answer .tag")).toHaveText("Amygdala");
  await page.goto("/guess/", { waitUntil: "networkidle" });
  const study = await brain();
  await page.mouse.move(300, 20); await page.waitForTimeout(400);
  expect(await brain()).toBe(study);
});

test("the proof number is there with reduced motion, and shows once scrolled to without it", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const split = page.locator(".split"), hidden = () => split.evaluate((e) => "wait" in (e as HTMLElement).dataset);
  expect(await hidden()).toBe(true);
  await split.scrollIntoViewIfNeeded(); await page.mouse.wheel(0, 400);
  await expect.poll(hidden).toBe(false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "networkidle" });
  await page.evaluate(() => scrollTo(0, 0));
  expect(await hidden()).toBe(false);
});

test("the two proof blocks and the dots are cut at the counted share", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const lit = area("amygdala").lit, both = (counts.both as Record<string, Record<string, number>>).amygdala.fear_anxiety;
  const [a, b] = await page.locator(".blocks p").evaluateAll((p) => p.map((e) => (e as HTMLElement).offsetWidth));
  expect(Math.abs(a / (a + b) - (lit - both) / lit)).toBeLessThan(0.02);
  const dots = await page.locator(".strip:visible path").evaluateAll((p) => p.map((e) => e.getAttribute("d")!.split("M").length - 1));
  // On a phone one dot stands for ten studies, and the page says so.
  const each = page.viewportSize()!.width < 761 ? 10 : 1;
  await expect(page.locator(".fear-key span:visible")).toHaveText(each === 1 ? "one study" : "10 studies");
  expect(dots).toEqual([Math.round((lit - both) / each), Math.round(lit / each) - Math.round((lit - both) / each)]);
});

for (const [width, height] of [[375, 667], [390, 664], [820, 1180], [1366, 625], [1440, 700]])
  test(`the button and the brain are on the first screen at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "networkidle" });
    const button = await page.getByRole("button", { name: "Look up this claim" }).boundingBox(), brain = await page.locator(".hero-brain").boundingBox();
    expect(button!.y + button!.height).toBeLessThanOrEqual(height);
    expect(height - brain!.y).toBeGreaterThan(75);
    await noSideways(page);
  });

test("an area found only on the left is lit in full and says left side", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator("textarea").fill("Broca's area lit up when people read the words, so it is about language.");
  await page.getByRole("button", { name: "Look it up" }).click();
  // "Words" can mean many things, so it asks for the feeling first.
  await choice(page, "Language").click();
  await expect(page.locator(".answer .tag")).toHaveText("Broca's area, left side");
  const strongest = await page.locator(".answer canvas").evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let a = 0;
    for (let i = 3; i < d.length; i += 4) a = Math.max(a, d[i]);
    return a;
  });
  expect(strongest).toBeGreaterThan(240);
});
