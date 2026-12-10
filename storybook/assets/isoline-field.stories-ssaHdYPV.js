import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-CdUZ443c.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/IsolineField`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{seed:{control:`number`},levels:{control:`number`}}},o=e=>{let t=document.createElement(`div`);return t.style.cssText=`inline-size: 100%; block-size: 12rem; border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden;`,t.appendChild(e),t},s={args:{seed:7,levels:7},render:(e={})=>{let t=document.createElement(`contour-isoline-field`);return t.setAttribute(`seed`,String(e.seed??7)),t.setAttribute(`levels`,String(e.levels??7)),o(t)},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-isoline-field`);await i(t).toHaveClass(/c-isoline-field/);let n=t.querySelectorAll(`.c-isoline-field__svg path`);await i(n.length).toBeGreaterThan(3);let r=t.querySelector(`svg`);await i(r).toHaveAttribute(`aria-hidden`,`true`)}},c={args:{seed:42,levels:5},render:(e={})=>{let t=document.createElement(`contour-isoline-field`);return t.setAttribute(`seed`,String(e.seed??42)),t.setAttribute(`levels`,String(e.levels??5)),o(t)},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-isoline-field`);await i(t.querySelectorAll(`.c-isoline-field__svg path`).length).toBe(5)}},l=[`Default`,`AnotherSeed`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { seed: 7, levels: 7 },
  render: (args = {}) => {
    const el = document.createElement("contour-isoline-field");
    el.setAttribute("seed", String(args.seed ?? 7));
    el.setAttribute("levels", String(args.levels ?? 7));
    return frame(el);
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-isoline-field");
    await expect(el).toHaveClass(/c-isoline-field/);
    const paths = el.querySelectorAll(".c-isoline-field__svg path");
    await expect(paths.length).toBeGreaterThan(3);
    const svg = el.querySelector("svg");
    await expect(svg).toHaveAttribute("aria-hidden", "true");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { seed: 42, levels: 5 },
  render: (args = {}) => {
    const el = document.createElement("contour-isoline-field");
    el.setAttribute("seed", String(args.seed ?? 42));
    el.setAttribute("levels", String(args.levels ?? 5));
    return frame(el);
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-isoline-field");
    await expect(el.querySelectorAll(".c-isoline-field__svg path").length).toBe(5);
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as AnotherSeed,s as Default,l as __namedExportsOrder,a as default};