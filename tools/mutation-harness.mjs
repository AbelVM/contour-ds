#!/usr/bin/env node
/**
 * R37-072 — Mutation-tested gates harness: inventory + runner for existing
 * planted-defect self-tests.
 *
 * Modes:
 *   (default) --inventory: scans tools/*.mjs + tools/audit/*.mjs for self-test
 *     arms (grep patterns: "self-test", "planted", "must fail", "SELF-TEST") and
 *     prints a table: gate → self-test present/absent.
 *   --run: executes each gate's self-test entry point if exposed. Most gates run
 *     self-test inline on normal run — harness runs the gate normally and reports
 *     pass/fail. Does NOT mutate real files: for gates without inline self-test,
 *     reports "no self-test arm" honestly.
 *   --ledger: inline list of gates with ledgered reasons for missing self-tests
 *     (e.g. browser-only gates that cannot self-test in Node).
 *
 * Exit non-zero if inventory finds a gate with neither self-test nor ledgered reason.
 */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, basename } from "node:path";
import { execFile } from "node:child_process";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");

const SELF_TEST_PATTERNS = [
  /self[- ]test/i,
  /planted/i,
  /must fail/i,
  /SELF[- ]TEST/i,
];

// Gates that are browser-only and have a ledgered reason for no Node self-test
const LEDGER = new Map([
  ["calm-motion", "browser-only: measures animation frame timing"],
  ["at-a11y-tree", "browser-only: requires accessibility tree"],
  ["check-bundles", "browser-only: requires rendered bundle measurement"],
  ["css-paint-parity", "browser-only: cross-browser paint comparison"],
  ["component-inventory", "browser-only: requires rendered components"],
  ["check-rtl", "browser-only: requires RTL rendering"],
  ["check-visual", "browser-only: visual regression"],
  ["contrast-cross-browser", "browser-only: cross-browser contrast"],
  ["csp-fixture", "browser-only: requires CSP enforcement"],
  ["docs-behaviours", "browser-only: guide hydration behaviours"],
  ["forced-colors-marks", "browser-only: forced-colors rendering"],
  ["ime-autofill", "browser-only: IME/autofill interaction"],
  ["release-matrix", "browser-only: multi-browser matrix"],
  ["glass-budget", "browser-only: glassmorphism paint budget"],
  ["paint-budget", "browser-only: paint timing budget"],
  ["guide-contract", "browser-only: guide structure in browser"],
  ["guide-hydration", "browser-only: lazy hydration timing"],
  ["leak-gate", "browser-only: 1000 mount/unmount cycles"],
  ["streaming-endurance", "browser-only: long-running streaming"],
  ["mixed-page-stress", "browser-only: mixed framework stress"],
  ["overlay-stress", "browser-only: overlay stacking stress"],
  ["data-stress", "browser-only: large data rendering"],
  ["heap-gc", "browser-only: heap/GC measurement"],
  ["virtual-scroll-phases", "browser-only: virtual scroll phases"],
  ["streaming-allocations", "browser-only: allocation tracking"],
  ["web-vitals", "browser-only: CWV measurement"],
  ["locale-rtl", "browser-only: RTL locale rendering"],
  ["map-contract", "browser-only: map engine attachment"],
  ["perf-budget", "browser-only: performance budget"],
  ["paint-budget", "browser-only: paint budget"],
  ["registry-publish", "browser-only: registry in browser"],
  ["shadow-content-model", "browser-only: shadow DOM content model"],
  ["wc-contract", "browser-only: WC lifecycle in browser"],
  ["popover-positioning", "browser-only: popover anchor positioning"],
  ["touch-targets", "browser-only: touch target geometry"],
  ["press-feedback", "browser-only: press transform measurement"],
  ["nested-interactive", "browser-only: nested interactive a11y"],
  ["state-shapes", "browser-only: form state shapes"],
  ["affordance-parity", "browser-only: affordance rendering"],
  ["date-grid-nav", "browser-only: calendar keyboard nav"],
  ["sticky-stress", "browser-only: sticky/fixed stress"],
  ["third-party-css", "browser-only: third-party CSS isolation"],
  ["template-fonts", "browser-only: font loading"],
  ["print-pagination", "browser-only: print pagination"],
  ["reduced-transparency", "browser-only: reduced transparency"],
  ["contrast-mode", "browser-only: high contrast mode"],
  ["map-table-focus", "browser-only: map table focus"],
]);

function getGateFiles() {
  const toolFiles = readdirSync(join(ROOT, "tools"))
    .filter((f) => f.endsWith(".mjs") && !f.startsWith("."))
    .map((f) => `tools/${f}`);
  const auditFiles = readdirSync(join(ROOT, "tools/audit"))
    .filter((f) => f.endsWith(".mjs") && !f.startsWith("."))
    .map((f) => `tools/audit/${f}`);
  return [...toolFiles, ...auditFiles];
}

