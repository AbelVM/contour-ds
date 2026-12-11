import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-Bucz6YsQ.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-K02wjjKd.js";var l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Content/Carousel`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{autoplay:{control:`text`},index:{control:`text`}}},d=(e={})=>{let t=document.createElement(`contour-carousel`);return t.setAttribute(`items`,e.items||JSON.stringify([`Slide 1`,`Slide 2`,`Slide 3`])),e.autoplay&&t.setAttribute(`autoplay`,e.autoplay),e.index&&t.setAttribute(`index`,e.index),t},f={args:{},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-carousel`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-carousel/);let n=t.querySelector(`.c-carousel__prev`),r=t.querySelector(`.c-carousel__next`);await l(n).toBeTruthy(),await l(r).toBeTruthy()}},p={args:{autoplay:`3000`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-carousel`);await l(t).toBeTruthy(),await l(t).toHaveAttribute(`autoplay`,`3000`)}},m={args:{index:`0`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-carousel`);await l(t).toBeTruthy(),await l(t.querySelector(`.c-carousel__slide.is-active`)).toHaveTextContent(`Slide 1`),t.setAttribute(`index`,`1`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await l(t.querySelector(`.c-carousel__slide.is-active`)).toHaveTextContent(`Slide 2`)}},h=[`Default`,`Autoplay`,`Reactivity`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {},
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-carousel");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-carousel/);
    const prev = c.querySelector(".c-carousel__prev");
    const next = c.querySelector(".c-carousel__next");
    await expect(prev).toBeTruthy();
    await expect(next).toBeTruthy();
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { autoplay: "3000" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-carousel");
    await expect(c).toBeTruthy();
    await expect(c).toHaveAttribute("autoplay", "3000");
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { index: "0" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-carousel");
    await expect(c).toBeTruthy();
    await expect(c.querySelector(".c-carousel__slide.is-active")).toHaveTextContent("Slide 1");
    c.setAttribute("index", "1");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The active slide is rendered output; a no-op re-render keeps Slide 1 active.
    await expect(c.querySelector(".c-carousel__slide.is-active")).toHaveTextContent("Slide 2");
  },
}`,...m.parameters?.docs?.source}}}})))()}g();export{p as Autoplay,f as Default,m as Reactivity,h as __namedExportsOrder,u as default};