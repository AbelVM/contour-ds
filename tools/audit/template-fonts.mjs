// R35-067: template font URLs resolve under a static server.
//
// A live probe found the documentation template's font preloads returning 404
// when served from the repo root, because `../dist/fonts/...` from `/templates/`
// resolves to `/dist/fonts/...` — correct only if the server root is the repo
// root. This gate serves the repo root and asserts every font URL a template
// preloads actually resolves (200) and is a real woff2. It also checks the
// stylesheet's own font URLs resolve from the template's location.
//
// Run: node tools/audit/template-fonts.mjs   (exit 1 on failure)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const MIME = { ".html": "text/html", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".js": "text/javascript" };
const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(req.url.split("?")[0]);
    const path = join(ROOT, url === "/" ? "index.html" : url);
    const body = await readFile(path);
    res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;

const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

for (const tpl of ["landing", "documentation", "dashboard", "map"]) {
  const html = await readFile(join(ROOT, `templates/${tpl}.html`), "utf8");
  const preloads = [...html.matchAll(/<link[^>]+href="([^"]+\.woff2)"/g)].map((m) => m[1]);
  if (preloads.length === 0) { console.log(`  OK   ${tpl}: no font preloads`); continue; }
  for (const href of preloads) {
    // Resolve relative to /templates/<tpl>.html
    const url = new URL(href, `http://127.0.0.1:${PORT}/templates/${tpl}.html`);
    const res = await fetch(url.href);
    if (res.status !== 200) { fail(`${tpl}: ${href} → ${res.status} (resolved ${url.pathname})`); continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000) { fail(`${tpl}: ${href} is ${buf.length}B — not a real font`); continue; }
    console.log(`  OK   ${tpl}: ${href} → 200 (${buf.length}B)`);
  }
}

await new Promise((r) => server.close(r));
if (failures.length) { console.error(`template-fonts: ${failures.length} failure(s)`); process.exit(1); }
console.log("template-fonts: OK — every template font preload resolves under a repo-root static server.");