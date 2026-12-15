// Client bundle for the space.
//
// Bundling is owned by the SDK so every space produces an identical
// production-mode React bundle. See @hatch/space-sdk/build for the
// canonical Bun.build() configuration (entrypoint, outdir, NODE_ENV
// define, asset naming, tailwind plugin).

import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildClient } from "@hatch/space-sdk/build";

await buildClient();

// Static files that must sit at the site root (robots.txt) are not part of
// the bundle; copy them from client/public into client/dist so both the
// prebuilt export and any static hosting serve /robots.txt. The standalone
// server also answers /robots.txt directly as a fallback.
const here = dirname(fileURLToPath(import.meta.url));
const robotsSrc = join(here, "public", "robots.txt");
if (existsSync(robotsSrc)) {
  mkdirSync(join(here, "dist"), { recursive: true });
  copyFileSync(robotsSrc, join(here, "dist", "robots.txt"));
}
