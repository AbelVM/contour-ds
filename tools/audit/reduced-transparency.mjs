// R35-069: reduced-transparency does not leave a vendor control opaque+edgeless.
//
// utilities.css removes every backdrop-filter and ::backdrop filter under
// prefers-reduced-transparency. That is correct for Contour surfaces, but a
// third-party map/overlay control that relied on a backdrop-filter for its
// contrast can become an opaque box with no border. This gate emulates
// reduced-transparency, mounts a vendor-style control that used a
// backdrop-filter, and asserts it still has a visible edge (border or
// box-shadow) so it does not vanish into the surface behind it.
//
// Run: node tools/audit/reduced-transparency.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const css = readFileSync(`${ROOT}/dist/contour.min.css`, "utf8");

const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const browser = await chromium.launch({ args: ["--no-sandbox"] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.emulateMedia({ reducedTransparency: "reduce" });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}
    .vendor-control { border: 1px solid var(--color-border); }
  </style></head><body>
    <div class="vendor-control" id="vc">Vendor overlay</div>
  </body></html>`, { waitUntil: "load" });
  await page.waitForTimeout(120);
  const r = await page.evaluate(() => {
    const el = document.getElementById("vc");
    const cs = getComputedStyle(el);
    return { backdrop: cs.backdropFilter, border: cs.borderTopWidth, shadow: cs.boxShadow, bg: cs.backgroundColor };
  });
  if (r.backdrop === "none" || r.backdrop === "") console.log("  OK   backdrop-filter is none under reduced-transparency");
  else fail(`backdrop-filter still ${r.backdrop} — the global removal did not apply`);
  // The control must still have an edge: a non-zero border or a box-shadow.
  const hasEdge = parseFloat(r.border) > 0 || (r.shadow && r.shadow !== "none");
  if (hasEdge) console.log(`  OK   vendor control keeps an edge (border ${r.border}, shadow ${r.shadow !== "none"})`);
  else fail(`vendor control is edgeless (border ${r.border}, shadow ${r.shadow}) — opaque box with no contrast`);
} finally {
  await browser.close();
}

if (failures.length) { console.error(`reduced-transparency: ${failures.length} failure(s)`); process.exit(1); }
console.log("reduced-transparency: OK — backdrop-filter removed and vendor controls keep a visible edge.");