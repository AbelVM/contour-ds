#!/usr/bin/env node
/**
 * ds doctor — dispatches the existing gates with machine-readable output (C-48).
 *
 * Runs each gate in the "before you finish" list, captures exit code + stdout/
 * stderr, and prints a JSON report. Exits 0 only when every gate passes.
 *
 * Gates run concurrently, because the sweep is dominated by a handful of slow
 * browser gates and the rest are independent readers of `dist/`. Two things keep
 * that honest:
 *
 *   - Output is emitted in declaration order, not completion order. A CI log
 *     that reorders itself between runs cannot be diffed against the last one.
 *   - A gate that mutates shared state runs by itself, first. `npm pack` in
 *     check-consumer-install fires the package's `prepack`, which is
 *     `tools/build.mjs --single` — a non-atomic rewrite of `dist/` while every
 *     other gate is reading it. See SERIAL below.
 *
 * Concurrency defaults to half the available CPUs for each pool (floor 1), so a
 * small CI box stays conservative and a workstation uses what it has. The pools
 * run concurrently — node gates are lightweight file readers, browser gates each
 * launch a Chromium and are mostly wait-bound — so together they stay near the
 * core count without oversubscribing. The perf lane (gates that measure timing)
 * defaults to 2 so a busy machine cannot push a healthy tree over a millisecond
 * budget. Override with DOCTOR_JOBS_NODE / DOCTOR_JOBS_BROWSER / DOCTOR_JOBS_PERF.
 *
 * Run: node tools/doctor.mjs [--json]
 */
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const json = process.argv.includes("--json");

