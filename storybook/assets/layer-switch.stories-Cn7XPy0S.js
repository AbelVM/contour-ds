import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./map-BQwNzegZ.js";var n,r,i,a,o,s;function c(){return(c=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Map/LayerSwitch`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-layer-switch`);return t.setAttribute(`items`,e.items||JSON.stringify([{name:`Base map`,color:`#61758a`,count:1},{name:`Buildings`,color:`#d97757`,count:1240},{name:`Routes`,color:`#2f8f83`,count:86}])),t},a={args:{items:JSON.stringify([{name:`Base map`,color:`#61758a`,count:1},{name:`Buildings`,color:`#d97757`,count:1240},{name:`Routes`,color:`#2f8f83`,count:86}])},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-switch`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-layer-switch/);let r=t.querySelector(`.c-layer-switch__toggle`);await n(r).toHaveAttribute(`aria-pressed`,`true`),r.click(),await n(r).toHaveAttribute(`aria-pressed`,`false`)}},o={args:{items:JSON.stringify([{name:`Base map`,color:`#61758a`,count:1,visible:!0},{name:`Buildings`,color:`#d97757`,count:1240,visible:!0}])},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-switch`);await n(t).toBeTruthy();let r=t.querySelectorAll(`.c-layer-switch__toggle`);await n(r.length).toBe(2)}},s=[`Default`,`AllVisible`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    items: JSON.stringify([{
      name: "Base map",
      color: "#61758a",
      count: 1
    }, {
      name: "Buildings",
      color: "#d97757",
      count: 1240
    }, {
      name: "Routes",
      color: "#2f8f83",
      count: 86
    }])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const l = canvasElement.querySelector("contour-layer-switch");
    await expect(l).toBeTruthy();
    await expect(l).toHaveClass(/c-layer-switch/);
    const toggle = l.querySelector(".c-layer-switch__toggle");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    items: JSON.stringify([{
      name: "Base map",
      color: "#61758a",
      count: 1,
      visible: true
    }, {
      name: "Buildings",
      color: "#d97757",
      count: 1240,
      visible: true
    }])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const l = canvasElement.querySelector("contour-layer-switch");
    await expect(l).toBeTruthy();
    const toggles = l.querySelectorAll(".c-layer-switch__toggle");
    await expect(toggles.length).toBe(2);
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{o as AllVisible,a as Default,s as __namedExportsOrder,r as default};