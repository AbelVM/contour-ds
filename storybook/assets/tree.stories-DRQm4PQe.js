import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./navigation-AFE929vu.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Navigation/Tree`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},virtual:{control:`boolean`},"item-height":{control:`text`}}},s=JSON.stringify([{label:`Routes`,children:[{label:`North`}]},{label:`Stations`}]),c=(e={})=>{let t=document.createElement(`contour-tree`);return t.setAttribute(`items`,e.items||s),e.virtual&&t.setAttribute(`virtual`,``),e[`item-height`]&&t.setAttribute(`item-height`,e[`item-height`]),e.maxHeight&&(t.style.maxHeight=e.maxHeight),t},l={args:{items:s},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tree`),n=t.querySelector(`.c-tree__toggle`);n.focus(),await a.keyboard(`{ArrowRight}`),await i(n).toHaveAttribute(`aria-expanded`,`true`);let r=t.querySelectorAll(`[role='treeitem']:not([hidden])`);await a.keyboard(`{ArrowDown}`),await i(document.activeElement).toBe(r[1].querySelector(`.c-tree__leaf`)),await a.keyboard(`{ArrowLeft}`),await i(document.activeElement).toBe(n)}},u={args:{items:s},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tree`),n=t.querySelector(`.c-tree__toggle`),r=t.querySelector(`.c-tree__row span`);await a.click(r),await i(n).toHaveAttribute(`aria-expanded`,`true`),await a.click(r),await i(n).toHaveAttribute(`aria-expanded`,`false`)}},d={args:{virtual:!0,"item-height":`28`,items:JSON.stringify(Array.from({length:1e3},(e,t)=>({label:`Node `+t}))),maxHeight:`12rem`},render:(e={})=>{let t=document.createElement(`contour-tree`);t.setAttribute(`virtual`,``),t.setAttribute(`item-height`,e[`item-height`]||`28`);let n=e.items||JSON.stringify(Array.from({length:1e3},(e,t)=>({label:`Node `+t})));return t.setAttribute(`items`,n),t.style.maxHeight=e.maxHeight||`12rem`,t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tree`).querySelector(`.c-tree`).querySelectorAll(`.c-tree__node`).length;await i(t).toBeLessThan(50),await i(t).toBeGreaterThan(0)}},f=[`KeyboardNavigation`,`LabelClickToggle`,`VirtualWindowing`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { items: ITEMS },
  render,
  play: async ({ canvasElement }) => {
    const tree = canvasElement.querySelector("contour-tree");
    const toggle = tree.querySelector(".c-tree__toggle");
    toggle.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const visibleItems = tree.querySelectorAll("[role='treeitem']:not([hidden])");
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(visibleItems[1].querySelector(".c-tree__leaf"));
    await userEvent.keyboard("{ArrowLeft}");
    await expect(document.activeElement).toBe(toggle);
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { items: ITEMS },
  render,
  play: async ({ canvasElement }) => {
    const tree = canvasElement.querySelector("contour-tree");
    const toggle = tree.querySelector(".c-tree__toggle");
    const label = tree.querySelector(".c-tree__row span");
    // Click the label span — should expand the branch.
    await userEvent.click(label);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    // Click the label again — should collapse it.
    await userEvent.click(label);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { virtual: true, "item-height": "28", items: JSON.stringify(Array.from({ length: 1000 }, (_, i) => ({ label: "Node " + i }))), maxHeight: "12rem" },
  render: (args = {}) => {
    const tree = document.createElement("contour-tree");
    tree.setAttribute("virtual", "");
    tree.setAttribute("item-height", args["item-height"] || "28");
    const items = args.items || JSON.stringify(Array.from({ length: 1000 }, (_, i) => ({ label: "Node " + i })));
    tree.setAttribute("items", items);
    tree.style.maxHeight = args.maxHeight || "12rem";
    return tree;
  },
  play: async ({ canvasElement }) => {
    const tree = canvasElement.querySelector("contour-tree");
    const scroller = tree.querySelector(".c-tree");
    const rendered = scroller.querySelectorAll(".c-tree__node").length;
    await expect(rendered).toBeLessThan(50);
    await expect(rendered).toBeGreaterThan(0);
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{l as KeyboardNavigation,u as LabelClickToggle,d as VirtualWindowing,f as __namedExportsOrder,o as default};