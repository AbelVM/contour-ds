#!/usr/bin/env node
/**
 * Reflow lane (R4-02/R4-03): the responsive contract, measured.
 *
 * AGENTS.md:319-320 and README.md:388-389 publish "the layout reflows to 200 %
 * zoom and to a 390 px viewport with no horizontal page scroll". Before this
 * file, no tool in `tools/` contained the strings `390` or `scrollWidth`, and
 * both browser harnesses opened one page at 1440x1000 — so the sentence had no
 * owner while the guide shipped a 94 px clip and eighteen lanes stayed green.
 *
 * WIDTHS, and why these ones. A 200 % browser zoom halves the CSS-pixel budget
 * of a 1280 px desktop, i.e. 640 px; 390 px is the repo's own number; and
 * 320 px is the WCAG 1.4.10 reflow floor that DESIGN.md:22 ("WCAG 2.2 AA")
 * already binds the project to. The CSS `zoom` property measures none of these:
 * it inflates boxes inside an unchanged viewport, and an earlier draft of this
 * gate reported a 193 px "overflow" from it that does not exist when the
 * viewport is what actually changes.
 *
 * ASSERTIONS
 *   1. LAYOUT  documentElement.scrollWidth <= clientWidth, every width, both themes.
 *   2. CAUSE   a rendered `table.c-table` with no `.c-table-wrap` ancestor cannot
 *              reflow: `table-layout: auto` gives it a min-content width that
 *              beats any viewport. `.visually-hidden` descendants are exempt —
 *              those are the screen-reader data-table fallbacks, correctly bare.
 *   3. MASK    a pass is reported with the body's `overflow-x`, because a mask
 *              turns "cannot scroll" into "does not scroll" and is not reflow.
 *
 * The theme axis is NOT `[data-theme]`: src/css declares no `[data-theme=dark]`
 * rule. The flip is `color-scheme`, which base.css:31-36 keys off
 * `<meta name="color-scheme" content="…">`. The gate sets that and then refuses
 * to believe the axis unless a *computed* style moved. The highlight.js CDN is
 * refused so the DOM measured is the authored markup, not the guide's own
 * re-tokenisation of it. A final pass repeats the layout check with JavaScript
 * off, so "nothing is hidden behind JavaScript" is measured, not assumed.
 * The maplibre CDN (unpkg) is refused alongside highlight.js for the same
 * reason: the reflow contract is about the authored markup and ds.css, and a
 * gate that waits on a third-party runtime is a gate that fails offline.
 *
 * Every run prints what it compared. A sweep that compared nothing is a failure.
 *
 * Run: node tools/audit/check-reflow.mjs
 */
