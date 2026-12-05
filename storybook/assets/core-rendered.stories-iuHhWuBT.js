import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-DZfK28wE.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Foundations/Rendered signal`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`primitive`}}},o=(e=`info`)=>{let t=document.createElement(`contour-alert`);return t.setAttribute(`variant`,e),t.setAttribute(`title`,`Lifecycle`),t.setAttribute(`body`,`Rendered signal probe`),t},s={render:()=>o(),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`),n=null;t.addEventListener(`contour:rendered`,e=>{n=e.detail});let r=t.renderCount;t.setAttribute(`variant`,`danger`),await t.updateComplete,await i(t.renderCount).toBeGreaterThan(r),await i(n).not.toBeNull(),await i(n.renderCount).toBe(t.renderCount),await i(t.getAttribute(`variant`)).toBe(`danger`)}},c={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let t=o(`success`),n=null;t.addEventListener(`contour:rendered`,e=>{n=e.detail}),e.appendChild(t),await t.updateComplete,await i(n).not.toBeNull(),await i(n.renderCount).toBe(1),await i(t.renderCount).toBe(1),await i(t.querySelector(`.c-alert__title`)).toBeTruthy()}},l=[`UpdateComplete`,`FirstPaintEvent`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => alert(),
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-alert");
    let announced = null;
    el.addEventListener("contour:rendered", (event) => { announced = event.detail; });

    const before = el.renderCount;
    el.setAttribute("variant", "danger");
    await el.updateComplete;

    // The promise resolves after the render the change caused — not before it,
    // and not on a timer. The event carries the count that produced it.
    await expect(el.renderCount).toBeGreaterThan(before);
    await expect(announced).not.toBeNull();
    await expect(announced.renderCount).toBe(el.renderCount);
    await expect(el.getAttribute("variant")).toBe("danger");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    // A listener attached before insertion still hears the first paint: the
    // event is announced one microtask after the render, not inside connect.
    const el = alert("success");
    let announced = null;
    el.addEventListener("contour:rendered", (event) => { announced = event.detail; });
    canvasElement.appendChild(el);
    await el.updateComplete;

    await expect(announced).not.toBeNull();
    await expect(announced.renderCount).toBe(1);
    await expect(el.renderCount).toBe(1);
    await expect(el.querySelector(".c-alert__title")).toBeTruthy();
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as FirstPaintEvent,s as UpdateComplete,l as __namedExportsOrder,a as default};