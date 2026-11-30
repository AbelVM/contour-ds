import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-D_GcpcGN.js";var n,r,i,a,o,s;function c(){return(c=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Foundations/Reactivity`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},i=(e={})=>{let t=document.createElement(`contour-badge`);return t.setAttribute(`label`,e.label||`Start`),t},a={args:{label:`Start`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await n(t).toBeTruthy();let r=t.renderCount;t.batch(()=>{t.setAttribute(`label`,`A`),t.setAttribute(`label`,`B`),t.setAttribute(`label`,`C`)}),await n(t.renderCount).toBe(r+1),await n(e.textContent).toContain(`C`)}},o={args:{label:`Before`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await n(t).toBeTruthy(),await n(e.textContent).toContain(`Before`);let r=t.renderCount;t.setAttribute(`label`,`After`),await n(t.renderCount).toBeGreaterThan(r),await n(e.textContent).toContain(`After`),await n(e.textContent).not.toContain(`Before`)}},s=[`BatchCoalescesRenders`,`AttributeChangeReRenders`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Start"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    const before = b.renderCount;
    b.batch(() => {
      b.setAttribute("label", "A");
      b.setAttribute("label", "B");
      b.setAttribute("label", "C");
    });
    await expect(b.renderCount).toBe(before + 1);
    await expect(canvasElement.textContent).toContain("C");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Before"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Before");
    const before = b.renderCount;
    b.setAttribute("label", "After");
    await expect(b.renderCount).toBeGreaterThan(before);
    await expect(canvasElement.textContent).toContain("After");
    await expect(canvasElement.textContent).not.toContain("Before");
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{o as AttributeChangeReRenders,a as BatchCoalescesRenders,s as __namedExportsOrder,r as default};