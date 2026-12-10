import { expect, userEvent, waitFor } from "storybook/test";
import "../dist/wc/ui-overlays.mjs";

/**
 * FAB speed dial (R37-108) — a labelled action cluster that reveals from a
 * FAB toggle. Actions: Locate, Layers, Fullscreen (consumer-wired stubs).
 * Keyboard: Escape closes and returns focus to toggle; ArrowUp/Down cycles
 * focus among actions. Click outside closes.
 */
export default {
  title: "Contour/Compositions/SpeedDial",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const ICONS = {
  locate: "#i-crosshair",
  layers: "#i-layers",
  fullscreen: "#i-maximize",
  menu: "#i-menu",
  close: "#i-x",
};

const ACTIONS = [
  { id: "locate", label: "Locate", icon: ICONS.locate },
  { id: "layers", label: "Layers", icon: ICONS.layers },
  { id: "fullscreen", label: "Fullscreen", icon: ICONS.fullscreen },
];

function createSpeedDial() {
  const wrap = document.createElement("div");
  wrap.className = "c-speed-dial";
  wrap.dataset.open = "false";
  wrap.style.setProperty("--space-md", "var(--space-md)");

  // FAB toggle button
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "c-fab c-fab--flow";
  toggle.setAttribute("aria-label", "Open actions");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "speed-dial-actions");
  toggle.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="${ICONS.menu}" /></svg>`;

  // Action cluster
  const actions = document.createElement("div");
  actions.id = "speed-dial-actions";
  actions.className = "c-speed-dial__actions";
  actions.setAttribute("role", "menu");
  actions.setAttribute("aria-orientation", "vertical");

  ACTIONS.forEach((action, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "c-speed-dial__action";
    btn.setAttribute("role", "menuitem");
    btn.setAttribute("data-action", action.id);
    btn.style.setProperty("--_delay", `${index * 60}ms`);
    btn.innerHTML = `
      <svg aria-hidden="true" viewBox="0 0 24 24"><use href="${action.icon}" /></svg>
      <span>${action.label}</span>
    `;
    // Consumer stub handlers
    btn.addEventListener("click", () => {
      console.log(`[SpeedDial] Action: ${action.label}`);
      wrap.dataset.open = "false";
      toggle.setAttribute("aria-expanded", "false");
      toggle.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="${ICONS.menu}" /></svg>`;
      toggle.focus();
    });
    actions.appendChild(btn);
  });

  wrap.appendChild(actions);
  wrap.appendChild(toggle);

  // Toggle logic
  let isOpen = false;
  const open = () => {
    isOpen = true;
    wrap.dataset.open = "true";
    toggle.setAttribute("aria-expanded", "true");
    toggle.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="${ICONS.close}" /></svg>`;
    // Focus first action
    const firstAction = actions.querySelector(".c-speed-dial__action");
    if (firstAction) firstAction.focus();
  };
  const close = (returnFocus = true) => {
    isOpen = false;
    wrap.dataset.open = "false";
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="${ICONS.menu}" /></svg>`;
    if (returnFocus) toggle.focus();
  };

  toggle.addEventListener("click", () => {
    isOpen ? close() : open();
  });

  // Keyboard navigation within actions
  actions.addEventListener("keydown", (e) => {
    const items = Array.from(actions.querySelectorAll(".c-speed-dial__action"));
    const currentIndex = items.indexOf(document.activeElement);
    if (currentIndex === -1) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = items[(currentIndex + 1) % items.length];
      next.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = items[(currentIndex - 1 + items.length) % items.length];
      prev.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1].focus();
    }
  });

  // Click outside to close
  document.addEventListener("click", (e) => {
    if (isOpen && !wrap.contains(e.target)) {
      close();
    }
  }, true); // Use capture to run before button clicks

  // Escape on toggle also closes
  toggle.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      close();
    }
  });

  return wrap;
}

export const Default = {
  render: createSpeedDial,
  play: async ({ canvasElement }) => {
    const wrap = canvasElement.querySelector(".c-speed-dial");
    const toggle = wrap.querySelector(".c-fab");
    const actions = wrap.querySelector(".c-speed-dial__actions");
    const actionButtons = Array.from(actions.querySelectorAll(".c-speed-dial__action"));

    // Initially closed
    await expect(wrap.dataset.open).toBe("false");
    await expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await expect(actions).toHaveStyle({ opacity: "0" });

    // Click toggle opens
    await userEvent.click(toggle);
    await expect(wrap.dataset.open).toBe("true");
    await expect(toggle.getAttribute("aria-expanded")).toBe("true");
    // Opacity transitions in — poll briefly for the computed value to land.
    for (let i = 0; i < 40 && getComputedStyle(actions).opacity !== "1"; i++) {
      await new Promise((r) => setTimeout(r, 25));
    }
    await expect(actions).toHaveStyle({ opacity: "1" });
    // First action focused
    await expect(document.activeElement).toBe(actionButtons[0]);

    // ArrowDown cycles focus
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(actionButtons[1]);

    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(actionButtons[2]);

    // ArrowDown wraps to first
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(actionButtons[0]);

    // ArrowUp cycles reverse
    await userEvent.keyboard("{ArrowUp}");
    await expect(document.activeElement).toBe(actionButtons[2]);

    // Escape closes and returns focus to toggle
    await userEvent.keyboard("{Escape}");
    await expect(wrap.dataset.open).toBe("false");
    await expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await expect(document.activeElement).toBe(toggle);

    // Reopen and test click outside
    await userEvent.click(toggle);
    await expect(wrap.dataset.open).toBe("true");

    // Click outside (on document body)
    await userEvent.click(document.body);
    await waitFor(() => expect(wrap.dataset.open).toBe("false"));
    await expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await expect(document.activeElement).toBe(toggle);
  },
};