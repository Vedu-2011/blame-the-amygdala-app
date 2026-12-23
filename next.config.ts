import type { NextConfig } from "next";
// A folder of plain files. There is no server, so there is nowhere for a pasted sentence to go.
const config: NextConfig = { output: "export", trailingSlash: true, devIndicators: false, images: { unoptimized: true } };
export default config;