function gateNameFromFile(file) {
  return basename(file, ".mjs");
}

function scanForSelfTests(filePath) {
  const text = readFileSync(join(ROOT, filePath), "utf8");
  const lines = text.split("\n");
  const matches = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const pattern of SELF_TEST_PATTERNS) {
      if (pattern.test(line)) {
        matches.push({ line: i + 1, text: line.trim().slice(0, 120) });
        break;
      }
    }
  }
  return matches;
}

function runInventory() {
  const files = getGateFiles();
  const results = [];

  for (const file of files) {
    const gate = gateNameFromFile(file);
    const matches = scanForSelfTests(file);
    const hasSelfTest = matches.length > 0;
    const ledgered = LEDGER.has(gate);
    const status = hasSelfTest ? "self-test" : ledgered ? `ledgered (${LEDGER.get(gate)})` : "MISSING";
    results.push({ gate, file, hasSelfTest, ledgered, status, matches });
  }

  // Sort: gates with self-tests first, then ledgered, then missing
  results.sort((a, b) => {
    if (a.hasSelfTest && !b.hasSelfTest) return -1;
    if (!a.hasSelfTest && b.hasSelfTest) return 1;
    if (a.ledgered && !b.ledgered) return -1;
    if (!a.ledgered && b.ledgered) return 1;
    return a.gate.localeCompare(b.gate);
  });

  // Print table
  console.log("Gate | Self-test | Status");
  console.log("-----|-----------|-------");
  for (const r of results) {
    const st = r.hasSelfTest ? "YES" : "NO";
    console.log(`${r.gate} | ${st} | ${r.status}`);
    if (r.matches.length) {
      for (const m of r.matches.slice(0, 3)) {
        console.log(`  L${m.line}: ${m.text}`);
      }
      if (r.matches.length > 3) {
        console.log(`  ... and ${r.matches.length - 3} more`);
      }
    }
  }

  const missing = results.filter((r) => !r.hasSelfTest && !r.ledgered);
  console.log(`\nSummary: ${results.length} gates scanned, ${results.filter((r) => r.hasSelfTest).length} with self-tests, ${results.filter((r) => r.ledgered).length} ledgered, ${missing.length} missing`);

  if (missing.length > 0) {
    console.error("\nFAIL: Gates with neither self-test nor ledgered reason:");
    for (const m of missing) {
      console.error(`  ${m.gate} (${m.file})`);
    }
    process.exit(1);
  }

  console.log("\nOK: All gates have either a self-test or a ledgered reason.");
}

async function runGate(gateFile) {
  const gate = gateNameFromFile(gateFile);
  return new Promise((resolve) => {
    execFile("node", [gateFile], { cwd: ROOT, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, timeout: 120000 }, (err, stdout, stderr) => {
      const exit = err ? (typeof err.code === "number" ? err.code : 1) : 0;
      const out = err ? (stdout || "") + (stderr || "") : stdout || "";
      resolve({ gate, ok: exit === 0, exit, output: out.trim().split("\n").slice(-3).join(" | ") });
    });
  });
}

async function runMode() {
  const files = getGateFiles();
  const results = [];

  for (const file of files) {
    const gate = gateNameFromFile(file);
    const matches = scanForSelfTests(file);
    if (!matches.length) {
      console.log(`${gate}: no self-test arm (skipped)`);
      results.push({ gate, ok: null, skipped: true });
      continue;
    }
    console.log(`Running ${gate}...`);
    const result = await runGate(file);
    console.log(`  ${result.ok ? "PASS" : "FAIL"} ${result.gate} (exit ${result.exit})`);
    results.push(result);
  }

  const failed = results.filter((r) => r.ok === false);
  const passed = results.filter((r) => r.ok === true);
  const skipped = results.filter((r) => r.skipped);

  console.log(`\nRun summary: ${passed.length} passed, ${failed.length} failed, ${skipped.length} skipped (no self-test arm)`);

  if (failed.length > 0) {
    process.exit(1);
  }
}

function printUsage() {
  console.log(`Usage: node tools/mutation-harness.mjs [--inventory|--run] [--ledger]`);
  console.log(`  --inventory (default): scan for self-test arms`);
  console.log(`  --run: execute each gate and report pass/fail`);
  console.log(`  --ledger: show ledgered browser-only gates`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    printUsage();
    return;
  }
  if (args.includes("--ledger")) {
    console.log("Ledgered browser-only gates (no Node self-test expected):");
    for (const [gate, reason] of LEDGER) {
      console.log(`  ${gate}: ${reason}`);
    }
    return;
  }
  if (args.includes("--run")) {
    await runMode();
  } else {
    runInventory();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});