import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./docs-PgIkYJZH.js";var n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Docs/FileTree`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},i=JSON.stringify([{label:`src`,dir:!0,children:[{label:`index.mjs`},{label:`core.mjs`},{label:`utils`,dir:!0,children:[{label:`helpers.mjs`}]}]},{label:`package.json`}]),a=(e={})=>{let t=document.createElement(`contour-file-tree`);return e.items&&t.setAttribute(`items`,e.items),t},o=e=>Array.from(e.querySelectorAll(`.c-file-tree__row`)),s={args:{items:i},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-file-tree`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-file-tree/),await n(o(t).length).toBe(6),await n(o(t)[0]).toHaveClass(/c-file-tree__row--dir/),await n(o(t)[0]).toHaveTextContent(`src`);let r=o(t).find(e=>e.textContent.trim()===`helpers.mjs`);await n(getComputedStyle(r).paddingInlineStart).toBe(`32px`)}},c={args:{items:JSON.stringify([{label:`a.mjs`}])},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-file-tree`);await n(o(t).length).toBe(1),t.setAttribute(`items`,JSON.stringify([{label:`b.mjs`},{label:`c.mjs`}])),await n(o(t).length).toBe(2),await n(t.textContent).toContain(`b.mjs`),await n(t.textContent).not.toContain(`a.mjs`)}},l=[`Default`,`Reactivity`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    items: TREE
  },
  render,
  play: async ({
    canvasElement
  }) => {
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
    const helpers = rows(t).find(r => r.textContent.trim() === "helpers.mjs");
    await expect(getComputedStyle(helpers).paddingInlineStart).toBe("32px");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    items: JSON.stringify([{
      label: "a.mjs"
    }])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-file-tree");
    await expect(rows(t).length).toBe(1);
    t.setAttribute("items", JSON.stringify([{
      label: "b.mjs"
    }, {
      label: "c.mjs"
    }]));
    // A new payload replaces the old rows rather than appending to them.
    await expect(rows(t).length).toBe(2);
    await expect(t.textContent).toContain("b.mjs");
    await expect(t.textContent).not.toContain("a.mjs");
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{s as Default,c as Reactivity,l as __namedExportsOrder,r as default};