const gates = [
  ["check-tokens", "node", ["tools/check-tokens.mjs"]],
  ["check-export", "node", ["tools/check-export.mjs"]],
  ["check-token-descriptions", "node", ["tools/check-token-descriptions.mjs"]],
  ["check-density", "node", ["tools/check-density.mjs"]],
  ["check-components", "node", ["tools/check-components.mjs"]],
  ["check-attr-tables", "node", ["tools/check-attr-tables.mjs"]],
  ["check-attr-descriptions", "node", ["tools/check-attr-descriptions.mjs"]],
  ["guide-coherence", "node", ["tools/audit/guide-coherence.mjs"]],
  ["check-guide-fresh", "node", ["tools/check-guide-fresh.mjs"]],
  ["check-docs", "node", ["tools/check-docs.mjs"]],
  ["check-registry", "node", ["tools/check-registry.mjs"]],
  ["check-ownership", "node", ["tools/check-ownership.mjs"]],
  ["check-breakpoints", "node", ["tools/check-breakpoints.mjs"]],
  ["check-touch-action", "node", ["tools/check-touch-action.mjs"]],
  ["check-css", "node", ["tools/check-css.mjs"]],
  ["check-dead-css", "node", ["tools/check-dead-css.mjs"]],
  ["check-cvd", "node", ["tools/check-cvd.mjs"]],
  ["check-map-chrome", "node", ["tools/check-map-chrome.mjs"]],
  ["check-scrollbars", "node", ["tools/check-scrollbars.mjs"]],
  ["check-layout", "node", ["tools/check-layout.mjs"]],
  ["check-motion", "node", ["tools/check-motion.mjs"]],
   ["check-defs", "node", ["tools/check-defs.mjs"]],
   ["check-icons", "node", ["tools/check-icons.mjs"]],
   ["check-labels", "node", ["tools/check-labels.mjs"]],
  ["check-markup", "node", ["tools/check-markup.mjs"]],
  ["check-claims", "node", ["tools/check-claims.mjs"]],
  ["check-llms", "node", ["tools/check-llms.mjs"]],
  ["stamp", "node", ["tools/stamp.mjs", "--check"]],
   ["gen-light-dark", "node", ["tools/gen-light-dark.mjs", "--check"]],
    ["gen-icons", "node", ["tools/gen-icons.mjs", "--check"]],
    ["gen-native-tokens", "node", ["tools/gen-native-tokens.mjs", "--check"]],
  ["check-size", "node", ["tools/check-size.mjs"]],
  ["check-tree-shaking", "node", ["tools/check-tree-shaking.mjs"]],
  ["check-consumer-install", "node", ["tools/check-consumer-install.mjs"]],
  ["check-starters", "node", ["tools/check-starters.mjs"]],
  ["check-framework-markup", "node", ["tools/check-framework-markup.mjs"]],
  ["check-ssr", "node", ["tools/check-ssr.mjs"]],
  ["check-dist", "node", ["tools/check-dist.mjs"]],
  ["check-agent-rules", "node", ["tools/check-agent-rules.mjs"]],
  ["check-cookbook", "node", ["tools/check-cookbook.mjs"]],
  ["check-a11y", "node", ["tools/check-a11y.mjs"]],
  ["check-degradation", "node", ["tools/check-degradation.mjs"]],
  ["check-parts", "node", ["tools/check-parts.mjs"]],
  ["check-physical", "node", ["tools/check-physical.mjs"]],
  ["check-sri", "node", ["tools/check-sri.mjs"]],
  ["check-map-wiring", "node", ["tools/check-map-wiring.mjs"]],
  ["map-contract", "node", ["tools/audit/map-contract.mjs"]],
  ["check-examples", "node", ["tools/check-examples.mjs"]],
  ["check-wc", "node", ["tools/check-wc.mjs"]],
  ["family-gate", "node", ["tools/audit/family-gate.mjs"]],
  ["wc-contract", "node", ["tools/audit/wc-contract.mjs"]],
  ["shadow-content-model", "node", ["tools/audit/shadow-content-model.mjs"]],
  ["leak-gate", "node", ["tools/audit/leak-gate.mjs"]],
  ["streaming-endurance", "node", ["tools/audit/streaming-endurance.mjs"]],
  ["mixed-page-stress", "node", ["tools/audit/mixed-page-stress.mjs"]],
  ["overlay-stress", "node", ["tools/audit/overlay-stress.mjs"]],
  ["data-stress", "node", ["tools/audit/data-stress.mjs"]],
  ["heap-gc", "node", ["tools/audit/heap-gc.mjs"]],
  ["virtual-scroll-phases", "node", ["tools/audit/virtual-scroll-phases.mjs"]],
  ["streaming-allocations", "node", ["tools/audit/streaming-allocations.mjs"]],
  ["web-vitals", "node", ["tools/audit/web-vitals.mjs"]],
  ["locale-rtl", "node", ["tools/audit/locale-rtl.mjs"]],
  ["csp-fixture", "node", ["tools/audit/csp-fixture.mjs"]],
  ["dsd-cls", "node", ["tools/audit/dsd-cls.mjs"]],
  ["ime-autofill", "node", ["tools/audit/ime-autofill.mjs"]],
  ["vite-cascade", "node", ["tools/audit/vite-cascade.mjs"]],
  ["at-a11y-tree", "node", ["tools/audit/at-a11y-tree.mjs"]],
  ["check-bundles", "node", ["tools/audit/check-bundles.mjs"]],
  ["css-paint-parity", "node", ["tools/audit/css-paint-parity.mjs"]],
  ["check-absent-components", "node", ["tools/check-absent-components.mjs"]],
  ["component-inventory", "node", ["tools/audit/component-inventory.mjs"]],
  ["check-rtl", "node", ["tools/audit/check-rtl.mjs"]],
  ["check-large-data", "node", ["tools/check-large-data.mjs"]],
  ["check-diagnostics", "node", ["tools/check-diagnostics.mjs"]],
  ["check-dsd", "node", ["tools/check-dsd.mjs"]],
  ["docs-behaviours", "node", ["tools/audit/docs-behaviours.mjs"]],
  ["workspace-shell", "node", ["tools/audit/workspace-shell.mjs"]],
  ["glass-budget", "node", ["tools/audit/glass-budget.mjs"]],
  ["paint-budget", "node", ["tools/audit/paint-budget.mjs"]],
  ["check-recipes", "node", ["tools/check-recipes.mjs"]],
  ["check-ai-prompts", "node", ["tools/check-ai-prompts.mjs"]],
  ["check-event-types", "node", ["tools/check-event-types.mjs"]],
  ["check-tailwind", "node", ["tools/check-tailwind.mjs"]],
  ["perf-budget", "node", ["tools/audit/perf-budget.mjs"]],
  ["check-visual", "node", ["tools/check-visual.mjs", "--verify"]],
  ["check-storybook-stale", "node", ["tools/check-storybook-stale.mjs"]],
  ["contrast-cross-browser", "node", ["tools/audit/contrast-and-aria-cross-browser.mjs"]],
   ["check-api-contracts", "node", ["tools/check-api-contracts.mjs"]],
   ["check-api-compat", "node", ["tools/check-api-compat.mjs"]],
  ["check-libreship", "node", ["tools/check-libreship.mjs"]],
  ["check-libreship-contract", "node", ["tools/check-libreship-contract.mjs"]],
  ["check-aliases", "node", ["tools/gen-aliases.mjs", "--check"]],
  ["check-messages", "node", ["tools/gen-messages.mjs", "--check"]],
  ["check-payload-schemas", "node", ["tools/gen-payload-schemas.mjs", "--check"]],
  ["guide-contract", "node", ["tools/audit/guide-contract.mjs"]],
  ["guide-hydration", "node", ["tools/audit/guide-hydration.mjs"]],
  ["command-palette", "node", ["tools/audit/command-palette.mjs"]],
  ["popover-positioning", "node", ["tools/audit/popover-positioning.mjs"]],
  ["touch-targets", "node", ["tools/audit/touch-targets.mjs"]],
  ["press-feedback", "node", ["tools/audit/press-feedback.mjs"]],
  ["nested-interactive", "node", ["tools/audit/nested-interactive.mjs"]],
  ["state-shapes", "node", ["tools/audit/state-shapes.mjs"]],
  ["affordance-parity", "node", ["tools/audit/affordance-parity.mjs"]],
  ["date-grid-nav", "node", ["tools/audit/date-grid-nav.mjs"]],
  ["forced-colors-marks", "node", ["tools/audit/forced-colors-marks.mjs"]],
  ["release-matrix", "node", ["tools/audit/release-matrix.mjs"]],
  ["registry-publish", "node", ["tools/audit/registry-publish.mjs"]],
  ["calm-motion", "node", ["tools/audit/calm-motion.mjs"]],
  ["sticky-stress", "node", ["tools/audit/sticky-stress.mjs"]],
  ["third-party-css", "node", ["tools/audit/third-party-css.mjs"]],
  ["template-fonts", "node", ["tools/audit/template-fonts.mjs"]],
  ["validate-markup", "node", ["integrations/validate-markup.mjs", "templates/"]],
  ["print-pagination", "node", ["tools/audit/print-pagination.mjs"]],
  ["reduced-transparency", "node", ["tools/audit/reduced-transparency.mjs"]],
  ["contrast-mode", "node", ["tools/audit/contrast-mode.mjs"]],
  ["map-table-focus", "node", ["tools/audit/map-table-focus.mjs"]],
];

