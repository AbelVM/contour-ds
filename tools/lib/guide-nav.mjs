/**
 * guide-nav — the rail, the mobile in-page nav and the footer are GENERATED from
 * the manifest, so they cannot drift from the sections they list (R26-96).
 *
 * Before this, all three were hand-authored markup in the shell and a separate
 * gate (guide-coherence arm B) checked that they agreed with the sections. A gate
 * catches drift after the fact; emitting them from one source prevents it.
 *
 * The shell keeps the surrounding elements and attributes; only the link lists
 * are replaced by markers, and generate() fills them.
 */
import { parse, findAll, classes, text } from "./html.mjs";

export const RAIL_OPEN = "<!-- GUIDE:RAIL -->";
export const RAIL_CLOSE = "<!-- /GUIDE:RAIL -->";
export const MOBILE_OPEN = "<!-- GUIDE:MOBILENAV -->";
export const MOBILE_CLOSE = "<!-- /GUIDE:MOBILENAV -->";
export const FOOTER_OPEN = "<!-- GUIDE:FOOTER -->";
export const FOOTER_CLOSE = "<!-- /GUIDE:FOOTER -->";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Replace the three link lists with markers, returning the data they carried. */
export function liftNav(prefix, suffix) {
  const nav = {};
  const cut = (src, openRe, open, close, key) => {
    // Regex open-tag match: the shell may carry extra attributes (e.g.
    // tabindex on the in-page nav) without breaking extraction.
    const m = src.match(openRe);
    if (!m) throw new Error(`guide-nav: ${openRe} not found`);
    const openTag = m[0];
    const start = m.index + openTag.length;
    // the list ends at the matching close of the element that opened it
    const end = src.indexOf(`</${openTag.match(/^<(\w+)/)[1]}>`, start);
    if (end < 0) throw new Error(`guide-nav: no close for ${openTag}`);
    const inner = src.slice(start, end);
    const root = parse(inner);
    nav[key] = [...findAll(root, (n) => n.name === "a")].map((a) => {
      const numEl = findAll(a, (x) => classes(x).includes("ds-rail__num"))[0];
      // The rail's link text includes its number span; the name is the rest.
      const name = text(a).replace(numEl ? text(numEl) : "", "").trim();
      return {
        id: (a.attrs.href ?? "").replace("#", ""),
        name,
        num: numEl ? text(numEl).trim() : null,
      };
    });
    return src.slice(0, start) + `\n${open}\n${close}\n        ` + src.slice(end);
  };
  let p = cut(prefix, /<nav class="ds-rail__list"[^>]*>/, RAIL_OPEN, RAIL_CLOSE, "rail");
  p = cut(p, /<nav class="ds-inpage-nav"[^>]*>/, MOBILE_OPEN, MOBILE_CLOSE, "mobile");
  // the footer is columns of links, so it needs its own shape
  const fAt = suffix.indexOf('<div class="c-footer__links">');
  if (fAt < 0) throw new Error("guide-nav: footer links not found");
  const fStart = fAt + '<div class="c-footer__links">'.length;
  const fEnd = suffix.indexOf("</div>\n      </div>\n    </footer>", fStart);
  if (fEnd < 0) throw new Error("guide-nav: footer close not found");
  const fRoot = parse(suffix.slice(fStart, fEnd));
  nav.footer = findAll(fRoot, (n) => classes(n).includes("c-footer__col")).map((col) => ({
    title: text(findAll(col, (x) => classes(x).includes("c-footer__col-title"))[0] ?? { children: [] }).trim(),
    links: findAll(col, (n) => n.name === "a").map((a) => ({ id: (a.attrs.href ?? "").replace("#", ""), name: text(a).trim() })),
  }));
  const s = suffix.slice(0, fStart) + `\n${FOOTER_OPEN}\n${FOOTER_CLOSE}\n        ` + suffix.slice(fEnd);
  return { prefix: p, suffix: s, nav };
}