import { chromium } from "./lib/browser.mjs";
import { spawn } from "node:child_process";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const PORT = Number(process.env.CONTOUR_PORT || 8912);
// Every shipped template is in the contract, not just the three showcase
// pages: map.html and smoke.html were outside this list and map.html carried
// a 40px overflow at 320px that no gate measured (R28-24).
const PAGES = ["index.html", "templates/landing.html", "templates/documentation.html", "templates/dashboard.html", "templates/map.html", "templates/smoke.html"];
const THEMES = ["light", "dark"];
// `contract: true` is what AGENTS.md/README promise, so a breach is a failure.
// 320px is the WCAG 1.4.10 reflow floor that DESIGN.md:22 ("2.2 AA") also binds
// the project to. It was breached on index.html for a long stretch (playground
// grid min-content, inoperable table-wrap scrollers, a flush map sheet clipping
// its focus ring) while the node lane stayed green — R38-003…006 fixed all four
// and this lane went green with them. The lesson stands: a red lane nobody
// diagnosed teaches people to turn the gate off, so breaches are reported here,
// never silently dropped.
const VIEWS = [
  { label: "1280px", width: 1280, contract: true },
  { label: "640px@200%", width: 640, contract: true },
  { label: "390px", width: 390, contract: true },
  { label: "320px-WCAG-floor", width: 320, contract: true },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MEASURE = (focusArm = true) => {
  const de = document.documentElement;
  const vw = de.clientWidth;
  const clippedBy = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (/auto|scroll|hidden|clip/.test(o)) {
        return p.tagName.toLowerCase() + (typeof p.className === "string" && p.className.trim() ? "." + p.className.trim().split(/\s+/)[0] : "");
      }
    }
    return null;
  };
  const bare = [];
  const wide = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (!r.width) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    if (r.right <= vw + 1.5) continue;
    const who = el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/)[0] : "");
    const sec = (el.closest("section[id]") || {}).id || "";
    const clip = clippedBy(el);
    // Report the clipper too. When `body{overflow-x:hidden}` is what hides the
    // overflow there is no unclipped element left to name, and a failure that
    // says "found nothing" is a failure nobody can act on.
    wide.push({ who, sec, right: Math.round(r.right), ws: cs.whiteSpace, clip });
    if (el.tagName === "TABLE" && /(^|\s)c-table(\s|$)/.test(el.className || "") && !el.closest(".c-table-wrap") && !el.closest(".visually-hidden")) {
      bare.push({ id: sec || "(none)", right: Math.round(r.right) });
    }
  }
  wide.sort((a, b) => {
    // Unclipped extenders (clip === null) are the real page stretchers and
    // must be named first; clipped ones are a secondary diagnostic (BR3-2).
    const aU = a.clip === null ? 0 : 1;
    const bU = b.clip === null ? 0 : 1;
    if (aU !== bU) return aU - bU;
    return b.right - a.right;
  });
  // Component-level reflow (WC-L-29): track which component roots overflow unclipped.
  const componentSelectors = [".c-header", ".c-tabs", ".c-stepper", ".c-tour", ".c-shortcut-row", ".c-kpi", ".c-panel", ".c-dialog", ".c-alert", ".c-command", ".c-pivot", ".c-data-export", ".c-date-picker", ".c-date-range", ".c-rating", ".c-number-field", ".c-input-group", ".c-layer-switch", ".c-spatial-filter", ".c-map-slot", ".c-dash-kpi-row", ".c-file-tree", ".c-changelog", ".c-range-scale", ".c-time-range", ".c-avatar-group", ".c-style-panel", ".c-animation-controls"];
  const overflowingComponents = [];
  for (const sel of componentSelectors) {
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      if (r.right <= vw + 1.5) continue;
      // unclipped only
      let clipped = false;
      for (let pp = el.parentElement; pp; pp = pp.parentElement) {
        const o = getComputedStyle(pp).overflowX;
        if (/auto|scroll|hidden|clip/.test(o)) { clipped = true; break; }
      }
      if (!clipped) overflowingComponents.push(sel);
    }
  }

  // Standalone-host arm (R24-71): a contour-table-wrap used without a grid
  // parent must contain its wide table internally — the wrap scrolls, the
  // page does not stretch. Grid-hosted wraps are covered by the grid contract.
  // The wrap's overflow-x: auto clips the table; the page-level overflow check
  // above already verifies the page doesn't stretch. A table wider than its
  // wrap is expected (that's the scroll behavior), so we only flag wraps that
  // fail to clip at all (overflow-x not auto/scroll/hidden/clip).
  const unclippedWraps = [];
  for (const wrap of document.querySelectorAll(".c-table-wrap")) {
    let inGrid = false;
    for (let p = wrap.parentElement; p; p = p.parentElement) {
      if (p.classList && p.classList.contains("c-grid")) { inGrid = true; break; }
    }
    if (inGrid) continue;
    const cs = getComputedStyle(wrap);
    if (/auto|scroll|hidden|clip/.test(cs.overflowX)) continue;
    unclippedWraps.push(wrap.getBoundingClientRect().right);
  }

  // Squish arm (R36-003/R36-053): detect flex/control items crushed below their
  // longest-word width (e.g. "Comfortable" wrapped into a 1-char vertical column
  // by `min-inline-size: 0; overflow-wrap: anywhere`, which leaves scrollWidth == clientWidth).
  // Measure each word's rendered line boxes in place via Range.getClientRects():
  // if any single non-whitespace word splits across >1 line box, it is crushed.
  const squished = [];
  const candidates = document.querySelectorAll(
    ".c-segmented__option, .c-segmented > button, .c-segmented > label, .c-dash-freshness, .c-instrument__item, .c-dash-toolbar__actions > *, .c-tabs__tab"
  );
  const range = document.createRange();
  for (const el of candidates) {
    if (el.closest(".visually-hidden")) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    let crushedWord = null;
    while ((node = walker.nextNode())) {
      const val = node.nodeValue || "";
      const re = /\S{3,}/g;
      let m;
      while ((m = re.exec(val)) !== null) {
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        // R38-H: >1 rect on the SAME line is the text-overflow:ellipsis
        // fragment pair (full-text rect + clipped rect), not a break. A
        // crushed word wraps to a second line — distinct tops.
        const rects = [...range.getClientRects()];
        const lines = new Set(rects.map((r) => Math.round(r.top)));
        if (lines.size > 1) {
          crushedWord = m[0];
          break;
        }
      }
      if (crushedWord) break;
    }
    if (crushedWord) {
      const who = el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/)[0] : "");
      squished.push({ who, text: crushedWord.slice(0, 24), width: Math.round(r.width), height: Math.round(r.height) });
    }
  }

  // Wordmark arm (R37-001): the brand name is one word and must never break
  // mid-word under header pressure ("CONTOU/R" at 390px shipped because
  // `overflow-wrap: anywhere` on blanket parent rules made every character a
  // break opportunity while page scroll width stayed clean). Same Range
  // technique as the squish arm, scoped to .c-brand__name.
  const wrappedWordmarks = [];
  for (const el of document.querySelectorAll(".c-brand__name")) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    let splitWord = null;
    while ((node = walker.nextNode())) {
      const val = node.nodeValue || "";
      const re = /\S+/g;
      let m;
      while ((m = re.exec(val)) !== null) {
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        // R38-H: same-line rect pairs are the ellipsis fragment, not a
        // mid-word break (see the squish arm). A break puts the word's
        // fragments on different lines.
        const rects = [...range.getClientRects()];
        const lines = new Set(rects.map((r) => Math.round(r.top)));
        if (lines.size > 1) { splitWord = m[0]; break; }
      }
      if (splitWord) break;
    }
    if (splitWord) {
      wrappedWordmarks.push({ text: splitWord.slice(0, 24), width: Math.round(r.width), height: Math.round(r.height) });
    }
  }

  // Crushed-text arm: a text-bearing box narrower than its longest word
  // (measured on canvas with the element's own font) is being squeezed by
  // its layout container — the signature of repeat(auto-fill, minmax(0, 1fr))
  // collapsing every track (guide in-page nav at 320px rendered 27 links in
  // 16px columns). No overflow is produced, so the width arms above miss it.
  const crushedText = [];
  {
    const measCtx = document.createElement("canvas").getContext("2d");
    for (const el of document.querySelectorAll("body *")) {
      let text = "";
      for (const n of el.childNodes) if (n.nodeType === 3) text += n.textContent;
      text = text.trim();
      if (text.length < 4) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || r.width >= 24) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      if (cs.writingMode && cs.writingMode.startsWith("vertical")) continue;
      // Visually-hidden text is 1px by design (clipped, not crushed).
      if ((typeof el.className === "string" && el.className.includes("visually-hidden")) || cs.clipPath !== "none" || (el.clientWidth <= 2 && el.clientHeight <= 2)) continue;
      const longest = text.split(/\s+/).reduce((a, w) => (w.length > a.length ? w : a), "");
      measCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const wordW = measCtx.measureText(longest).width;
      const avail = el.clientWidth - (parseFloat(cs.paddingLeft || "0") || 0) - (parseFloat(cs.paddingRight || "0") || 0);
      if (wordW > avail + 2) {
        const who = el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/)[0] : "");
        crushedText.push({ who, text: text.slice(0, 30), width: Math.round(r.width), wordW: Math.round(wordW) });
      }
    }
  }

  // Scroller-operability arm (R36-050): a horizontal scroller whose content
  // overflows must be named and keyboard-reachable — focusable itself or
  // containing focusable descendants — or its overflowed content is
  // unreachable without a pointer.
  const badScrollers = [];
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (!/(auto|scroll)/.test(cs.overflowX)) continue;
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    if (el.scrollWidth <= el.clientWidth + 1) continue;
    const named = !!((el.getAttribute("aria-label") || "").trim() || (el.getAttribute("aria-labelledby") || "").trim());
    const ti = el.getAttribute("tabindex");
    const selfFocusable = ti !== null && ti !== "-1";
    const kids = el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (!named || (!selfFocusable && kids.length === 0)) {
      const who = el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/)[0] : "");
      badScrollers.push({ who, named, selfFocusable, kids: kids.length, sw: el.scrollWidth, cw: el.clientWidth });
    }
  }

  // Focus-in-clip arm (R36-010): a focus ring (positive outline-offset or an
  // outward box-shadow) drawn inside a non-scrollable clipped ancestor is
  // cut off at the clip edge. Extent comes from the focused element's
  // computed style plus a CSSOM scan of :focus/:focus-visible rules (the
  // latter because programmatic focus does not reliably match
  // :focus-visible). Scrollable ancestors are exempt: focus scrolls the
  // ring into view there.
  const clippedRings = [];
  if (focusArm) {
    const shadowExtent = (bs) => {
      if (!bs || bs === "none") return 0;
      let max = 0;
      for (const part of bs.split(/,(?![^()]*\))/)) {
        const lens = part.match(/-?\d+(?:\.\d+)?px/g) || [];
        // box-shadow lengths: offset-x offset-y blur spread
        const spread = parseFloat(lens[3] || "0");
        const blur = parseFloat(lens[2] || "0");
        max = Math.max(max, spread + blur);
      }
      return max;
    };
    const ringRules = [];
    const walkRules = (rules) => {
      for (const rule of rules || []) {
        if (rule.cssRules) walkRules(rule.cssRules);
        const sel = rule.selectorText;
        if (!sel || !/:focus/.test(sel)) continue;
        const st = rule.style;
        const off = parseFloat(st.outlineOffset || "0") || 0;
        const ow = parseFloat(st.outlineWidth || "0") || 0;
        const extent = Math.max(shadowExtent(st.boxShadow), st.outlineStyle && st.outlineStyle !== "none" ? off + ow : 0);
        if (extent > 0) ringRules.push({ sel: sel.replace(/:focus-visible|:focus-within|:focus/g, ""), extent });
      }
    };
    for (const sheet of document.styleSheets) {
      try { walkRules(sheet.cssRules); } catch { /* cross-origin sheet: skip */ }
    }
    // Freeze transitions so computed outline-offset reads the settled value,
    // not a mid-transition frame (the base :focus-visible rule transitions
    // outline-offset, which otherwise reports a phantom extent).
    const freeze = document.createElement("style");
    freeze.textContent = "*, *::before, *::after { transition: none !important; animation: none !important; }";
    document.head.appendChild(freeze);
    const focusables = document.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    for (const el of focusables) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const cs0 = getComputedStyle(el);
      if (cs0.display === "none" || cs0.visibility === "hidden") continue;
      let extent = 0;
      for (const rr of ringRules) {
        try { if (el.matches(rr.sel)) extent = Math.max(extent, rr.extent); } catch { /* selector list with pseudo we stripped imperfectly */ }
      }
      try { el.focus({ preventScroll: true }); } catch { continue; }
      const cs = getComputedStyle(el);
      const ow = parseFloat(cs.outlineWidth || "0") || 0;
      const off = parseFloat(cs.outlineOffset || "0") || 0;
      if (cs.outlineStyle && cs.outlineStyle !== "none") extent = Math.max(extent, off + ow);
      // NOTE: computed box-shadow is deliberately NOT counted here — a
      // button's resting elevation shadow (0 6px 18px) is not a focus ring.
      // Shadow rings enter extent only via the CSSOM :focus-rule scan above.
      if (el.blur) el.blur();
      if (extent <= 0) continue;
      for (let p = el.parentElement; p; p = p.parentElement) {
        const pcs = getComputedStyle(p);
        const clipX = /(hidden|clip)/.test(pcs.overflowX);
        const clipY = /(hidden|clip)/.test(pcs.overflowY);
        if (!clipX && !clipY) continue;
        const pr = p.getBoundingClientRect();
        const bl = parseFloat(pcs.borderLeftWidth || "0") || 0;
        const br = parseFloat(pcs.borderRightWidth || "0") || 0;
        const bt = parseFloat(pcs.borderTopWidth || "0") || 0;
        const bb = parseFloat(pcs.borderBottomWidth || "0") || 0;
        const hit =
          (clipX && (r.left - (pr.left + bl) < extent || (pr.right - br) - r.right < extent)) ||
          (clipY && (r.top - (pr.top + bt) < extent || (pr.bottom - bb) - r.bottom < extent));
        if (hit) {
          const who = el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/)[0] : "");
          const clipWho = p.tagName.toLowerCase() + (typeof p.className === "string" && p.className.trim() ? "." + p.className.trim().split(/\s+/)[0] : "");
          clippedRings.push({ who, clip: clipWho, extent: Math.round(extent) });
          break;
        }
      }
    }
    freeze.remove();
  }

  return {
    crushedText: crushedText.slice(0, 5),
    badScrollers: badScrollers.slice(0, 5),
    clippedRings: clippedRings.slice(0, 5),
    overflow: de.scrollWidth - vw,
    scrollW: de.scrollWidth,
    clientW: vw,
    bare,
    tableCount: document.querySelectorAll("table.c-table").length,
    wide: wide.slice(0, 3),
    mask: getComputedStyle(document.body).overflowX,
    overflowingComponents: [...new Set(overflowingComponents)],
    unclippedWraps,
    squished: squished.slice(0, 5),
    wrappedWordmarks: wrappedWordmarks.slice(0, 5),
    bodyBg: getComputedStyle(document.body).backgroundColor,
  };
};

