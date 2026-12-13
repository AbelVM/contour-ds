import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-DsdiA4FP.js";import{t as i}from"./ui-feedback-BwEAqyIT.js";import{t as a}from"./ui-menus-Ce5HvycW.js";import{t as o}from"./ui-overlays-Dc9j9lrS.js";import{t as s}from"./ui-inputs-DKM9rBUi.js";import{t as c}from"./ui-data-BGgbN1k8.js";var l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Map/StyleSwitcher`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},value:{control:`text`}}},d=JSON.stringify([`Streets`,`Satellite`,`Terrain`]),f=(e={})=>{let t=document.createElement(`contour-style-switcher`);return t.setAttribute(`items`,e.items||d),t.setAttribute(`value`,e.value||`Streets`),t},p={args:{items:d,value:`Streets`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-style-switcher`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-style-switcher/),await l(t.querySelectorAll(`.c-style-switcher__option`).length).toBe(3),await l(t.querySelector(`.c-style-switcher__option--active`)).toHaveTextContent(`Streets`)}},m={args:{items:d,value:`Satellite`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-style-switcher`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-style-switcher/),await l(t.querySelector(`.c-style-switcher__option--active`)).toHaveTextContent(`Satellite`)}},h=[`Default`,`Satellite`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { items: ITEMS, value: "Streets" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-style-switcher");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-style-switcher/);
    await expect(s.querySelectorAll(".c-style-switcher__option").length).toBe(3);
    await expect(s.querySelector(".c-style-switcher__option--active")).toHaveTextContent("Streets");
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { items: ITEMS, value: "Satellite" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-style-switcher");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-style-switcher/);
    await expect(s.querySelector(".c-style-switcher__option--active")).toHaveTextContent("Satellite");
  },
}`,...m.parameters?.docs?.source}}}})))()}g();export{p as Default,m as Satellite,h as __namedExportsOrder,u as default};