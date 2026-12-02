/**
 * Conservative minifiers.
 *
 * CSS is minified by a small custom walker that preserves strings and
 * comments are stripped. JavaScript is minified with terser, which is a
 * battle-tested third-party minifier. The custom JS minifier was replaced
 * because its hand-rolled string/regex boundary detection could corrupt
 * output on large inputs (e.g. `http://` inside a string being mistaken for
 * a line comment). esbuild was tried first but converts `const`/`let` to
 * `var` during minification, which leaks globals in ESM output; terser
 * preserves block scoping correctly.
 */

import { minify } from "terser";

/**
 * Minify CSS.
 * @param {string} css
 * @returns {string}
 */
/**
 * Flatten CSS nesting into flat selectors (PF1 support).
 * Expands `&` and descendant nesting so the shipped CSS is flat and broadly
 * compatible, while source may use nesting for readability. At-rules are
 * recursed into. Returns flat CSS text.
 */
function flattenNested(text, parent) {
  const result = [];
  let i = 0;
  const len = text.length;
  while (i < len) {
    while (i < len && /\s/.test(text[i])) i++;
    if (i >= len) break;
    let brace = -1, j = i;
    while (j < len) {
      if (text[j] === "{") { brace = j; break; }
      if (text[j] === "}") { i = j + 1; break; }
      j++;
    }
    if (brace === -1) break;
    const selector = text.slice(i, brace).trim().replace(/\s+/g, " ");
    let d = 1, k = brace + 1;
    while (k < len && d > 0) {
      if (text[k] === "{") d++;
      else if (text[k] === "}") d--;
      k++;
    }
    const body = text.slice(brace + 1, k - 1);
    i = k;
    if (!selector) continue;
    if (selector.startsWith("@")) {
      // A nested at-rule (e.g. `@starting-style` inside a style rule) carries
      // the parent selector's context: its declarations apply to that element,
      // so they must be wrapped in the parent selector. Emitting them bare at
      // the top level (`@starting-style { opacity: 0 }`) is invalid CSS —
      // lightningcss rejects it with "Unexpected end of input", which broke
      // every Vite/Astro consumer that re-minifies the shipped bundle (R34-134).
      const inner = flattenNested(body, parent);
      if (inner.length === 0) {
        if (body.trim()) {
          const wrapped = parent ? `${parent} { ${body.trim()} }` : body.trim();
          result.push(`${selector} { ${wrapped} }`);
        }
      } else {
        result.push(`${selector} { ${inner.join(" ")} }`);
      }
      continue;
    }
    let full = selector;
    if (parent) {
      if (selector.includes("&")) full = selector.replace(/&/g, parent);
      else full = parent + " " + selector;
    }
    const declSegments = [];
    const nestedRules = [];
    let dd = 0;
    let seg = "";
    let i2 = 0;
    while (i2 < body.length) {
      const ch = body[i2];
      if (ch === "{") {
        const nsel = seg.trim();
        dd = 1; i2++;
        let nb = "";
        while (i2 < body.length && dd > 0) {
          if (body[i2] === "{") { dd++; nb += body[i2]; }
          else if (body[i2] === "}") { dd--; if (dd > 0) nb += body[i2]; }
          else { nb += body[i2]; }
          i2++;
        }
        if (nsel) nestedRules.push({ sel: nsel, body: nb.trim() });
        seg = "";
      } else if (ch === "}") {
        i2++;
      } else if (ch === ";" && dd === 0) {
        if (seg.trim()) declSegments.push(seg.trim() + ";");
        seg = "";
        i2++;
      } else {
        if (dd === 0) seg += ch;
        i2++;
      }
    }
    if (seg.trim() && dd === 0) declSegments.push(seg.trim());
    const declBody = declSegments.join(" ").trim();
    if (declBody) result.push(`${full} { ${declBody} }`);
    for (const nr of nestedRules) {
      const nsel = nr.sel.replace(/\s+/g, " ");
      const inner = nr.body;
      const nested = flattenNested(nsel + " { " + inner + " }", full);
      result.push(...nested);
    }
  }
  return result;
}
export function flattenCss(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  return flattenNested(css, null).join("\n");
}

export function minifyCss(css) {
  css = flattenCss(css);
  let out = "";
  let index = 0;

  while (index < css.length) {
    const char = css[index];

    // Comment
    if (char === "/" && css[index + 1] === "*") {
      const end = css.indexOf("*/", index + 2);
      index = end === -1 ? css.length : end + 2;
      continue;
    }

    // String
    if (char === '"' || char === "'") {
      const end = findStringEnd(css, index);
      out += css.slice(index, end);
      index = end;
      continue;
    }

    // Whitespace
    if (/\s/.test(char)) {
      let end = index;
      while (end < css.length && /\s/.test(css[end])) end++;
      const before = out[out.length - 1] || "";
      const after = css[end] || "";
      // A space matters when it separates two tokens that would otherwise
      // merge into a different (or invalid) token. Keep it for:
      //  - two word-ish neighbours (existing rule)
      //  - math operators in calc()/clamp()/min()/max() (+, -, *, /)
      //  - a descendant combinator before a class/id/attribute/element
      //    (e.g. `] .cls`, `) .cls`, `.foo .bar`)
      const wordish = /[a-zA-Z0-9_\-]/.test(before) && /[a-zA-Z0-9_\-]/.test(after);
      const mathOp = /[+\-*/]/.test(before) || /[+\-*/]/.test(after);
      const descendant =
        (/[%)\]]/.test(before) && /[a-zA-Z0-9_.#\[]/.test(after)) ||
        (/[a-zA-Z0-9_\-]/.test(before) && /[.#\[]/.test(after));
      if (wordish || mathOp || descendant) {
        out += " ";
      }
      index = end;
      continue;
    }

    out += char;
    index++;
  }

  // Tidy the punctuation.
  return out
    .replace(/\s*([{};,])\s*/g, "$1")
    .replace(/;}/g, "}")
    .replace(/\s+!important/g, "!important")
    // A named container query needs the space between the name and `(`:
    // `@container table(…)` tokenizes `table(` as a function and lightningcss
    // rejects it (R34-134). At-keyword queries (`@container(…)`, `@scope(…)`)
    // are fine without it, so only the named form is repaired.
    .replace(/@container\s+([a-zA-Z_][\w-]*?)\(/g, "@container $1 (")
    .trim();
}

/**
 * Minify JavaScript using terser.
 * @param {string} code
 * @returns {Promise<string>}
 */
export async function minifyJs(code) {
  const result = await minify(code, {
    mangle: true,
    compress: true,
    format: {
      comments: false,
    },
  });
  return result.code;
}

/**
 * Find the end of a quoted string.
 * @param {string} code
 * @param {number} start
 */
function findStringEnd(code, start) {
  const quote = code[start];
  let index = start + 1;
  while (index < code.length) {
    if (code[index] === "\\") {
      index += 2;
      continue;
    }
    if (code[index] === quote) return index + 1;
    index++;
  }
  return code.length;
}
