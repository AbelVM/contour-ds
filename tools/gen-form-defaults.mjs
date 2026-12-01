// R32-02: generate the per-control default-value map for the component
// contract. A control's default is what the inner native control holds when no
// `value` / `checked` attribute is authored — the value a form submits before
// the user touches it. This mounts each form-associated element in Chromium and
// reads that default, so the contract can publish it without a hand list.
//
// Run: node tools/gen-form-defaults.mjs [out.json]   (default: src/js/wc/form-defaults.json)
import { chromium } from "./audit/lib/browser.mjs";
import { readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = process.argv[2] || `${ROOT}/src/js/wc/form-defaults.json`;
const css = readFileSync(`${ROOT}/dist/contour.min.css`, "utf8");
const wc = readFileSync(`${ROOT}/dist/contour-wc.min.js`, "utf8");
const inv = JSON.parse(readFileSync(`${ROOT}/dist/contour.components.json`, "utf8"));
const tags = inv.blocks.filter((b) => b.formAssociated).map((b) => b.name.replace(/^c-/, "contour-"));

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body></body></html>`);
await page.addScriptTag({ content: wc });
await page.waitForFunction(() => customElements.get("contour-input"), null, { timeout: 15000 });

const out = {};
for (const tag of tags) {
  const def = await page.evaluate(async (tag) => {
    const el = document.createElement(tag);
    document.body.appendChild(el);
    await new Promise((r) => setTimeout(r, 30));
    const ctl = el.querySelector("input, select, textarea");
    const d = { value: ctl ? ctl.value : null, checked: ctl && (ctl.type === "checkbox" || ctl.type === "radio") ? ctl.checked : null };
    el.remove();
    return d;
  }, tag);
  out[tag] = def;
}

await browser.close();
writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");
console.log(`gen-form-defaults: wrote ${Object.keys(out).length} control defaults to ${OUT}`);