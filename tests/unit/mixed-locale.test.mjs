/**
 * @vitest-environment jsdom
 *
 * R34-157: mixed-locale / mixed-script layout fixtures.
 *   A dashboard is rarely one language: a long German label beside a short
 *   numeric KPI, an Arabic RTL label, a CJK coordinate. These fixtures mount
 *   the value-bearing kpi with long/short/RTL/CJK/Arabic/numeric labels and
 *   assert each renders its label and value without throwing and without
 *   dropping either — the content a layout must not clip. (jsdom lays out
 *   nothing, so overflow is measured by the browser locale-rtl/release-matrix
 *   gates; this is the render-side fixture that proves the content survives.)
 */
import { describe, it, expect, beforeEach } from "vitest";
import "../../src/js/wc/data-readout.mjs"; // contour-kpi

const mount = (attrs = {}) => {
  const el = document.createElement("contour-kpi");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

const LABELS = {
  long: "Geschätzte durchschnittliche Reisezeit im Berufsverkehr",
  short: "ETA",
  rtl: "الوقت المقدر للوصول",
  cjk: "预计到达时间",
  numeric: "1 234 567,89",
  arabicNum: "١٢٣٤٥٦٧٨٩",
};

beforeEach(() => { document.body.innerHTML = ""; });

describe("mixed-script labels render (R34-157)", () => {
  for (const [name, text] of Object.entries(LABELS)) {
    it(`contour-kpi renders a ${name} label and its value`, () => {
      const el = mount({ label: text, value: "42" });
      expect(el.textContent).toContain(text);
      expect(el.textContent).toContain("42");
    });
  }
});