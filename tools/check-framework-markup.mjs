#!/usr/bin/env node
/**
 * R34-138: the markup validator checks rendered framework OUTPUT and authored
 * framework SOURCE, not only hand-written HTML.
 *
 * It runs integrations/validate-markup.mjs twice:
 *   1. against integrations/frameworks/fixtures/ (a rendered .html build output
 *      plus authored .jsx and .vue source) — must be clean;
 *   2. against a temp authored file that carries one undefined class — must fail
 *      with exactly that class, so a validator that silently checks nothing
 *      cannot pass this gate.
 *
 * Run: node tools/check-framework-markup.mjs   (exit 1 on failure)
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const VALIDATOR = join(ROOT, "integrations/validate-markup.mjs");
const FIXTURES = join(ROOT, "integrations/frameworks/fixtures");

function run(args) {
  try {
    const out = execFileSync(process.execPath, [VALIDATOR, ...args], { encoding: "utf8" });
    return { code: 0, out };
  } catch (err) {
    return { code: err.status ?? 1, out: `${err.stdout || ""}${err.stderr || ""}` };
  }
}

let failures = 0;
const fail = (m) => { failures += 1; console.error("FAIL:", m); };

// 1. The clean fixtures (rendered output + authored source) must pass.
const clean = run([FIXTURES]);
if (clean.code !== 0) fail(`fixtures should validate clean but exited ${clean.code}:\n${clean.out.trim()}`);
else console.log(`  OK  fixtures validate clean (${clean.out.trim().split("\n").pop()})`);

// 2. A single undefined class in authored JSX must be caught.
const dir = mkdtempSync(join(tmpdir(), "contour-fw-"));
const bad = join(dir, "bad.jsx");
writeFileSync(bad, 'export const X = () => <div className="c-card c-not-a-real-class" />;\n');
const neg = run([bad]);
rmSync(dir, { recursive: true, force: true });
if (neg.code === 0) fail('an undefined class in authored JSX was not caught (validator is vacuous)');
else if (!/c-not-a-real-class/.test(neg.out)) fail(`the undefined class was not named in the error:\n${neg.out.trim()}`);
else console.log('  OK  undefined class in authored JSX is caught and named');

if (failures) { console.error(`check-framework-markup: ${failures} failure(s)`); process.exit(1); }
console.log('check-framework-markup: rendered output + authored framework source are validated (and a bad class fails)');