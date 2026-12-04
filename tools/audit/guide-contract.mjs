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
//      closed overlay (intentional non-painters are ledgered below); and the
//      counterpart shape (R26-36): each section's web-component demos live in
//      ONE named "Web components" sub-group of named `.ds-spec`s whose tokens
//      are real registered tags present in the published snippet, and no
//      generic "Web component counterpart" panel remains.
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
// children an error boundary hides while its error state is up, and a skip
// link — its <a> is absolutely positioned off-screen until focused, so the
// host box is zero-size at rest (R24-84 removed the text node that used to
// give it size; the <a> is the real control and it paints on focus).
const INTENTIONAL = new Set(["contour-toast-host", "contour-resize-observer", "contour-widget-state", "contour-skip-link"]);
const OVERLAYS = new Set(["contour-dialog", "contour-popover", "contour-tooltip", "contour-hover-card", "contour-drawer", "contour-sheet", "contour-command", "contour-context-menu", "contour-map-popup", "contour-shortcut-overlay", "contour-shadow-dialog"]);

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const pageErrors = [];
page.on("pageerror", e => pageErrors.push(String(e).slice(0, 200)));
await page.goto("http://127.0.0.1:8125/index.html", { waitUntil: "load", timeout: 60000 });
// The guide opts into lazy hydration (R26-92): definitions are deferred until a
// section nears the viewport. This gate measures the whole document at once, so
// it forces hydration first — otherwise it waits forever for an off-screen
// element that is deliberately not defined yet. guide-hydration.mjs owns the
// deferral contract itself; this gate owns what the hydrated page renders.
await page.waitForFunction(() => typeof window.ContourHydrate?.all === "function" || !document.documentElement.hasAttribute("data-hydrate"), null, { timeout: 30000 });
await page.evaluate(() => window.ContourHydrate?.all?.());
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
  // Counterpart shape (R26-36). The guide moved from generic "Web component
  // counterpart" panels to ONE named "Web components" sub-group per section:
  // a `div.c-section-head--sub` whose h3 is "Web components", followed by named
  // `.ds-spec` specimens whose token is the real `contour-*` tag. Measure both
  // the new shape (so it can be held well-formed) and the old shape (so it can
  // be held gone). A group's specimens are the `.ds-spec` siblings that follow
  // its head, up to the next head or section end.
  out.counterparts = [...document.querySelectorAll("main section[id]")].map(s => {
    const heads = [...s.querySelectorAll(".c-section-head--sub")].filter(h => (h.querySelector("h3")?.textContent || "").trim() === "Web components");
    const generic = [...s.querySelectorAll(".ds-panel, .ds-panel-sub")].filter(p => {
      const h = [...p.children].find(c => c.tagName === "H3");
      return /counterpart/i.test(h?.textContent || "");
    }).length;
    const groups = heads.map(h => {
      const specs = [];
      for (let el = h.nextElementSibling; el && el.classList.contains("ds-spec"); el = el.nextElementSibling) {
        const name = (el.querySelector(".ds-spec__name")?.textContent || "").trim();
        const token = (el.querySelector(".ds-spec__token")?.textContent || "").trim();
        const isTag = /^contour-[a-z0-9-]+$/.test(token);
        // Presence is read from the PUBLISHED snippet, not the live DOM: some
        // elements relocate themselves on connect (contour-toast moves into the
        // toast host), so the enhanced host is no longer a child of the specimen
        // even though the example genuinely shows that tag. The snippet is the
        // markup a reader copies, and the durable token↔example contract.
        const snippet = el.querySelector(".ds-code__pre code")?.textContent || "";
        // A class token is present when it is one token in any class attribute,
        // not only when it is first: `class="c-data-quality c-data-quality--checklist"`
        // is the same contract as `class="c-data-quality--checklist"`, and the
        // old substring test reported the first form absent.
        const classTokens = new Set(
          [...snippet.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/).filter(Boolean)),
        );
        specs.push({
          name, token,
          named: name.length > 0,
          registered: isTag ? !!customElements.get(token) : /^c-[a-z0-9-]+$/.test(token),
          present: isTag ? snippet.includes("<" + token) : classTokens.has(token),
        });
      }
      return { label: (h.querySelector(".label")?.textContent || "").trim(), specs };
    });
    return { id: s.id, groups, generic };
  });
  const inSpecimen = e => e.closest("[data-snippet], .ds-spec, .ds-panel");
  out.inlineSpacing = all.filter(e => /margin|padding/.test(e.getAttribute("style") || "") && inSpecimen(e)).map(e => ({ tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 40), style: (e.getAttribute("style") || "").slice(0, 80), sec: e.closest("section")?.id || null }));
  const nested = sel => all.filter(e => e.matches(sel) && e.parentElement && e.parentElement.closest(sel)).length;
  out.nesting = { example: nested(".ds-example"), spec: nested(".ds-spec"), panel: nested(".ds-panel") };
  // F — specimen paint (R27-10). The zero-size arm cannot see a specimen that
  // has a box but paints nothing (an invisible control passes size and name).
  // Test paint across shadow roots as bg / border / shadow / text / media /
  // painted pseudo; a native range paints through UA slider pseudos that
  // getComputedStyle does not expose, so it counts as a painter. Ledger the
  // intentional non-painters: empty live regions, invisible utilities, and
  // closed overlays.
  const alpha = c => { if (!c || c === "transparent") return 0; const m = c.match(/rgba?\(([^)]+)\)/); if (m) { const n = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat); return n.length >= 4 ? n[3] : 1; } const fn = c.match(/color\([^)]*\/\s*([\d.]+)\s*\)/); if (fn) return parseFloat(fn[1]); return 1; };
  const borderPaints = cs => ["Top", "Right", "Bottom", "Left"].some(s => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none" && alpha(cs[`border${s}Color`]) > 0);
  const bgPaints = cs => alpha(cs.backgroundColor) > 0 || cs.backgroundImage !== "none";
  function* walk(root) { for (const e of root.querySelectorAll("*")) { yield e; if (e.shadowRoot) yield* walk(e.shadowRoot); } }
  const nodePaints = (n, cs, r) => {
    if (bgPaints(cs) || borderPaints(cs) || cs.boxShadow !== "none") return true;
    if (r.height > 0 && alpha(cs.color) > 0 && [...n.childNodes].some(c => c.nodeType === 3 && /\S/.test(c.textContent))) return true;
    const tag = n.tagName.toLowerCase();
    if (["img", "canvas", "video"].includes(tag) && r.width > 0 && r.height > 0) return true;
    if (tag === "input" && n.type === "range" && r.width > 0) return true;
    if (tag === "svg" && r.width > 0 && r.height > 0) { for (const s of n.querySelectorAll("path,rect,circle,ellipse,line,polyline,polygon,text,image,use")) { const b = s.getBoundingClientRect(); if (b.width > 0 && b.height > 0) return true; } }
    for (const p of ["::before", "::after"]) { const ps = getComputedStyle(n, p); if (ps.content !== "none" && (bgPaints(ps) || borderPaints(ps) || ps.boxShadow !== "none")) return true; }
    return false;
  };
  const LIVE = new Set(["contour-toast-host", "contour-resize-observer", "contour-widget-state"]);
  const examples = [...document.querySelectorAll(".ds-example")];
  const nonPainters = [];
  for (const ex of examples) {
    const subjects = [...ex.children].filter(c => !c.matches("details, .ds-code"));
    const sec = ex.closest("section[id]")?.id || null;
    if (!subjects.length) { nonPainters.push({ sec, kind: "no-subject" }); continue; }
    let paints = false, byDesign = false;
    for (const s of subjects) {
      const t = s.tagName.toLowerCase();
      const cs = getComputedStyle(s);
      if (LIVE.has(t) || s.classList.contains("c-toast-host")) { byDesign = true; continue; }
      if (OVL.has(t) && !s.hasAttribute("open") && !s.matches(":popover-open")) { byDesign = true; continue; }
      if (cs.display === "none" || cs.visibility === "hidden") { byDesign = true; continue; }
      for (const n of [s, ...walk(s)]) {
        const ncs = getComputedStyle(n);
        if (ncs.display === "none" || ncs.visibility === "hidden" || ncs.opacity === "0") continue;
        if (nodePaints(n, ncs, n.getBoundingClientRect())) { paints = true; break; }
      }
      if (paints) break;
    }
    if (!paints && !byDesign) nonPainters.push({ sec, tags: subjects.map(s => s.tagName.toLowerCase()), name: ex.closest(".ds-spec")?.querySelector(".ds-spec__name")?.textContent?.trim() || null });
  }
  out.specimenPaint = { total: examples.length, nonPainters };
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
}

