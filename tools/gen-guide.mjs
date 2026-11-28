// Stage 2: the manifest OWNS the section chrome. The generator emits the marker,
// band class, icon badge, "Part · NN" label, h2 and descs from manifest fields, so
// a section head cannot drift, a sub-group number cannot be wrong, and the band
// rhythm cannot break. Fragments carry body only.
//
//   node manifest-chrome.mjs extract <index.html> <outdir>
//   node manifest-chrome.mjs generate <outdir> <out.html>
//   node manifest-chrome.mjs prove <index.html> <tmpdir>
//
// "prove" compares the CANONICAL DOM (tag, sorted attrs, collapsed text) of the
// original and the rebuilt document, because emitting chrome normalises
// whitespace and attribute order. Every difference is reported, not hidden.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, openSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { parse, findAll, classes, text } from "./lib/html.mjs";
import { liftNav, emitNav, normaliseSubheads, bandFor, validateFragment, validateDocument, RAIL_OPEN, RAIL_CLOSE, MOBILE_OPEN, MOBILE_CLOSE, FOOTER_OPEN, FOOTER_CLOSE } from "./lib/guide-nav.mjs";

const MARKER = /<!-- =+ (\d\d) · ([^=]*?) =+ -->\s*(?=<section)/g;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function split(src) {
  const marks = [...src.matchAll(MARKER)].map((m) => ({ num: m[1], name: m[2].trim(), start: m.index }));
  const mainEnd = src.indexOf("</main>");
  const sections = marks.map((m, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].start : mainEnd;
    const raw = src.slice(m.start, end);
    const id = /<section[^>]*\bid="([^"]+)"/.exec(raw)[1];
    return { id, num: m.num, name: m.name, raw };
  });
  return { prefix: src.slice(0, marks[0].start), sections, suffix: src.slice(mainEnd) };
}

/** Pull the section's own head out of the raw span; return {chrome, body, tail}. */
function liftChrome(raw, id) {
  const open = /<section[^>]*>/.exec(raw);
  const afterOpen = open.index + open[0].length;
  const headStart = raw.indexOf('<div class="c-section-head">', afterOpen);
  if (headStart < 0) return { chrome: null, body: raw.slice(afterOpen), openTag: open[0] };
  // the head is the first top-level div after the section open; find its close by depth
  let depth = 0, i = headStart, end = -1;
  const re = /<div\b[^>]*>|<\/div>/g;
  re.lastIndex = headStart;
  let m;
  while ((m = re.exec(raw))) {
    if (m[0] === "</div>") { depth--; if (depth === 0) { end = m.index + 6; break; } }
    else if (!/\/>$/.test(m[0])) depth++;
  }
  if (end < 0) throw new Error(`${id}: section head does not close`);
  const headRaw = raw.slice(headStart, end);
  const root = parse(headRaw);
  const head = findAll(root, (n) => classes(n).includes("c-section-head"))[0];
  const kids = head.children.filter((c) => c.type === "element");
  const badge = kids.find((k) => classes(k).some((c) => c.startsWith("c-icon-badge")));
  const col = kids.find((k) => k.name === "div" && !classes(k).some((c) => c.startsWith("c-icon-badge")));
  const ck = col ? col.children.filter((c) => c.type === "element") : [];
  const label = ck.find((k) => classes(k).some((c) => c.startsWith("c-eyebrow")));
  const h2 = ck.find((k) => k.name === "h2");
  const descs = ck.filter((k) => classes(k).includes("c-section-head__desc"));
  const use = badge ? findAll(badge, (n) => n.name === "use")[0] : null;
  // Some badges carry an inline contour <path> rather than a sprite <use>.
  // Capture the whole <svg> verbatim so emitting chrome cannot replace artwork.
  const svgM = badge ? /<svg[\s\S]*?<\/svg>/.exec(headRaw.slice(headRaw.indexOf(classes(badge)[0]))) : null;
  const lt = label ? text(label).trim() : "";
  const lm = /^(.*?)\s*·\s*(\d\d)$/.exec(lt);
  const chrome = {
    badge: badge ? classes(badge).find((c) => c.startsWith("c-icon-badge--")) ?? null : null,
    icon: use ? use.attrs.href.replace("#", "") : null,
    badgeSvg: svgM ? svgM[0] : null,
    part: lm ? lm[1] : null,
    num: lm ? lm[2] : null,
    title: h2 ? text(h2).trim() : null,
    descs: [],
  };
  // exact inner HTML of each desc, taken from the raw span in order
  const descRe = /<p class="c-section-head__desc">([\s\S]*?)<\/p>/g;
  chrome.descs = [...headRaw.matchAll(descRe)].map((x) => x[1]);
  const body = raw.slice(end, raw.lastIndexOf("</section>"));
  // Inter-section furniture (ridgelines, decorative contour svg) sits AFTER the
  // section close and before the next marker. It belongs to the span, not to the
  // section, and must survive the split.
  const tail = raw.slice(raw.lastIndexOf("</section>") + "</section>".length);
  return { chrome, body, tail, openTag: open[0], headRaw };
}

