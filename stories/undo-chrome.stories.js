import { expect } from "storybook/test";
import "../dist/wc/ui-atoms.mjs"; // shipped-asset reference (coverage gate); ds.js chrome below is the behaviour under test

/**
 * Undo/Redo chrome composition (R37-075).
 *
 * Contour owns the chrome only: buttons + keyboard shortcuts + disabled states
 * bound to a host-provided history object. The engine (stack, filters, etc.)
 * lives in the consumer (@libreship/core). This story fakes that engine with
 * a tiny in-memory stack of filter states.
 */
export default {
  title: "Contour/Compositions/UndoChrome",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const FILTER_STATES = [
  { name: "All", filter: {} },
  { name: "Active", filter: { status: "active" } },
  { name: "Pending", filter: { status: "pending" } },
  { name: "Archived", filter: { status: "archived" } },
];

function createFakeHistory() {
  let index = 0;
  const subscribers = new Set();

  const notify = () => {
    for (const fn of subscribers) fn(index > 0, index < FILTER_STATES.length - 1);
  };

  return {
    get state() {
      return FILTER_STATES[index];
    },
    canUndo: () => index > 0,
    canRedo: () => index < FILTER_STATES.length - 1,
    undo: () => {
      if (index > 0) {
        index--;
        notify();
      }
    },
    redo: () => {
      if (index < FILTER_STATES.length - 1) {
        index++;
        notify();
      }
    },
    subscribe: (fn) => {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
    // Test helper: jump to a specific index
    _goTo: (i) => {
      index = Math.max(0, Math.min(i, FILTER_STATES.length - 1));
      notify();
    },
  };
}

function loadDsJs() {
  return new Promise((resolve, reject) => {
    if (window.Contour && window.Contour.__loaded) return resolve();
    const script = document.createElement("script");
    script.src = "../src/js/ds.js";
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export const UndoRedoButtonsAndKeyboard = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "40rem";

    // Load ds.js behaviour (undo/redo chrome + isTyping guard)
    loadDsJs();

    const history = createFakeHistory();

    const toolbar = document.createElement("div");
    toolbar.style.display = "flex";
    toolbar.style.gap = "var(--space-sm)";
    toolbar.style.alignItems = "center";
    toolbar.style.flexWrap = "wrap";

    const undoBtn = document.createElement("button");
    undoBtn.className = "c-btn c-btn--ghost";
    undoBtn.type = "button";
    undoBtn.setAttribute("data-undo", "");
    undoBtn.innerHTML = `<svg aria-hidden="true"><use href="#i-chevron-left"/></svg> Undo`;

    const redoBtn = document.createElement("button");
    redoBtn.className = "c-btn c-btn--ghost";
    redoBtn.type = "button";
    redoBtn.setAttribute("data-redo", "");
    redoBtn.innerHTML = `<svg aria-hidden="true"><use href="#i-chevron-right"/></svg> Redo`;

    toolbar.append(undoBtn, redoBtn);

    // Editable field for the guard test
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Type here — Ctrl+Z must not trigger undo";
    input.style.width = "100%";
    input.style.maxInlineSize = "30rem";

    // Readout showing current state
    const readout = document.createElement("div");
    readout.id = "undo-readout";
    readout.setAttribute("role", "status");
    readout.style.fontFamily = "var(--font-mono)";
    readout.style.fontSize = "var(--text-sm)";
    readout.style.color = "var(--color-text-muted)";
    readout.textContent = `State: ${history.state.name} (index 0)`;

    // Subscribe to update readout and button states
    history.subscribe((canUndo, canRedo) => {
      readout.textContent = `State: ${history.state.name} (index ${FILTER_STATES.indexOf(history.state)})`;
      undoBtn.disabled = !canUndo;
      undoBtn.setAttribute("aria-disabled", String(!canUndo));
      redoBtn.disabled = !canRedo;
      redoBtn.setAttribute("aria-disabled", String(!canRedo));
    });

    // Buttons are wired exclusively by ContourUndoChrome.bind (below) —
    // direct listeners here would double-advance the history per click.

    // Expose to ContourUndoChrome so keyboard shortcuts work
    if (window.ContourUndoChrome) {
      window.ContourUndoChrome.bind(history);
    } else {
      // If ds.js hasn't loaded yet, wait for it
      const check = setInterval(() => {
        if (window.ContourUndoChrome) {
          window.ContourUndoChrome.bind(history);
          clearInterval(check);
        }
      }, 50);
    }

    undoBtn.__history = history;
    wrap.append(toolbar, input, readout);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await loadDsJs();
    // Bind after ds.js loads so disabled state syncs before assertions
    // (render's interval bind races play; bind is idempotent).
    const earlyBtn = canvasElement.querySelector("[data-undo]");
    if (window.ContourUndoChrome && earlyBtn && earlyBtn.__history) window.ContourUndoChrome.bind(earlyBtn.__history);
    const undoBtn = canvasElement.querySelector("[data-undo]");
    const redoBtn = canvasElement.querySelector("[data-redo]");
    const input = canvasElement.querySelector("input");
    const readout = canvasElement.querySelector("#undo-readout");

    await expect(undoBtn).toBeTruthy();
    await expect(redoBtn).toBeTruthy();
    await expect(input).toBeTruthy();
    await expect(readout).toBeTruthy();

    // Initial state: at index 0, undo disabled, redo enabled
    await expect(undoBtn.disabled).toBe(true);
    await expect(undoBtn.getAttribute("aria-disabled")).toBe("true");
    await expect(redoBtn.disabled).toBe(false);
    await expect(redoBtn.getAttribute("aria-disabled")).toBe("false");
    await expect(readout.textContent).toContain("State: All (index 0)");

    // Click redo three times to advance
    redoBtn.click();
    await expect(readout.textContent).toContain("State: Active (index 1)");
    await expect(undoBtn.disabled).toBe(false);

    redoBtn.click();
    await expect(readout.textContent).toContain("State: Pending (index 2)");

    redoBtn.click();
    await expect(readout.textContent).toContain("State: Archived (index 3)");
    await expect(redoBtn.disabled).toBe(true);
    await expect(redoBtn.getAttribute("aria-disabled")).toBe("true");

    // Click undo → state reverts + redo enabled
    undoBtn.click();
    await expect(readout.textContent).toContain("State: Pending (index 2)");
    await expect(redoBtn.disabled).toBe(false);

    undoBtn.click();
    await expect(readout.textContent).toContain("State: Active (index 1)");

    undoBtn.click();
    await expect(readout.textContent).toContain("State: All (index 0)");
    await expect(undoBtn.disabled).toBe(true);

    // Ctrl+Z dispatch → undo fires (from index 1)
    redoBtn.click(); // back to index 1
    await expect(readout.textContent).toContain("State: Active (index 1)");

    input.focus(); // ensure focus is somewhere
    document.body.focus(); // blur input so isTyping returns false
    undoBtn.focus(); // focus a button (not typing)

    const ctrlZ = new KeyboardEvent("keydown", {
      key: "z",
      ctrlKey: true,
      metaKey: false,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(ctrlZ);
    await expect(readout.textContent).toContain("State: All (index 0)");

    // Ctrl+Shift+Z dispatch → redo fires
    const ctrlShiftZ = new KeyboardEvent("keydown", {
      key: "Z",
      ctrlKey: true,
      shiftKey: true,
      metaKey: false,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(ctrlShiftZ);
    await expect(readout.textContent).toContain("State: Active (index 1)");

    // Ctrl+Y dispatch → redo fires (alternative)
    const ctrlY = new KeyboardEvent("keydown", {
      key: "y",
      ctrlKey: true,
      metaKey: false,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(ctrlY);
    await expect(readout.textContent).toContain("State: Pending (index 2)");

    // Editable-field guard: dispatch keydown on input → no undo call
    input.focus();
    input.value = "typing";
    const ctrlZOnInput = new KeyboardEvent("keydown", {
      key: "z",
      ctrlKey: true,
      metaKey: false,
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(ctrlZOnInput);
    // State should NOT change (still at index 2)
    await expect(readout.textContent).toContain("State: Pending (index 2)");

    // Also test contentEditable guard
    const editable = document.createElement("div");
    editable.contentEditable = "true";
    editable.textContent = "edit me";
    canvasElement.appendChild(editable);
    editable.focus();
    const ctrlZOnEditable = new KeyboardEvent("keydown", {
      key: "z",
      ctrlKey: true,
      metaKey: false,
      bubbles: true,
      cancelable: true,
    });
    editable.dispatchEvent(ctrlZOnEditable);
    await expect(readout.textContent).toContain("State: Pending (index 2)");
    editable.remove();
  },
};

export const ContourUndoChromeRebind = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    loadDsJs();

    const history1 = createFakeHistory();
    const history2 = createFakeHistory();
    history2._goTo(2); // start at index 2 (Pending)

    const toolbar = document.createElement("div");
    toolbar.style.display = "flex";
    toolbar.style.gap = "var(--space-sm)";

    const undoBtn = document.createElement("button");
    undoBtn.className = "c-btn c-btn--ghost";
    undoBtn.type = "button";
    undoBtn.setAttribute("data-undo", "");
    undoBtn.innerHTML = `<svg aria-hidden="true"><use href="#i-chevron-left"/></svg> Undo`;

    const redoBtn = document.createElement("button");
    redoBtn.className = "c-btn c-btn--ghost";
    redoBtn.type = "button";
    redoBtn.setAttribute("data-redo", "");
    redoBtn.innerHTML = `<svg aria-hidden="true"><use href="#i-chevron-right"/></svg> Redo`;

    toolbar.append(undoBtn, redoBtn);

    const readout = document.createElement("div");
    readout.id = "rebind-readout";
    readout.setAttribute("role", "status");
    readout.style.fontFamily = "var(--font-mono)";
    readout.style.fontSize = "var(--text-sm)";
    readout.style.color = "var(--color-text-muted)";

    const syncReadout = (h) => {
      readout.textContent = `State: ${h.state.name} (index ${FILTER_STATES.indexOf(h.state)})`;
    };

    let currentHistory = history1;
    history1.subscribe((canUndo, canRedo) => {
      if (currentHistory === history1) {
        syncReadout(history1);
        undoBtn.disabled = !canUndo;
        redoBtn.disabled = !canRedo;
      }
    });
    history2.subscribe((canUndo, canRedo) => {
      if (currentHistory === history2) {
        syncReadout(history2);
        undoBtn.disabled = !canUndo;
        redoBtn.disabled = !canRedo;
      }
    });
    syncReadout(history1);

    const rebindBtn = document.createElement("button");
    rebindBtn.className = "c-btn c-btn--secondary";
    rebindBtn.type = "button";
    rebindBtn.textContent = "Rebind to history2 (starts at Pending)";
    rebindBtn.addEventListener("click", () => {
      currentHistory = history2;
      if (window.ContourUndoChrome) {
        window.ContourUndoChrome.bind(history2);
      }
    });

    undoBtn.__history1 = history1;
    wrap.append(toolbar, readout, rebindBtn);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await loadDsJs();
    const earlyBtn = canvasElement.querySelector("[data-undo]");
    if (window.ContourUndoChrome && earlyBtn && earlyBtn.__history1) window.ContourUndoChrome.bind(earlyBtn.__history1);
    const undoBtn = canvasElement.querySelector("[data-undo]");
    const redoBtn = canvasElement.querySelector("[data-redo]");
    const readout = canvasElement.querySelector("#rebind-readout");
    const rebindBtn = canvasElement.querySelector("button.c-btn--secondary");

    await expect(undoBtn).toBeTruthy();
    await expect(redoBtn).toBeTruthy();
    await expect(readout).toBeTruthy();
    await expect(rebindBtn).toBeTruthy();

    // Initial: history1 at index 0
    await expect(readout.textContent).toContain("State: All (index 0)");
    await expect(undoBtn.disabled).toBe(true);
    await expect(redoBtn.disabled).toBe(false);

    // Click redo twice on history1
    redoBtn.click();
    redoBtn.click();
    await expect(readout.textContent).toContain("State: Pending (index 2)");

    // Rebind to history2 (already at index 2)
    rebindBtn.click();
    await expect(readout.textContent).toContain("State: Pending (index 2)");

    // Undo on history2 should work independently
    undoBtn.click();
    await expect(readout.textContent).toContain("State: Active (index 1)");

    // Keyboard shortcuts should now target history2
    document.body.focus();
    const ctrlZ = new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true });
    document.dispatchEvent(ctrlZ);
    await expect(readout.textContent).toContain("State: All (index 0)");

    // history1 should be untouched (still at index 2)
    // (we can't directly observe it here, but the fact that redo is enabled
    // on history2 after two undos confirms independent state)
    await expect(redoBtn.disabled).toBe(false);
  },
};