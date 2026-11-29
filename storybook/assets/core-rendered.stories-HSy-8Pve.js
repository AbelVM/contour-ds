import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./feedback-DdF3FG8V.js";var n,r,i,a,o,s;function c(){return(c=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Foundations/Rendered signal`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`primitive`}}},i=(e=`info`)=>{let t=document.createElement(`contour-alert`);return t.setAttribute(`variant`,e),t.setAttribute(`title`,`Lifecycle`),t.setAttribute(`body`,`Rendered signal probe`),t},a={render:()=>i(),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`),r=null;t.addEventListener(`contour:rendered`,e=>{r=e.detail});let i=t.renderCount;t.setAttribute(`variant`,`danger`),await t.updateComplete,await n(t.renderCount).toBeGreaterThan(i),await n(r).not.toBeNull(),await n(r.renderCount).toBe(t.renderCount),await n(t.getAttribute(`variant`)).toBe(`danger`)}},o={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let t=i(`success`),r=null;t.addEventListener(`contour:rendered`,e=>{r=e.detail}),e.appendChild(t),await t.updateComplete,await n(r).not.toBeNull(),await n(r.renderCount).toBe(1),await n(t.renderCount).toBe(1),await n(t.querySelector(`.c-alert__title`)).toBeTruthy()}},s=[`UpdateComplete`,`FirstPaintEvent`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => alert(),
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-alert");
    let announced = null;
    el.addEventListener("contour:rendered", event => {
      announced = event.detail;
    });
    const before = el.renderCount;
    el.setAttribute("variant", "danger");
    await el.updateComplete;

    // The promise resolves after the render the change caused — not before it,
    // and not on a timer. The event carries the count that produced it.
    await expect(el.renderCount).toBeGreaterThan(before);
    await expect(announced).not.toBeNull();
    await expect(announced.renderCount).toBe(el.renderCount);
    await expect(el.getAttribute("variant")).toBe("danger");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({
    canvasElement
  }) => {
    // A listener attached before insertion still hears the first paint: the
    // event is announced one microtask after the render, not inside connect.
    const el = alert("success");
    let announced = null;
    el.addEventListener("contour:rendered", event => {
      announced = event.detail;
    });
    canvasElement.appendChild(el);
    await el.updateComplete;
    await expect(announced).not.toBeNull();
    await expect(announced.renderCount).toBe(1);
    await expect(el.renderCount).toBe(1);
    await expect(el.querySelector(".c-alert__title")).toBeTruthy();
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{o as FirstPaintEvent,a as UpdateComplete,s as __namedExportsOrder,r as default};