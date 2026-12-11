import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-DPT9Kzqz.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-CXI6FJv4.js";var l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Forms/Calendar`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{month:{control:`text`},year:{control:`text`},range:{control:`boolean`}}},d=(e={})=>{let t=document.createElement(`contour-calendar`);return e.month&&t.setAttribute(`month`,e.month),e.year&&t.setAttribute(`year`,e.year),e.range&&t.setAttribute(`range`,``),t},f={args:{month:`11`,year:`2026`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-calendar`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-calendar/);let n=t.querySelector(`[role="grid"]`);await l(n).toBeTruthy()}},p={args:{month:`11`,year:`2026`,range:!0},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-calendar`);await l(t).toBeTruthy(),await l(t).toHaveAttribute(`range`,``)}},m={args:{month:`11`,year:`2026`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-calendar`);await l(t).toBeTruthy();let n=t.querySelector(`[role="grid"]`).innerHTML;t.setAttribute(`month`,`12`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await l(t.querySelector(`[role="grid"]`).innerHTML).not.toBe(n)}},h=[`Default`,`Range`,`Reactivity`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { month: "11", year: "2026" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-calendar");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-calendar/);
    const grid = c.querySelector('[role="grid"]');
    await expect(grid).toBeTruthy();
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { month: "11", year: "2026", range: true },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-calendar");
    await expect(c).toBeTruthy();
    await expect(c).toHaveAttribute("range", "");
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { month: "11", year: "2026" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-calendar");
    await expect(c).toBeTruthy();
    const grid = c.querySelector('[role="grid"]');
    const before = grid.innerHTML;
    c.setAttribute("month", "12");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // Assert the RENDERED grid changed, not the attribute we just set: a
    // component that never re-renders leaves innerHTML identical and fails here.
    await expect(c.querySelector('[role="grid"]').innerHTML).not.toBe(before);
  },
}`,...m.parameters?.docs?.source}}}})))()}g();export{f as Default,p as Range,m as Reactivity,h as __namedExportsOrder,u as default};