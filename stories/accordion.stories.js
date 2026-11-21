import { expect, userEvent, waitFor } from "storybook/test";
import "../dist/wc/feedback.mjs";

export default {
  title: "Contour/Feedback/Accordion",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    items: { control: "text" },
    exclusive: { control: "boolean" },
  },
};

// The host is a plain container; the children carry `.c-disclosure`, which is
// the block that owns the styling and the one `exclusive` looks for. Authored
// `<details>` without that class are still rendered, but the exclusive pass
// queries `details.c-disclosure`, so the class is part of the contract.
const disclosure = (title, body) => {
  const item = document.createElement("details");
  item.className = "c-disclosure";
  const summary = document.createElement("summary");
  summary.className = "c-disclosure__summary";
  summary.textContent = title;
  const content = document.createElement("div");
  content.className = "c-disclosure__body";
  content.textContent = body;
  item.appendChild(summary);
  item.appendChild(content);
  return item;
};

const render = (args = {}) => {
  const a = document.createElement("contour-accordion");
  if (args.items) a.setAttribute("items", args.items);
  if (args.exclusive) a.setAttribute("exclusive", "");
  a.appendChild(disclosure("Section 1", "Content here"));
  a.appendChild(disclosure("Section 2", "More content"));
  return a;
};

export const Default = {
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-accordion");
    await expect(a).toBeTruthy();
    // The host is a named region, not an anonymous div: a screen reader needs
    // to know what the group of disclosures is.
    await expect(a).toHaveAttribute("role", "region");
    await expect(a).toHaveAttribute("aria-label", "Accordion");
    const items = a.querySelectorAll("details.c-disclosure");
    await expect(items.length).toBe(2);
    await expect(items[0].querySelector("summary")).toHaveTextContent("Section 1");
    await expect(items[1].querySelector("summary")).toHaveTextContent("Section 2");
  },
};

export const Exclusive = {
  render: (args = {}) => render({ ...args, exclusive: true }),
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-accordion");
    const [first, second] = a.querySelectorAll("details.c-disclosure");

    // Opening one disclosure must close the other. The `toggle` event is
    // queued by the platform, so each click is given time to settle before
    // the next one — otherwise the first toggle's exclusive pass closes the
    // second disclosure before its own toggle is processed.
    await userEvent.click(first.querySelector("summary"));
    await waitFor(() => expect(first.open).toBe(true));
    await userEvent.click(second.querySelector("summary"));
    await waitFor(() => expect(second.open).toBe(true));
    await waitFor(() => expect(first.open).toBe(false));
  },
};

export const ToggleEvent = {
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-accordion");
    let detail = null;
    a.addEventListener("contour:toggle", (event) => { detail = event.detail; });

    const first = a.querySelector("details.c-disclosure");
    first.open = true;
    await waitFor(() => expect(detail).not.toBeNull());
    await expect(detail.open).toBe(true);
  },
};
