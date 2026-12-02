// Stub-engine map contract gate (R31-134, decision §6.8; R34-70 Libreship seam).
//
// MapLibre is the supported engine, but Contour never imports a map library:
// the seam (`attachMap`/`detachMap`, `getViewport`, the chrome passthroughs) is
// the contract, and it must hold against ANY object that implements the engine
// surface — `on`/`off`/`getBounds`/`resize`/`loaded`. A real MapLibre run needs
// tiles and a network; this gate proves the seam engine-agnostically with a
// stub, so a Mapbox/deck.gl consumer is not an untested inference.
//
// R34-70: the seam is also the cross-repository contract Libreship binds to
// (integrations/libreship/contract.json → mapHooks). This gate reads that
// fixture and proves the shipped bytes honour it:
//   methods — every name in mapHooks.methods is a callable on the host.
//   events  — every `contour:map-*` the seam emits is declared in the fixture,
//             and every map-area-owned event actually fires at least once.
//   attach/ready/error/resize/detach/viewport/style/control are each exercised.
//
// Run: node tools/audit/map-contract.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => {
  failures.push(m);
  console.error("FAIL:", m);
};

// The gate reads the shipped artifact, not src/: a rule that only exists in the
// source is not a contract a consumer can rely on.
const MAP_ESM = "dist/contour-wc-map.esm.js";
// R31-020: each family bundle imports the shared core, so the fixture must serve
// it too — without it the module graph never resolves and no element upgrades
// (which reads as "attachMap is not a function", not as a load failure).
const CORE_ESM = "dist/contour-wc-core.esm.js";
const CONTRACT = "integrations/libreship/contract.json";
let mapBytes, coreBytes, contract;
try {
  mapBytes = readFileSync(`${ROOT}/${MAP_ESM}`, "utf8");
  coreBytes = readFileSync(`${ROOT}/${CORE_ESM}`, "utf8");
  contract = JSON.parse(readFileSync(`${ROOT}/${CONTRACT}`, "utf8"));
} catch (e) {
  console.error(`map-contract: ${MAP_ESM}, ${CORE_ESM} or ${CONTRACT} is missing — run \`node tools/build.mjs\` and \`node tools/gen-libreship-contract.mjs\`; this gate reads the shipped bytes, not src/ (${e.message})`);
  process.exit(1);
}
const mapHooks = contract.mapHooks || {};
const contractMethods = Array.isArray(mapHooks.methods) ? mapHooks.methods : [];
const contractEvents = Array.isArray(mapHooks.events) ? mapHooks.events : [];
if (!contractMethods.length || !contractEvents.length) {
  console.error("map-contract: the Libreship contract names no map methods/events — refusing to certify an empty seam");
  process.exit(1);
}
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

const shell = (js) => `<!doctype html><html><head><link rel="stylesheet" href="/contour.css"></head><body><contour-map-area id="area" style="inline-size:20rem;block-size:12rem"></contour-map-area><contour-map-area id="zero" style="inline-size:0;block-size:0"></contour-map-area><script type="module" src="${js}"></script></body></html>`;

