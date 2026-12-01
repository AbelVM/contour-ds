/**
 * @vitest-environment jsdom
 *
 * R32-29: overlay focus return. A context menu opened from a trigger must return
 * focus to that trigger when it is dismissed with Escape (the WCAG 2.4.3 /
 * "focus not lost" contract). jsdom has no native popover, so the menu falls
 * back to its `is-open` class — the focus mechanics under test are the same.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/ui-overlays.mjs"); }

const ctx = (e) => new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 10, clientY: 10 });
const esc = (e) => new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("overlay focus return (contour-context-menu, R32-29)", () => {
  it("returns focus to the trigger when dismissed with Escape", () => {
    const opener = document.createElement("button");
    opener.id = "opener";
    opener.textContent = "Open";
    document.body.appendChild(opener);
    opener.focus();
    expect(document.activeElement).toBe(opener);

    const menu = document.createElement("contour-context-menu");
    menu.setAttribute("trigger", "#opener");
    menu.setAttribute("items", JSON.stringify(["One", "Two"]));
    document.body.appendChild(menu);

    // Open from the trigger: the menu captures the opener and focuses its first item.
    opener.dispatchEvent(ctx());
    expect(menu._ctxOpener).toBe(opener);
    expect(menu.classList.contains("is-open")).toBe(true);

    // Dismiss with Escape: focus returns to the opener.
    menu.dispatchEvent(esc());
    expect(document.activeElement).toBe(opener);
    expect(menu._ctxOpener).toBeNull();

    menu.remove();
    opener.remove();
  });

  it("returns focus to a trigger nested inside a panel (nested focus)", async () => {
    await import("../../src/js/wc/content.mjs"); // contour-panel
    const panel = document.createElement("contour-panel");
    panel.setAttribute("title", "Frame");
    const opener = document.createElement("button");
    opener.id = "nested-opener";
    opener.textContent = "Open";
    panel.appendChild(opener);
    document.body.appendChild(panel);
    opener.focus();

    const menu = document.createElement("contour-context-menu");
    menu.setAttribute("trigger", "#nested-opener");
    menu.setAttribute("items", JSON.stringify(["One"]));
    document.body.appendChild(menu);

    opener.dispatchEvent(ctx());
    expect(menu._ctxOpener).toBe(opener);
    menu.dispatchEvent(esc());
    expect(document.activeElement).toBe(opener); // focus returns to the nested trigger
    expect(panel.contains(document.activeElement)).toBe(true);

    menu.remove();
    panel.remove();
  });

  it("does not throw or lose focus when the invoker is removed while open", () => {
    const opener = document.createElement("button");
    opener.id = "gone-opener";
    document.body.appendChild(opener);
    opener.focus();

    const menu = document.createElement("contour-context-menu");
    menu.setAttribute("trigger", "#gone-opener");
    menu.setAttribute("items", JSON.stringify(["One"]));
    document.body.appendChild(menu);

    opener.dispatchEvent(ctx());
    expect(menu._ctxOpener).toBe(opener);
    opener.remove(); // invoker removed while the menu is open
    expect(() => menu.dispatchEvent(esc())).not.toThrow();
    expect(menu._ctxOpener).toBeNull();

    menu.remove();
  });
});

describe("popover canonical close (contour-popover, R34-01)", () => {
  it("emits exactly one close and releases the trigger on a native close", async () => {
    await load(); // ui-overlays.mjs
    const opener = document.createElement("button");
    opener.id = "pop-opener";
    document.body.appendChild(opener);

    const pop = document.createElement("contour-popover");
    pop.setAttribute("anchor", "#pop-opener");
    pop.setAttribute("content", "Hi");
    document.body.appendChild(pop);

    const opens = [];
    const closes = [];
    pop.addEventListener("contour:open", () => opens.push(1));
    pop.addEventListener("contour:close", () => closes.push(1));

    // Open via the native toggle transition.
    pop.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState: "open" }));
    expect(pop.classList.contains("is-open")).toBe(true);
    expect(opens).toHaveLength(1);
    expect(opener.getAttribute("aria-expanded")).toBe("true");

    // A close the component never initiated (Escape / light-dismiss / external
    // hidePopover) still runs the canonical cleanup exactly once.
    pop.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState: "closed" }));
    expect(pop.classList.contains("is-open")).toBe(false);
    expect(closes).toHaveLength(1);
    expect(opener.getAttribute("aria-expanded")).toBe("false");

    // A repeated close transition is a no-op — no double emit.
    pop.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState: "closed" }));
    expect(closes).toHaveLength(1);

    pop.remove();
    opener.remove();
  });
});

describe("overlay focus return (contour-drawer, R33-35 / R33-107)", () => {
  it("returns focus to the previously focused element when closed", async () => {
    await import("../../src/js/wc/feedback.mjs");
    const opener = document.createElement("button");
    opener.id = "opener";
    opener.textContent = "Open";
    document.body.appendChild(opener);
    opener.focus();
    expect(document.activeElement).toBe(opener);

    const drawer = document.createElement("contour-drawer");
    drawer.setAttribute("title", "Panel");
    document.body.appendChild(drawer);

    drawer.show();
    expect(drawer._drawerLastFocus).toBe(opener);
    expect(drawer.classList.contains("is-open")).toBe(true);

    drawer.close();
    expect(document.activeElement).toBe(opener);

    drawer.remove();
    opener.remove();
  });
});

describe("overlay focus return (contour-sheet, R33-35 / R33-107)", () => {
  it("returns focus to the previously focused element when closed", async () => {
    await import("../../src/js/wc/feedback.mjs");
    const opener = document.createElement("button");
    opener.id = "opener";
    opener.textContent = "Open";
    document.body.appendChild(opener);
    opener.focus();
    expect(document.activeElement).toBe(opener);

    const sheet = document.createElement("contour-sheet");
    sheet.setAttribute("title", "Sheet");
    document.body.appendChild(sheet);

    sheet.show();
    expect(sheet._sheetLastFocus).toBe(opener);

    sheet.close();
    expect(document.activeElement).toBe(opener);

    sheet.remove();
    opener.remove();
  });
});

describe("toast action (contour-toast, R33-99)", () => {
  it("emits contour:toast-action and dismisses when the action is clicked", async () => {
    await import("../../src/js/wc/feedback.mjs");
    const toast = document.createElement("contour-toast");
    toast.setAttribute("message", "Deleted");
    toast.setAttribute("action", "Undo");
    toast.setAttribute("duration", "4000");
    document.body.appendChild(toast);

    const actions = [];
    toast.addEventListener("contour:toast-action", (e) => actions.push(e.detail));

    const btn = toast.querySelector(".c-toast__action");
    expect(btn).toBeTruthy();
    expect(btn.textContent).toBe("Undo");

    // R33-100: auto-dismiss progress bar is present and armed with the duration.
    const prog = toast.querySelector(".c-toast__progress");
    expect(prog).toBeTruthy();
    expect(toast.style.getPropertyValue("--toast-ms")).toBe("4000ms");

    btn.click();
    expect(actions).toHaveLength(1);
    expect(actions[0]).toEqual({ action: "Undo" });
    expect(toast.hasAttribute("hidden")).toBe(true);

    toast.remove();
  });
});

describe("empty-state brand mark (contour-empty, R33-120)", () => {
  it("defaults to the i-mark glyph when no icon or illustration is given", async () => {
    await import("../../src/js/wc/feedback.mjs");
    const el = document.createElement("contour-empty");
    el.setAttribute("title", "No data yet");
    document.body.appendChild(el);
    const ic = el.querySelector(".c-empty__icon");
    expect(ic).toBeTruthy();
    expect(ic.innerHTML).toContain("#i-mark");
    el.remove();
  });

  it("uses an explicit icon over the brand mark", async () => {
    await import("../../src/js/wc/feedback.mjs");
    const el = document.createElement("contour-empty");
    el.setAttribute("icon", "i-alert");
    document.body.appendChild(el);
    const ic = el.querySelector(".c-empty__icon");
    expect(ic.innerHTML).toContain("#i-alert");
    el.remove();
  });
});