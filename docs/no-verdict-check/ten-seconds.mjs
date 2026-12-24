// node docs/no-verdict-check/ten-seconds.mjs [url] [width] [3G or 4G]   Time to a useful result for a new visitor: a cold load on a slow phone line and a slow phone chip.
// Every number is from the start of the page load to the answer being drawn. "paced" adds a person's time: looking, scrolling, tapping.
import { chromium } from "@playwright/test";
const url = process.argv[2] ?? "http://localhost:3180/";
const NETS = { "slow 3G (400 kb/s, 400 ms)": [400, 400], "slow 4G (1.6 Mb/s, 150 ms)": [1600, 150] };
const [, , , onlyW, onlyNet] = process.argv;
const SAY = "The insula lit up when they heard the phone, so they were in love.";
const browser = await chromium.launch(), out = [];
for (const [w, h] of [[375, 812], [1440, 900]].filter(([w]) => !onlyW || w === +onlyW)) for (const [net, [kbps, ms]] of Object.entries(NETS).filter(([n]) => !onlyNet || n.includes(onlyNet))) for (const what of ["one tap", "paste", "paste paced"]) {
  const runs = [];
  for (let i = 0; i < 3; i++) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500 }), p = await c.newPage(), cdp = await c.newCDPSession(p);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: ms, downloadThroughput: kbps * 125, uploadThroughput: kbps * 125 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const t0 = Date.now(), wait = (n) => p.waitForTimeout(n);
    await p.goto(url, { waitUntil: "commit" });
    if (what === "one tap") {
      await p.getByRole("button", { name: "Look up this claim" }).click();
      await p.locator(".honest-text strong").first().waitFor();
    } else {
      const box = p.locator("#claim"), go = p.getByRole("button", { name: "Look it up" });
      await box.waitFor();
      if (what.endsWith("paced")) {
        await wait(1500);
        while ((await box.boundingBox()).y > h - 200) { await p.mouse.move(w / 2, h / 2); await p.mouse.wheel(0, h * 0.7); await wait(500); }
        await wait(500);
      }
      await box.fill(SAY);
      if (what.endsWith("paced")) await wait(700);
      await go.click();
      // A tap that lands before the page's code has loaded must not be lost.
      await p.locator(".results .result .honest-text").first().waitFor({ timeout: 20000 }).catch(() => {});
      if (!(await p.locator(".results .result .honest-text").count())) { runs.push(null); await c.close(); continue; }
    }
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    runs.push((Date.now() - t0) / 1000);
    await c.close();
  }
  const row = { width: w, net, what, runs, slowest: runs.includes(null) ? "LOST" : Math.max(...runs) };
  out.push(row); console.log(JSON.stringify(row));
}
await browser.close();
