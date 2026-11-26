import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-DxNyrBFH.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Content/Carousel`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{autoplay:{control:`text`},index:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-carousel`);return t.setAttribute(`items`,e.items||JSON.stringify([`Slide 1`,`Slide 2`,`Slide 3`])),e.autoplay&&t.setAttribute(`autoplay`,e.autoplay),e.index&&t.setAttribute(`index`,e.index),t},a={args:{},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-carousel`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-carousel/);let r=t.querySelector(`.c-carousel__prev`),i=t.querySelector(`.c-carousel__next`);await n(r).toBeTruthy(),await n(i).toBeTruthy()}},o={args:{autoplay:`3000`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-carousel`);await n(t).toBeTruthy(),await n(t).toHaveAttribute(`autoplay`,`3000`)}},s={args:{index:`0`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-carousel`);await n(t).toBeTruthy(),await n(t.querySelector(`.c-carousel__slide.is-active`)).toHaveTextContent(`Slide 1`),t.setAttribute(`index`,`1`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await n(t.querySelector(`.c-carousel__slide.is-active`)).toHaveTextContent(`Slide 2`)}},c=[`Default`,`Autoplay`,`Reactivity`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}}})))()}l();export{o as Autoplay,a as Default,s as Reactivity,c as __namedExportsOrder,r as default};