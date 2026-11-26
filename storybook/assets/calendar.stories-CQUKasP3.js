import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-DxNyrBFH.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Forms/Calendar`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{month:{control:`text`},year:{control:`text`},range:{control:`boolean`}}},i=(e={})=>{let t=document.createElement(`contour-calendar`);return e.month&&t.setAttribute(`month`,e.month),e.year&&t.setAttribute(`year`,e.year),e.range&&t.setAttribute(`range`,``),t},a={args:{month:`11`,year:`2026`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-calendar`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-calendar/);let r=t.querySelector(`[role="grid"]`);await n(r).toBeTruthy()}},o={args:{month:`11`,year:`2026`,range:!0},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-calendar`);await n(t).toBeTruthy(),await n(t).toHaveAttribute(`range`,``)}},s={args:{month:`11`,year:`2026`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-calendar`);await n(t).toBeTruthy();let r=t.querySelector(`[role="grid"]`).innerHTML;t.setAttribute(`month`,`12`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await n(t.querySelector(`[role="grid"]`).innerHTML).not.toBe(r)}},c=[`Default`,`Range`,`Reactivity`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    month: "11",
    year: "2026"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-calendar");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-calendar/);
    const grid = c.querySelector('[role="grid"]');
    await expect(grid).toBeTruthy();
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    month: "11",
    year: "2026",
    range: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-calendar");
    await expect(c).toBeTruthy();
    await expect(c).toHaveAttribute("range", "");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    month: "11",
    year: "2026"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-calendar");
    await expect(c).toBeTruthy();
    const grid = c.querySelector('[role="grid"]');
    const before = grid.innerHTML;
    c.setAttribute("month", "12");
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // Assert the RENDERED grid changed, not the attribute we just set: a
    // component that never re-renders leaves innerHTML identical and fails here.
    await expect(c.querySelector('[role="grid"]').innerHTML).not.toBe(before);
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{a as Default,o as Range,s as Reactivity,c as __namedExportsOrder,r as default};