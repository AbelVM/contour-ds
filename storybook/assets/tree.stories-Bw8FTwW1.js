import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./navigation-DjKKRz9i.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Navigation/Tree`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},virtual:{control:`boolean`},"item-height":{control:`text`}}},a=JSON.stringify([{label:`Routes`,children:[{label:`North`}]},{label:`Stations`}]),o=(e={})=>{let t=document.createElement(`contour-tree`);return t.setAttribute(`items`,e.items||a),e.virtual&&t.setAttribute(`virtual`,``),e[`item-height`]&&t.setAttribute(`item-height`,e[`item-height`]),e.maxHeight&&(t.style.maxHeight=e.maxHeight),t},s={args:{items:a},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tree`),i=t.querySelector(`.c-tree__toggle`);i.focus(),await r.keyboard(`{ArrowRight}`),await n(i).toHaveAttribute(`aria-expanded`,`true`);let a=t.querySelectorAll(`[role='treeitem']:not([hidden])`);await r.keyboard(`{ArrowDown}`),await n(document.activeElement).toBe(a[1].querySelector(`.c-tree__leaf`)),await r.keyboard(`{ArrowLeft}`),await n(document.activeElement).toBe(i)}},c={args:{items:a},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tree`),i=t.querySelector(`.c-tree__toggle`),a=t.querySelector(`.c-tree__row span`);await r.click(a),await n(i).toHaveAttribute(`aria-expanded`,`true`),await r.click(a),await n(i).toHaveAttribute(`aria-expanded`,`false`)}},l={args:{virtual:!0,"item-height":`28`,items:JSON.stringify(Array.from({length:1e3},(e,t)=>({label:`Node `+t}))),maxHeight:`12rem`},render:(e={})=>{let t=document.createElement(`contour-tree`);t.setAttribute(`virtual`,``),t.setAttribute(`item-height`,e[`item-height`]||`28`);let n=e.items||JSON.stringify(Array.from({length:1e3},(e,t)=>({label:`Node `+t})));return t.setAttribute(`items`,n),t.style.maxHeight=e.maxHeight||`12rem`,t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tree`).querySelector(`.c-tree`).querySelectorAll(`.c-tree__node`).length;await n(t).toBeLessThan(50),await n(t).toBeGreaterThan(0)}},u=[`KeyboardNavigation`,`LabelClickToggle`,`VirtualWindowing`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    items: ITEMS
  },
  render,
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    items: ITEMS
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const tree = canvasElement.querySelector("contour-tree");
    const toggle = tree.querySelector(".c-tree__toggle");
    const label = tree.querySelector(".c-tree__row span");
    // Click the label span — should expand the branch.
    await userEvent.click(label);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    // Click the label again — should collapse it.
    await userEvent.click(label);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    virtual: true,
    "item-height": "28",
    items: JSON.stringify(Array.from({
      length: 1000
    }, (_, i) => ({
      label: "Node " + i
    }))),
    maxHeight: "12rem"
  },
  render: (args = {}) => {
    const tree = document.createElement("contour-tree");
    tree.setAttribute("virtual", "");
    tree.setAttribute("item-height", args["item-height"] || "28");
    const items = args.items || JSON.stringify(Array.from({
      length: 1000
    }, (_, i) => ({
      label: "Node " + i
    })));
    tree.setAttribute("items", items);
    tree.style.maxHeight = args.maxHeight || "12rem";
    return tree;
  },
  play: async ({
    canvasElement
  }) => {
    const tree = canvasElement.querySelector("contour-tree");
    const scroller = tree.querySelector(".c-tree");
    const rendered = scroller.querySelectorAll(".c-tree__node").length;
    await expect(rendered).toBeLessThan(50);
    await expect(rendered).toBeGreaterThan(0);
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as KeyboardNavigation,c as LabelClickToggle,l as VirtualWindowing,u as __namedExportsOrder,i as default};