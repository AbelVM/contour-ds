import { expect } from "storybook/test";
import "../dist/wc/interaction.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Interaction",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" } },
};

function makeStory(tag) {
  return {
    args: fixtureArgs(tag),
    argTypes: controlsForTag(tag),
    render: (args) => {
      const element = applyFixture(document.createElement(tag), tag);
      for (const [name, value] of Object.entries(args)) {
        if (value === undefined) continue;
        element.setAttribute(name, String(value));
      }
      return element;
    },
    play: async ({ canvasElement }) => {
      const element = canvasElement.querySelector(tag);
      await expect(element).toBeTruthy();
      await expect(customElements.get(tag)).toBeTruthy();
    },
  };
}

export const DragHandle = { ...makeStory("contour-drag-handle"), parameters: { contour: { maturity: "complete-widget" } } };
export const Draggable = { ...makeStory("contour-draggable"), parameters: { contour: { maturity: "complete-widget" } } };
export const DropIndicator = { ...makeStory("contour-drop-indicator"), parameters: { contour: { maturity: "complete-widget" } } };
export const DropZone = { ...makeStory("contour-drop-zone"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pressable = { ...makeStory("contour-pressable"), parameters: { contour: { maturity: "complete-widget" } } };
export const Resizable = { ...makeStory("contour-resizable"), parameters: { contour: { maturity: "complete-widget" } } };
export const RowAction = { ...makeStory("contour-row-action"), parameters: { contour: { maturity: "complete-widget" } } };
export const ScrollArea = { ...makeStory("contour-scroll-area"), parameters: { contour: { maturity: "complete-widget" } } };
export const SearchTrigger = { ...makeStory("contour-search-trigger"), parameters: { contour: { maturity: "complete-widget" } } };
export const ShortcutList = { ...makeStory("contour-shortcut-list"), parameters: { contour: { maturity: "complete-widget" } } };
export const ShortcutOverlay = { ...makeStory("contour-shortcut-overlay"), parameters: { contour: { maturity: "complete-widget" } } };
export const ShortcutPanel = { ...makeStory("contour-shortcut-panel"), parameters: { contour: { maturity: "complete-widget" } } };
export const ShortcutRow = { ...makeStory("contour-shortcut-row"), parameters: { contour: { maturity: "complete-widget" } } };
export const TableWrap = { ...makeStory("contour-table-wrap"), parameters: { contour: { maturity: "complete-widget" } } };
