// Serves out/ on port 3180 (or PORT) with the same headers as the live site. For tests and local looks.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
const rules = JSON.parse(await readFile("vercel.json", "utf8")).headers[0].headers;
const type = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".txt": "text/plain; charset=utf-8", ".bin": "application/octet-stream", ".zip": "application/zip", ".csv": "text/csv" };
const root = join(process.cwd(), "out");
createServer(async (q, r) => {
  let p = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname));
  if (p.endsWith("/")) p += "index.html";
  let body, code = 200, file = join(root, p);
  if (!file.startsWith(root)) file = join(root, "404.html");
  try { body = await readFile(file); } catch { code = 404; file = join(root, "404.html"); body = await readFile(file).catch(() => "Not found"); }
  for (const h of rules) r.setHeader(h.key, h.value);
  r.writeHead(code, { "content-type": type[extname(file)] ?? "application/octet-stream" });
  r.end(body);
}).listen(Number(process.env.PORT ?? 3180), function () { console.log(`http://localhost:${this.address().port}`); });