// C — counterpart shape (R26-36). Theme-independent, so asserted once on the
// light sweep. Self-discipline: the arm asserts the population it scanned —
// sections, named groups and group specimens — and fails on an empty sweep, so
// a rename that hides the new shape cannot read as a pass.
const cp = light.counterparts;
const allGroups = cp.flatMap(s => s.groups);
const groupSpecs = allGroups.flatMap(g => g.specs);
arm("C/population", cp.length > 0, "no sections scanned — the gate cannot see the guide");
arm("C/population", allGroups.length > 0, "no named 'Web components' sub-group found — the new counterpart shape is absent");
arm("C/population", groupSpecs.length > 0, "the named groups hold no specimens — nothing was measured");
// One group per section: a section may not split its demos across two heads.
for (const s of cp) {
  arm("C/one-group", s.groups.length <= 1, `section #${s.id} has ${s.groups.length} 'Web components' groups (expected at most one)`);
}
// The old generic shape must be gone. A section still carrying a generic
// "counterpart" panel has not been migrated to a named group (R26-35).
const genericSections = cp.filter(s => s.generic > 0);
arm("C/no-generic", genericSections.length === 0, `${genericSections.reduce((n, s) => n + s.generic, 0)} generic 'counterpart' panel(s) remain in ${genericSections.map(s => `#${s.id}(${s.generic})`).join(", ")} — migrate to a named 'Web components' group (R26-35)`);
// Every group specimen is named, and its token is a registered tag that the
// published snippet actually contains.
const unnamed = groupSpecs.filter(x => !x.named);
const unreg = groupSpecs.filter(x => !x.registered);
const absent = groupSpecs.filter(x => !x.present);
arm("C/named", unnamed.length === 0, `${unnamed.length} group specimen(s) with no name: ${JSON.stringify(unnamed.slice(0, 8))}`);
arm("C/registered", unreg.length === 0, `${unreg.length} group specimen token(s) not a registered contour tag: ${JSON.stringify(unreg.slice(0, 8))}`);
arm("C/present", absent.length === 0, `${absent.length} group specimen(s) whose token is absent from the published snippet: ${JSON.stringify(absent.slice(0, 8))}`);
arm("D", light.inlineSpacing.length === 0, `${light.inlineSpacing.length} in-specimen inline margin/padding declaration(s), e.g. ${JSON.stringify(light.inlineSpacing.slice(0, 5))}`);
arm("E", light.nesting.example === 0 && light.nesting.spec === 0 && light.nesting.panel === 0, `nested frames: ${JSON.stringify(light.nesting)}`);
// F — every specimen paints, or is ledgered as an intentional non-painter.
arm("F/population", light.specimenPaint.total > 0, "no specimens scanned — the paint arm cannot see the guide");
for (const [theme, m] of [["light", light], ["dark", dark]]) {
  arm(`F/${theme}`, m.specimenPaint.nonPainters.length === 0, `${m.specimenPaint.nonPainters.length} specimen(s) paint nothing: ${JSON.stringify(m.specimenPaint.nonPainters.slice(0, 8))}`);
}
arm("pageerrors", pageErrors.length === 0, pageErrors.slice(0, 5).join(" | "));

const report = {
  gate: "guide-contract",
  compared: { sections: light.sections.length, bands: light.bands.length, wc: light.wcTotal, groups: allGroups.length, groupSpecs: groupSpecs.length, genericPanels: cp.reduce((n, s) => n + s.generic, 0), specimens: light.specimenPaint.total, themes: 2 },
  specimenPaint: { light: light.specimenPaint.nonPainters.length, dark: dark.specimenPaint.nonPainters.length },
  bodyOverflowX: light.bodyOverflowX,
  nesting: light.nesting,
  inlineSpacing: light.inlineSpacing.length,
  zeroSize: { light: light.zeroSize.length, dark: dark.zeroSize.length },
  failures,
};
await mkdir(join(ROOT, "tmp/audit"), { recursive: true });
await writeFile(join(ROOT, "tmp/audit/guide-contract.json"), JSON.stringify(report, null, 1));
console.log(`guide-contract: ${report.compared.sections} sections, ${report.compared.bands} bands, ${report.compared.wc} wc instances, ${report.compared.groups} named groups / ${report.compared.groupSpecs} group specimens, ${report.compared.genericPanels} generic counterpart panels × 2 themes`);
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