function emitChrome(c, id, band, num, markerName) {
  const bandClass = band === "sunken" ? "section section--sunken" : "section";
  const badgeClass = c.badge ? `c-icon-badge ${c.badge}` : "c-icon-badge";
  const lines = [
    `        <!-- ===================== ${num} · ${markerName} ===================== -->`,
    `        <section class="${bandClass}" id="${id}">`,
    `          <div class="c-section-head">`,
    `            <div class="${badgeClass}">`,
    `              ${c.badgeSvg ?? `<svg aria-hidden="true"><use href="#${c.icon}" /></svg>`}`,
    `            </div>`,
    `            <div>`,
    `              <span class="c-eyebrow">${esc(c.part)} · ${num}</span>`,
    `              <h2 class="c-section-head__title">${esc(c.title)}</h2>`,
  ];
  for (const d of c.descs) lines.push(`              <p class="c-section-head__desc">${d.trim()}</p>`);
  lines.push(`            </div>`, `          </div>`);
  return lines.join("\n");
}

function extract(srcPath, outdir) {
  const src = readFileSync(srcPath, "utf8");
  const { prefix, sections, suffix } = split(src);
  // The rail, mobile nav and footer become manifest data, not shell markup.
  const lifted = liftNav(prefix, suffix);
  mkdirSync(join(outdir, "sections"), { recursive: true });
  mkdirSync(join(outdir, "shell"), { recursive: true });
  // Trim the shell seams so extract→generate is a fixed point: generate adds
  // the separators, and capturing them back would grow the shell every run.
  writeFileSync(join(outdir, "shell", "prefix.html"), lifted.prefix.replace(/\s+$/, ""));
  writeFileSync(join(outdir, "shell", "suffix.html"), lifted.suffix.replace(/^\s+/, ""));
  const entries = [];
  const problems = [];
  sections.forEach((s, i) => {
    const { chrome, body, tail } = liftChrome(s.raw, s.id);
    const band = /<section class="([^"]*)"/.exec(s.raw)[1].includes("section--sunken") ? "sunken" : "plain";
    const writeTail = (e) => { const t = (tail ?? "").trim(); if (t) { writeFileSync(join(outdir, "sections", `${s.id}.tail.html`), t); e.tail = `sections/${s.id}.tail.html`; } };
    if (!chrome) {
      // The hero is a landing band, not a documented section: it keeps its own
      // markup whole, and the manifest records that it has no chrome to emit.
      const open = /<section[^>]*>/.exec(s.raw)[0];
      const inner = s.raw.slice(s.raw.indexOf(open) + open.length, s.raw.lastIndexOf("</section>"));
      const e = { id: s.id, num: s.num, marker: s.name, band, sectionClass: /<section class="([^"]*)"/.exec(s.raw)[1], file: `sections/${s.id}.html`, headless: true, chrome: null };
      writeTail(e); entries.push(e);
      writeFileSync(join(outdir, "sections", `${s.id}.html`), inner.trim());
      return;
    }
    if (!chrome.part || !chrome.num || !chrome.title || !chrome.badgeSvg) problems.push(`${s.id}: incomplete chrome ${JSON.stringify({ part: chrome.part, num: chrome.num, title: chrome.title, badgeSvg: !!chrome.badgeSvg })}`);
    if (chrome.num !== s.num) problems.push(`${s.id}: label number ${chrome.num} ≠ marker ${s.num}`);
    const e = { id: s.id, num: s.num, marker: s.name, band, file: `sections/${s.id}.html`, chrome };
    writeTail(e); entries.push(e);
    // Trim the tail so extract→generate is a FIXED POINT: generate adds the
    // separator before </section>, and capturing it back would grow the
    // fragment by that separator on every run.
    writeFileSync(join(outdir, "sections", `${s.id}.html`), body.replace(/\s+$/, ""));
  });
  if (problems.length) { console.error("extract REFUSED:\n  " + problems.join("\n  ")); process.exit(1); }
  writeFileSync(join(outdir, "contents.json"), JSON.stringify({ source: "index.html", stage: 3, note: "chrome, rail, mobile nav and footer are generated from these fields; fragments carry body only; band and sub-group numbers are computed", nav: lifted.nav, sections: entries }, null, 2) + "\n");
  console.log(`extract: ${entries.length} sections, chrome lifted into the manifest, bodies written`);
  console.log(`  body lines: ${entries.map((e) => readFileSync(join(outdir, e.file), "utf8").split("\n").length).reduce((a, b) => a + b, 0)}`);
  return entries;
}

