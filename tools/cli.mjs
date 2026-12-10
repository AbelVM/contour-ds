#!/usr/bin/env node
/**
 * contour-ds CLI (R37-034) — thin wrapper over assets the package already ships:
 *
 *   contour-ds init [dir] [--template landing|dashboard|documentation|map]
 *     Copy a starter template into place and print the wiring steps.
 *   contour-ds add <component>
 *     Print the component's starter markup (from dist/contour.code-snippets,
 *     tabstops stripped) — the same body the editor snippets insert.
 *   contour-ds doctor [files...]
 *     Run the consumer markup validator (integrations/validate-markup.mjs)
 *     over the given files (default: *.html in the current directory).
 *   contour-ds version
 *
 * No new logic lives here: templates, snippets and the validator are the
 * shipped artifacts; this is packaging so consumers (and agents) reach them
 * by command instead of by path spelunking.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PKG = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const [cmd, ...rest] = process.argv.slice(2);

const usage = () => {
  console.log(`contour-ds ${PKG.version}

Usage:
  contour-ds init [dir] [--template landing|dashboard|documentation|map]
  contour-ds add <component>     e.g. contour-ds add contour-card
  contour-ds doctor [files...]   validate markup (default: ./*.html)
  contour-ds version`);
};

function init(args) {
  const tplIdx = args.indexOf("--template");
  const template = tplIdx >= 0 ? args[tplIdx + 1] : "landing";
  const dir = args.find((a, i) => !a.startsWith("--") && i !== tplIdx + 1) || ".";
  const allowed = ["landing", "dashboard", "documentation", "map"];
  if (!allowed.includes(template)) {
    console.error(`init: unknown template "${template}" (expected ${allowed.join("|")})`);
    return 1;
  }
  const src = join(ROOT, "templates", `${template}.html`);
  if (!existsSync(src)) { console.error(`init: template not found: ${src}`); return 1; }
  const outDir = resolve(dir);
  mkdirSync(outDir, { recursive: true });
  const out = join(outDir, "index.html");
  if (existsSync(out)) { console.error(`init: ${out} already exists — refusing to overwrite.`); return 1; }
  writeFileSync(out, readFileSync(src, "utf8"), "utf8");
  console.log(`init: wrote ${out} (template: ${template})`);
  console.log("init: the template links ../dist/contour.min.css (repo layout). Point it at your install, e.g.:");
  console.log("        ./node_modules/contour-ds/dist/contour.min.css");
  console.log("      then run: contour-ds doctor index.html");
  return 0;
}

function add(args) {
  const name = args[0];
  if (!name) { console.error("add: component name required (e.g. contour-card)"); return 1; }
  const snippetsPath = join(ROOT, "dist", "contour.code-snippets");
  if (!existsSync(snippetsPath)) { console.error("add: dist/contour.code-snippets missing — run `npm run build` first."); return 1; }
  const snippets = JSON.parse(readFileSync(snippetsPath, "utf8"));
  const wanted = name.startsWith("contour-") || name.startsWith("c-") ? name : `contour-${name}`;
  const hit = Object.values(snippets).find((s) => (s.prefix || []).includes(wanted));
  if (!hit) {
    const near = Object.values(snippets).flatMap((s) => s.prefix || []).filter((p) => p.includes(wanted.replace(/^(contour-|c-)/, ""))).slice(0, 8);
    console.error(`add: no snippet for "${name}".${near.length ? ` Closest: ${[...new Set(near)].join(", ")}` : ""}`);
    return 1;
  }
  const body = (hit.body || []).join("\n")
    .replace(/\$\{\d+:([^}]*)\}/g, "$1")
    .replace(/\$0/g, "");
  console.log(body);
  return 0;
}

function doctor(args) {
  let files = args.filter((a) => !a.startsWith("--"));
  if (!files.length) {
    files = readdirSync(process.cwd()).filter((f) => f.endsWith(".html")).sort();
    if (!files.length) { console.error("doctor: no .html files in the current directory — pass files explicitly."); return 1; }
  }
  const validator = join(ROOT, "integrations", "validate-markup.mjs");
  const res = spawnSync(process.execPath, [validator, ...files], { stdio: "inherit", cwd: process.cwd() });
  return res.status ?? 1;
}

let code = 0;
if (cmd === "init") code = init(rest);
else if (cmd === "add") code = add(rest);
else if (cmd === "doctor") code = doctor(rest);
else if (cmd === "version" || cmd === "--version" || cmd === "-v") console.log(PKG.version);
else { usage(); code = cmd ? 1 : 0; }
process.exit(code);
