/**
 * @vitest-environment jsdom
 *
 * R34-46: the executable property-descriptor model. `normalizeProperty` /
 * `propertyDescriptor` resolve every field with a default, and the runtime
 * install honours the non-default flags (reflect:false, null:"preserve",
 * collection:"mutate", controlled). These are the semantics a framework wrapper
 * or generated declaration must agree with.
 */
import { describe, it, expect, beforeAll } from "vitest";
import {
  ContourBase,
  define,
  normalizeProperty,
  propertyDescriptor,
  propertyTypeOf,
  PROPERTY_FIELDS,
} from "../../src/js/wc/core.mjs";

class ContourPropProbe extends ContourBase {
  static get observed() { return ["a", "b", "c", "d"]; }
  static get properties() {
    return {
      a: { attribute: "a", reflect: false }, // internal store, never reflected
      b: { attribute: "b", null: "preserve" }, // null keeps the previous value
      c: { attribute: "c" }, // default: null clears
      d: { attribute: "d", type: Boolean, controlled: true }, // controlled flag
    };
  }
  render() { /* probe: no DOM needed */ }
}

beforeAll(() => { define("contour-prop-probe", ContourPropProbe); });

const mount = () => {
  const el = document.createElement("contour-prop-probe");
  document.body.appendChild(el); // connectedCallback installs the accessors
  return el;
};

describe("property descriptor model (R34-46)", () => {
  it("normalizeProperty fills every field with a default", () => {
    const d = normalizeProperty("value", { type: Boolean });
    expect(d).toEqual({
      name: "value",
      attribute: "value",
      type: Boolean,
      reflect: true,
      controlled: false,
      null: "clear",
      collection: "none",
      json: false,
    });
  });

  it("propertyDescriptor is compact, JSON-safe and complete", () => {
    const rec = propertyDescriptor("items", { type: Object });
    // The six behavioural fields are always present; `name` is the map key and
    // `attribute` is omitted when it equals the name.
    for (const f of ["type", "reflect", "controlled", "null", "collection", "json"]) expect(rec).toHaveProperty(f);
    expect(rec).not.toHaveProperty("name");
    expect(rec).not.toHaveProperty("attribute"); // "items" === name
    expect(rec.type).toBe("string"); // Object is not a sentinel → string
    expect(rec.json).toBe(false);
    expect(propertyTypeOf(Boolean)).toBe("boolean");
    expect(propertyTypeOf(Number)).toBe("number");
    // A differing attribute is carried explicitly.
    expect(propertyDescriptor("pageSize", { attribute: "page-size", type: Number })).toHaveProperty("attribute", "page-size");
  });

  it("json:true (no type) maps to collection 'copy'", () => {
    const rec = propertyDescriptor("rows", { json: true });
    expect(rec.json).toBe(true);
    expect(rec.collection).toBe("copy");
    expect(rec.type).toBe("string");
  });
});

describe("runtime honours the descriptor flags (R34-46)", () => {
  it("reflect:false stores internally and never writes the attribute", () => {
    const el = mount();
    el.a = "hello";
    expect(el.a).toBe("hello");
    expect(el.hasAttribute("a")).toBe(false);
    el.remove();
  });

  it("null:'preserve' keeps the previous value; the default clears", () => {
    const el = mount();
    el.b = "keep";
    el.b = null;
    expect(el.b).toBe("keep");
    expect(el.getAttribute("b")).toBe("keep");

    el.c = "gone";
    el.c = null;
    expect(el.c).toBeNull();
    expect(el.hasAttribute("c")).toBe(false);
    el.remove();
  });

  it("controlled is published as metadata (no runtime surprise)", () => {
    const rec = propertyDescriptor("d", { type: Boolean, controlled: true });
    expect(rec.controlled).toBe(true);
    expect(rec.type).toBe("boolean");
  });
});