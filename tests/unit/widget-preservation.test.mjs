/**
 * @vitest-environment jsdom
 *
 * R34-148 / R34-149 / R34-150: the host-lifecycle contracts a component (and an
 * authored third-party widget embedded in one) depends on.
 *
 *   - R34-150: keepNode() preserves a generated node's identity across a
 *     re-render, so a third-party widget's own state (a drawn canvas, a media
 *     currentTime, a library's internal handle) survives; a node that is NOT
 *     kept is replaced on the next render.
 *   - R34-149: a host listener added by enhance() is owned by the host and
 *     removed on disconnect, so it does not survive a detach (no leak, no
 *     double-fire after reconnect).
 *   - R34-148: onDispose() teardown runs on disconnect exactly once per mount,
 *     so a component can free a blob URL / observer / timer it started.
 */
import { describe, it, expect } from "vitest";

const tag = (p) => `contour-demo-${p}-${Math.random().toString(36).slice(2)}`;

describe("R34-150 keepNode preserves third-party widget identity", () => {
  it("keeps a registered node alive across re-render; replaces an unkept one", async () => {
    const mod = await import("../../src/js/wc/core.mjs");
    class Demo extends mod.ContourBase {
      static get observed() { return ["label"]; }
      render() {
        if (!this._widget) {
          const w = document.createElement("div");
          w.className = "c-demo__widget";
          this._widget = this.keepNode(w);
        }
        this._widget.textContent = "w:" + (this.getAttribute("label") || "");
        this.appendChild(this._widget);
        // An ordinary generated node: not kept, so the next render replaces it.
        const tmp = document.createElement("span");
        tmp.className = "c-demo__tmp";
        this.appendChild(tmp);
      }
    }
    const t = tag("keep");
    customElements.define(t, Demo);
    const el = document.createElement(t);
    el.setAttribute("label", "a");
    document.body.appendChild(el);

    const widget1 = el.querySelector(".c-demo__widget");
    const tmp1 = el.querySelector(".c-demo__tmp");
    expect(widget1).toBeTruthy();
    // The "third party" stashes state on its own node.
    widget1._thirdPartyHandle = 42;

    el.setAttribute("label", "b");

    const widget2 = el.querySelector(".c-demo__widget");
    const tmp2 = el.querySelector(".c-demo__tmp");
    expect(widget2).toBe(widget1); // identity preserved
    expect(widget2._thirdPartyHandle).toBe(42); // state survived
    expect(widget2.textContent).toBe("w:b"); // and re-rendered
    expect(tmp2).not.toBe(tmp1); // unkept node was replaced
    el.remove();
  });
});

describe("R34-149 host listener ownership", () => {
  it("removes an enhance()-added host listener on disconnect", async () => {
    const mod = await import("../../src/js/wc/core.mjs");
    class Demo extends mod.ContourBase {
      static get observed() { return ["label"]; }
      enhance() {
        this.addEventListener("contour:poke", () => { this._poked = true; });
      }
      render() { this.textContent = this.getAttribute("label") || ""; }
    }
    const t = tag("listen");
    customElements.define(t, Demo);
    const el = document.createElement(t);
    document.body.appendChild(el);

    el.dispatchEvent(new CustomEvent("contour:poke"));
    expect(el._poked).toBe(true); // listener is live while connected

    el._poked = false;
    el.remove(); // disconnect drops the host listener
    el.dispatchEvent(new CustomEvent("contour:poke"));
    expect(el._poked).toBe(false); // removed: a detached host does not fire

    document.body.appendChild(el); // reconnect re-wires via enhance()
    el.dispatchEvent(new CustomEvent("contour:poke"));
    expect(el._poked).toBe(true);
    el.remove();
  });
});

describe("R34-148 onDispose resource teardown", () => {
  it("runs a registered disposer once per mount, freeing the resource", async () => {
    const mod = await import("../../src/js/wc/core.mjs");
    class Demo extends mod.ContourBase {
      static get observed() { return ["label"]; }
      enhance() {
        // One disposer per mount (not per re-render): enhance() runs on every
        // render, so guard the registration and reset on disconnect.
        if (!this._wiredRelease) {
          this._wiredRelease = true;
          this._resource = { alive: true };
          mod.onDispose(this, () => { this._resource.alive = false; this._releases = (this._releases || 0) + 1; });
        }
        this.addEventListener("contour:poke", () => {});
      }
      disconnectedCallback() { this._wiredRelease = false; super.disconnectedCallback(); }
      render() { this.textContent = this.getAttribute("label") || ""; }
    }
    const t = tag("dispose");
    customElements.define(t, Demo);
    const el = document.createElement(t);
    document.body.appendChild(el);
    el.setAttribute("label", "x"); // extra render must not stack disposers
    el.setAttribute("label", "y");
    expect(el._releases || 0).toBe(0);

    el.remove(); // disconnect frees the resource exactly once
    expect(el._resource.alive).toBe(false);
    expect(el._releases).toBe(1);

    document.body.appendChild(el); // reconnect: a fresh resource, fresh disposer
    expect(el._resource.alive).toBe(true);
    el.remove();
    expect(el._releases).toBe(2);
  });
});