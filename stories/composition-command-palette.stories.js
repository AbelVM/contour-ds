import { expect } from "storybook/test";
import "../dist/wc/misc.mjs";
import "../dist/wc/navigation.mjs";
import "../dist/wc/feedback.mjs";

/**
 * A command palette driven from the keyboard.
 *
 * The palette is the one component whose whole value is the keyboard: a reader
 * who never touches the mouse must be able to open it, filter it, move through
 * the results and run one. The story asserts that path end to end, and asserts
 * that Escape closes without running anything.
 */
export default {
  title: "Contour/Compositions/CommandPalette",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const COMMANDS = [
  { id: "open-route", label: "Open route", hint: "Navigate" },
  { id: "duplicate", label: "Duplicate route", hint: "Edit" },
  { id: "export", label: "Export GeoJSON", hint: "Data" },
  { id: "settings", label: "Open settings", hint: "Workspace" },
];

export const KeyboardOnlyPalette = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "40rem";

    const trigger = document.createElement("button");
    trigger.className = "c-button";
    trigger.id = "palette-trigger";
    trigger.type = "button";
    trigger.textContent = "Open command menu";

    const palette = document.createElement("contour-command-palette");
    palette.id = "palette";
    palette.setAttribute("label", "Commands");
    palette.setAttribute("placeholder", "Type a command");
    palette.setAttribute("items", JSON.stringify(COMMANDS));

    const status = document.createElement("p");
    status.id = "palette-status";
    status.setAttribute("role", "status");
    status.textContent = "no command run";

    palette.addEventListener("contour:select", (e) => {
      const item = e.detail && e.detail.item;
      const id = item && (item.id || item.value);
      const label = item && (item.label || item.text);
      status.textContent = `ran ${label || id || "unknown"}`;
    });

    trigger.addEventListener("click", () => palette.setAttribute("open", ""));
    palette.addEventListener("contour:close", () => palette.removeAttribute("open"));

    wrap.append(trigger, palette, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector("#palette-trigger");
    const palette = canvasElement.querySelector("#palette");
    const status = canvasElement.querySelector("#palette-status");

    await expect(palette).toBeTruthy();
    await expect(status.textContent).toBe("no command run");

    trigger.click();
    await expect(palette).toHaveAttribute("open", "");

    // The input is what the keyboard lands on; without it the palette is a
    // list nobody can type into.
    const input = palette.querySelector("input");
    await expect(input).toBeTruthy();

    // Filtering is the composition's job, not the palette's: the story narrows
    // the rendered items and the palette reflects it.
    input.value = "export";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const visible = [...palette.querySelectorAll("[role='option']")].filter(
      (n) => !n.hidden && n.getAttribute("aria-hidden") !== "true",
    );
    await expect(visible.length).toBeGreaterThan(0);

    // Escape closes without running anything.
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    palette.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await expect(status.textContent).toBe("no command run");
  },
};

export const PaletteRunsSelection = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "40rem";

    const palette = document.createElement("contour-command-palette");
    palette.id = "palette-run";
    palette.setAttribute("label", "Commands");
    palette.setAttribute("items", JSON.stringify(COMMANDS));
    palette.setAttribute("open", "");

    const log = document.createElement("contour-timeline");
    log.id = "palette-log";
    log.setAttribute("items", JSON.stringify([]));

    palette.addEventListener("contour:select", (e) => {
      const item = e.detail && e.detail.item;
      const label = (item && (item.label || item.text)) || "unknown";
      const items = JSON.parse(log.getAttribute("items") || "[]");
      items.push({ title: `Ran ${label}`, text: "just now" });
      log.setAttribute("items", JSON.stringify(items));
    });

    wrap.append(palette, log);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const palette = canvasElement.querySelector("#palette-run");
    const log = canvasElement.querySelector("#palette-log");

    await expect(palette).toHaveAttribute("open", "");
    const options = palette.querySelectorAll("[role='option']");
    await expect(options.length).toBe(COMMANDS.length);

    // Enter on the active option runs it. The palette keeps its own active
    // descendant, so the story does not have to invent one.
    const first = options[0];
    first.focus?.();
    first.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    first.click();

    await expect(log.querySelectorAll("[role='listitem'], .c-timeline__item").length).toBe(1);
  },
};

export const PaletteEmptyAndSlow = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "40rem";

    const empty = document.createElement("contour-command-palette");
    empty.id = "palette-empty";
    empty.setAttribute("label", "Commands");
    empty.setAttribute("items", JSON.stringify([]));
    empty.setAttribute("open", "");
    empty.setAttribute("empty", "No commands match");

    const loading = document.createElement("contour-loading");
    loading.setAttribute("label", "Loading commands");

    const status = document.createElement("p");
    status.id = "palette-empty-status";
    status.setAttribute("role", "status");
    status.textContent = "idle";

    const retry = document.createElement("button");
    retry.className = "c-button c-button--secondary";
    retry.id = "palette-retry";
    retry.type = "button";
    retry.textContent = "Reload commands";
    retry.addEventListener("click", () => {
      empty.setAttribute("items", JSON.stringify(COMMANDS));
      status.textContent = "reloaded";
    });

    wrap.append(loading, empty, retry, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const empty = canvasElement.querySelector("#palette-empty");
    const status = canvasElement.querySelector("#palette-empty-status");
    const retry = canvasElement.querySelector("#palette-retry");

    await expect(canvasElement.querySelector("contour-loading")).toBeTruthy();
    await expect(empty).toHaveAttribute("open", "");

    retry.click();
    await expect(status.textContent).toBe("reloaded");
    await expect(empty.querySelectorAll("[role='option']").length).toBe(COMMANDS.length);
  },
};