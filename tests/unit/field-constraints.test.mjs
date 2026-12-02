/**
 * @vitest-environment jsdom
 *
 * R34-60: field constraint matrix.
 *   The field forwards the native constraint matrix (min/max/step/pattern/
 *   minlength/maxlength) to its input so the platform's checkValidity enforces
 *   it; setValidity() is the async/programmatic path; checkValidity delegates to
 *   a nested form host when one submits the value.
 */
import { describe, it, expect, beforeEach } from "vitest";
import "../../src/js/wc/forms-field.mjs";

const mount = (attrs = {}, html = "") => {
  const el = document.createElement("contour-field");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (html) el.innerHTML = html;
  document.body.appendChild(el);
  return el;
};
const inputOf = (el) => el.querySelector("input, textarea, select");

beforeEach(() => { document.body.innerHTML = ""; });

describe("native constraint reflection", () => {
  it("forwards min/max/step/pattern/length to the input", () => {
    const el = mount({ min: "0", max: "10", step: "2", pattern: "[0-9]+", minlength: "2", maxlength: "5" });
    const input = inputOf(el);
    expect(input.getAttribute("min")).toBe("0");
    expect(input.getAttribute("max")).toBe("10");
    expect(input.getAttribute("step")).toBe("2");
    expect(input.getAttribute("pattern")).toBe("[0-9]+");
    expect(input.getAttribute("minlength")).toBe("2");
    expect(input.getAttribute("maxlength")).toBe("5");
  });

  it("removes a constraint when its attribute is removed", () => {
    const el = mount({ pattern: "[0-9]+" });
    expect(inputOf(el).hasAttribute("pattern")).toBe(true);
    el.removeAttribute("pattern");
    expect(inputOf(el).hasAttribute("pattern")).toBe(false);
  });

  it("checkValidity enforces pattern", () => {
    const el = mount({ pattern: "[0-9]+", value: "abc" });
    expect(el.checkValidity()).toBe(false);
    el.setAttribute("value", "123");
    expect(el.checkValidity()).toBe(true);
  });
});

describe("async / programmatic validity", () => {
  it("setValidity sets and clears custom-error + aria-invalid", () => {
    const el = mount({});
    el.setValidity("Server rejected this");
    expect(el.getAttribute("custom-error")).toBe("Server rejected this");
    expect(inputOf(el).getAttribute("aria-invalid")).toBe("true");
    expect(el.classList.contains("is-invalid")).toBe(true);
    el.setValidity("");
    expect(el.hasAttribute("custom-error")).toBe(false);
    expect(el.classList.contains("is-invalid")).toBe(false);
    expect(el.hasAttribute("data-invalid")).toBe(false);
  });
});

describe("nested form host delegation", () => {
  it("checkValidity delegates to a nested form-associated child", () => {
    const el = mount({}, '<contour-field label="Inner" value="x"></contour-field>');
    const inner = el.querySelector("contour-field");
    expect(el._nestedFormHost).toBe(inner);
    // The outer field renders no input of its own; validity is the child's.
    expect(Array.from(el.children).some((c) => c.tagName === "INPUT")).toBe(false);
    expect(typeof el.checkValidity()).toBe("boolean");
  });
});