const server = spawn("python3", ["-m", "http.server", String(PORT), "-d", ROOT], { stdio: "ignore" });
let served = false;
for (let i = 0; i < 40 && !served; i++) {
  await sleep(150);
  try { served = (await fetch(`http://127.0.0.1:${PORT}/${PAGES[0]}`)).ok; } catch { /* not up yet */ }
}
if (!served) {
  server.kill("SIGTERM");
  console.error("check-reflow: no same-origin server on port " + PORT + " — a failure, not a skip.");
  process.exit(1);
}

const failures = [];
const proofs = [];
const advisories = new Set();
const budgets = new Set();
const themeStyles = {};
let compared = 0;
let jsOffCompared = 0;
let tablesSeen = 0;
const browser = await chromium.launch();
try {
  for (const page_path of PAGES) {
    for (const view of VIEWS) {
      const ctx = await browser.newContext({ viewport: { width: view.width, height: 844 }, hasTouch: true });
      await ctx.route(/jsdelivr|unpkg/, (r) => r.abort());
      const page = await ctx.newPage();
      for (const theme of THEMES) {
        await page.goto(`http://127.0.0.1:${PORT}/${page_path}`, { waitUntil: "load", timeout: 60000 });
        await page.addScriptTag({ content: `(()=>{const m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute('content',${JSON.stringify(theme)});})()` });
        // Wait for the component registry to publish (contour:ready fires in a
        // microtask after define()), then let layout settle. The old fixed 120 ms
        // measured a half-mounted page: a table that had not upgraded yet was
        // counted as bare, and a late reflow was missed.
        await page.waitForFunction(() => !!window.Contour, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(250);
        const r = await page.evaluate(MEASURE, view.contract).catch(() => null);
        compared++;
        if (!r) { failures.push(`${page_path} ${theme} ${view.label}: page did not load`); continue; }
        tablesSeen += r.tableCount;
        if (!r) { failures.push(`${page_path} ${theme} ${view.label}: page did not load`); continue; }
        budgets.add(r.clientW);
        (themeStyles[page_path] ||= {})[theme] = r.bodyBg;
        if (r.overflow > 0) {
          const w = r.wide.map((o) => `${o.who}${o.sec ? " in #" + o.sec : ""} right=${o.right}${o.clip ? ` (clipped by ${o.clip})` : ""}`).join(", ") || "no element past the edge";
          const line = `${page_path} ${theme} ${view.label}: overflows by ${r.overflow}px (scrollW ${r.scrollW} vs clientW ${r.clientW}; body overflow-x: ${r.mask}; widest: ${w})`;
          if (view.contract) failures.push(line);
          else advisories.add(line);
        }
        for (const t of r.bare) {
          failures.push(`${page_path} ${theme} ${view.label}: table.c-table in #${t.id} has no .c-table-wrap (right edge ${t.right}px vs ${r.clientW}px)`);
        }
        if (view.contract && r.overflowingComponents && r.overflowingComponents.length) {
          failures.push(`${page_path} ${theme} ${view.label}: component roots overflow unclipped: ${r.overflowingComponents.join(", ")}`);
        }
        for (const v of r.unclippedWraps || []) {
          failures.push(`${page_path} ${theme} ${view.label}: standalone .c-table-wrap does not clip its table (wrap right edge ${v}px vs clientW ${r.clientW}px)`);
        }
        for (const s of r.squished || []) {
          failures.push(`${page_path} ${theme} ${view.label}: squished control ${s.who} ("${s.text}") width=${s.width}px height=${s.height}px`);
        }
        for (const s of r.wrappedWordmarks || []) {
          failures.push(`${page_path} ${theme} ${view.label}: brand wordmark breaks mid-word ("${s.text}") width=${s.width}px height=${s.height}px`);
        }
        for (const s of r.crushedText || []) {
          failures.push(`${page_path} ${theme} ${view.label}: crushed text in ${s.who} ("${s.text}") width=${s.width}px longest-word=${s.wordW}px`);
        }
        for (const s of r.badScrollers || []) {
          failures.push(`${page_path} ${theme} ${view.label}: inoperable scroller ${s.who} (named=${s.named} selfFocusable=${s.selfFocusable} focusableKids=${s.kids}; scrollW ${s.sw} vs clientW ${s.cw})`);
        }
        for (const s of r.clippedRings || []) {
          failures.push(`${page_path} ${theme} ${view.label}: focus ring of ${s.who} clipped by ${s.clip} (extent ${s.extent}px)`);
        }
      }
      await ctx.close();
    }
  }

  // Axes must have changed something, or the gate is reporting one state twice.
  if (budgets.size !== VIEWS.length) {
    failures.push(`the width axis yielded ${budgets.size} distinct client widths for ${VIEWS.length} views (${[...budgets].sort((a, b) => a - b).join(", ")}) — some view measured nothing`);
  } else {
    proofs.push(`width axis gave ${budgets.size} distinct CSS-pixel budgets: ${[...budgets].sort((a, b) => a - b).join(", ")}`);
  }
  for (const [p, t] of Object.entries(themeStyles)) {
    if (t.light === t.dark) failures.push(`${p}: the light/dark axis changed no computed style (both ${t.light}) — the theme is not being applied`);
  }
  if (themeStyles["index.html"] && themeStyles["index.html"].light !== themeStyles["index.html"].dark) {
    proofs.push(`theme axis moves a computed style on index.html: ${themeStyles["index.html"].light} -> ${themeStyles["index.html"].dark}`);
  }

  // Self-test arm (R36-003): verify the squish detector catches a planted
  // 1-char vertical crush before trusting the sweep.
  const selfCtx = await browser.newContext({ viewport: { width: 320, height: 844 } });
  const selfPage = await selfCtx.newPage();
  await selfPage.setContent(`<!doctype html><html><body>
    <div style="display:flex;width:40px">
      <button class="c-segmented__option" style="min-width:0;overflow-wrap:anywhere;padding:4px">Comfortable</button>
    </div>
  </body></html>`);
  const selfRes = await selfPage.evaluate(MEASURE);
  await selfCtx.close();
  if (!selfRes.squished || !selfRes.squished.length) {
    failures.push("check-reflow self-test: squish detector failed to catch planted crushed segmented option");
  } else {
    proofs.push(`squish self-test caught planted crush (${selfRes.squished[0].who} "${selfRes.squished[0].text}" width=${selfRes.squished[0].width}px height=${selfRes.squished[0].height}px)`);
  }

  // Self-test arms (R36-050/R36-010): a planted unnamed, unfocusable scroller
  // and a planted focus ring clipped by an overflow:hidden ancestor must
  // both be caught before the sweep's silence means anything.
  const selfCtx2 = await browser.newContext({ viewport: { width: 320, height: 844 } });
  const selfPage2 = await selfCtx2.newPage();
  await selfPage2.setContent(`<!doctype html><html><head><style>
    .clip { overflow: hidden; width: 120px; height: 60px; }
    .ring:focus { outline: 2px solid #000; outline-offset: 4px; }
  </style></head><body>
    <div style="overflow-x:auto;width:80px"><div style="width:300px">wide content</div></div>
    <div class="clip"><button class="ring" style="margin:2px">B</button></div>
    <a href="#" style="display:block;width:16px">Typography</a>
    <span class="c-brand__name" style="display:block;width:30px;overflow-wrap:anywhere">Contour</span>
  </body></html>`);
  const selfRes2 = await selfPage2.evaluate(MEASURE, true);
  await selfCtx2.close();
  if (!selfRes2.badScrollers || !selfRes2.badScrollers.length) {
    failures.push("check-reflow self-test: scroller arm failed to catch planted unnamed unfocusable scroller");
  } else {
    proofs.push(`scroller self-test caught planted inoperable scroller (${selfRes2.badScrollers[0].who})`);
  }
  if (!selfRes2.clippedRings || !selfRes2.clippedRings.length) {
    failures.push("check-reflow self-test: focus-in-clip arm failed to catch planted clipped ring");
  } else {
    proofs.push(`focus-in-clip self-test caught planted clipped ring (${selfRes2.clippedRings[0].who} in ${selfRes2.clippedRings[0].clip})`);
  }
  if (!selfRes2.crushedText || !selfRes2.crushedText.length) {
    failures.push("check-reflow self-test: crushed-text arm failed to catch planted 16px-wide link");
  } else {
    proofs.push(`crushed-text self-test caught planted squeeze (${selfRes2.crushedText[0].who} "${selfRes2.crushedText[0].text}" width=${selfRes2.crushedText[0].width}px)`);
  }
  if (!selfRes2.wrappedWordmarks || !selfRes2.wrappedWordmarks.length) {
    failures.push("check-reflow self-test: wordmark arm failed to catch planted mid-word brand break");
  } else {
    proofs.push(`wordmark self-test caught planted break ("${selfRes2.wrappedWordmarks[0].text}" width=${selfRes2.wrappedWordmarks[0].width}px height=${selfRes2.wrappedWordmarks[0].height}px)`);
  }

  const ctxNoJs = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  // map.html's maplibre stylesheet is a <link>, so it loads with JS off too.
  await ctxNoJs.route(/jsdelivr|unpkg/, (r) => r.abort());
  const pNo = await ctxNoJs.newPage();
  for (const page_path of PAGES) {
    await pNo.goto(`http://127.0.0.1:${PORT}/${page_path}`, { waitUntil: "load", timeout: 60000 }).catch(() => {});
    const box = await pNo.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })).catch(() => null);
    if (!box) { failures.push(`${page_path} js-off: page did not load`); continue; }
    jsOffCompared++;
    if (box.sw - box.cw > 0) failures.push(`${page_path} js-off: overflows by ${box.sw - box.cw}px with JavaScript disabled`);
  }
  await ctxNoJs.close();
} finally {
  await browser.close().catch(() => {});
  server.kill("SIGTERM");
}

