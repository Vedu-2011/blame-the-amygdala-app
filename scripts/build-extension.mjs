// Builds the Chrome extension into dist/extension and zips it to public/blame-the-amygdala-extension.zip.
import { build } from "esbuild";
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
const out = "dist/extension";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
await build({ entryPoints: ["extension/src/page.ts", "extension/src/background.ts"], bundle: true, minify: true, format: "iife", target: "chrome114", outdir: out, alias: { "@": "./src" }, legalComments: "none" });
cpSync("extension/manifest.json", `${out}/manifest.json`);
cpSync("LICENSE", `${out}/LICENSE.txt`);
cpSync("public/data/NEUROQUERY-LICENSE.txt", `${out}/NEUROQUERY-LICENSE.txt`);
// The icon: a struck-out capital A.
const b = await chromium.launch();
for (const s of [16, 48, 128]) {
  const p = await b.newPage({ viewport: { width: s, height: s } });
  await p.setContent(`<body style="margin:0"><svg width="${s}" height="${s}" viewBox="0 0 128 128"><rect width="128" height="128" rx="26" fill="#ffc4bc"/><path d="M20 108 52 18h24l32 90H84l-5-17H48l-5 17Zm34-36h20L64 40Z" fill="#2a0713"/><rect x="8" y="58" width="112" height="14" rx="3" fill="#1530c9"/></svg>`);
  writeFileSync(`${out}/icon${s}.png`, await p.screenshot({ omitBackground: true }));
  await p.close();
}
await b.close();
const zip = "public/blame-the-amygdala-extension.zip";
rmSync(zip, { force: true });
execFileSync("zip", ["-qrX", `../../${zip}`, "."], { cwd: out });
console.log("built", zip);
// The same script, for the "Run it on this page" button.
cpSync(`${out}/page.js`, "public/extension-page.js");
