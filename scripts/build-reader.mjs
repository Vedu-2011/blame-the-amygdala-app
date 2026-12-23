// Bundles the sentence reader into one plain module, dist/reader.mjs, so the data repo can score exactly what the app runs.
import { build } from "esbuild";
await build({ entryPoints: ["src/lib/reader/entry.ts"], bundle: true, format: "esm", outfile: "dist/reader.mjs", alias: { "@": "./src" }, legalComments: "none" });