if (process.argv.includes("--strict")) {
  for (const a of advisories) failures.push(`(strict) ${a}`);
}
for (const line of proofs) console.log("  proof: " + line);
for (const a of advisories) console.log("  NOTED (not the published contract, is WCAG 1.4.10): " + a);
console.log(`check-reflow: ${compared} measurements (${PAGES.length} pages x ${THEMES.length} themes x ${VIEWS.length} widths) + ${jsOffCompared} with JavaScript off; ${tablesSeen} rendered table.c-table inspected.`);
if (!compared || !jsOffCompared) {
  console.error("check-reflow: a sweep that compared nothing is not a pass.");
  process.exit(1);
}
if (tablesSeen === 0) {
  console.error("check-reflow: no table.c-table was rendered in any page — the bare-table rule is vacuous, so this sweep cannot certify it.");
  process.exit(1);
}
if (failures.length) {
  const uniq = [...new Set(failures)];
  for (const f of uniq) console.error("  FAIL " + f);
  console.error(`check-reflow: ${uniq.length} failure(s). The published contract is not met.`);
  process.exit(1);
}
console.log(`check-reflow: every shipped page reflows at the published widths (1280/640@200%/390), both themes, and with JS off; no bare .c-table. OK${advisories.size ? ` (${advisories.size} WCAG-floor note(s) above)` : ""}`);
