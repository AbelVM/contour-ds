#!/usr/bin/env node
/**
 * R37-069: draft release notes generated from the consolidated ledger.
 *
 * Parses the §11 ledger table in tmp/review_37.md, keeps the rows marked
 * ✅ landed, groups them by the batch tag in their Notes column
 * (Batch A/B/C/D/E/F1/F2/F3; rows with no batch tag land in Unbatched),
 * and emits a Keep-a-Changelog-style markdown draft. R36 carries marked
 * landed are included, grouped separately from the R37 rows.
 *
 * The output is a DRAFT: batch tags and ledger prose are internal
 * bookkeeping, not consumer language, and the Added/Changed/Removed
 * classification is an editorial decision a person makes per release.
 * A human edits the draft before anything is published; the generator
 * deliberately stamps that disclaimer into the header so a raw dump
 * cannot be mistaken for release notes.
 *
 *   node tools/gen-release-notes.mjs                     # to stdout
 *   node tools/gen-release-notes.mjs --out <file>        # to a file
 *   node tools/gen-release-notes.mjs --ledger <file>     # non-default ledger
 *
 * Output is deterministic for a given ledger (no timestamp): the same
 * ledger produces byte-identical markdown, so a re-run after a hand
 * edit is visible in diff rather than silently absorbed.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_LEDGER = join(ROOT, "tmp/review_37.md");
const BATCH_ORDER = ["A", "B", "C", "D", "E", "F1", "F2", "F3"];
const USAGE =
  "Usage: node tools/gen-release-notes.mjs [--out <file>] [--ledger <file>]  (defaults: stdout, tmp/review_37.md)";

/**
 * The batch a ledger row belongs to, from its Notes cell. Landed prose
 * uses "Landed Batch X" / "Closed Batch X"; fall back to any bare
 * "Batch X" mention, then to Unbatched.
 */
function batchOf(notes) {
  const m = notes.match(/(?:landed|closed|advanced)\s+Batch\s+([A-F][123]?)\b/i) || notes.match(/\bBatch\s+([A-F][123]?)\b/);
  return m ? m[1] : "Unbatched";
}

/**
 * Parse the §11 ledger rows out of a review document.
 * Returns { landed, scanned } — landed rows carry { id, series, task,
 * priority, notes, batch }; scanned counts every ledger row seen, so an
 * empty parse (missing section, moved table) fails loudly downstream
 * instead of emitting an empty draft that looks like "nothing landed".
 */
export function parseLedger(md) {
  const sectionStart = md.search(/^## 11\./m);
  const landed = [];
  let scanned = 0;
  if (sectionStart < 0) return { landed, scanned };
  const rest = md.slice(sectionStart);
  const sectionEnd = rest.slice(1).search(/^## /m);
  const section = sectionEnd < 0 ? rest : rest.slice(0, sectionEnd + 1);

  for (const line of section.split("\n")) {
    const head = /^\|\s*(R\d+-\d+)\s*\|/.exec(line);
    if (!head) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    // Task ID | Status | Task | Priority | ROI | Risk | Effort | Notes
    if (cells.length !== 8) continue;
    scanned++;
    const [id, status, task, priority, , , , notes] = cells;
    if (!status.includes("✅")) continue;
    landed.push({
      id,
      series: id.slice(0, id.indexOf("-")),
      task: task.replace(/\s+/g, " "),
      priority,
      notes: notes.replace(/\s+/g, " "),
      batch: batchOf(notes),
    });
  }
  return { landed, scanned };
}

function byBatch(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.batch)) groups.set(row.batch, []);
    groups.get(row.batch).push(row);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => Number(a.id.split("-")[1]) - Number(b.id.split("-")[1]));
  }
  return groups;
}