function generate(outdir, outPath) {
  const man = JSON.parse(readFileSync(join(outdir, "contents.json"), "utf8"));
  const prefix = readFileSync(join(outdir, "shell", "prefix.html"), "utf8");
  const suffix = readFileSync(join(outdir, "shell", "suffix.html"), "utf8");
  const parts = [];
  const problems = [];
  const seenIds = new Set();
  man.sections.forEach((e, i) => {
    if (seenIds.has(e.id)) problems.push(`${e.id}: listed twice in the manifest`);
    seenIds.add(e.id);
    const p = join(outdir, e.file);
    if (!existsSync(p)) { problems.push(`${e.id}: fragment missing`); return; }
    const body = readFileSync(p, "utf8");
    problems.push(...validateFragment(body, e.id));
    if (/<section\b/.test(body)) problems.push(`${e.id}: fragment contains a <section> — chrome belongs to the manifest`);
    if (!e.headless) {
      // A real head element, not a mention: an API card for c-section-head or a
      // specimen demonstrating one is content, not chrome.
      const r = parse(body);
      const par = new Map();
      (function w(n) { for (const c of n.children ?? []) { if (c.type !== "element") continue; par.set(c, n); w(c); } })(r);
      const inFrame = (n) => { let x = par.get(n); while (x) { if (classes(x).some((c) => ["ds-spec", "ds-panel", "ds-panel-sub", "ds-example", "ds-stage", "c-disclosure", "c-panel"].includes(c))) return true; x = par.get(x); } return false; };
      const stray = findAll(r, (n) => classes(n).includes("c-section-head") && !classes(n).includes("c-section-head--sub") && !inFrame(n));
      if (stray.length) problems.push(`${e.id}: fragment contains ${stray.length} section head(s) — chrome belongs to the manifest`);
    }
    // Band rhythm is computed from position, not authored (R26-98). The hero
    // keeps its own class; every documented section alternates from 01.
    const band = bandFor(i);
    const bandClass = e.sectionClass ?? (band === "sunken" ? "section section--sunken" : "section");
    const head = e.headless ? "" : emitChrome(e.chrome, e.id, band ?? e.band, e.num, e.marker).split("\n").slice(2).join("\n");
    const tail = e.tail ? "\n\n" + readFileSync(join(outdir, e.tail), "utf8").trim() + "\n\n" : "\n\n";
    // Sub-group numbers are computed from position (R26-97).
    const normBody = e.headless ? body : normaliseSubheads(body, e.num);
    parts.push(`        <!-- ===================== ${e.num} · ${e.marker} ===================== -->\n        <section class="${bandClass}" id="${e.id}">\n${head}${normBody}\n        </section>${tail}`);
  });
  if (problems.length) { console.error("generate REFUSED:\n  " + problems.join("\n  ")); process.exit(1); }
  // The rail, mobile nav and footer are emitted from the manifest (R26-96).
  const emitted = emitNav(man.nav);
  const fill = (src) => src
    .replace(RAIL_OPEN + "\n" + RAIL_CLOSE, emitted[RAIL_OPEN])
    .replace(MOBILE_OPEN + "\n" + MOBILE_CLOSE, emitted[MOBILE_OPEN])
    .replace(FOOTER_OPEN + "\n" + FOOTER_CLOSE, emitted[FOOTER_OPEN]);
  const out = fill(prefix).replace(/\s+$/, "") + "\n" + parts.join("") + "\n" + fill(suffix).replace(/^\s+/, "");
  problems.push(...validateDocument(out, man.sections.length));
  if (problems.length) { console.error("generate REFUSED (assembled document):\n  " + problems.join("\n  ")); process.exit(1); }
  writeFileSync(outPath, out);
  console.log(`generate: ${man.sections.length} sections, chrome emitted from the manifest, ${out.length}B`);
  return out;
}

