import { chromium, expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The browser presses the real toolbar button (Extensions.triggerAction), so this is the shipped build with its shipped permissions.
// Chromium 151 (Playwright 1.62) often misses the toolbar press; the build that comes with 1.66.1 doesn't. CHROMIUM_PATH tries another one.
const browser = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: "chromium" };
test("marks the leaps, leaves the fair ones, sends nothing, clears", async ({ viewport }) => {
  const dir = resolve("dist/extension");
  const m = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  expect(m.permissions).toEqual(["activeTab", "scripting"]);
  expect(m.host_permissions).toBeUndefined();
  const ctx = await chromium.launchPersistentContext("", { ...browser, headless: true, viewport, args: [`--disable-extensions-except=${dir}`, `--load-extension=${dir}`, "--enable-unsafe-extension-debugging", "--mute-audio"] });
  const sw = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent("serviceworker"));
  const id = new URL(sw.url()).host;
  const page = await ctx.newPage();
  await page.goto("http://localhost:3180/extension/", { waitUntil: "networkidle" });
  const before = await page.locator(".sample").innerHTML();
  const asked: string[] = [];
  page.on("request", (r) => asked.push(r.url()));
  const cdp = await ctx.browser()!.newBrowserCDPSession();
  const { targetInfos } = await cdp.send("Target.getTargets", { filter: [{ type: "tab" }] });
  const tab = targetInfos.find((t) => t.url.includes("/extension"))!;
  const click = () => cdp.send("Extensions.triggerAction" as any, { id, targetId: tab.targetId } as any);
  await click();
  await expect(page.locator(".bar span")).toHaveText("3 brain claims go too far here");
  await expect(page.locator(".note")).toHaveCount(3);
  for (const n of await page.locator(".note").all()) { await expect(n).toContainText("% mention"); await expect(n).toContainText("never mention it."); }
  expect(await page.locator(".sample").innerHTML()).toBe(before);
  expect(asked).toEqual([]);
  const seen = page.locator(".note:visible");
  if (viewport!.width < 720) {
    // On a phone the notes would cover the article, so there is one at a time and Next brings the next one.
    await expect(seen).toHaveCount(1);
    const first = await seen.innerText();
    const next = page.getByRole("button", { name: "Next" });
    await next.click(); // The first press goes to the first claim.
    await expect(seen).toBeInViewport();
    expect(await seen.innerText()).toBe(first);
    await next.click();
    await expect(seen).toHaveCount(1);
    expect(await seen.innerText()).not.toBe(first);
  } else {
    await expect(seen).toHaveCount(3);
    const boxes = (await Promise.all((await seen.all()).map((n) => n.boundingBox()))).map((b) => b!);
    for (let i = 1; i < boxes.length; i++) expect(boxes[i].y).toBeGreaterThanOrEqual(boxes[i - 1].y + boxes[i - 1].height);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await seen.first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `test-results/ext-${viewport!.width}.png` });
  await click();
  await expect(page.locator(".bar")).toHaveCount(0);
  await ctx.close();
});
