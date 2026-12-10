// Shadow-wrapper content-model gate (R31-19, decision §6.1).
//
// The shadow layer wraps light content in a shadow root for style isolation. A
// DISPLAY block (a card, a callout) survives that: the slot projects its content
// and the wrapper only adds chrome. A CONTROL block does not — DOM ancestry and
// native label association do not cross the shadow boundary, so a control-shaped
// wrapper is a trap that looks like the working light control and does nothing.
//
// R31-03 deleted the five broken control shells (-input/-textarea/-select/
// -table/-scheme-toggle) and kept the label wrappers (-check/-radio/-switch/
// -field). This gate is the regression arm for that decision:
//
//   absent   — the five deleted tags must NOT resolve. A re-added shell is a
//              re-added trap; `customElements.get` returning a constructor fails.
//   labelled — a label wrapper must give its slotted control an accessible name
//              (the shadow <label>'s `for` does not cross the boundary, so the
//              name comes from an explicit aria-label read from the slotted text)
//              and a label click must toggle the control.
//
// It reads the shipped artifact (dist/contour-wc.esm.js), not src/: a wrapper
// that only exists in the source is not a contract a consumer can rely on.
//
// Run: node tools/audit/shadow-content-model.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => {
  failures.push(m);
  console.error("FAIL:", m);
};

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try {
  js = readFileSync(`${ROOT}/${WC_ESM}`, "utf8");
} catch {
  console.error(`shadow-content-model: ${WC_ESM} is missing — run \`node tools/build.mjs\`; this gate reads the shipped bytes, not src/`);
  process.exit(1);
}
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

// The five deleted control shells (R31-03). Each could not hold the state its
// light twin holds, so it was a trap; the gate keeps them deleted.
const DELETED = ["contour-shadow-input", "contour-shadow-textarea", "contour-shadow-select", "contour-shadow-table", "contour-shadow-scheme-toggle"];
// The label wrappers that survived, each with the control markup that exercises
// the association: the input in the default slot, the visible text beside it.
const LABELLED = [
  { tag: "contour-shadow-check", input: '<input type="checkbox">', text: "Agree" },
  { tag: "contour-shadow-radio", input: '<input type="radio" name="g">', text: "One" },
  { tag: "contour-shadow-switch", input: '<input type="checkbox">', text: "On" },
];

const shell = `<!doctype html><html><head><link rel="stylesheet" href="/contour.css"></head><body>
${DELETED.map((t) => `<${t} id="${t}"></${t}>`).join("\n")}
${LABELLED.map((l) => `<${l.tag} id="${l.tag}">${l.input}<span>${l.text}</span></${l.tag}>`).join("\n")}
<contour-shadow-field id="contour-shadow-field"><span slot="label">Name</span><input slot="input"><span slot="hint">hint</span></contour-shadow-field>
<script type="module" src="/wc-esm.js"></script></body></html>`;

const server = createServer((req, res) => {
  if (req.url === "/wc-esm.js") res.writeHead(200, { "content-type": "text/javascript" }).end(js);
  else if (req.url === "/contour.css") res.writeHead(200, { "content-type": "text/css" }).end(css);
  else if (req.url === "/") res.writeHead(200, { "content-type": "text/html" }).end(shell);
  else if (req.url === "/favicon.ico" || req.url.startsWith("/fonts/")) { res.writeHead(204); res.end(); }
  else { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
await page.goto(`${origin}/`, { waitUntil: "load" });
await page.waitForTimeout(500);

// --- absent: the deleted shells must not resolve ---
const absent = await page.evaluate((tags) => tags.map((t) => ({ t, defined: !!customElements.get(t) })), DELETED);
for (const a of absent) if (a.defined) fail(`${a.t} resolves again — a deleted control shell is a re-added trap (R31-03/19)`);

// --- labelled: each wrapper gives its control a name and a working label ---
for (const l of LABELLED) {
  const r = await page.evaluate(async ({ tag, text }) => {
    const host = document.getElementById(tag);
    const input = host.querySelector("input");
    const before = input.checked;
    // Click the shadow label (not the input) — the visible affordance.
    const label = host.shadowRoot.querySelector("label");
    label.click();
    await new Promise((res) => setTimeout(res, 40));
    return { name: input.getAttribute("aria-label"), before, after: input.checked, text };
  }, l);
  if (!r.name || r.name !== l.text) fail(`${l.tag}: control accessible name is ${JSON.stringify(r.name)}, expected ${JSON.stringify(l.text)} — the shadow label does not name a slotted control`);
  if (r.after === r.before) fail(`${l.tag}: clicking the label did not toggle the control (${r.before} -> ${r.after}) — the label association does not cross the shadow boundary`);
}

// --- field: the named "input" slot is labelled and described ---
const field = await page.evaluate(() => {
  const host = document.getElementById("contour-shadow-field");
  const input = host.querySelector("input");
  return { name: input.getAttribute("aria-label"), described: input.getAttribute("aria-describedby") };
});
if (!field.name) fail("contour-shadow-field: the slotted input has no accessible name");
if (!field.described) fail("contour-shadow-field: the slotted input has no aria-describedby for its hint/error");

// --- parts: every wrapper publishes a uniform `base` part (R37-023) ---
const parts = await page.evaluate(() => {
  const all = window.ContourShadowParts || {};
  const names = Object.keys(all);
  const missingBase = names.filter((n) => !(all[n] || []).includes("base"));
  return { count: names.length, missingBase };
});
if (!parts.count) fail("shadow-content-model: ContourShadowParts published nothing — the parts arm matched no population");
else if (parts.missingBase.length) fail(`shadow-content-model: ${parts.missingBase.length}/${parts.count} wrapper(s) lack the uniform base part: ${parts.missingBase.slice(0, 8).join(", ")}`);

if (consoleErrors.length) fail(`console error(s) during the run: ${consoleErrors.join(" | ")}`);

await browser.close();
server.close();

if (failures.length) {
  console.error(`shadow-content-model: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log(`shadow-content-model: OK — the 5 deleted control shells stay deleted; check/radio/switch label a slotted control and toggle it; field names + describes its input; ${parts.count} wrappers publish a uniform base part (R37-023).`);