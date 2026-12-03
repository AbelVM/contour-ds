import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-BxXpX-qY.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Map/LayerSwitch`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-layer-switch`);return t.setAttribute(`items`,e.items||JSON.stringify([{name:`Base map`,color:`#61758a`,count:1},{name:`Buildings`,color:`#d97757`,count:1240},{name:`Routes`,color:`#2f8f83`,count:86}])),t},s={args:{items:JSON.stringify([{name:`Base map`,color:`#61758a`,count:1},{name:`Buildings`,color:`#d97757`,count:1240},{name:`Routes`,color:`#2f8f83`,count:86}])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-switch`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-layer-switch/);let n=t.querySelector(`.c-layer-switch__toggle`);await i(n).toHaveAttribute(`aria-pressed`,`true`),n.click(),await i(n).toHaveAttribute(`aria-pressed`,`false`)}},c={args:{items:JSON.stringify([{name:`Base map`,color:`#61758a`,count:1,visible:!0},{name:`Buildings`,color:`#d97757`,count:1240,visible:!0}])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-switch`);await i(t).toBeTruthy();let n=t.querySelectorAll(`.c-layer-switch__toggle`);await i(n.length).toBe(2)}},l=[`Default`,`AllVisible`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { items: JSON.stringify([{ name: "Base map", color: "#61758a", count: 1 }, { name: "Buildings", color: "#d97757", count: 1240 }, { name: "Routes", color: "#2f8f83", count: 86 }]) },
  render,
  play: async ({ canvasElement }) => {
    const l = canvasElement.querySelector("contour-layer-switch");
    await expect(l).toBeTruthy();
    await expect(l).toHaveClass(/c-layer-switch/);
    const toggle = l.querySelector(".c-layer-switch__toggle");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { items: JSON.stringify([{ name: "Base map", color: "#61758a", count: 1, visible: true }, { name: "Buildings", color: "#d97757", count: 1240, visible: true }]) },
  render,
  play: async ({ canvasElement }) => {
    const l = canvasElement.querySelector("contour-layer-switch");
    await expect(l).toBeTruthy();
    const toggles = l.querySelectorAll(".c-layer-switch__toggle");
    await expect(toggles.length).toBe(2);
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as AllVisible,s as Default,l as __namedExportsOrder,a as default};