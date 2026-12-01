import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-Bd92JIxA.js";import{t as n}from"./ui-feedback-Brof7_P1.js";import{n as r,r as i,t as a}from"./ui-data-Bx3pa2kq.js";import{t as o}from"./ui-inputs-BWxLK84_.js";var s,c,l,u,d,f,p;function m(){return(m=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Content/Carousel`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{autoplay:{control:`text`},index:{control:`text`}}},l=(e={})=>{let t=document.createElement(`contour-carousel`);return t.setAttribute(`items`,e.items||JSON.stringify([`Slide 1`,`Slide 2`,`Slide 3`])),e.autoplay&&t.setAttribute(`autoplay`,e.autoplay),e.index&&t.setAttribute(`index`,e.index),t},u={args:{},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-carousel`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-carousel/);let n=t.querySelector(`.c-carousel__prev`),r=t.querySelector(`.c-carousel__next`);await s(n).toBeTruthy(),await s(r).toBeTruthy()}},d={args:{autoplay:`3000`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-carousel`);await s(t).toBeTruthy(),await s(t).toHaveAttribute(`autoplay`,`3000`)}},f={args:{index:`0`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-carousel`);await s(t).toBeTruthy(),await s(t.querySelector(`.c-carousel__slide.is-active`)).toHaveTextContent(`Slide 1`),t.setAttribute(`index`,`1`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await s(t.querySelector(`.c-carousel__slide.is-active`)).toHaveTextContent(`Slide 2`)}},p=[`Default`,`Autoplay`,`Reactivity`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {},
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-carousel");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-carousel/);
    const prev = c.querySelector(".c-carousel__prev");
    const next = c.querySelector(".c-carousel__next");
    await expect(prev).toBeTruthy();
    await expect(next).toBeTruthy();
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    autoplay: "3000"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-carousel");
    await expect(c).toBeTruthy();
    await expect(c).toHaveAttribute("autoplay", "3000");
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    index: "0"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-carousel");
    await expect(c).toBeTruthy();
    await expect(c.querySelector(".c-carousel__slide.is-active")).toHaveTextContent("Slide 1");
    c.setAttribute("index", "1");
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The active slide is rendered output; a no-op re-render keeps Slide 1 active.
    await expect(c.querySelector(".c-carousel__slide.is-active")).toHaveTextContent("Slide 2");
  }
}`,...f.parameters?.docs?.source}}}})))()}m();export{d as Autoplay,u as Default,f as Reactivity,p as __namedExportsOrder,c as default};