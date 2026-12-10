#!/usr/bin/env node
// gen-messages.mjs — emit dist/contour.messages.json from CONTOUR_MESSAGES in core.mjs.
// Imports core.mjs in Node (it guards window/document access); writes the catalog.
import { CONTOUR_MESSAGES } from "../src/js/wc/core.mjs";
import fs from "node:fs";
const out = "dist/contour.messages.json";
const data = JSON.stringify(CONTOUR_MESSAGES, null, 2);
const check = process.argv.includes("--check");
if (check) {
  const existing = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";
  if (existing !== data) { console.error("stale: " + out); process.exit(1); }
  console.log("ok");
} else {
  fs.mkdirSync("dist", { recursive: true });
  fs.writeFileSync(out, data);
  console.log("wrote " + out);
}
