import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const live: { key: string; value: string }[] = JSON.parse(readFileSync("vercel.json", "utf8")).headers[0].headers;

test("the live site and the preview site send the same headers, and none of the needed ones is missing", () => {
  const preview = readFileSync("public/_headers", "utf8").trim().split("\n").slice(1).map((l) => l.trim());
  expect(preview).toEqual(live.map((h) => `${h.key}: ${h.value}`));
  const of = (k: string) => live.find((h) => h.key === k)?.value ?? "";
  for (const rule of ["default-src 'self'", "connect-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'none'", "frame-ancestors 'none'"]) expect(of("Content-Security-Policy")).toContain(rule);
  expect(of("X-Frame-Options")).toBe("DENY");
  expect(of("X-Content-Type-Options")).toBe("nosniff");
  expect(of("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  for (const x of ["geolocation", "camera", "microphone", "payment", "usb"]) expect(of("Permissions-Policy")).toContain(`${x}=()`);
});

test("the test server answers a broken address and keeps running", async () => {
  const s = spawn("node", ["scripts/serve.mjs"], { env: { ...process.env, PORT: "0" } });
  try {
    const url = await new Promise<string>((ok, no) => { s.stdout.once("data", (d) => ok(String(d).trim())); s.once("exit", no); });
    expect((await fetch(`${url}/%E0%A4%A`)).status).toBe(404);
    expect((await fetch(`${url}/no-such-page/`)).status).toBe(404);
  } finally { s.kill(); }
});
