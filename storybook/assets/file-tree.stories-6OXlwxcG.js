import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./docs-CEcK-J0m.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Docs/FileTree`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},o=JSON.stringify([{label:`src`,dir:!0,children:[{label:`index.mjs`},{label:`core.mjs`},{label:`utils`,dir:!0,children:[{label:`helpers.mjs`}]}]},{label:`package.json`}]),s=(e={})=>{let t=document.createElement(`contour-file-tree`);return e.items&&t.setAttribute(`items`,e.items),t},c=e=>Array.from(e.querySelectorAll(`.c-file-tree__row`)),l={args:{items:o},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-file-tree`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-file-tree/),await i(c(t).length).toBe(6),await i(c(t)[0]).toHaveClass(/c-file-tree__row--dir/),await i(c(t)[0]).toHaveTextContent(`src`);let n=c(t).find(e=>e.textContent.trim()===`helpers.mjs`);await i(getComputedStyle(n).paddingInlineStart).toBe(`32px`)}},u={args:{items:JSON.stringify([{label:`a.mjs`}])},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-file-tree`);await i(c(t).length).toBe(1),t.setAttribute(`items`,JSON.stringify([{label:`b.mjs`},{label:`c.mjs`}])),await i(c(t).length).toBe(2),await i(t.textContent).toContain(`b.mjs`),await i(t.textContent).not.toContain(`a.mjs`)}},d=[`Default`,`Reactivity`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { items: TREE },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-file-tree");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-file-tree/);
    // src, index.mjs, core.mjs, utils, helpers.mjs, package.json
    await expect(rows(t).length).toBe(6);
    await expect(rows(t)[0]).toHaveClass(/c-file-tree__row--dir/);
    await expect(rows(t)[0]).toHaveTextContent("src");
    // Depth is carried by the row's inline start, so nesting is visible. The
    // component writes --depth; the sheet computes padding-inline-start from it
    // (depth 2 = 2rem = 32px at the default root size).
    const helpers = rows(t).find((r) => r.textContent.trim() === "helpers.mjs");
    await expect(getComputedStyle(helpers).paddingInlineStart).toBe("32px");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { items: JSON.stringify([{ label: "a.mjs" }]) },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-file-tree");
    await expect(rows(t).length).toBe(1);
    t.setAttribute("items", JSON.stringify([{ label: "b.mjs" }, { label: "c.mjs" }]));
    // A new payload replaces the old rows rather than appending to them.
    await expect(rows(t).length).toBe(2);
    await expect(t.textContent).toContain("b.mjs");
    await expect(t.textContent).not.toContain("a.mjs");
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{l as Default,u as Reactivity,d as __namedExportsOrder,a as default};