import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-D_GcpcGN.js";import{t as n}from"./ui-feedback-woivl67C.js";import{n as r,r as i,t as a}from"./ui-data-DnxOWz5O.js";import{t as o}from"./ui-inputs-JyLhAB9B.js";var s,c,l,u,d,f,p;function m(){return(m=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Map/StyleSwitcher`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},value:{control:`text`}}},l=JSON.stringify([`Streets`,`Satellite`,`Terrain`]),u=(e={})=>{let t=document.createElement(`contour-style-switcher`);return t.setAttribute(`items`,e.items||l),t.setAttribute(`value`,e.value||`Streets`),t},d={args:{items:l,value:`Streets`},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-style-switcher`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-style-switcher/),await s(t.querySelectorAll(`.c-style-switcher__option`).length).toBe(3),await s(t.querySelector(`.c-style-switcher__option--active`)).toHaveTextContent(`Streets`)}},f={args:{items:l,value:`Satellite`},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-style-switcher`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-style-switcher/),await s(t.querySelector(`.c-style-switcher__option--active`)).toHaveTextContent(`Satellite`)}},p=[`Default`,`Satellite`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...f.parameters?.docs?.source}}}})))()}m();export{d as Default,f as Satellite,p as __namedExportsOrder,c as default};