// The guide's structural contract, measured (review 25 §3).
//
// Why a browser gate and not a grep: every claim here is about RENDERED
// geometry or ancestry — a section can be "inside main" in the source and
// outside it after a misplaced close tag (which is exactly what happened
// twice: §24–26 escaped the frame, then a fix moved the close to §15 and
// §16–26 escaped instead). A band can compute 1440px wide and paint 1061px
// because an ancestor clips it. A counterpart specimen can be registered,
// defined, and paint nothing. Only the layout engine knows.
//
// Arms:
//   A  every section[id] is inside <main> and the .ds-layout frame
//   B  a sunken band's ::before spans the viewport and no ancestor between
//      it and <body> clips horizontally (body overflow-x is REPORTED, not
//      trusted: a mask is not reflow — check-reflow owns that contract)
//   C  no web component paints zero size with visible display outside a
//      closed overlay; every "Web component counterpart" panel holds at
//      least one element. Intentional non-painters are ledgered below.
//   D  specimen markup carries no inline margin/padding (guide spacing
//      belongs to assets/css/docs.css — AGENTS.md rule 7; it leaks into
//      the published snippets otherwise)
//   E  no .ds-example inside .ds-example, .ds-spec inside .ds-spec, or
//      .ds-panel inside .ds-panel (the double wrap adds a dead grid row)
//
// Self-discipline: each arm asserts the population it scanned and fails on
// an empty sweep. A gate that finds no sections must not exit 0.
//
// Run: node tools/audit/guide-contract.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import http from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png" };
const server = http.createServer(async (req, res) => {
  try {
    const p = join(ROOT, normalize(decodeURIComponent(req.url.split("?")[0])));
    if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    const body = await readFile(p);
    res.writeHead(200, { "content-type": MIME[extname(p)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise(r => server.listen(8125, "127.0.0.1", r));

// Non-painting by design: an empty live region, two behaviour utilities,
// and children an error boundary hides while its error state is up.
const INTENTIONAL = new Set(["contour-toast-host", "contour-resize-observer", "contour-widget-state"]);
const OVERLAYS = new Set(["contour-dialog", "contour-popover", "contour-tooltip", "contour-hover-card", "contour-drawer", "contour-sheet", "contour-command", "contour-context-menu", "contour-map-popup", "contour-shortcut-overlay", "contour-shadow-dialog"]);

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const pageErrors = [];
page.on("pageerror", e => pageErrors.push(String(e).slice(0, 200)));
await page.goto("http://127.0.0.1:8125/index.html", { waitUntil: "load", timeout: 60000 });
await page.waitForFunction(() => !!customElements.get("contour-kpi"), null, { timeout: 30000 });
await page.waitForTimeout(2000);
// Off-screen specimens skip layout under content-visibility:auto; measure
// them in real layout, not intrinsic-size estimates.
await page.addStyleTag({ content: ".ds-example{content-visibility:visible !important}" });
await page.waitForTimeout(600);

const measure = () => page.evaluate(({ INTENTIONAL, OVERLAYS }) => {
  const INT = new Set(INTENTIONAL), OVL = new Set(OVERLAYS);
  const out = { vw: document.documentElement.clientWidth };
  const sections = [...document.querySelectorAll("section[id]")];
  out.sections = sections.map(s => ({ id: s.id, inMain: !!s.closest("main"), inLayout: !!s.closest(".ds-layout") }));
  out.bands = [...document.querySelectorAll(".section--sunken, .section--raised")].map(s => {
    const cs = getComputedStyle(s, "::before");
    let clip = null;
    for (let p = s.parentElement; p && p !== document.body; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === "clip" || ox === "hidden" || ox === "auto" || ox === "scroll") { clip = { tag: p.tagName.toLowerCase(), cls: String(p.className).slice(0, 40), ox }; break; }
    }
    return { id: s.id, w: parseFloat(cs.width), content: cs.content, clip };
  });
  out.bodyOverflowX = getComputedStyle(document.body).overflowX;
  const all = [...document.querySelectorAll("*")];
  const wc = all.filter(e => e.tagName.toLowerCase().startsWith("contour-"));
  out.wcTotal = wc.length;
  out.zeroSize = wc.filter(e => {
    const t = e.tagName.toLowerCase();
    if (!customElements.get(t)) return false;
    const r = e.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return false;
    if (INT.has(t)) return false;
    if (e.closest("contour-error-boundary")) return false;
    for (let p = e.parentElement; p; p = p.parentElement) {
      const pt = p.tagName.toLowerCase();
      if (OVL.has(pt) && !p.hasAttribute("open") && !p.matches(":popover-open")) return false;
    }
    const cs = getComputedStyle(e);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
    return true;
  }).map(e => ({ tag: e.tagName.toLowerCase(), sec: e.closest("section")?.id || null, panel: (e.closest(".ds-panel")?.querySelector("h3")?.textContent || "").trim().slice(0, 44) }));
  out.undefined = wc.filter(e => !customElements.get(e.tagName.toLowerCase())).map(e => e.tagName.toLowerCase());
  const cpPanels = [...document.querySelectorAll(".ds-panel")].filter(p => /counterpart/i.test(p.querySelector("h3")?.textContent || ""));
  out.cpPanels = cpPanels.length;
  out.emptyCpPanels = cpPanels.filter(p => !p.querySelector("*")).length;
  const inSpecimen = e => e.closest("[data-snippet], .ds-spec, .ds-panel");
  out.inlineSpacing = all.filter(e => /margin|padding/.test(e.getAttribute("style") || "") && inSpecimen(e)).map(e => ({ tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 40), style: (e.getAttribute("style") || "").slice(0, 80), sec: e.closest("section")?.id || null }));
  const nested = sel => all.filter(e => e.matches(sel) && e.parentElement && e.parentElement.closest(sel)).length;
  out.nesting = { example: nested(".ds-example"), spec: nested(".ds-spec"), panel: nested(".ds-panel") };
  return out;
}, { INTENTIONAL: [...INTENTIONAL], OVERLAYS: [...OVERLAYS] });

const light = await measure();
await page.evaluate(() => { const m = document.querySelector('meta[name="color-scheme"]'); if (m) m.setAttribute("content", "dark"); });
await page.waitForTimeout(600);
const dark = await measure();

const failures = [];
const arm = (name, cond, detail) => { if (!cond) failures.push(`${name}: ${detail}`); };

for (const [theme, m] of [["light", light], ["dark", dark]]) {
  arm(`A/${theme}`, m.sections.length > 0, "no sections found — the gate cannot see the guide");
  const outside = m.sections.filter(s => !s.inMain || !s.inLayout);
  arm(`A/${theme}`, outside.length === 0, `${outside.length} section(s) outside main/frame: ${outside.map(s => `${s.id}(main:${s.inMain},layout:${s.inLayout})`).join(", ")}`);
  arm(`B/${theme}`, m.bands.length > 0, "no sunken/raised bands found");
  for (const b of m.bands) {
    if (b.content === "none") continue;
    arm(`B/${theme}`, b.w >= m.vw - 1, `band #${b.id} computes ${b.w}px < viewport ${m.vw}px`);
    arm(`B/${theme}`, !b.clip, `band #${b.id} clipped by ${b.clip ? b.clip.tag + "." + b.clip.cls + " overflow-x:" + b.clip.ox : ""}`);
  }
  arm(`C/${theme}`, m.wcTotal > 0, "no web components found");
  arm(`C/${theme}`, m.undefined.length === 0, `undefined tags: ${m.undefined.join(", ")}`);
  arm(`C/${theme}`, m.zeroSize.length === 0, `${m.zeroSize.length} zero-size visible component(s): ${JSON.stringify(m.zeroSize.slice(0, 12))}`);
  arm(`C/${theme}`, m.cpPanels > 0, "no counterpart panels found");
  arm(`C/${theme}`, m.emptyCpPanels === 0, `${m.emptyCpPanels} empty counterpart panel(s)`);
}
arm("D", light.inlineSpacing.length === 0, `${light.inlineSpacing.length} in-specimen inline margin/padding declaration(s), e.g. ${JSON.stringify(light.inlineSpacing.slice(0, 5))}`);
arm("E", light.nesting.example === 0 && light.nesting.spec === 0 && light.nesting.panel === 0, `nested frames: ${JSON.stringify(light.nesting)}`);
arm("pageerrors", pageErrors.length === 0, pageErrors.slice(0, 5).join(" | "));

const report = {
  gate: "guide-contract",
  compared: { sections: light.sections.length, bands: light.bands.length, wc: light.wcTotal, cpPanels: light.cpPanels, themes: 2 },
  bodyOverflowX: light.bodyOverflowX,
  nesting: light.nesting,
  inlineSpacing: light.inlineSpacing.length,
  zeroSize: { light: light.zeroSize.length, dark: dark.zeroSize.length },
  failures,
};
await mkdir(join(ROOT, "tmp/audit"), { recursive: true });
await writeFile(join(ROOT, "tmp/audit/guide-contract.json"), JSON.stringify(report, null, 1));
console.log(`guide-contract: ${report.compared.sections} sections, ${report.compared.bands} bands, ${report.compared.wc} wc instances, ${report.compared.cpPanels} counterpart panels × 2 themes`);
console.log(`  body overflow-x: ${report.bodyOverflowX} (reported, not trusted — check-reflow owns the mask contract)`);
console.log(`  nesting: ${JSON.stringify(report.nesting)}; inline spacing in specimens: ${report.inlineSpacing}; zero-size: ${JSON.stringify(report.zeroSize)}`);
if (failures.length) {
  console.error(`FAIL (${failures.length}):`);
  for (const f of failures) console.error("  - " + f);
} else {
  console.log("PASS");
}
await browser.close(); server.close();
process.exit(failures.length ? 1 : 0);