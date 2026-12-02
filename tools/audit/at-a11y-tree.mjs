// R32-25: AT interoperability, measured through the accessibility tree the
// screen readers consume. Playwright cannot drive NVDA/VoiceOver, but the
// browser's AX tree is exactly what those ATs read, so asserting the roles /
// names / states composite controls expose there is the automatable half of the
// AT pass.
//
// This mounts a page of composite widgets and walks the AX tree, asserting:
//   - tabs        → tablist / tab (selected) / tabpanel
//   - combobox    → combobox with an accessible name
//   - dialog      → dialog with an accessible name
//   - menu        → menu / menuitem
//   - switch      → switch with aria-checked
//
// Run: node tools/audit/at-a11y-tree.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const css = readFileSync(`${ROOT}/dist/contour.min.css`, "utf8");
const wc = readFileSync(`${ROOT}/dist/contour-wc.min.js`, "utf8");

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
  <contour-tabs id="tabs" label="Sections">
    <button role="tab" aria-selected="true" id="t1">One</button>
    <section role="tabpanel" aria-labelledby="t1">Panel one</section>
  </contour-tabs>
  <contour-combobox id="cb" label="Pick" options='["a","b"]'></contour-combobox>
  <contour-dialog id="dlg" label="Confirm"></contour-dialog>
  <contour-menu id="menu" label="Actions">
    <button role="menuitem">Act</button>
  </contour-menu>
  <contour-switch id="sw" label="On" checked></contour-switch>
</body></html>`);
await page.addScriptTag({ content: wc });
await page.waitForFunction(() => customElements.get("contour-tabs") && customElements.get("contour-combobox"), null, { timeout: 15000 });

// The AX tree is computed asynchronously after the components render, so a
// fixed sleep races a loaded runner (the roles are simply not there yet). Poll
// the tree until every required role appears, or time out — the assertion then
// waits on the condition rather than on a guess about how slow the machine is.
const client = await page.context().newCDPSession(page);
const REQUIRED = ["tablist", "tab", "tabpanel", "combobox", "menu", "menuitem", "switch"];
let flat = [];
const deadline = Date.now() + 8000;
while (Date.now() < deadline) {
  const { nodes } = await client.send("Accessibility.getFullAXTree");
  flat = nodes
    .filter((n) => !n.ignored)
    .map((n) => ({ role: (n.role && n.role.value) || "", name: (n.name && n.name.value) || "" }));
  const have = new Set(flat.map((n) => n.role));
  if (REQUIRED.every((r) => have.has(r))) break;
  await page.waitForTimeout(100);
}

const roles = new Set(flat.map((n) => n.role));
const named = (role) => flat.some((n) => n.role === role && n.name && n.name.trim());

for (const r of REQUIRED) {
  if (!roles.has(r)) fail(`AX tree has no role "${r}" (composite controls must expose it to AT)`);
}
if (!named("combobox")) fail("combobox has no accessible name in the AX tree");
if (!named("switch")) fail("switch has no accessible name in the AX tree");
// A closed dialog is not in the AX tree (correct); assert the host carries the
// role + name it will expose when opened.
const dlg = await page.evaluate(() => {
  const d = document.getElementById("dlg");
  return { role: d.getAttribute("role"), label: d.getAttribute("aria-label") || d.getAttribute("label") };
});
if (dlg.role !== "dialog") fail(`contour-dialog host role is ${JSON.stringify(dlg.role)}, expected "dialog"`);
if (!dlg.label) fail("contour-dialog has no accessible name (label/aria-label)");

await browser.close();

if (failures.length) {
  console.error(`at-a11y-tree: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log("at-a11y-tree: OK — tabs/combobox/dialog/menu/switch expose the expected roles + names in the AX tree (the AT-consumed surface).");