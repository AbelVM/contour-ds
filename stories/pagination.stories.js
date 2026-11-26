import { expect, userEvent } from "storybook/test";
import "../dist/wc/navigation.mjs";

export default {
  title: "Contour/Navigation/Pagination",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    current: { control: "number" },
    pages: { control: "number" },
  },
};

export const Default = {
  render: (args = {}) => {
    const p = document.createElement("contour-pagination");
    p.setAttribute("pages", String(args.pages ?? 5));
    p.setAttribute("current", String(args.current ?? 3));
    return p;
  },
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-pagination");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-pagination/);
    await expect(p.querySelector("[aria-current='page']")).toHaveTextContent("3");
  },
};

export const NextPage = {
  render: (args = {}) => {
    const pagination = document.createElement("contour-pagination");
    if (args.pages) pagination.setAttribute("pages", String(args.pages)); else pagination.setAttribute("pages", "3");
    if (args.current) pagination.setAttribute("current", String(args.current)); else pagination.setAttribute("current", "1");
    return pagination;
  },
  play: async ({ canvasElement }) => {
    const pagination = canvasElement.querySelector("contour-pagination");
    const next = pagination.querySelector("[data-action='next']");
    await userEvent.click(next);
    await expect(pagination).toHaveAttribute("page", "2");
    await expect(pagination.querySelector("[aria-current='page']")).toHaveTextContent("2");
  },
};

export const DisabledEdges = {
  render: NextPage.render,
  play: async ({ canvasElement }) => {
    const pagination = canvasElement.querySelector("contour-pagination");
    const previous = pagination.querySelector("[data-action='prev']");
    const next = pagination.querySelector("[data-action='next']");
    await userEvent.click(previous);
    await expect(pagination).toHaveAttribute("page", "1");
    await userEvent.click(next);
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(pagination).toHaveAttribute("page", "3");
    await expect(pagination.querySelector("[aria-current='page']")).toHaveTextContent("3");
  },
};
