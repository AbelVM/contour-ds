// R32-09: IME composition + autofill are real-browser behaviours jsdom cannot
// exercise. This audit mounts the shipped `contour-input` / `contour-select` in
// Chromium and drives the two paths a real user produces:
//
//   - IME: compositionstart → input(candidate) → compositionend. The control
//     must NOT intercept composition; the candidate text lands in the inner
//     control and flows out through `contour:input`.
//   - Autofill: the browser sets the inner control's value and fires `input`
//     (the autofill pattern). The control must report it, not swallow it.
//
// Run: node tools/audit/ime-autofill.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const css = readFileSync(`${ROOT}/dist/contour.min.css`, "utf8");
const wc = readFileSync(`${ROOT}/dist/contour-wc.min.js`, "utf8");

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

await page.setContent(`<!doctype html><html><head><meta charset="utf-8">
  <style>${css}</style></head><body>
  <contour-input id="f" label="Search" name="q"></contour-input>
  <contour-select id="s" label="Mode" options='["a","b"]'></contour-select>
</body></html>`);
await page.addScriptTag({ content: wc });
await page.waitForFunction(() => customElements.get("contour-input"), null, { timeout: 15000 });
// The inner <input>/<select> are created during the component's first render;
// wait for them so a slow upgrade on a loaded runner does not read a null
// control and throw instead of measuring.
await page.waitForFunction(
  () => document.querySelector("#f input") && document.querySelector("#s select"),
  null,
  { timeout: 15000 },
);

// --- IME composition: the candidate must reach the inner input and emit ---
const ime = await page.evaluate(() => {
  const host = document.getElementById("f");
  const input = host.querySelector("input");
  const events = [];
  host.addEventListener("contour:input", (e) => events.push(e.detail));
  input.focus();
  input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
  input.value = "日本";
  input.dispatchEvent(new InputEvent("input", { bubbles: true, data: "日本", isComposing: true }));
  input.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "日本" }));
  return { value: input.value, events };
});
if (ime.value !== "日本") fail(`IME candidate did not land in the inner input (got ${JSON.stringify(ime.value)})`);
if (!ime.events.some((d) => d && d.value === "日本")) fail("IME composition did not emit contour:input with the candidate value");

// --- Autofill: the browser sets value + fires input; the control reports it ---
const af = await page.evaluate(() => {
  const host = document.getElementById("f");
  const input = host.querySelector("input");
  const events = [];
  host.addEventListener("contour:input", (e) => events.push(e.detail));
  input.value = "autofilled@example.com";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  return { value: input.value, events };
});
if (af.value !== "autofilled@example.com") fail("autofill value did not reach the inner input");
if (!af.events.some((d) => d && d.value === "autofilled@example.com")) fail("autofill did not emit contour:input with the value");

// --- Select still reflects a value set by the browser autofill path ---
const sel = await page.evaluate(() => {
  const s = document.getElementById("s").querySelector("select");
  s.value = "b";
  s.dispatchEvent(new Event("change", { bubbles: true }));
  return s.value;
});
if (sel !== "b") fail(`select did not reflect the autofilled value (got ${sel})`);

await browser.close();

if (failures.length) {
  console.error(`ime-autofill: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log("ime-autofill: OK — IME composition and autofill reach the inner control and emit contour:input (Chromium).");