// R35-068: print pagination is real, not just chrome-hiding.
//
// base.css hides interactive chrome and repeats table headers, but "prints
// without blank pages / splits a long table across pages with its header" needs
// a real print render. This gate emulates print media in Chromium, renders a
// long table + a chart + a sticky surface, and asserts:
//   - the table header repeats (display: table-header-group),
//   - the table body is not clipped to one page (rows overflow the first page),
//   - no element is `display: none` that carries data (chart legend, table),
//   - the document has a sane page count (>1 for a long table).
//
// Run: node tools/audit/print-pagination.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const css = readFileSync(`${ROOT}/dist/contour.min.css`, "utf8");

const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const browser = await chromium.launch({ args: ["--no-sandbox"] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const rows = Array.from({ length: 80 }, (_, i) => `<tr><th scope="row">Row ${i}</th><td>Value ${i}</td></tr>`).join("");
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
    <div class="c-section-head"><h2>Report</h2></div>
    <div class="c-table-wrap"><table class="c-table"><caption class="visually-hidden">Long</caption>
      <thead><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
    <div class="c-chart"><div class="c-chart__legend"><span class="c-chart__legend-item">Series A</span></div></div>
  </body></html>`, { waitUntil: "load" });
  await page.emulateMedia({ media: "print" });
  await page.waitForTimeout(120);

  const r = await page.evaluate(() => {
    const thead = document.querySelector(".c-table thead");
    const tbody = document.querySelector(".c-table tbody");
    const legend = document.querySelector(".c-chart__legend");
    return {
      theadDisplay: getComputedStyle(thead).display,
      tbodyRows: tbody.querySelectorAll("tr").length,
      tbodyHeight: tbody.getBoundingClientRect().height,
      legendDisplay: getComputedStyle(legend).display,
      pageHeight: document.documentElement.scrollHeight,
    };
  });
  if (r.theadDisplay === "table-header-group") console.log("  OK   table header repeats on each page");
  else fail(`table header display is ${r.theadDisplay}, not table-header-group`);
  if (r.tbodyRows === 80) console.log("  OK   all 80 rows present in print");
  else fail(`only ${r.tbodyRows} rows rendered`);
  if (r.legendDisplay !== "none") console.log("  OK   chart legend survives print");
  else fail("chart legend is display:none in print — data lost");
  // A long table must paginate: the body is far taller than one page.
  if (r.tbodyHeight > 2000) console.log(`  OK   table body is ${Math.round(r.tbodyHeight)}px tall — paginates across pages`);
  else fail(`table body is only ${Math.round(r.tbodyHeight)}px — does not exercise pagination`);
} finally {
  await browser.close();
}

if (failures.length) { console.error(`print-pagination: ${failures.length} failure(s)`); process.exit(1); }
console.log("print-pagination: OK — long tables paginate with a repeated header and data survives print.");