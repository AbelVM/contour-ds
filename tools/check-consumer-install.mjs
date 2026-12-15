#!/usr/bin/env node
/**
 * CDS-021: Clean-install consumer fixture verification.
 *
 * Generates the npm tarball from the built `dist/`, installs it into each
 * clean consumer fixture (plain HTML, Vite), and verifies that the shipped
 * files resolve and the package exports are reachable.
 *
 * This does NOT require network access — it installs from the locally
 * generated tarball, simulating what a consumer would do after `npm publish`.
 *
 * The fixtures are independent (each installs the same read-only tarball into
 * its own node_modules), so they install and verify concurrently. Every
 * assertion is unchanged — only the scheduling is concurrent.
 */

import { exec } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve, relative, dirname } from 'node:path';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const FIXTURES = join(ROOT, 'test-fixtures');
const _pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const TARBALL = join(ROOT, `contour-ds-${_pkg.version}.tgz`);

let failures = 0;
let passes = 0;

function ok(msg) {
  passes += 1;
  console.log(`  OK   ${msg}`);
}

function fail(msg, err) {
  failures += 1;
  console.log(`  FAIL ${msg}`);
  if (err) console.log(`         ${err.message}`);
}

/** Run a shell command, resolving with stdout or rejecting with the error. */
function run(cmd, opts = {}) {
  return new Promise((resolve, reject) => {
    exec(cmd, { stdio: 'pipe', encoding: 'utf8', ...opts }, (err, stdout, stderr) => {
      if (err) { err.stdout = stdout; err.stderr = stderr; reject(err); }
      else resolve(stdout);
    });
  });
}

/**
 * Collect every `contour-ds/…` specifier a fixture imports, so the gate can
 * resolve each one against the installed package rather than guessing from a
 * hand-written list. A hand-written list is what let four broken specifiers
 * live in fixtures and templates while the gate only checked file existence.
 */
