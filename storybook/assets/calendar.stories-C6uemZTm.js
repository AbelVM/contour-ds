import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-Bd92JIxA.js";import{t as n}from"./ui-feedback-Brof7_P1.js";import{n as r,r as i,t as a}from"./ui-data-Bx3pa2kq.js";import{t as o}from"./ui-inputs-BWxLK84_.js";var s,c,l,u,d,f,p;function m(){return(m=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Forms/Calendar`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{month:{control:`text`},year:{control:`text`},range:{control:`boolean`}}},l=(e={})=>{let t=document.createElement(`contour-calendar`);return e.month&&t.setAttribute(`month`,e.month),e.year&&t.setAttribute(`year`,e.year),e.range&&t.setAttribute(`range`,``),t},u={args:{month:`11`,year:`2026`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-calendar`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-calendar/);let n=t.querySelector(`[role="grid"]`);await s(n).toBeTruthy()}},d={args:{month:`11`,year:`2026`,range:!0},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-calendar`);await s(t).toBeTruthy(),await s(t).toHaveAttribute(`range`,``)}},f={args:{month:`11`,year:`2026`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-calendar`);await s(t).toBeTruthy();let n=t.querySelector(`[role="grid"]`).innerHTML;t.setAttribute(`month`,`12`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await s(t.querySelector(`[role="grid"]`).innerHTML).not.toBe(n)}},p=[`Default`,`Range`,`Reactivity`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...f.parameters?.docs?.source}}}})))()}m();export{u as Default,d as Range,f as Reactivity,p as __namedExportsOrder,c as default};