// Gates that write to a path another gate reads. They run alone, before the
// pool, so no reader ever sees a half-written file. Today that is exactly one
// gate: check-consumer-install shells out to `npm pack`, and npm runs the
// package's `prepack` (`tools/build.mjs --single`) before packing, which
// rewrites `dist/` in place with plain writeFileSync calls. Everything else in
// the list only reads, or writes under its own tmp/ subdirectory.
const SERIAL = new Set(["check-consumer-install", "check-starters"]);

// Gates that import tools/audit/lib/browser.mjs. That module calls process.exit(1)
// at import time when it cannot resolve a driver, so in a job with no browser and
// no node_modules these gates do not fail a measurement — they fail to start. The
// `validate` job is exactly that job: it installs nothing, because every gate it
// lists explicitly is dependency-free by design. Running the whole sweep there
// turned the browser gates into import errors and took the job red for a
// reason that had nothing to do with the tree (F-CI1).
//
// --node-only runs the dependency-free subset and NAMES what it left out. It does
// not count the omissions as passes: the browser gates are run, and reported, by
// the `contract` job, which installs a driver on purpose.
const BROWSER_GATES = new Set([
  "calm-motion",
  "at-a11y-tree",
  "check-bundles",
  "css-paint-parity",
  "component-inventory",
  "check-rtl",
  "check-visual",
  "contrast-cross-browser",
  "csp-fixture",
  "dsd-cls",
  "docs-behaviours",
  "forced-colors-marks",
  "ime-autofill",
  "release-matrix",
  "glass-budget",
  "paint-budget",
  "guide-contract",
  "guide-hydration",
  "leak-gate",
  "streaming-endurance",
  "mixed-page-stress",
  "overlay-stress",
  "data-stress",
  "heap-gc",
  "virtual-scroll-phases",
  "streaming-allocations",
  "web-vitals",
  "locale-rtl",
  "map-contract",
  "perf-budget",
  "paint-budget",
  "registry-publish",
  "shadow-content-model",
  "wc-contract",
  "popover-positioning",
  "touch-targets",
  "press-feedback",
  "nested-interactive",
  "state-shapes",
  "affordance-parity",
  "date-grid-nav",
  "sticky-stress",
  "workspace-shell",
  "command-palette",
  "third-party-css",
  "template-fonts",
  "print-pagination",
  "reduced-transparency",
  "contrast-mode",
  "map-table-focus",
]);
const nodeOnly = process.argv.includes("--node-only");
const selected = nodeOnly ? gates.filter(([n]) => !BROWSER_GATES.has(n)) : gates;
const deferred = nodeOnly ? gates.filter(([n]) => BROWSER_GATES.has(n)).map(([n]) => n) : [];

