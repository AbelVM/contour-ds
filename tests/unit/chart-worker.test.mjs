/**
 * @vitest-environment jsdom
 *
 * R37-074: worker-based chart data aggregation tests.
 * - Pure binning helper correctness (peak preservation)
 * - Fallback when Worker undefined (renders via sync path)
 * - Threshold behaviour (small data never touches worker)
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { binPeakPreserving } from "../../src/js/wc/data-chart.mjs";

describe("chart worker aggregation (R37-074)", () => {
  describe("binPeakPreserving pure helper", () => {
    it("returns copy untouched when input fits in bucket count", () => {
      const input = [1, 2, 3, 4, 5];
      const out = binPeakPreserving(input, 10);
      expect(out).toEqual(input);
      expect(out).not.toBe(input);
    });

    it("preserves endpoints", () => {
      const input = Array.from({ length: 5000 }, (_, i) => Math.sin(i / 50));
      const out = binPeakPreserving(input, 1000);
      expect(out[0]).toBe(input[0]);
      expect(out[out.length - 1]).toBe(input[input.length - 1]);
    });

    it("preserves a one-sample spike and trough (peak preservation)", () => {
      const input = Array.from({ length: 5000 }, (_, i) => Math.sin(i / 50));
      input[1234] = -999; // trough
      input[2500] = 999;  // spike
      const out = binPeakPreserving(input, 1000);
      expect(out).toContain(999);
      expect(out).toContain(-999);
      expect(Math.max(...out)).toBe(999);
      expect(Math.min(...out)).toBe(-999);
    });

    it("preserves input order (indices ascending)", () => {
      const input = Array.from({ length: 2000 }, (_, i) => (i % 7 === 0 ? 100 : i % 13 === 0 ? -100 : 0));
      const out = binPeakPreserving(input, 500);
      let cursor = -1;
      for (const v of out) {
        let found = -1;
        for (let i = cursor + 1; i < input.length; i++) {
          if (input[i] === v) { found = i; break; }
        }
        expect(found).toBeGreaterThan(cursor);
        cursor = found;
      }
      expect(out.length).toBeLessThanOrEqual(500);
    });

    it("handles tiny bucket count with stride fallback", () => {
      const input = Array.from({ length: 100 }, (_, i) => i);
      const out = binPeakPreserving(input, 3);
      expect(out.length).toBeLessThanOrEqual(4);
      expect(out[0]).toBe(0);
      expect(out[out.length - 1]).toBe(99);
    });

    it("returns empty array for non-array input", () => {
      expect(binPeakPreserving(null, 100)).toEqual([]);
      expect(binPeakPreserving(undefined, 100)).toEqual([]);
      expect(binPeakPreserving("not an array", 100)).toEqual([]);
    });
  });

  describe("Worker fallback and threshold behaviour", () => {
    let OriginalWorker;
    let workerConstructorCalls;

    beforeEach(async () => {
      document.body.innerHTML = "";
      OriginalWorker = globalThis.Worker;
      workerConstructorCalls = 0;
      await import("../../src/js/wc/data-chart.mjs");
    });

    afterEach(() => {
      globalThis.Worker = OriginalWorker;
      document.body.innerHTML = "";
    });

    const mountChart = (attrs = {}) => {
      const el = document.createElement("contour-chart");
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      document.body.appendChild(el);
      return el;
    };

    const series50k = JSON.stringify([{
      label: "Large Series",
      type: "line",
      values: Array.from({ length: 50000 }, (_, i) => Math.sin(i / 100) * 100 + (i === 12345 ? 9999 : 0)) // spike at 12345
    }]);

    it("renders via sync path when Worker is undefined (fallback)", async () => {
      globalThis.Worker = undefined;
      const el = mountChart({ series: series50k });
      // Should render without error (sync decimation path)
      await new Promise(r => requestAnimationFrame(r));
      const plot = el.querySelector(".c-chart__plot");
      expect(plot).toBeTruthy();
      const svg = plot.querySelector("svg");
      expect(svg).toBeTruthy();
      const path = svg.querySelector(".c-chart__line");
      expect(path).toBeTruthy();
      expect(path.getAttribute("d")).toBeTruthy();
      el.remove();
    });

    it("renders via sync path when Worker constructor throws (CSP/blob failure)", async () => {
      globalThis.Worker = class {
        constructor() { throw new Error("CSP blocked"); }
      };
      const el = mountChart({ series: series50k });
      await new Promise(r => requestAnimationFrame(r));
      const plot = el.querySelector(".c-chart__plot");
      expect(plot).toBeTruthy();
      const svg = plot.querySelector("svg");
      expect(svg).toBeTruthy();
      const path = svg.querySelector(".c-chart__line");
      expect(path).toBeTruthy();
      el.remove();
    });

    it("does not instantiate Worker for small datasets (< 20000 points)", async () => {
      let workerInstantiated = false;
      globalThis.Worker = class {
        constructor() {
          workerInstantiated = true;
          this.onmessage = null;
          this.onerror = null;
          this.postMessage = () => {};
          this.terminate = () => {};
        }
      };
      const smallSeries = JSON.stringify([{
        label: "Small Series",
        type: "line",
        values: Array.from({ length: 10000 }, (_, i) => Math.sin(i / 100))
      }]);
      const el = mountChart({ series: smallSeries });
      await new Promise(r => requestAnimationFrame(r));
      expect(workerInstantiated).toBe(false);
      el.remove();
    });

    it("instantiates Worker for large datasets (> 20000 points)", async () => {
      let workerInstantiated = false;
      let postMessageCalled = false;
      globalThis.Worker = class {
        constructor() {
          workerInstantiated = true;
          this.onmessage = null;
          this.onerror = null;
          this.postMessage = (data) => {
            postMessageCalled = true;
            // Simulate worker response
            setTimeout(() => {
              if (this.onmessage) {
                this.onmessage({ data: {
                  series: data.series.map(s => ({
                    values: s.values.slice(0, 1000), // truncated
                    decimated: true,
                    originalLength: s.values.length
                  }))
                }});
              }
            }, 0);
          };
          this.terminate = () => {};
        }
      };
      const el = mountChart({ series: series50k });
      await new Promise(r => requestAnimationFrame(r));
      expect(workerInstantiated).toBe(true);
      expect(postMessageCalled).toBe(true);
      el.remove();
    });

    it("only triggers worker once per dataset fingerprint (no render loops)", async () => {
      let workerCallCount = 0;
      globalThis.Worker = class {
        constructor() {
          workerCallCount++;
          this.onmessage = null;
          this.onerror = null;
          this.postMessage = (data) => {
            setTimeout(() => {
              if (this.onmessage) {
                this.onmessage({ data: {
                  series: data.series.map(s => ({
                    values: s.values.slice(0, 1000),
                    decimated: true,
                    originalLength: s.values.length
                  }))
                }});
              }
            }, 0);
          };
          this.terminate = () => {};
        }
      };
      const el = mountChart({ series: series50k });
      await new Promise(r => requestAnimationFrame(r));
      // Trigger re-render by setting same series again
      el.setAttribute("series", series50k);
      await new Promise(r => requestAnimationFrame(r));
      await new Promise(r => requestAnimationFrame(r));
      // Worker should only be instantiated once
      expect(workerCallCount).toBe(1);
      el.remove();
    });

    it("re-triggers worker when dataset changes (different fingerprint)", async () => {
      let postMessageCallCount = 0;
      let workerInstance = null;
      globalThis.Worker = class {
        constructor() {
          workerInstance = this;
          this.onmessage = null;
          this.onerror = null;
          this.postMessage = (data) => {
            postMessageCallCount++;
            setTimeout(() => {
              if (this.onmessage) {
                this.onmessage({ data: {
                  series: data.series.map(s => ({
                    values: s.values.slice(0, 1000),
                    decimated: true,
                    originalLength: s.values.length
                  }))
                }});
              }
            }, 0);
          };
          this.terminate = () => {};
        }
      };
      const seriesA = JSON.stringify([{
        label: "Series A",
        type: "line",
        values: Array.from({ length: 50000 }, (_, i) => Math.sin(i / 100))
      }]);
      const seriesB = JSON.stringify([{
        label: "Series B",
        type: "line",
        values: Array.from({ length: 50000 }, (_, i) => Math.cos(i / 100))
      }]);
      const el = mountChart({ series: seriesA });
      await new Promise(r => requestAnimationFrame(r));
      await new Promise(r => requestAnimationFrame(r));
      expect(postMessageCallCount).toBe(1);
      el.setAttribute("series", seriesB);
      await new Promise(r => requestAnimationFrame(r));
      await new Promise(r => requestAnimationFrame(r));
      // Worker should be reused but postMessage called again for new dataset
      expect(postMessageCallCount).toBe(2);
      el.remove();
    });
  });
});