/** Render the draft. `source` is the ledger path as shown to the reader. */
export function renderReleaseNotes({ landed, scanned }, source) {
  const seriesOrder = [...new Set(landed.map((r) => r.series))].sort();
  const bySeries = new Map(seriesOrder.map((s) => [s, byBatch(landed.filter((r) => r.series === s))]));
  const total = landed.length;

  const lines = [
    "<!--",
    "  GENERATED DRAFT (R37-069) by tools/gen-release-notes.mjs from the consolidated",
    "  ledger (§11 of the review document). Do not publish verbatim: batch tags and",
    "  ledger notes are internal bookkeeping. A human must rewrite this into consumer",
    "  language, classify entries as Added/Changed/Removed, and drop internal detail",
    "  before it goes near CHANGELOG.md.",
    "-->",
    "",
    "# Release notes — DRAFT (generated from the ledger)",
    "",
    "> ⚠️ **Draft — human edit required before publishing.** Generated from the",
    "> consolidated ledger; batch groupings and notes are internal shorthand, not",
    "> release prose. Rewrite, reclassify (Added / Changed / Removed), and prune",
    "> before use.",
    "",
    `- Source ledger: \`${source}\` (§11, consolidated)`,
    `- Ledger rows scanned: ${scanned}; rows marked ✅ landed: ${total}` +
      seriesOrder.map((s) => ` (${s}: ${landed.filter((r) => r.series === s).length})`).join("") +
      ".",
    "",
    "## Summary",
    "",
    "| Series | Landed rows |",
    "|---|---:|",
    ...seriesOrder.map((s) => `| ${s} | ${landed.filter((r) => r.series === s).length} |`),
    `| **Total** | **${total}** |`,
    "",
  ];

  for (const series of seriesOrder) {
    const groups = bySeries.get(series);
    lines.push(
      series === "R36" ? "## R36 carries — landed" : `## ${series} — landed`,
      "",
      series === "R36"
        ? "R36 rows carried into the R37 ledger and marked ✅ landed there, grouped separately from the R37 rows."
        : "",
    );
    if (series === "R36") lines.push("");
    const ordered = [...BATCH_ORDER.filter((b) => groups.has(b)), ...(groups.has("Unbatched") ? ["Unbatched"] : [])];
    for (const batch of ordered) {
      const rows = groups.get(batch);
      lines.push(batch === "Unbatched" ? `### Unbatched — no Batch tag in Notes (${rows.length})` : `### Batch ${batch} (${rows.length})`, "");
      for (const row of rows) {
        lines.push(`- **${row.id}** (${row.priority}) — ${row.task}` + (row.notes ? ` — ${row.notes}` : ""));
      }
      lines.push("");
    }
  }
  return lines.join("\n");
}

function parseArgs(argv) {
  const opts = { out: null, ledger: DEFAULT_LEDGER };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") return { help: true };
    const eq = arg.indexOf("=");
    const flag = eq > 0 && arg.startsWith("--") ? arg.slice(0, eq) : arg;
    if (flag !== "--out" && flag !== "--ledger") return { error: `unknown argument: ${arg}` };
    const value = eq > 0 && arg.startsWith("--") ? arg.slice(eq + 1) : argv[++i];
    if (!value) return { error: `${flag} needs a value` };
    if (flag === "--out") opts.out = value;
    else opts.ledger = value;
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`gen-release-notes: ${opts.error}\n${USAGE}`);
    return 2;
  }
  if (opts.help) {
    console.log(USAGE);
    return 0;
  }
  if (!existsSync(opts.ledger)) {
    console.error(`gen-release-notes: ledger not found: ${opts.ledger} — expected the review document with the §11 consolidated ledger.`);
    return 1;
  }
  const parsed = parseLedger(readFileSync(opts.ledger, "utf8"));
  if (!parsed.scanned || !parsed.landed.length) {
    console.error(
      "gen-release-notes: no landed rows found (0 scanned or 0 ✅) — the §11 ledger section or table shape has moved; refusing to emit an empty draft.",
    );
    return 1;
  }
  const source = opts.ledger === DEFAULT_LEDGER ? "tmp/review_37.md" : opts.ledger;
  const body = renderReleaseNotes(parsed, source);
  const counts = [...new Set(parsed.landed.map((r) => r.series))]
    .sort()
    .map((s) => `${s}: ${parsed.landed.filter((r) => r.series === s).length}`)
    .join(", ");
  if (opts.out) {
    const target = resolve(opts.out);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, body, "utf8");
    console.error(`gen-release-notes: wrote ${opts.out} (${parsed.landed.length} landed rows — ${counts}; ${parsed.scanned} scanned). Human edit required before publishing.`);
  } else {
    process.stdout.write(body);
    console.error(`gen-release-notes: ${parsed.landed.length} landed rows (${counts}; ${parsed.scanned} scanned). Human edit required before publishing.`);
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main());
}
