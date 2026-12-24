import { chromium, expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The browser presses the real toolbar button (Extensions.triggerAction), so this is the shipped build with its shipped permissions.
// Chromium 151 (Playwright 1.62) often misses the toolbar press; the build that comes with 1.66.1 doesn't. CHROMIUM_PATH tries another one.
const browser = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: "chromium" };
/** The shipped build in its own browser, on the extension page, with a way to press its toolbar button. */
async function open(viewport: { width: number; height: number } | null) {
  const dir = resolve("dist/extension");
  const m = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  expect(m.permissions).toEqual(["activeTab", "scripting"]);
  expect(m.host_permissions).toBeUndefined();
  const ctx = await chromium.launchPersistentContext("", { ...browser, headless: true, viewport, args: [`--disable-extensions-except=${dir}`, `--load-extension=${dir}`, "--enable-unsafe-extension-debugging", "--mute-audio"] });
  const sw = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent("serviceworker"));
  const id = new URL(sw.url()).host;
  const page = await ctx.newPage();
  await page.goto(`${process.env.BASE_URL ?? `http://localhost:${process.env.PORT ?? 3180}`}/extension/`, { waitUntil: "networkidle" });
  const before = await page.locator(".sample").innerHTML();
  const asked: string[] = [];
  page.on("request", (r) => asked.push(r.url()));
  const cdp = await ctx.browser()!.newBrowserCDPSession();
  const { targetInfos } = await cdp.send("Target.getTargets", { filter: [{ type: "tab" }] });
  const tab = targetInfos.find((t) => t.url.includes("/extension"))!;
  const click = () => cdp.send("Extensions.triggerAction" as any, { id, targetId: tab.targetId } as any);
  const note = page.locator(".note");
  const select = (n: number) => page.evaluate((n) => { const e = document.querySelectorAll(".sample p:not(.small)")[n]; e.scrollIntoView({ block: "center" }); getSelection()!.selectAllChildren(e); }, n);
  return { ctx, page, before, asked, click, note, select };
}

test("shows a note only for the sentence you select, changes nothing, sends nothing, clears", async ({ viewport }) => {
  const { ctx, page, before, asked, click, note, select } = await open(viewport);
  await click();
  // Nothing is marked and nothing is said about the page until someone selects a sentence.
  await expect(page.locator(".bar span")).toHaveText("Select a sentence about the brain");
  await page.waitForTimeout(500);
  await expect(note).toHaveCount(0);
  expect(await page.evaluate(() => (CSS as any).highlights.size)).toBe(0);
  await select(1);
  await expect(note).toContainText("% mention anxiety");
  await expect(note).toContainText("never mention it.");
  await expect(note).toBeInViewport();
  await page.screenshot({ path: `test-results/ext-${viewport!.width}.png` });
  // Hide closes it, and the next sentence opens a new one.
  await note.getByRole("button", { name: "Hide" }).click();
  await page.waitForTimeout(500);
  await expect(note).toHaveCount(0);
  // Dragging over the same sentence again brings the note back.
  const line = (await page.locator(".sample p:not(.small)").nth(1).boundingBox())!;
  await page.mouse.move(line.x + 2, line.y + 8);
  await page.mouse.down();
  await page.mouse.move(line.x + line.width - 4, line.y + line.height - 6, { steps: 4 });
  await page.mouse.up();
  await expect(note).toContainText("% mention anxiety");
  await note.getByRole("button", { name: "Hide" }).click();
  await select(4);
  await expect(note).toHaveCount(1);
  // A nickname and a sound: it asks for both before it shows a number.
  await expect(note).toContainText("is a nickname, not the name of an area");
  expect(await note.innerText()).not.toContain("%");
  await note.getByRole("button", { name: "Amygdala" }).click();
  await expect(note).toContainText("Which feeling or ability?");
  expect(await note.innerText()).not.toContain("%");
  await note.getByRole("button", { name: "Fear, threat or anxiety" }).click();
  await expect(note).toContainText("% mention fear, threat or anxiety");
  await note.getByRole("button", { name: "Copy" }).first().click();
  await expect(note.getByRole("button", { name: /Copied|Selected/ }).first()).toBeVisible();
  await page.waitForTimeout(500);
  await expect(note).toHaveCount(1);
  await select(3);
  // It names the temporal lobe too, so it checks which place is meant, then shows what studies of that area mention.
  await note.getByRole("button", { name: "Hippocampus" }).click();
  await note.getByRole("button", { name: /None of these/ }).click();
  await note.getByRole("button", { name: "It’s not here" }).click();
  await expect(note).toContainText("What studies of the hippocampus mention");
  expect(await page.locator(".sample").innerHTML()).toBe(before);
  expect(asked).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await click();
  await expect(page.locator(".bar")).toHaveCount(0);
  await ctx.close();
});

test("says so when a spot has no count, and asks only for the area when a nickname is plain", async ({ viewport }) => {
  const { ctx, page, before, asked, click, note, select } = await open(viewport);
  await click();
  await expect(page.locator(".bar span")).toHaveText("Select a sentence about the brain");
  // These sentences are not on the page, so they stand in for one of its lines. The line goes back afterwards.
  const line2 = page.locator(".sample p:not(.small)").nth(1), was = await line2.innerHTML();
  const put = (t: string) => line2.evaluate((e, t) => { getSelection()!.removeAllRanges(); e.textContent = t; }, t);
  await put("The fusiform face area lit up when they fell in love.");
  await select(1);
  await expect(note).toContainText("I have no count for that exact spot");
  expect(await note.innerText()).not.toMatch(/\d%/);
  await put("The brain’s reward center lit up when shoppers saw the sale sign.");
  await select(1);
  // The note before this one has a "Nucleus accumbens" button too, so wait for the new one.
  await expect(note).toContainText("“Reward center” is a nickname");
  await note.getByRole("button", { name: "Nucleus accumbens" }).click();
  await expect(note).toContainText("% mention reward");
  await line2.evaluate((e, h) => { e.innerHTML = h; }, was);
  expect(await page.locator(".sample").innerHTML()).toBe(before);
  expect(asked).toEqual([]);
  await ctx.close();
});
