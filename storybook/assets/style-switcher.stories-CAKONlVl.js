import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-ByVY1ZfW.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Map/StyleSwitcher`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},value:{control:`text`}}},i=JSON.stringify([`Streets`,`Satellite`,`Terrain`]),a=(e={})=>{let t=document.createElement(`contour-style-switcher`);return t.setAttribute(`items`,e.items||i),t.setAttribute(`value`,e.value||`Streets`),t},o={args:{items:i,value:`Streets`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-style-switcher`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-style-switcher/),await n(t.querySelectorAll(`.c-style-switcher__option`).length).toBe(3),await n(t.querySelector(`.c-style-switcher__option--active`)).toHaveTextContent(`Streets`)}},s={args:{items:i,value:`Satellite`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-style-switcher`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-style-switcher/),await n(t.querySelector(`.c-style-switcher__option--active`)).toHaveTextContent(`Satellite`)}},c=[`Default`,`Satellite`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    items: ITEMS,
    value: "Streets"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-style-switcher");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-style-switcher/);
    await expect(s.querySelectorAll(".c-style-switcher__option").length).toBe(3);
    await expect(s.querySelector(".c-style-switcher__option--active")).toHaveTextContent("Streets");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    items: ITEMS,
    value: "Satellite"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-style-switcher");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-style-switcher/);
    await expect(s.querySelector(".c-style-switcher__option--active")).toHaveTextContent("Satellite");
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{o as Default,s as Satellite,c as __namedExportsOrder,r as default};