function collectSpecifiers(dir) {
  const found = new Set();
  const walk = (d) => {
    let entries;
    try { entries = readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const p = join(d, e.name);
      if (e.isDirectory()) {
        if (e.name === 'node_modules' || e.name === '.git') continue;
        walk(p);
      } else if (/\.(js|mjs|cjs|jsx|ts|tsx|html|astro)$/.test(e.name)) {
        let text;
        try { text = readFileSync(p, 'utf8'); } catch { continue; }
        const re = /(?:import|export)\s+(?:[^;]*\s+from\s+)?['"]\s*((?:\.\/|\.\.\/)?(?:node_modules\/)?contour-ds\/[A-Za-z0-9._/*-]+)\s*['"]/g;
        let m;
        while ((m = re.exec(text)) !== null) found.add(m[1]);
      }
    }
  };
  walk(dir);
  return [...found];
}

// ── Step 1: generate the tarball ──────────────────────────────────────────

console.log('Step 1: generating npm tarball from dist/');

try {
  await run('npm pack --pack-destination .', { cwd: ROOT });
  if (!existsSync(TARBALL)) {
    fail(`tarball was not produced at ${TARBALL}`);
    process.exit(1);
  }
  const size = readFileSync(TARBALL).length;
  ok(`tarball produced (${(size / 1024).toFixed(1)} kB)`);
} catch (err) {
  fail('npm pack failed', err);
  process.exit(1);
}

// ── Step 2: install into each fixture (concurrently) ──────────────────────

const fixtures = readdirSync(FIXTURES).filter((f) =>
  existsSync(join(FIXTURES, f, 'package.json'))
);

console.log(`\nStep 2: installing tarball into ${fixtures.length} fixture(s)`);

async function verifyFixture(fixture) {
  const dir = join(FIXTURES, fixture);
  console.log(`\n  Fixture: ${fixture}`);

  // Remove any existing node_modules to ensure a clean install
  const nm = join(dir, 'node_modules');
  if (existsSync(nm)) {
    try { await run(`rm -rf "${nm}"`, { cwd: dir }); } catch { /* ignore */ }
  }

  // Install from the local tarball
  try {
    await run(`npm install "${TARBALL}" --no-save --no-audit --no-fund --prefer-offline`, { cwd: dir });
    ok('tarball installed cleanly');
  } catch (err) {
    fail(`npm install failed in ${fixture}`, err);
    return;
  }

  // Verify the package files exist in node_modules
  const pkgDir = join(dir, 'node_modules', 'contour-ds');
  if (!existsSync(pkgDir)) {
    fail(`contour-ds not found in ${fixture}/node_modules`);
    return;
  }
  ok('contour-ds present in node_modules');

  // A consumer's resolver, rooted at this fixture, used both by the wildcard
  // export expansion below and by the fixture's own import specifiers.
  const fixtureRequire = createRequire(join(dir, 'package.json'));

  // Verify key exports exist
  const keyExports = [
    'dist/contour.css',
    'dist/contour.min.css',
    'dist/contour.esm.min.js',
    'dist/contour.min.js',
    'dist/contour.d.ts',
    'dist/contour.tokens.json',
    'dist/contour.themes.json',
    'dist/contour.components.json',
  ];
  for (const exp of keyExports) {
    if (existsSync(join(pkgDir, exp))) {
      ok(`export present: ${exp}`);
    } else {
      fail(`export missing: ${exp}`);
    }
  }

  // Verify package.json exports are reachable
  try {
    const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'));
    const exports = Object.keys(pkg.exports || {});
    ok(`package.json declares ${exports.length} export paths`);
    // Every concrete (non-wildcard) export target must resolve to a file that
    // actually shipped. The old gate checked 8 hand-picked files, so a specifier
    // pointing at a file the build never emitted (contour.single.min.*) passed.
    let resolved = 0;
    for (const [key, target] of Object.entries(pkg.exports || {})) {
      const rel = typeof target === 'string' ? target
        : (target && (target.default || target.style || target.types));
      if (typeof rel !== 'string' || rel.includes('*')) continue;
      if (existsSync(join(pkgDir, rel))) { resolved++; }
      else fail(`export path missing: ${key} -> ${rel}`);
    }
    ok(`${resolved} concrete export path(s) resolve to a shipped file`);

    // R34-27: the wildcard export groups (`./surfaces/*`, `./wc/*`, `./wc/*.js`,
    // `./map-chrome/*`, `./svg/*`, `./fonts/*`, `./contour-wc-*.esm.js`, …) were
    // skipped above, so a wildcard could hide a missing file or a subpath the
    // exports map refuses until a consumer's bundler hit it. Expand each wildcard
    // against the files that ACTUALLY shipped in the tarball (pkgDir is the
    // installed tarball, not the source tree) and resolve the concrete specifier
    // a consumer would write. A wildcard that expands to nothing is itself a
    // failure — an export group that matches no shipped file is a broken promise.
    const wildcardGroups = Object.entries(pkg.exports || {}).filter(
      ([key, target]) => key.includes('*') &&
        (typeof target === 'string' ? target.includes('*')
          : target && typeof target === 'object' && Object.values(target).some((t) => typeof t === 'string' && t.includes('*'))),
    );
    let wildcardFiles = 0;
    for (const [key, target] of wildcardGroups) {
      const rel = typeof target === 'string' ? target
        : Object.values(target).find((t) => typeof t === 'string' && t.includes('*'));
      if (typeof rel !== 'string') continue;
      const lastSlash = rel.lastIndexOf('/');
      const dirPart = rel.slice(0, lastSlash + 1).replace(/^\.\//, '');
      const filePart = rel.slice(lastSlash + 1);
      const fileRe = new RegExp(
        '^' + filePart.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '([^/]*)') + '$',
      );
      let entries;
      try { entries = readdirSync(join(pkgDir, dirPart), { withFileTypes: true }); }
      catch { fail(`wildcard export ${key} -> ${rel}: directory ${dirPart} did not ship`); continue; }
      let matched = 0;
      for (const e of entries) {
        if (e.isDirectory()) continue;
        const m = fileRe.exec(e.name);
        if (!m) continue;
        matched += 1;
        wildcardFiles += 1;
        const spec = 'contour-ds' + key.replace('*', m[1]).replace(/^\./, '');
        try {
          fixtureRequire.resolve(spec, { paths: [dir] });
          ok(`wildcard specifier resolves: ${spec}`);
        } catch (err) {
          fail(`wildcard specifier does not resolve: ${spec}`, err);
        }
      }
      if (matched === 0) fail(`wildcard export ${key} -> ${rel} matched no shipped file`);
    }
    if (wildcardFiles === 0) fail('no wildcard export expanded to a shipped file — the wildcard contract was not exercised');
    else ok(`${wildcardFiles} shipped file(s) across ${wildcardGroups.length} wildcard export group(s) resolve`);

    // R32-31: sideEffects must cover the shipped bundles. Root-level globs
    // ("*.js") match only package-root files, so a `dist/` bundle would be
    // treated as side-effect-free and a bundler may drop its
    // customElements.define side effect. Check every concrete JS/MJS/CSS export
    // target against the declared globs.
    // Tree-shaking refinement: only modules with top-level registration side
    // effects are listed. The pure shared modules (wc/core, svg, behaviours,
    // states, device, glyph and the contour-wc-core bundle) are deliberately
    // absent so a bundler can drop their unused exports; they carry no
    // top-level side effect (publish/wiring moved to first use). Wildcard
    // export targets are expanded to the concrete files they match, because
    // the literal pattern string ("dist/wc/*.mjs") is not a shipped file and
    // covering it with a glob would also cover the pure modules.
    const sideEffects = Array.isArray(pkg.sideEffects) ? pkg.sideEffects : null;
    if (!sideEffects) {
      fail('package.json declares no sideEffects — a bundler may tree-shake custom-element registration');
    } else {
      const toRe = (p) => new RegExp(
        '^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&')
          .replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*') + '$',
      );
      const globs = sideEffects.map(toRe);
      const rawTargets = [...new Set(
        Object.values(pkg.exports || {}).flatMap((t) =>
          typeof t === 'string' ? [t] : t && typeof t === 'object' ? Object.values(t) : [],
        ),
      )].filter((r) => typeof r === 'string' && /\.(js|mjs|css)$/.test(r));
      const targets = [];
      for (const rel of rawTargets) {
        const clean = rel.replace(/^\.\//, '');
        if (!clean.includes('*')) { targets.push(clean); continue; }
        const re = toRe(clean);
        const dir = clean.slice(0, clean.indexOf('*')).replace(/[^/]*$/, '');
        let entries = [];
        try { entries = readdirSync(join(ROOT, dir), { withFileTypes: true }); } catch { /* no dist yet */ }
        const before = targets.length;
        for (const e of entries) {
          if (e.isDirectory()) continue;
          const candidate = `${dir}${e.name}`;
          if (re.test(candidate)) targets.push(candidate);
        }
        if (targets.length === before) targets.push(clean);
      }
      // Pure shared modules must stay uncovered, or the tree-shaking win is lost.
      const PURE = ['dist/wc/core.mjs', 'dist/wc/svg.mjs', 'dist/wc/behaviours.mjs', 'dist/wc/states.mjs', 'dist/wc/device.mjs', 'dist/wc/glyph.mjs', 'dist/wc/map-shared.mjs', 'dist/wc/data-buffer.mjs', 'dist/wc/core-events.mjs', 'dist/wc/core-messages.mjs', 'dist/wc/core-format.mjs', 'dist/wc/core-geo.mjs', 'dist/wc/core-url.mjs', 'dist/wc/chart-canvas.mjs', 'dist/wc/chart-worker.mjs', 'dist/wc/chart-dom.mjs', 'dist/contour-wc-core.esm.js', 'dist/contour-wc-core.esm.min.js'];
      let uncovered = 0;
      for (const clean of targets) {
        if (PURE.includes(clean)) continue;
        if (!globs.some((g) => g.test(clean))) {
          uncovered += 1;
          fail(`sideEffects does not cover ${clean} — a bundler may drop its registration side effect`);
        }
      }
      for (const pure of PURE) {
        if (globs.some((g) => g.test(pure))) {
          uncovered += 1;
          fail(`sideEffects covers pure module ${pure} — it must stay tree-shakeable`);
        }
      }
      if (!uncovered) ok(`sideEffects covers all ${targets.length} shipped .js/.mjs/.css export target(s) (pure shared modules excluded)`);
    }

    // R34-66: the assets a shipped stylesheet references must travel with it. A
  // `@font-face src: url("fonts/…")` or an SVG `url(svg/…)` is resolved by the
  // browser relative to the *stylesheet*, so a font or sprite the build copied
  // into `src/` but never emitted into `dist/` ships a 404 the consumer only
  // sees at paint time. Walk every shipped `.css`, resolve each relative
  // `url()` against the installed file, and fail on a target that is missing or
  // that escapes the package into guide-only territory (`src/`, `assets/`,
  // `guide/`, `../`). Fragment (`#id`), `data:` and remote URLs are not files.
  const cssFiles = [];
  const walkDist = (d) => {
    let entries;
    try { entries = readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const p = join(d, e.name);
      if (e.isDirectory()) walkDist(p);
      else if (e.name.endsWith('.css')) cssFiles.push(p);
    }
  };
  walkDist(join(pkgDir, 'dist'));
  if (!cssFiles.length) fail('no shipped .css found in the tarball — the asset contract was not exercised');
  let fontRefs = 0;
  let svgRefs = 0;
  for (const css of cssFiles) {
    const text = readFileSync(css, 'utf8');
    for (const m of text.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
      const ref = m[2].trim();
      if (/^(data:|#|https?:|\/\/)/.test(ref)) continue;
      const clean = ref.replace(/[?#].*$/, '');
      // Resolve relative to the stylesheet (as a browser does) and require the
      // target to stay inside the installed package. A path that climbs out
      // (`../../src/…`, `assets/…`) is a guide-only leak that happened to ship.
      const target = resolve(dirname(css), clean);
      const rel = relative(pkgDir, target);
      if (rel.startsWith('..')) {
        fail(`shipped ${css.replace(pkgDir + '/', '')} references ${ref} — resolves outside the package (guide-only or escaping asset)`);
        continue;
      }
      if (existsSync(target)) {
        if (/\.woff2?$/.test(clean)) fontRefs += 1;
        if (/\.svg$/.test(clean)) svgRefs += 1;
      } else {
        fail(`shipped ${css.replace(pkgDir + '/', '')} references ${ref}, which is not in the tarball`);
      }
    }
  }
  if (fontRefs) ok(`${fontRefs} font url() reference(s) resolve inside the tarball`);
  else fail('no font url() reference resolved — the font asset contract was not exercised');
  if (svgRefs) ok(`${svgRefs} SVG url() reference(s) resolve inside the tarball`);
  else ok('no SVG url() reference in shipped CSS (sprite is inlined) — nothing to resolve');

  // Types must resolve to a shipped .d.ts (root `types` or `exports["."].types`).
    const typesRel = pkg.types || (pkg.exports && pkg.exports['.'] && pkg.exports['.'].types);
    if (typesRel && existsSync(join(pkgDir, typesRel))) ok(`types resolve: ${typesRel}`);
    else fail(`types entry does not resolve (${typesRel || 'none'})`);

    // Minified/unminified parity: both forms ship, are non-empty, and carry the
    // same public surface. A minifier that drops a custom-element definition or
    // a custom-property declaration would still pass a non-empty check, so the
    // gate compares the *sets* the two forms expose: the defined element names
    // in the WC monolith and the declared custom properties / class selectors in
    // the CSS bundle. R32-31: a byte-for-byte diff is impossible (whitespace
    // differs), so parity is asserted on the tokens a consumer depends on.
    const cssPair = ['dist/contour.css', 'dist/contour.min.css'];
    const wcPair = ['dist/contour-wc.esm.js', 'dist/contour-wc.esm.min.js'];
    const plainPair = ['dist/contour.js', 'dist/contour.min.js'];
    for (const [a, b] of [cssPair, wcPair, plainPair]) {
      const pa = join(pkgDir, a);
      const pb = join(pkgDir, b);
      const ea = existsSync(pa) && readFileSync(pa).length > 0;
      const eb = existsSync(pb) && readFileSync(pb).length > 0;
      if (!ea || !eb) { fail(`min/unmin pair incomplete: ${a}=${ea} ${b}=${eb}`); continue; }
      ok(`min/unmin pair shipped: ${a} + ${b}`);
      const sa = readFileSync(pa, 'utf8');
      const sb = readFileSync(pb, 'utf8');
      if (a === cssPair[0]) {
        // Strip comments first: the unminified sheet explains itself in prose
        // that names tokens (`--x: light-dark(…)`), which the minifier drops.
        const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
        const props = (s) => new Set([...s.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
        const classes = (s) => new Set([...s.matchAll(/\.(c-[a-z0-9-]+)/g)].map((m) => m[1]));
        const pv = props(strip(sa)), pv2 = props(strip(sb));
        const cc = classes(sa), cc2 = classes(sb);
        const missingProps = [...pv].filter((x) => !pv2.has(x));
        const missingClasses = [...cc].filter((x) => !cc2.has(x));
        if (missingProps.length || missingClasses.length) {
          fail(`minifier dropped CSS surface in ${b}: ${missingProps.length} custom prop(s), ${missingClasses.length} class(es) missing`);
        } else {
          ok(`CSS parity: ${pv.size} custom props + ${cc.size} classes identical in the pair`);
        }
      } else if (a === wcPair[0]) {
        const defs = (s) => new Set([...s.matchAll(/define\(\s*["'](contour-[a-z0-9-]+)["']/g)].map((m) => m[1]));
        const da = defs(sa), db = defs(sb);
        const missing = [...da].filter((x) => !db.has(x));
        if (missing.length) fail(`minifier dropped element definition(s) in ${b}: ${missing.join(', ')}`);
        else ok(`JS parity: ${da.size} custom element definition(s) identical in the WC monolith pair`);
      }
    }
  } catch (err) {
    fail('could not read installed package.json', err);
  }

  // Verify the specifiers this fixture actually imports resolve against the
  // installed package's exports map. Existence alone is not the contract: a
  // fixture can import `contour-ds/dist/wc/contour-wc-button.esm.min.js`, find
  // the file on disk (it is copied by `files`), and still blow up at runtime
  // because the exports map refuses the subpath. Resolving the specifier is
  // what a consumer's bundler does, so it is what this gate does.
  const specifiers = collectSpecifiers(dir);
  if (!specifiers.length) {
    fail('fixture imports no contour-ds specifier — nothing was resolved');
  }
  for (const spec of specifiers) {
    // Normalise a fixture-relative path (`node_modules/contour-ds/…`) to the
    // bare package specifier the exports map keys on.
    const bare = spec.replace(/^(\.\/|\.\.\/)?node_modules\//, "");
    try {
      fixtureRequire.resolve(bare, { paths: [dir] });
      ok(`specifier resolves: ${spec}`);
    } catch (err) {
      fail(`specifier does not resolve: ${spec}`, err);
    }
  }
}

await Promise.all(fixtures.map(verifyFixture));

// ── Step 3: summary ───────────────────────────────────────────────────────

console.log(`\nStep 3: summary — ${passes} passed, ${failures} failed`);

// Clean up the tarball so it doesn't get committed
try { await run(`rm -f "${TARBALL}"`); } catch { /* ignore */ }

if (failures > 0) {
  process.exit(1);
}