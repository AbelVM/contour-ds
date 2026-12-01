import { expect, userEvent } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/navigation-tree.mjs";

/**
 * Filter pill + filter bar — the stable filter identity a map, chart and table
 * share. A pill carries `key`/`value` and a remove action; the bar lays pills
 * out with a label, an optional divider, a text input and a mode toolbar. The
 * page owns the filter model; the elements render it and emit intent.
 */
export default {
  title: "Contour/Data/Filter",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" },
  },
};

export const Pill = {
  render: () => {
    const pill = document.createElement("contour-filter-pill");
    pill.setAttribute("key", "status");
    pill.setAttribute("value", "open");
    pill.setAttribute("removable", "");
    return pill;
  },
  play: async ({ canvasElement }) => {
    const pill = canvasElement.querySelector("contour-filter-pill");
    await expect(pill).toHaveClass(/c-filter-pill/);
    await expect(pill.querySelector(".c-filter-pill__key")).toHaveTextContent("status");
    await expect(pill.querySelector(".c-filter-pill__value")).toHaveTextContent("open");
    await expect(pill.querySelector(".c-filter-pill__remove")).toBeTruthy();
  },
};

export const PillRemoveEmitsIntent = {
  render: () => {
    const wrap = document.createElement("div");
    const pill = document.createElement("contour-filter-pill");
    pill.setAttribute("key", "region");
    pill.setAttribute("value", "North");
    pill.setAttribute("removable", "");
    const out = document.createElement("p");
    out.id = "fp-out";
    out.textContent = "idle";
    wrap.addEventListener("contour:remove", (e) => {
      out.textContent = `${e.detail.key}:${e.detail.value}`;
    });
    wrap.append(pill, out);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector(".c-filter-pill__remove");
    await userEvent.click(btn);
    await expect(canvasElement.querySelector("#fp-out")).toHaveTextContent("region:North");
    // The pill removes itself after emitting.
    await expect(canvasElement.querySelector("contour-filter-pill")).toBeNull();
  },
};

export const Bar = {
  render: () => {
    const bar = document.createElement("contour-filter-bar");
    bar.setAttribute("label", "Filters");
    bar.setAttribute("divider", "");
    bar.setAttribute("input", "");
    bar.setAttribute("placeholder", "Search filters");
    bar.setAttribute("modes", JSON.stringify(["draw", "erase", "select"]));
    bar.setAttribute("mode", "select");
    bar.setAttribute("scope", "viewport");
    bar.setAttribute("items", JSON.stringify([
      { key: "status", value: "open" },
      { key: "region", value: "North" },
    ]));
    return bar;
  },
  play: async ({ canvasElement }) => {
    const bar = canvasElement.querySelector("contour-filter-bar");
    await expect(bar).toHaveClass(/c-filter-bar/);
    await expect(bar.querySelector(".c-filter-bar__label")).toHaveTextContent("Filters");
    await expect(bar.querySelector(".c-filter-bar__input")).toHaveAttribute("placeholder", "Search filters");
    // Two authored items become two pills.
    await expect(bar.querySelectorAll(".c-filter-pill").length).toBe(2);
    // The mode toolbar reflects the current mode.
    const pressed = bar.querySelector('.c-filter-bar__mode[aria-pressed="true"]');
    await expect(pressed).toHaveTextContent("select");
    // The scope toggle is present.
    await expect(bar.querySelectorAll(".c-filter-bar__scope-btn").length).toBe(2);
  },
};