/** Emit the three lists from the manifest. */
export function emitNav(nav) {
  const rail = nav.rail.map((r) => `          <a href="#${r.id}"><span class="ds-rail__num">${r.num}</span> ${esc(r.name)}</a>`).join("\n");
  const mobile = nav.mobile.map((r) => `      <a href="#${r.id}">${esc(r.name)}</a>`).join("\n");
  const footer = nav.footer.map((col) => `          <div class="c-footer__col">
            <p class="c-footer__col-title">${esc(col.title)}</p>
${col.links.map((l) => `            <a href="#${l.id}">${esc(l.name)}</a>`).join("\n")}
          </div>`).join("\n");
  return {
    [RAIL_OPEN]: rail,
    [MOBILE_OPEN]: mobile,
    [FOOTER_OPEN]: footer,
  };
}

/**
 * Sub-group numbers are computed, not authored (R26-97). A sub-head's label is
 * "<word> · NN<letter>"; NN must be its own section's number and the letter its
 * position among that section's sub-heads. The tail reorder once left "25a" in
 * what had become §23, and a format-only check could not see it.
 */
export function normaliseSubheads(body, sectionNum) {
  let i = 0;
  return body.replace(/(<div class="c-section-head c-section-head--sub">[\s\S]*?<span class="c-eyebrow">)([^<]*)(<\/span>)/g,
    (m, head, label, tail) => {
      const letter = String.fromCharCode(97 + i++);
      const word = label.split("·")[0].trim();
      return `${head}${word} · ${sectionNum}${letter}${tail}`;
    });
}

/** Band rhythm is computed from position (R26-98): strict alternation from 01. */
export const bandFor = (index) => (index === 0 ? null : index % 2 === 1 ? "plain" : "sunken");

/**
 * Per-fragment structural validation — the reason this pipeline exists.
 *
 * Every wound the R26 pass repaired by hand was a fragment that would fail here:
 * a missing </div> that orphaned 102 frames, an extra </div> per grid cell, a
 * stray </section></main></div> that pushed 18 sections out of the frame. The
 * generator must REFUSE to emit them, not assemble them and hope a later gate
 * notices. Counts alone are not enough: a balanced count with a negative depth
 * crossing is exactly the stray-close wound.
 */
export function validateFragment(raw, id) {
  const problems = [];
  const clean = raw.replace(/<!--[\s\S]*?-->/g, "");
  for (const tag of ["div", "section", "details", "summary", "table", "span", "p", "ul", "ol", "li", "h2", "h3", "h4", "button", "a"]) {
    const open = (clean.match(new RegExp(`<${tag}(?=[\\s>])`, "g")) ?? []).length;
    const self = (clean.match(new RegExp(`<${tag}\\b[^>]*/>`, "g")) ?? []).length;
    const close = (clean.match(new RegExp(`</${tag}>`, "g")) ?? []).length;
    if (open - self !== close) problems.push(`${id}: <${tag}> ${open - self} open vs ${close} close`);
  }
  let depth = 0;
  for (const m of clean.matchAll(/<div(?=[\s>])[^>]*>|<\/div>/g)) {
    depth += m[0] === "</div>" ? -1 : (/\/>$/.test(m[0]) ? 0 : 1);
    if (depth < 0) { problems.push(`${id}: a </div> closes the section itself`); break; }
  }
  return problems;
}

/** Whole-document assertions a fragment cannot make alone. */
export function validateDocument(html, expectedSections) {
  const problems = [];
  const root = parse(html);
  const parent = new Map();
  (function w(n) { for (const c of n.children ?? []) { if (c.type !== "element") continue; parent.set(c, n); w(c); } })(root);
  const secs = findAll(root, (n) => n.name === "section" && n.attrs.id);
  const orphans = secs.filter((s) => parent.get(s)?.name !== "main").map((s) => s.attrs.id);
  if (orphans.length) problems.push(`sections outside main: ${orphans.join(", ")}`);
  const ids = findAll(root, (n) => n.attrs.id).map((n) => n.attrs.id);
  const dups = ids.length - new Set(ids).size;
  if (dups) problems.push(`${dups} duplicate id(s)`);
  if (secs.length !== expectedSections) problems.push(`${secs.length} sections assembled vs ${expectedSections} in the manifest`);
  return problems;
}
