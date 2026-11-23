#!/usr/bin/env node
/**
 * Generates the compact attribute/property reference table HTML for §22 of
 * index.html (webcomponents). Reads dist/contour.components.json and emits the
 * table to stdout. The row derivation lives in tools/lib/attr-tables.mjs so the
 * freshness check (tools/check-attr-tables.mjs) re-derives the identical rows
 * from src/css — one derivation, two readers (R26-34).
 *
 * Insert with tools/insert-attr-tables.mjs; check currency with
 * tools/check-attr-tables.mjs (wired into doctor and CI).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderAttrTables } from "./lib/attr-tables.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const COMPONENTS = join(ROOT, "dist", "contour.components.json");

const data = JSON.parse(readFileSync(COMPONENTS, "utf8"));
process.stdout.write(renderAttrTables(data.blocks || []));