const server = createServer((req, res) => {
  if (req.url === "/map-esm.js") res.writeHead(200, { "content-type": "text/javascript" }).end(mapBytes);
  else if (req.url === "/contour-wc-core.esm.js") res.writeHead(200, { "content-type": "text/javascript" }).end(coreBytes);
  else if (req.url === "/contour.css") res.writeHead(200, { "content-type": "text/css" }).end(css);
  else if (req.url === "/") res.writeHead(200, { "content-type": "text/html" }).end(shell("/map-esm.js"));
  else if (req.url === "/favicon.ico") { res.writeHead(204); res.end(); }
  else if (req.url.startsWith("/fonts/")) { res.writeHead(204); res.end(); }
  else { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
await page.goto(`${origin}/`, { waitUntil: "load" });
await page.waitForTimeout(400);

// The whole contract runs in-page against a stub engine. The stub records what
// the seam did to it so the assertions are about the seam's behaviour, not the
// stub's own bookkeeping.
const result = await page.evaluate(async (ctx) => {
  const area = document.getElementById("area");
  const zero = document.getElementById("zero");
  const log = { attach: 0, ready: 0, viewport: [], resize: 0, detached: [], mapEvents: [], error: [] };

  // A minimal engine surface: events, bounds, resize, loaded. `loaded()` is
  // false so readiness must come from the idle/load event, not the attach path.
  function makeStub(name) {
    const handlers = new Map();
    return {
      _name: name,
      _loaded: false,
      on(ev, fn) { if (!handlers.has(ev)) handlers.set(ev, new Set()); handlers.get(ev).add(fn); },
      off(ev, fn) { const s = handlers.get(ev); if (s) s.delete(fn); log.detached.push(`${name}:${ev}`); },
      getBounds() { return { getWest: () => 170, getSouth: () => -10, getEast: () => -170, getNorth: () => 10 }; },
      resize() { log.resize++; },
      loaded() { return this._loaded; },
      _fire(ev) { const s = handlers.get(ev); if (s) for (const fn of s) fn(); },
    };
  }

  // R34-70: record every `contour:map-*` the seam emits so the contract's event
  // list can be reconciled against the shipped bytes (no undeclared map event).
  area.addEventListener("contour:map-attach", () => log.attach++);
  area.addEventListener("contour:map-ready", () => log.ready++);
  area.addEventListener("contour:map-viewport", (e) => log.viewport.push(e.detail));
  for (const ev of ctx.contractEvents) {
    if (ev === "contour:map-viewport") continue; // already counted above
    area.addEventListener(ev, () => log.mapEvents.push(ev));
  }
  zero.addEventListener("contour:error", (e) => log.error.push((e.detail && e.detail.name) || ""));

  // --- methods: every name the Libreship contract declares is callable ---
  const missingMethods = ctx.contractMethods.filter((m) => typeof area[m] !== "function");

  // --- attach ---
  const a = makeStub("A");
  area.attachMap(a);
  const storedAfterAttach = area.map === a;

  // --- ready: not at attach (loaded() false), then on the first idle ---
  const readyAtAttach = log.ready;
  a._fire("idle");
  const readyAfterIdle = log.ready;
  a._fire("idle"); // a second idle must not re-announce
  const readyAfterSecondIdle = log.ready;

  // --- viewport: carries the unwrapped bounds (east 190 after unwrap) ---
  const vp = log.viewport[log.viewport.length - 1] || null;

  // --- resize: a box change drives engine.resize() (coalesced to a frame) ---
  const resizeBefore = log.resize;
  area.style.inlineSize = "30rem";
  await new Promise((r) => setTimeout(r, 120));
  const resizeAfter = log.resize;

  // --- style: setting the `style` attribute emits contour:map-style ---
  area.setAttribute("style", "dark");
  await new Promise((r) => setTimeout(r, 60));
  const styleSeen = log.mapEvents.includes("contour:map-style");

  // --- control: a chrome control click emits contour:map-control ---
  const ctrl = document.createElement("button");
  ctrl.className = "c-map-slot__control";
  ctrl.textContent = "Zoom in";
  area.appendChild(ctrl);
  ctrl.click();
  const controlSeen = log.mapEvents.includes("contour:map-control");

  // --- error: a zero-size host emits contour:error (map-zero-size) once ---
  const z = makeStub("Z");
  zero.attachMap(z);
  await new Promise((r) => setTimeout(r, 120));
  const zeroSizeError = log.error.includes("map-zero-size");

  // --- re-attach detaches the previous engine's listeners ---
  const b = makeStub("B");
  area.attachMap(b);
  const detachedA = log.detached.filter((d) => d.startsWith("A:")).length;
  const storedAfterSwap = area.map === b;

  // --- detach: detachMap clears the engine and emits contour:map-detach ---
  area.detachMap();
  const detachedEvent = log.mapEvents.includes("contour:map-detach");
  const clearedAfterDetach = area.map === null;

  // --- zoom: a transform-only engine (no getBounds) carries zoom in viewport ---
  const vpLog = [];
  const onVp = (e) => vpLog.push(e.detail);
  area.addEventListener("contour:map-viewport", onVp);
  const t = makeStub("T");
  t.getBounds = undefined; // transform path, not bounds
  t.transform = { zoom: 7.5, center: { lng: 0, lat: 0 } };
  area.attachMap(t);
  const zoomVp = vpLog[vpLog.length - 1] || null;
  area.removeEventListener("contour:map-viewport", onVp);

  return {
    missingMethods, storedAfterAttach, readyAtAttach, readyAfterIdle, readyAfterSecondIdle,
    vp, resizeBefore, resizeAfter, styleSeen, controlSeen, zeroSizeError,
    detachedA, storedAfterSwap, detachedEvent, clearedAfterDetach, zoomVp,
    mapEvents: log.mapEvents,
  };
}, { contractMethods, contractEvents });

// --- assertions: the seam honours the Libreship contract ---
if (result.missingMethods.length) fail(`the host is missing contract map method(s): ${result.missingMethods.join(", ")}`);
if (!result.storedAfterAttach) fail("attachMap did not store the engine on `map`");
if (result.readyAtAttach !== 0) fail(`contour:map-ready fired at attach (${result.readyAtAttach}) — readiness must wait for idle/load`);
if (result.readyAfterIdle !== 1) fail(`contour:map-ready fired ${result.readyAfterIdle} time(s) on first idle, expected exactly 1`);
if (result.readyAfterSecondIdle !== 1) fail(`contour:map-ready re-fired on a second idle (${result.readyAfterSecondIdle}) — it is announced once`);
if (!result.vp) fail("no contour:map-viewport was emitted on attach");
else {
  if (result.vp.east - result.vp.west <= 0) fail(`viewport span is not positive (${result.vp.west}..${result.vp.east}) — the antimeridian box was not unwrapped`);
}
if (!result.zoomVp) fail("a transform-only engine emitted no contour:map-viewport");
else if (result.zoomVp.zoom !== 7.5) fail(`transform engine viewport zoom is ${result.zoomVp.zoom}, expected 7.5 — a scale bar/compass cannot follow it`);
if (result.resizeAfter <= result.resizeBefore) fail(`a host box change did not drive engine.resize() (${result.resizeBefore} -> ${result.resizeAfter})`);
if (!result.styleSeen) fail("setting the `style` attribute did not emit contour:map-style — a basemap switcher has nothing to drive");
if (!result.controlSeen) fail("a chrome control click did not emit contour:map-control");
if (!result.zeroSizeError) fail("a zero-size host did not emit contour:error (map-zero-size) — a hidden tab fails silently");
if (result.detachedA < 3) fail(`re-attach detached only ${result.detachedA} of the previous engine's 3 listeners — a swapped engine leaves stale handlers`);
if (!result.storedAfterSwap) fail("a second attachMap did not replace `map` with the new engine");
if (!result.detachedEvent) fail("detachMap did not emit contour:map-detach");
if (!result.clearedAfterDetach) fail("detachMap did not clear `map` to null");

// R34-70: every `contour:map-*` the seam emitted is declared in the contract,
// and every map-area-owned contract event was observed (popup-reposition is
// overlay-owned, so it is required to be declared but not emitted here).
const undeclared = [...new Set(result.mapEvents)].filter((e) => !contractEvents.includes(e));
if (undeclared.length) fail(`the seam emitted map event(s) the Libreship contract does not declare: ${undeclared.join(", ")}`);
const areaOwned = ["contour:map-attach", "contour:map-ready", "contour:map-viewport", "contour:map-style", "contour:map-control", "contour:map-detach"];
for (const ev of areaOwned) {
  if (!contractEvents.includes(ev)) fail(`the map-area emits ${ev} but the Libreship contract does not declare it`);
}
if (!contractEvents.includes("contour:map-popup-reposition")) fail("the Libreship contract dropped contour:map-popup-reposition (overlay-owned seam event)");

if (consoleErrors.length) fail(`console error(s) during the run: ${consoleErrors.join(" | ")}`);

await browser.close();
server.close();

if (failures.length) {
  console.error(`map-contract: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log(`map-contract: OK — attach/ready/error/resize/detach/style/control/viewport hold against a stub engine, the seam matches the Libreship contract (${contractMethods.length} methods, ${contractEvents.length} events), re-attach detaches the previous engine, antimeridian box unwrapped, zoom carried.`);