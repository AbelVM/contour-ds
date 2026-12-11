/**
 * @vitest-environment jsdom
 *
 * R37-058 round-trip: map viewport + dashboard widget states/filters
 * survive a hash write → read cycle, and restore applies them.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { readUrlState, writeUrlState } from "../../src/js/wc/core.mjs";
import "../../src/js/wc/map.mjs";
import "../../src/js/wc/dashboard.mjs";
import "../../src/js/wc/data-series.mjs";

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  document.body.innerHTML = "";
});

function stubEngine() {
  const listeners = {};
  return {
    _view: { center: { lng: -0.1276, lat: 51.5074 }, zoom: 12 },
    on(ev, fn) { (listeners[ev] ||= []).push(fn); },
    off(ev, fn) { listeners[ev] = (listeners[ev] || []).filter((f) => f !== fn); },
    emit(ev) { (listeners[ev] || []).forEach((f) => f()); },
    getBounds() {
      const { lng, lat } = this._view.center;
      return {
        getWest: () => lng - 0.1, getEast: () => lng + 0.1,
        getSouth: () => lat - 0.05, getNorth: () => lat + 0.05,
      };
    },
    jumpTo(opts) { this._view = { center: opts.center, zoom: opts.zoom ?? this._view.zoom }; },
    resize() {},
  };
}

describe("R37-058 map state URL", () => {
  it("writes viewport on moveend and restores on attach", async () => {
    const el = document.createElement("contour-map-area");
    el.setAttribute("data-url-state", "map");
    document.body.appendChild(el);
    await customElements.whenDefined("contour-map-area");
    const engine = stubEngine();
    el.attachMap(engine);
    engine.emit("moveend");
    const st = readUrlState();
    expect(st.map).toBeTruthy();
    const [lng, lat, zoom] = st.map.split(",").map(Number);
    expect(lng).toBeCloseTo(-0.1276, 3);
    expect(lat).toBeCloseTo(51.5074, 3);
    // Bounds-form engines carry no zoom; the URL omits it rather than inventing one.
    expect(Number.isFinite(zoom)).toBe(false);

    // Fresh host + engine: URL wins over the engine's initial view.
    const el2 = document.createElement("contour-map-area");
    el2.setAttribute("data-url-state", "map");
    document.body.appendChild(el2);
    const engine2 = stubEngine();
    engine2._view = { center: { lng: 0, lat: 0 }, zoom: 3 };
    el2.attachMap(engine2);
    expect(engine2._view.center.lng).toBeCloseTo(-0.1276, 3);
    expect(engine2._view.zoom).toBe(3); // no zoom in URL → engine zoom untouched
  });
});

describe("R37-058 dashboard state URL", () => {
  it("round-trips widget states and applied filters", async () => {
    await customElements.whenDefined("contour-dash-shell");
    await customElements.whenDefined("contour-widget-state");
    const shell = document.createElement("contour-dash-shell");
    shell.setAttribute("data-url-state", "dash");
    const w = document.createElement("contour-widget-state");
    w.id = "sales";
    w.setAttribute("state", "stale");
    w.setAttribute("analysis-state", "filtered");
    shell.appendChild(w);
    document.body.appendChild(shell);
    // Widget state-change bubbles to the shell → hash write.
    w.dispatchEvent(new CustomEvent("contour:state-change", { bubbles: true, detail: { state: "stale" } }));
    // Applied filter (table-style detail) bubbles too.
    shell.dispatchEvent(new CustomEvent("contour:filter-change", {
      bubbles: true,
      detail: { source: "table", filter: { column: 2, value: "open" } },
    }));
    const st = readUrlState();
    expect(st.dash).toBeTruthy();
    const parsed = JSON.parse(st.dash);
    expect(parsed.widgets.sales).toBe("stale:filtered");
    expect(parsed.filters).toEqual({ column: 2, value: "open" });

    // Restore: fresh shell applies widget state and announces filters.
    const shell2 = document.createElement("contour-dash-shell");
    shell2.setAttribute("data-url-state", "dash");
    const w2 = document.createElement("contour-widget-state");
    w2.id = "sales";
    shell2.appendChild(w2);
    let restored = null;
    shell2.addEventListener("contour:dash-state-restore", (e) => { restored = e.detail; });
    document.body.appendChild(shell2);
    expect(w2.getAttribute("state")).toBe("stale");
    expect(w2.getAttribute("analysis-state")).toBe("filtered");
    expect(restored).toBeTruthy();
    expect(restored.filters).toEqual({ column: 2, value: "open" });
  });

  it("omits ready widgets from the URL", async () => {
    const shell = document.createElement("contour-dash-shell");
    shell.setAttribute("data-url-state", "dash");
    const w = document.createElement("contour-widget-state");
    w.id = "ok";
    shell.appendChild(w);
    document.body.appendChild(shell);
    shell._writeDashState();
    expect(readUrlState().dash).toBeUndefined();
  });
});