/** Canonical DOM: tag + sorted attrs + collapsed text, ignoring whitespace-only nodes. */
function canonical(src) {
  const root = parse(src);
  const out = [];
  (function walk(n) {
    for (const c of n.children ?? []) {
      if (c.type === "text") { const v = c.value.replace(/\s+/g, " ").trim(); if (v) out.push("T:" + v); continue; }
      if (c.type !== "element") continue;
      const attrs = Object.entries(c.attrs).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join(" ");
      out.push(`<${c.name} ${attrs}>`);
      walk(c);
      out.push(`</${c.name}>`);
    }
  })(root);
  return out;
}

/**
 * pipeline — one command from fragments to a verified artifact (R26-95).
 *
 * The guide already had three generators that wrote marked regions of
 * index.html (snippets, API cards, attribute tables). Run by hand in the wrong
 * order they fight each other: snippets renumbers every disclosure id, so a
 * region written before it can point at a stale id. This fixes the order once.
 */
function pipeline(outdir) {
  const run = (args) => {
    console.log(`\n$ node ${args.join(" ")}`);
    execFileSync("node", args, { stdio: "inherit" });
  };
  const stale = (args) => {
    try { execFileSync("node", args, { stdio: "ignore" }); return false; }
    catch { return true; }
  };
  run(["tools/gen-guide.mjs", "generate", outdir, "index.html"]);
  run(["tools/snippets.mjs"]);
  run(["tools/gen-api-cards.mjs"]);
  // The attribute table is regenerated only when it is actually stale. Its
  // inserter anchors on a chrome marker that no longer exists, and re-running
  // it on a current table would fail for no reason.
  if (stale(["tools/check-attr-tables.mjs"])) {
    console.log("\nattribute table is stale — regenerating");
    execFileSync("node", ["tools/gen-attr-tables.mjs"], { stdio: ["ignore", openSync("/tmp/attr-tables.html", "w"), "inherit"] });
    run(["tools/insert-attr-tables.mjs"]);
  } else console.log("\nattribute table current — left alone");
  // The generators wrote index.html; the fragments must agree with it again.
  run(["tools/gen-guide.mjs", "extract", "index.html", outdir]);
  run(["tools/check-guide-fresh.mjs"]);
  console.log("\npipeline: fragments → artifact → generators → fragments, verified");
}

const [mode, a, b] = process.argv.slice(2);
if (mode === "extract") extract(a, b);
else if (mode === "generate") generate(a, b);
else if (mode === "pipeline") pipeline(a ?? "guide");
else if (mode === "prove") {
  const original = readFileSync(a, "utf8");
  if (existsSync(b)) rmSync(b, { recursive: true });
  extract(a, b);
  const rebuilt = generate(b, join(b, "rebuilt.html"));
  const A = canonical(original), B = canonical(rebuilt);
  let diffs = 0, first = [];
  const n = Math.max(A.length, B.length);
  for (let i = 0; i < n; i++) {
    if (A[i] !== B[i]) { diffs++; if (first.length < 8) first.push({ i, original: A[i], rebuilt: B[i] }); }
  }
  console.log(JSON.stringify({ canonicalNodes: { original: A.length, rebuilt: B.length }, differingNodes: diffs, first }, null, 1));
  console.log(`bytes ${original.length} → ${rebuilt.length} (whitespace/attr-order normalisation expected)`);
  if (A.length !== B.length) { console.error("NODE COUNT DIFFERS — content was lost or added"); process.exit(1); }
  if (diffs) { console.error(`${diffs} canonical node(s) differ — inspect before promoting`); process.exit(1); }
  console.log("SEMANTIC ROUND TRIP EXACT: same node count, same tags, same attributes, same text");
} else { console.error("usage: manifest-chrome.mjs extract|generate|prove …"); process.exit(1); }
