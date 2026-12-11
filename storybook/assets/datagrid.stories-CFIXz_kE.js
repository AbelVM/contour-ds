import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-Bucz6YsQ.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-K02wjjKd.js";var l,u,d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Data/DataGrid`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{columns:{control:`text`},rows:{control:`text`},filter:{control:`text`},virtual:{control:`boolean`},"page-size":{control:`text`},resizable:{control:`boolean`}}},d=JSON.stringify([`Name`,`Value`]),f=JSON.stringify(Array.from({length:100},(e,t)=>({Name:`Row ${t}`,Value:t}))),p=(e={})=>{let t=document.createElement(`contour-data-grid`);return t.setAttribute(`columns`,e.columns||d),t.setAttribute(`rows`,e.rows||f),e.filter&&t.setAttribute(`filter`,e.filter),e.virtual&&t.setAttribute(`virtual`,``),e[`page-size`]&&t.setAttribute(`page-size`,e[`page-size`]),e.resizable&&t.setAttribute(`resizable`,``),t},m={args:{columns:d,rows:f,"page-size":`10`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await l(t).toHaveClass(/c-data-grid/);let n=t.querySelector(`.c-data-grid__table`);await l(n).toBeTruthy(),await l(n.querySelectorAll(`tbody tr`).length).toBeGreaterThan(0)}},h={args:{columns:d,rows:f,filter:`Row 1`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await l(t).toHaveClass(/c-data-grid/);let n=t.querySelector(`.c-data-grid__table`);await l(n).toBeTruthy();let r=n.querySelectorAll(`tbody tr`);await l(r.length).toBeLessThan(100),await l(r.length).toBeGreaterThan(0);for(let e of r)await l(e.textContent).toContain(`Row 1`)}},g={args:{columns:d,rows:f,virtual:!0},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await l(t).toHaveClass(/c-data-grid/);let n=t.querySelector(`.c-data-grid__table`);await l(n).toBeTruthy();let r=t.querySelector(`.c-data-grid__wrap`);await l(r).toBeTruthy();let i=n.querySelectorAll(`tbody tr`);await l(i.length).toBeLessThan(100)}},_={args:{columns:d,rows:f,filter:`Row 1`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await l(t).toHaveClass(/c-data-grid/);let n=t.querySelector(`.c-data-grid__table`);await l(n).toBeTruthy();let r=n.querySelectorAll(`tbody tr`);await l(r.length).toBeLessThan(100)}},v={args:{columns:d,rows:JSON.stringify(Array.from({length:5},(e,t)=>({Name:`Row ${t}`,Value:t})))},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await l(t).toBeTruthy();let n=t.querySelectorAll(`tbody tr`).length;t.setAttribute(`rows`,JSON.stringify(Array.from({length:3},(e,t)=>({Name:`New ${t}`,Value:t})))),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e)));let r=t.querySelectorAll(`tbody tr`).length;await l(r).toBe(3),await l(r).not.toBe(n),await l(t.textContent).toContain(`New 0`)}},y=[`Default`,`Filterable`,`VirtualWindowing`,`SortAndFilter`,`Reactivity`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { columns: COLS, rows: ROWS, "page-size": "10" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    await expect(table.querySelectorAll("tbody tr").length).toBeGreaterThan(0);
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { columns: COLS, rows: ROWS, filter: "Row 1" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    const rows = table.querySelectorAll("tbody tr");
    // The filter must actually narrow the rendered rows, not just be set.
    await expect(rows.length).toBeLessThan(100);
    await expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) await expect(row.textContent).toContain("Row 1");
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: { columns: COLS, rows: ROWS, virtual: true },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    const wrap = g.querySelector(".c-data-grid__wrap");
    await expect(wrap).toBeTruthy();
    const rows = table.querySelectorAll("tbody tr");
    await expect(rows.length).toBeLessThan(100);
  },
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: { columns: COLS, rows: ROWS, filter: "Row 1" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    const rows = table.querySelectorAll("tbody tr");
    await expect(rows.length).toBeLessThan(100);
  },
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: { columns: COLS, rows: JSON.stringify(Array.from({ length: 5 }, (_, i) => ({ Name: \`Row \${i}\`, Value: i }))) },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toBeTruthy();
    const before = g.querySelectorAll("tbody tr").length;
    g.setAttribute("rows", JSON.stringify(Array.from({ length: 3 }, (_, i) => ({ Name: \`New \${i}\`, Value: i }))));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The rendered row set must follow the attribute; a no-op re-render keeps
    // the original rows and fails this assertion.
    const after = g.querySelectorAll("tbody tr").length;
    await expect(after).toBe(3);
    await expect(after).not.toBe(before);
    await expect(g.textContent).toContain("New 0");
  },
}`,...v.parameters?.docs?.source}}}})))()}b();export{m as Default,h as Filterable,v as Reactivity,_ as SortAndFilter,g as VirtualWindowing,y as __namedExportsOrder,u as default};