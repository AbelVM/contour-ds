// R32-22: a real Tailwind v4 build, not just a static bridge check. This
// builds a tiny Vite + @tailwindcss/vite project that imports Tailwind, the
// shipped `contour.min.css` and the `contour-theme.css` bridge, then asserts:
//   - the cascade layer order survives (Tailwind's theme/base/components/utilities
//     plus Contour's own tokens/base/components/utilities),
//   - a Contour-token utility is generated (`bg-primary` -> var(--color-primary)),
//   - the `@theme inline` bridge did NOT redeclare the token cyclically.
//
// Needs `tailwindcss` + `@tailwindcss/vite` installed (dev-only). Run:
//   node tools/audit/tailwind-build.mjs   (exit 1 on failure)
import { execSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const VITE = join(ROOT, "node_modules", ".bin", "vite");
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

// Dev-only: needs `npm install --no-save tailwindcss @tailwindcss/vite`. Exit
// non-zero when absent so a skipped check cannot read as passing.
try {
  readFileSync(join(ROOT, "node_modules", "@tailwindcss", "vite", "package.json"));
} catch {
  console.error("tailwind-build: FAIL — tailwindcss / @tailwindcss/vite not installed (install with `npm install --no-save tailwindcss @tailwindcss/vite`)");
  process.exit(1);
}

// Build inside the repo's tmp/ so the repo's node_modules resolves the plugin.
const dir = mkdtempSync(join(ROOT, "tmp", "contour-tw-"));
try {
  writeFileSync(join(dir, "contour.css"), readFileSync(join(ROOT, "dist", "contour.css"), "utf8"));
  writeFileSync(join(dir, "contour-theme.css"), readFileSync(join(ROOT, "integrations", "tailwind", "contour-theme.css"), "utf8"));
  writeFileSync(join(dir, "main.css"), '@import "tailwindcss";\n@import "./contour.css";\n@import "./contour-theme.css";\n');
  writeFileSync(
    join(dir, "index.html"),
    '<!doctype html><html><head><meta charset="utf-8"><script type="module" src="/main.js"></script></head>' +
      '<body class="bg-primary text-muted p-md rounded-md font-sans">hi</body></html>',
  );
  writeFileSync(join(dir, "main.js"), 'import "./main.css";\n');
  writeFileSync(
    join(dir, "vite.config.js"),
    'import { defineConfig } from "vite";\nimport tailwindcss from "@tailwindcss/vite";\n' +
      'export default defineConfig({ plugins: [tailwindcss()] });\n',
  );

  execSync(`"${VITE}" build --logLevel error`, {
    cwd: dir,
    stdio: "inherit",
    env: { ...process.env, NODE_PATH: join(ROOT, "node_modules") },
  });

  const assets = readdirSync(join(dir, "dist", "assets")).filter((f) => f.endsWith(".css"));
  if (!assets.length) fail("tailwind build emitted no CSS asset");
  const out = assets.map((f) => readFileSync(join(dir, "dist", "assets", f), "utf8")).join("\n");

  // Tailwind v4 emits individual `@layer <name>{}` blocks (theme before tokens).
  if (!/@layer\s+theme\s*\{/.test(out)) fail("Tailwind's `@layer theme` block is missing");
  if (!/@layer\s+tokens\s*\{/.test(out)) fail("Contour's `@layer tokens` block was lost in the build");
  const themeAt = out.search(/@layer\s+theme\s*\{/);
  const tokensAt = out.search(/@layer\s+tokens\s*\{/);
  if (themeAt < 0 || tokensAt < 0 || themeAt > tokensAt) {
    fail("cascade order is wrong: `@layer theme` must precede `@layer tokens`");
  }
  // A Contour-token utility must be generated from the bridge.
  if (!/\.bg-primary\s*\{[^}]*background-color:\s*var\(--color-primary\)/s.test(out)) {
    fail("`bg-primary` did not generate `background-color: var(--color-primary)` from the bridge");
  }
  // The system's own `--color-primary` must survive (lightningcss rewrites
  // light-dark() to its light/dark vars) — the bridge must not replace it.
  if (!/--color-primary:\s*var\(--lightningcss-light/.test(out)) {
    fail("the system `--color-primary` declaration was replaced by the bridge");
  }
} catch (err) {
  fail(`tailwind build failed: ${err.message}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`tailwind-build: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log("tailwind-build: OK — Tailwind v4 + Contour bridge build with the cascade order intact and token utilities generated.");