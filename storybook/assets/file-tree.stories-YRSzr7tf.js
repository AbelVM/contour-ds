import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c;function l(){return(l=e((()=>{({expect:t}=__STORYBOOK_MODULE_TEST__),n={title:`Contour/Docs/FileTree`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},r=JSON.stringify([{label:`src`,dir:!0,children:[{label:`index.mjs`},{label:`core.mjs`},{label:`utils`,dir:!0,children:[{label:`helpers.mjs`}]}]},{label:`package.json`}]),i=(e={})=>{let t=document.createElement(`contour-file-tree`);return e.items&&t.setAttribute(`items`,e.items),t},a=e=>Array.from(e.querySelectorAll(`.c-file-tree__row`)),o={args:{items:r},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-file-tree`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-file-tree/),await t(a(n).length).toBe(6),await t(a(n)[0]).toHaveClass(/c-file-tree__row--dir/),await t(a(n)[0]).toHaveTextContent(`src`);let r=a(n).find(e=>e.textContent===`helpers.mjs`);await t(r.style.paddingInlineStart).toBe(`2rem`)}},s={args:{items:JSON.stringify([{label:`a.mjs`}])},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-file-tree`);await t(a(n).length).toBe(1),n.setAttribute(`items`,JSON.stringify([{label:`b.mjs`},{label:`c.mjs`}])),await t(a(n).length).toBe(2),await t(n.textContent).toContain(`b.mjs`),await t(n.textContent).not.toContain(`a.mjs`)}},c=[`Default`,`Reactivity`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
    // Depth is carried by the row's inline start, so nesting is visible.
    const helpers = rows(t).find(r => r.textContent === "helpers.mjs");
    await expect(helpers.style.paddingInlineStart).toBe("2rem");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}}})))()}l();export{o as Default,s as Reactivity,c as __namedExportsOrder,n as default};