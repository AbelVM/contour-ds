import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./ui-atoms-B3e26goE.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Foundations/Reactivity`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},o=(e={})=>{let t=document.createElement(`contour-badge`);return t.setAttribute(`label`,e.label||`Start`),t},s={args:{label:`Start`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await i(t).toBeTruthy();let n=t.renderCount;t.batch(()=>{t.setAttribute(`label`,`A`),t.setAttribute(`label`,`B`),t.setAttribute(`label`,`C`)}),await i(t.renderCount).toBe(n+1),await i(e.textContent).toContain(`C`)}},c={args:{label:`Before`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await i(t).toBeTruthy(),await i(e.textContent).toContain(`Before`);let n=t.renderCount;t.setAttribute(`label`,`After`),await i(t.renderCount).toBeGreaterThan(n),await i(e.textContent).toContain(`After`),await i(e.textContent).not.toContain(`Before`)}},l=[`BatchCoalescesRenders`,`AttributeChangeReRenders`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { label: "Start" },
  render,
  play: async ({ canvasElement }) => {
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
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "Before" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Before");
    const before = b.renderCount;
    b.setAttribute("label", "After");
    await expect(b.renderCount).toBeGreaterThan(before);
    await expect(canvasElement.textContent).toContain("After");
    await expect(canvasElement.textContent).not.toContain("Before");
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as AttributeChangeReRenders,s as BatchCoalescesRenders,l as __namedExportsOrder,a as default};