const present = selected.filter(([, , args]) => existsSync(join(ROOT, args[0])));
const absent = selected
  .filter(([, , args]) => !existsSync(join(ROOT, args[0])))
  .map(([n]) => n)
  .concat(deferred.map((n) => `${n} (browser)`));
// A gate that is not in this artifact cannot pass, fail, or mean anything.
// `files` ships dist/ and src/ only, so the published bin used to report
// "FAIL check-tokens ... FAIL family-gate" — 17 failures on a healthy tree, because
// every dispatched path was missing. Absent is reported as absent, and an empty run
// is a failure rather than a pass.
if (!present.length) {
  console.error("doctor: no gates present in this artifact — that is a report of nothing, not a pass.");
  process.exit(1);
}

/** Run one gate and resolve to its result row. Never rejects. */
function runGate([name, cmd, args]) {
  return new Promise((resolve) => {
    execFile(
      cmd,
      args,
      { cwd: ROOT, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
      (err, stdout, stderr) => {
        const exit = err ? (typeof err.code === "number" ? err.code : 1) : 0;
        const out = err ? (stdout || "") + (stderr || "") : stdout || "";
        resolve({
          name,
          ok: exit === 0,
          exit,
          output: out.trim().split("\n").slice(-3).join(" | "),
        });
      },
    );
  });
}

/** Drain a worklist through a bounded pool, writing results by index. */
async function drain(worklist, jobs) {
  let wi = 0;
  await Promise.all(
    Array.from({ length: Math.min(jobs, worklist.length) }, async () => {
      for (;;) {
        const i = wi;
        wi += 1;
        if (i >= worklist.length) return;
        const [gate, idx] = worklist[i];
        if (results[idx]) continue; // already done in the serial phase
        results[idx] = await runGate(gate);
        flush();
      }
    }),
  );
}

const results = new Array(present.length);
let printed = 0;

// Print in declaration order as soon as the next row is known, so the log reads
// the same on every run while still streaming while the pool is still working.
function flush() {
  while (printed < results.length && results[printed]) {
    const r = results[printed];
    if (!json) console.log(`${r.ok ? "OK  " : "FAIL"} ${r.name}`);
    printed += 1;
  }
}

// Phase 1 — the mutators, alone.
for (let i = 0; i < present.length; i += 1) {
  if (!SERIAL.has(present[i][0])) continue;
  results[i] = await runGate(present[i]);
  flush();
}

// Phase 2 — readers through three bounded pools:
//   Node gates: lightweight file readers
//   Browser gates: each launches its own Chromium, and are mostly wait-bound
//   Perf gates: browser gates that MEASURE timing (frame p75, slow-frame %, GC,
//     endurance). They are contention-sensitive: run them at low concurrency so a
//     busy machine does not push a healthy tree over a millisecond budget. Left
//     in the fast browser pool they flake under load (glass-budget failed at 12
//     concurrent Chromiums, passed 7/7 alone).
// Each pool defaults to half the available CPUs (floor 1) except the perf lane,
// which defaults to 2. The pools run concurrently, so together they stay near the
// core count. The browser pool was once pinned at 2, which left a 24-core box
// two-thirds idle while the long poles (check-rtl, guide-hydration,
// contrast-cross-browser) queued two at a time.
const PERF_GATES = new Set([
  "glass-budget",
  "paint-budget",
  "perf-budget",
  "calm-motion",
  "streaming-endurance",
  "mixed-page-stress",
  "overlay-stress",
  "data-stress",
  "heap-gc",
  "virtual-scroll-phases",
  "streaming-allocations",
  "web-vitals",
  "locale-rtl",
  "sticky-stress",
  "press-feedback",
  // R35: wc-contract measures 2025 timing-sensitive assertions (render,
  // re-render, event ordering); touch-targets measures rendered geometry under
  // load. In the fast browser pool both flaked under parallel load. Isolate
  // them in the concurrency-2 perf lane.
  "wc-contract",
  "touch-targets",
  // R36: contrast-cross-browser launches six browser contexts and measures
  // rendered contrast in each; in the fast pool it timed out under parallel
  // load (passed standalone repeatedly). Same remedy: perf lane.
  "contrast-cross-browser",
  // R38-I: guide-hydration measures throttled-drain timing (rate-limited
  // hydration over a full scroll); in the browser pool it flaked under
  // parallel load while passing standalone. Same remedy: perf lane.
  "guide-hydration",
]);
const cpus = availableParallelism?.() ?? 1;
const half = Math.max(1, Math.floor(cpus / 2));
const nodeJobs = Math.max(1, Number(process.env.DOCTOR_JOBS_NODE) || half);
// R35: the browser pool once defaulted to half the CPUs (12 on a 24-core box),
// which starved the perf lane (concurrency 1) and flaked paint-budget /
// press-feedback / wc-contract. Cap it so the perf lane has headroom.
const browserJobs = Math.max(1, Number(process.env.DOCTOR_JOBS_BROWSER) || Math.max(1, half - 2));
const perfJobs = Math.max(1, Number(process.env.DOCTOR_JOBS_PERF) || 1);

const nodeWork = present
  .map((g, i) => [g, i])
  .filter(([g]) => !BROWSER_GATES.has(g[0]));
const browserWork = present
  .map((g, i) => [g, i])
  .filter(([g]) => BROWSER_GATES.has(g[0]) && !PERF_GATES.has(g[0]));
const perfWork = present
  .map((g, i) => [g, i])
  .filter(([g]) => PERF_GATES.has(g[0]));

// R35: the perf lane measures timing (autoplay advance, press transform,
// paint p75) and flakes when the browser pool competes for the same cores.
// Run it to completion in isolation FIRST, then the node + browser pools. The
// perf lane is the long pole anyway, so this costs little wall time and buys
// a quiet machine for the gates that cannot be starved.
await drain(perfWork, perfJobs);
await Promise.all([
  drain(nodeWork, nodeJobs),
  drain(browserWork, browserJobs),
]);

const allOk = results.every((r) => r.ok);

if (!json && absent.length) {
  // Two different reasons end up here and they must not read the same: a gate
  // this artifact does not ship, and a gate this *run* was told to leave to
  // another job. Only the second is a statement about the tree.
  console.log(`SKIP ${absent.length} gate(s) not run here: ${absent.join(", ")}`);
  if (deferred.length) {
    console.log(`     ${deferred.length} of those need a browser driver and are run by the \`contract\` job.`);
  }
}
if (!json) {
  // R38-018: the verdict line names what was NOT measured. A --node-only run
  // that prints only OKs reads as a full pass; the browser lane going red
  // unnoticed for weeks (R38-005) is what that reading costs.
  const failed = results.filter((r) => !r.ok).length;
  const lane = deferred.length
    ? `node lane ${failed ? "FAILED" : "clean"} (${results.length} gates); browser lane UNMEASURED (${deferred.length} gates deferred to the \`contract\` job) — not a full pass`
    : `all lanes measured (${results.length} gates)${failed ? ` — ${failed} FAILED` : " — all clean"}`;
  console.log(`doctor: ${lane}.`);
}
if (json) {
  console.log(JSON.stringify({ ok: allOk, gates: results, notShipped: absent }, null, 2));
}
process.exit(allOk ? 0 : 1);