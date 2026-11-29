/**
 * guide-coherence — the guide's structural contract, measured statically.
 *
 * guide-contract.mjs owns what the guide *renders* (ancestry, bands, zero-size
 * components, inline spacing, nesting). This gate owns what the guide *is*: one
 * section-head pattern, one frame vocabulary, one numbering, no duplicated
 * specimen, no class without a rule, no stylesheet rule keyed to a section id or
 * to an inline-style attribute prefix.
 *
 * Every arm asserts the population it scanned, so a sweep that matched nothing
 * fails instead of reporting a clean zero. Ledgers are explicit and carry a
 * reason; an exception nobody wrote down is a failure.
 *
 * Read-only. No browser, no build. Run: node tools/audit/guide-coherence.mjs
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parse, findAll, classes, text } from "../lib/html.mjs";

const GUIDE = "index.html";
const DOCS_CSS = "assets/css/docs.css";
const html = readFileSync(GUIDE, "utf8");
const root = parse(html);
const els = findAll(root, (n) => n.type === "element");

// ---------------------------------------------------------------- ledgers
// highlight.js stamps these at runtime; they are the showcase's own vocabulary
// (src/css/hljs.css themes the hljs-* names, the language-* / nohighlight names
// are the bootstrap's input, not a stylesheet's output).
const CLASS_LEDGER = {
  "language-javascript": "highlight.js input class — the bootstrap's language hint, not a style hook",
  "language-html": "highlight.js input class — the bootstrap's language hint, not a style hook",
  "language-css": "highlight.js input class — the bootstrap's language hint, not a style hook",
  nohighlight: "highlight.js opt-out marker, read by the library not by CSS",
  hljs: "highlight.js root class, themed by src/css/hljs.css",
  function_: "highlight.js output class (hljs-title function_), themed by src/css/hljs.css",
};
// Sections that are not documented component sections and carry no head.
const HEAD_LEDGER = {
  overview: "the hero — a landing band, not a documented section; its title is .ds-hero__title",
};
// Specimens whose token legitimately names something the example does not contain.
const TOKEN_LEDGER = {};
// Snippet bodies intentionally published twice.
const DUPLICATE_LEDGER = {};
// Sections with no web-component counterpart group, and why.
const COUNTERPART_LEDGER = {};
// docs.css rules allowed to name a section id, and why.
const CSS_ID_LEDGER = {};
// Bare .c-* overrides allowed outside a guide frame, and why.
const CSS_BARE_C_LEDGER = {
  ".c-header": "print-only: hides the sticky site header on paper (@media print), not a screen restyle",
};

const failures = [];
const compared = {};
const arm = (name, cond, detail) => { if (!cond) failures.push(`${name}: ${detail}`); };

// ---------------------------------------------------------------- ancestry
const parent = new Map();
(function walk(n) {
  for (const c of n.children ?? []) {
    if (c.type !== "element") continue;
    parent.set(c, n);
    walk(c);
  }
})(root);
const ancestor = (node, pred) => {
  let p = parent.get(node);
  while (p) { if (pred(p)) return p; p = parent.get(p); }
  return null;
};
const inSpec = (n) => !!ancestor(n, (p) => classes(p).includes("ds-spec"));
const inHead = (n) => !!ancestor(n, (p) => classes(p).includes("c-section-head"));
const secOf = (n) => ancestor(n, (p) => p.name === "section" && p.attrs.id)?.attrs.id ?? "(outside)";

const sections = els.filter((n) => n.name === "section" && n.attrs.id);
const railLinks = els.filter((n) => n.name === "a" && ancestor(n, (p) => classes(p).includes("ds-rail__list")));
const railNums = els.filter((n) => classes(n).includes("ds-rail__num"));

// ---------------------------------------------------------------- A · heads
const FRAMES = ["ds-spec", "ds-panel", "ds-panel-sub", "ds-stage", "ds-specimen", "ds-example", "ds-group"];
// A section head demonstrated *inside* a specimen is a specimen of the head, not
// the section's own head — patterns/recipes/affordances/playground all show one.
const DEMO_FRAMES = [...FRAMES, "c-panel", "c-card", "c-showcase", "c-docs-shell", "c-app"];
const headProblems = [];
const ownHead = new Map();
let headsSeen = 0;
let subHeadsSeen = 0;
for (const sec of sections) {
  const heads = findAll(sec, (n) => classes(n).includes("c-section-head")).filter(
    (h) => !ancestor(h, (p) => (p.name === "section" && p.attrs.id && p !== sec) || classes(p).some((c) => DEMO_FRAMES.includes(c))),
  );
  if (HEAD_LEDGER[sec.attrs.id]) {
    if (heads.length) headProblems.push(`${sec.attrs.id}: ledgered as headless but has ${heads.length} head(s)`);
    continue;
  }
  const mains = heads.filter((h) => findAll(h, (n) => n.name === "h2").length > 0);
  const subs = heads.filter((h) => findAll(h, (n) => n.name === "h2").length === 0);
  if (mains.length !== 1) { headProblems.push(`${sec.attrs.id}: ${mains.length} section heads with an h2`); continue; }
  const head = mains[0];
  ownHead.set(sec.attrs.id, head);
  headsSeen++;
  subHeadsSeen += subs.length;
  for (const sub of subs) {
    const h3 = findAll(sub, (n) => n.name === "h3")[0];
    const label = findAll(sub, (n) => classes(n).includes("c-eyebrow"))[0];
    const tag = `${sec.attrs.id} sub-head "${h3 ? text(h3).trim().slice(0, 34) : "?"}"`;
    if (!h3) headProblems.push(`${tag}: no h3`);
    else if (!classes(h3).includes("c-section-head__title")) headProblems.push(`${tag}: h3 without .c-section-head__title`);
    if (!classes(sub).includes("c-section-head--sub")) headProblems.push(`${tag}: missing .c-section-head--sub (a sub-group must be distinguishable from the section head)`);
    if (!label) headProblems.push(`${tag}: no span.c-eyebrow`);
    else if (!/·\s*\d{2}[a-z]\s*$/.test(text(label).trim())) headProblems.push(`${tag}: label "${text(label).trim()}" is not "Subpart · NN<letter>"`);
    else {
      // A sub-group is numbered from its OWN parent. When the tail was reordered
      // one sub-head kept the number its section used to have ("25a" in what is
      // now §23), and the format check alone could not see it.
      const railNum = (() => {
        for (const n of railNums) {
          const a = parent.get(n);
          if (a?.attrs.href === `#${sec.attrs.id}`) return text(n).trim();
        }
        return null;
      })();
      const got = /·\s*(\d{2})[a-z]\s*$/.exec(text(label).trim())[1];
      if (railNum && got !== railNum) headProblems.push(`${tag}: label number ${got} ≠ its section's rail number ${railNum}`);
    }
    if (sub.attrs.style) headProblems.push(`${tag}: inline style "${sub.attrs.style}" — sub-head spacing belongs in docs.css`);
    const descs = findAll(sub, (n) => classes(n).includes("c-section-head__desc"));
    if (descs.length > 2) headProblems.push(`${tag}: ${descs.length} desc paragraphs (max 2)`);
  }
  if (head.name !== "div") headProblems.push(`${sec.attrs.id}: head is <${head.name}>, canonical is <div>`);
  const kids = head.children.filter((c) => c.type === "element");
  const badge = kids.find((k) => classes(k).some((c) => c.startsWith("c-icon-badge")));
  const col = kids.find((k) => k.name === "div" && !classes(k).some((c) => c.startsWith("c-icon-badge")));
  if (!badge) headProblems.push(`${sec.attrs.id}: no icon badge`);
  if (!col) { headProblems.push(`${sec.attrs.id}: no text column`); continue; }
  const colKids = col.children.filter((c) => c.type === "element");
  const stray = colKids.filter((k) => !classes(k).includes("c-eyebrow") && !classes(k).includes("c-section-head__title") && !classes(k).includes("c-section-head__desc"));
  if (stray.length) headProblems.push(`${sec.attrs.id}: ${stray.length} stray element(s) in the head's text column: ${stray.map((s) => `${s.name}.${classes(s).join(".")}`).join(", ")}`);
  const label = colKids.find((k) => classes(k).includes("c-eyebrow"));
  const h2 = colKids.find((k) => k.name === "h2");
  const descs = colKids.filter((k) => classes(k).includes("c-section-head__desc"));
  if (!label) headProblems.push(`${sec.attrs.id}: no span.c-eyebrow`);
  if (!h2) headProblems.push(`${sec.attrs.id}: no h2`);
  else if (!classes(h2).includes("c-section-head__title")) headProblems.push(`${sec.attrs.id}: h2 without .c-section-head__title`);
  if (descs.length === 0) headProblems.push(`${sec.attrs.id}: no desc paragraph`);
  if (descs.length > 2) headProblems.push(`${sec.attrs.id}: ${descs.length} desc paragraphs (max 2 — prose belongs in panels)`);
  const framesInHead = findAll(head, (n) => classes(n).some((c) => FRAMES.includes(c)));
  if (framesInHead.length) headProblems.push(`${sec.attrs.id}: ${framesInHead.length} specimen frame(s) inside the head`);
  const tablesInHead = findAll(head, (n) => classes(n).includes("c-table-wrap") || n.name === "table");
  if (tablesInHead.length) headProblems.push(`${sec.attrs.id}: ${tablesInHead.length} table(s) inside the head`);
  if (h2 && /[.]$/.test(text(h2).trim())) headProblems.push(`${sec.attrs.id}: h2 ends with a full stop ("${text(h2).trim()}")`);
  const eyebrow = findAll(head, (n) => classes(n).some((c) => /eyebrow/.test(c) && c !== "c-eyebrow"));
  if (eyebrow.length) headProblems.push(`${sec.attrs.id}: ${eyebrow.length} eyebrow span(s) — the canonical head uses span.c-eyebrow`);
}
compared.heads = headsSeen;
arm("A/population", headsSeen >= 20, `only ${headsSeen} section heads seen — the gate cannot see the guide`);
arm("A/heads", headProblems.length === 0, `${headProblems.length} problem(s):\n    ` + headProblems.slice(0, 14).join("\n    "));

// ---------------------------------------------------------------- B · numbering
const markers = [...html.matchAll(/<!--\s*=+\s*(\d{2})\s*·\s*([A-Z0-9 &/'’.-]+?)\s*=+\s*-->/g)].map((m) => ({ num: m[1], name: m[2].trim() }));
const rail = railNums.map((n) => {
  const a = parent.get(n);
  return { num: text(n).trim(), name: text(a).replace(text(n), "").trim(), href: a?.attrs.href ?? null };
});
const labelNums = [];
for (const sec of sections) {
  const head = ownHead.get(sec.attrs.id);
  if (!head) continue;
  const label = findAll(head, (n) => classes(n).includes("c-eyebrow"))[0];
  if (!label) continue;
  const t = text(label).trim();
  const m = /·\s*(\d{1,2})\s*$/.exec(t);
  labelNums.push({ id: sec.attrs.id, label: t, num: m ? m[1].padStart(2, "0") : null, part: m ? t.slice(0, m.index).trim() : null });
}
const numberProblems = [];
compared.rail = rail.length;
compared.markers = markers.length;
compared.labels = labelNums.length;
arm("B/population", rail.length >= 20 && markers.length >= 20 && labelNums.length >= 20,
  `rail ${rail.length}, markers ${markers.length}, labels ${labelNums.length} — expected ≥20 of each`);
const seq = Array.from({ length: rail.length }, (_, i) => String(i).padStart(2, "0"));
if (JSON.stringify(rail.map((r) => r.num)) !== JSON.stringify(seq)) numberProblems.push(`rail numbers are not 00…${seq.at(-1)} in order: ${rail.map((r) => r.num).join(",")}`);
if (markers.length !== rail.length) numberProblems.push(`${markers.length} marker comments vs ${rail.length} rail entries`);
rail.forEach((r, i) => {
  if (markers[i] && markers[i].num !== r.num) numberProblems.push(`marker ${markers[i].num} ≠ rail ${r.num} at position ${i}`);
  const id = r.href?.replace("#", "");
  const ln = labelNums.find((l) => l.id === id);
  if (!ln && !HEAD_LEDGER[id]) numberProblems.push(`rail #${id} has no labelled section head`);
  else if (ln && ln.num !== r.num) numberProblems.push(`#${id}: label "${ln.label}" vs rail ${r.num}`);
  const head = ownHead.get(id);
  const h2 = head && findAll(head, (n) => n.name === "h2")[0];
  if (h2 && r.name && text(h2).trim() !== r.name) numberProblems.push(`#${id}: h2 "${text(h2).trim()}" ≠ rail "${r.name}"`);
});
const parts = [...new Set(labelNums.map((l) => l.part).filter(Boolean))];
compared.parts = parts;
arm("B/numbering", numberProblems.length === 0, `${numberProblems.length} problem(s):\n    ` + numberProblems.slice(0, 14).join("\n    "));

// ---------------------------------------------------------------- C · frames
const frameProblems = [];
const specEls = els.filter((n) => classes(n).includes("ds-spec"));
const nameEls = els.filter((n) => classes(n).includes("ds-spec__name"));
const outside = nameEls.filter((n) => !inSpec(n));
if (outside.length) frameProblems.push(`${outside.length} .ds-spec__name outside a .ds-spec (panel titles must use .ds-panel__title): ${outside.slice(0, 5).map((n) => `${secOf(n)} "${text(n).trim().slice(0, 30)}"`).join("; ")}`);
for (const part of ["ds-spec__head", "ds-spec__token", "ds-spec__desc", "ds-spec__body", "ds-spec__note"]) {
  const stray = els.filter((n) => classes(n).includes(part) && !inSpec(n));
  if (stray.length) frameProblems.push(`${stray.length} .${part} outside a .ds-spec`);
}
let specHeadsOk = 0;
for (const s of specEls) {
  const head = findAll(s, (n) => classes(n).includes("ds-spec__head")).filter((h) => ancestor(h, (p) => classes(p).includes("ds-spec")) === s)[0];
  const name = head && findAll(head, (n) => classes(n).includes("ds-spec__name"))[0];
  const token = head && findAll(head, (n) => classes(n).includes("ds-spec__token"))[0];
  if (!head || !name || !text(name).trim() || !token || !text(token).trim()) {
    frameProblems.push(`${secOf(s)}: .ds-spec without a complete head (name+token) — "${(name ? text(name).trim() : "?").slice(0, 40)}"`);
  } else specHeadsOk++;
}
compared.specs = specEls.length;
compared.specHeadsOk = specHeadsOk;
compared.specNames = nameEls.length;
arm("C/population", specEls.length >= 100, `only ${specEls.length} specimens seen`);
arm("C/frames", frameProblems.length === 0, `${frameProblems.length} problem(s):\n    ` + frameProblems.slice(0, 12).join("\n    "));

// ---------------------------------------------------------------- D · classes
const cssFiles = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".css")) cssFiles.push(p);
  }
})("src/css");
cssFiles.push(DOCS_CSS);
const defined = new Set();
// Strip comments first: a class named in prose ("`.ds-panel-sub` used to name…")
// is not a rule, and counting it made the dead-rule arm report a class that had
// already been deleted.
for (const f of cssFiles) {
  const css = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) defined.add(m[1]);
}
const used = new Map();
for (const n of els) for (const c of classes(n)) used.set(c, (used.get(c) ?? 0) + 1);
const undef = [...used].filter(([c]) => !defined.has(c) && !CLASS_LEDGER[c]);
compared.classesUsed = used.size;
compared.classesDefined = defined.size;
arm("D/population", used.size >= 200 && defined.size >= 200, `used ${used.size}, defined ${defined.size}`);
arm("D/classes", undef.length === 0, `${undef.length} class(es) used with no rule and no ledger entry: ${undef.map(([c, n]) => `.${c}×${n}`).join(", ")}`);
const deadDs = [...defined].filter((c) => c.startsWith("ds-") && !used.has(c));
arm("D/dead", deadDs.length === 0, `${deadDs.length} ds-* rule(s) defined but never used: ${deadDs.map((c) => `.${c}`).join(", ")}`);

// ---------------------------------------------------------------- E · token ↔ example
const inDisclosure = (n) => !!ancestor(n, (p) => p.name === "details" && classes(p).includes("ds-code"));
const tokenProblems = [];
let tokensChecked = 0;
for (const s of specEls) {
  const tokenEl = findAll(s, (n) => classes(n).includes("ds-spec__token"))[0];
  if (!tokenEl) continue;
  const tok = text(tokenEl).trim();
  const example = findAll(s, (n) => classes(n).includes("ds-example"))[0] ?? s;
  // The disclosure's own Copy button is guide chrome, not example content.
  const content = findAll(example, (n) => !inDisclosure(n));
  if (/^contour-[a-z0-9-]+$/.test(tok)) {
    tokensChecked++;
    const has = content.some((n) => n.name === tok);
    if (!has && !TOKEN_LEDGER[tok]) tokenProblems.push(`${secOf(s)} "${tok}": example contains no <${tok}>`);
  } else if (/^\.c-[a-z0-9-]+$/.test(tok)) {
    tokensChecked++;
    const want = tok.slice(1);
    const has = content.some((n) => classes(n).some((c) => c === want || c.startsWith(`${want}__`) || c.startsWith(`${want}--`)));
    if (!has && !TOKEN_LEDGER[tok]) tokenProblems.push(`${secOf(s)} "${tok}": example contains no ${want} block`);
  }
}
compared.tokensChecked = tokensChecked;
arm("E/population", tokensChecked >= 100, `only ${tokensChecked} single-block tokens checked`);
arm("E/token-example", tokenProblems.length === 0, `${tokenProblems.length} mismatch(es):\n    ` + tokenProblems.slice(0, 12).join("\n    "));

// ---------------------------------------------------------------- F · duplicates
const codes = els.filter((n) => n.name === "code" && /^ds-code-\d+$/.test(n.attrs.id ?? ""));
const byBody = new Map();
for (const c of codes) {
  const body = text(c).trim();
  if (!byBody.has(body)) byBody.set(body, []);
  byBody.get(body).push({ id: c.attrs.id, sec: secOf(c) });
}
const dups = [...byBody.entries()].filter(([body, hits]) => hits.length > 1 && !DUPLICATE_LEDGER[body]);
compared.snippets = codes.length;
compared.duplicateGroups = dups.length;
arm("F/population", codes.length >= 300, `only ${codes.length} snippets seen`);
arm("F/duplicates", dups.length === 0, `${dups.length} byte-identical snippet group(s): ${dups.slice(0, 8).map(([, h]) => h.map((x) => `${x.sec}/${x.id}`).join("=")).join("; ")}`);

// ---------------------------------------------------------------- G · counterparts
const generic = els.filter((n) => /^h[3-6]$/.test(n.name) && /web component counterpart/i.test(text(n)));
const cpProblems = [];
if (generic.length) cpProblems.push(`${generic.length} generically titled "Web component counterpart" heading(s) — a counterpart is named after its component`);
compared.genericCounterparts = generic.length;
arm("G/counterparts", cpProblems.length === 0, cpProblems.join("; "));

// ---------------------------------------------------------------- H · docs.css logic
const css = readFileSync(DOCS_CSS, "utf8");
const cssLines = css.split("\n");
const SECTION_IDS = sections.map((s) => s.attrs.id);
const idRules = [];
const styleAttrRules = [];
const positionalRules = [];
let depth = 0, sel = "", start = 0;
for (let i = 0; i < cssLines.length; i++) {
  const l = cssLines[i];
  const open = (l.match(/{/g) ?? []).length, close = (l.match(/}/g) ?? []).length;
  if (depth === 0 && open > 0) { sel = l.trim(); start = i + 1; }
  depth += open - close;
  if (depth === 0 && sel) {
    const s = sel.replace(/\s+/g, " ");
    if (SECTION_IDS.some((id) => new RegExp(`#${id}\\b`).test(s)) && !CSS_ID_LEDGER[s]) idRules.push(`${start}: ${s.slice(0, 110)}`);
    if (/\[style[*^$|~]?=/.test(s)) styleAttrRules.push(`${start}: ${s.slice(0, 110)}`);
    if (/:nth-child\(\s*n\s*\+/.test(s)) positionalRules.push(`${start}: ${s.slice(0, 110)}`);
    sel = "";
  }
}
compared.cssIdRules = idRules.length;
compared.cssStyleAttrRules = styleAttrRules.length;
arm("H/population", cssLines.length >= 500, `docs.css is only ${cssLines.length} lines — wrong file?`);
arm("H/id-scoped", idRules.length === 0, `${idRules.length} rule(s) keyed to a section id (spacing belongs to the frame, not the section):\n    ` + idRules.slice(0, 10).join("\n    "));
arm("H/style-attr", styleAttrRules.length === 0, `${styleAttrRules.length} rule(s) keyed to an inline-style attribute:\n    ` + styleAttrRules.join("\n    "));
arm("H/positional", positionalRules.length === 0, `${positionalRules.length} rule(s) keyed to a child position:\n    ` + positionalRules.join("\n    "));

// H/bare-c: a guide-only override must not restyle a shipped component outside
// a guide frame. A top-level `.c-*` selector in docs.css applies to every
// `.c-*` on the page — including a bare src-only render — so it falsifies what
// a consumer gets. The override must be prefixed by a guide frame
// (.ds-panel/.ds-example/.ds-spec/.section/#landing/.ds-stage) so it shapes only
// the guide's framed specimen. Modifiers (`.c-x--y`) and element parts
// (`.c-x__y`) that are themselves the subject are allowed only when framed too.
const GUIDE_FRAME = /(\.ds-panel|\.ds-example|\.ds-spec|\.section|#landing|\.ds-stage|\.ds-spec__head)/;
const bareC = [];
for (let i = 0; i < cssLines.length; i++) {
  const l = cssLines[i];
  if (l.trim().startsWith("/*") || l.trim().startsWith("*")) continue;
  // a top-level selector line (2-space indent, ends with `{` or `,`)
  const m = /^  (\.c-[a-z0-9-]+[^,{]*)(,|\s*\{)\s*$/.exec(l);
  if (!m) continue;
  const sel = m[1].trim();
  if (!GUIDE_FRAME.test(sel) && !CSS_BARE_C_LEDGER[sel]) bareC.push(`${i + 1}: ${sel}`);
}
compared.cssBareC = bareC.length;
arm("H/bare-c", bareC.length === 0, `${bareC.length} bare .c-* override(s) in docs.css not scoped to a guide frame (they restyle a src-only render):\n    ` + bareC.slice(0, 12).join("\n    "));

// ---------------------------------------------------------------- verdict
console.log(`guide-coherence: ${compared.heads} heads · ${compared.rail} rail entries / ${compared.markers} markers / ${compared.labels} labels · ${compared.specs} specimens (${compared.specHeadsOk} complete heads) · ${compared.classesUsed} classes used / ${compared.classesDefined} defined · ${compared.tokensChecked} tokens checked · ${compared.snippets} snippets · ${compared.cssIdRules} id-scoped CSS rules`);
console.log(`  parts: ${compared.parts.join(", ")}`);
if (failures.length) {
  console.error(`FAIL (${failures.length} arm(s)):`);
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}
console.log("PASS");
