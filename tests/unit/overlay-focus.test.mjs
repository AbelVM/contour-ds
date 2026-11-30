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
});