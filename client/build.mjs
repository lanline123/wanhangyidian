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

// Static files that must sit at the site root (robots.txt, sitemap.xml,
// favicon.png, favicon.ico, og-image.jpg) are not part of the bundle;
// copy them from client/public into client/dist so both the prebuilt
// export and any static hosting serve them at /, e.g. /sitemap.xml,
// /favicon.ico and /og-image.jpg (the og:image / twitter:image target).
// The standalone server also answers them directly as a fallback.
const here = dirname(fileURLToPath(import.meta.url));
mkdirSync(join(here, "dist"), { recursive: true });
for (const name of ["robots.txt", "sitemap.xml", "favicon.png", "favicon.ico", "og-image.jpg"]) {
  const src = join(here, "public", name);
  if (existsSync(src)) copyFileSync(src, join(here, "dist", name));
}
