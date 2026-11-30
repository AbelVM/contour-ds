import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-CY5cCqkV.js";import{t as n}from"./ui-feedback-DoE_i3MJ.js";import{n as r,r as i,t as a}from"./ui-data-gPoMjem_.js";import{t as o}from"./ui-inputs-TvaFRkTN.js";var s,c,l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Data/DataGrid`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{columns:{control:`text`},rows:{control:`text`},filter:{control:`text`},virtual:{control:`boolean`},"page-size":{control:`text`},resizable:{control:`boolean`}}},l=JSON.stringify([`Name`,`Value`]),u=JSON.stringify(Array.from({length:100},(e,t)=>({Name:`Row ${t}`,Value:t}))),d=(e={})=>{let t=document.createElement(`contour-data-grid`);return t.setAttribute(`columns`,e.columns||l),t.setAttribute(`rows`,e.rows||u),e.filter&&t.setAttribute(`filter`,e.filter),e.virtual&&t.setAttribute(`virtual`,``),e[`page-size`]&&t.setAttribute(`page-size`,e[`page-size`]),e.resizable&&t.setAttribute(`resizable`,``),t},f={args:{columns:l,rows:u,"page-size":`10`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await s(t).toHaveClass(/c-data-grid/);let n=t.querySelector(`.c-data-grid__table`);await s(n).toBeTruthy(),await s(n.querySelectorAll(`tbody tr`).length).toBeGreaterThan(0)}},p={args:{columns:l,rows:u,filter:`Row 1`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await s(t).toHaveClass(/c-data-grid/);let n=t.querySelector(`.c-data-grid__table`);await s(n).toBeTruthy();let r=n.querySelectorAll(`tbody tr`);await s(r.length).toBeLessThan(100),await s(r.length).toBeGreaterThan(0);for(let e of r)await s(e.textContent).toContain(`Row 1`)}},m={args:{columns:l,rows:u,virtual:!0},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await s(t).toHaveClass(/c-data-grid/);let n=t.querySelector(`.c-data-grid__table`);await s(n).toBeTruthy();let r=t.querySelector(`.c-data-grid__wrap`);await s(r).toBeTruthy();let i=n.querySelectorAll(`tbody tr`);await s(i.length).toBeLessThan(100)}},h={args:{columns:l,rows:u,filter:`Row 1`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await s(t).toHaveClass(/c-data-grid/);let n=t.querySelector(`.c-data-grid__table`);await s(n).toBeTruthy();let r=n.querySelectorAll(`tbody tr`);await s(r.length).toBeLessThan(100)}},g={args:{columns:l,rows:JSON.stringify(Array.from({length:5},(e,t)=>({Name:`Row ${t}`,Value:t})))},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await s(t).toBeTruthy();let n=t.querySelectorAll(`tbody tr`).length;t.setAttribute(`rows`,JSON.stringify(Array.from({length:3},(e,t)=>({Name:`New ${t}`,Value:t})))),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e)));let r=t.querySelectorAll(`tbody tr`).length;await s(r).toBe(3),await s(r).not.toBe(n),await s(t.textContent).toContain(`New 0`)}},_=[`Default`,`Filterable`,`VirtualWindowing`,`SortAndFilter`,`Reactivity`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    columns: COLS,
    rows: ROWS,
    "page-size": "10"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    await expect(table.querySelectorAll("tbody tr").length).toBeGreaterThan(0);
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    columns: COLS,
    rows: ROWS,
    filter: "Row 1"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    const rows = table.querySelectorAll("tbody tr");
    // The filter must actually narrow the rendered rows, not just be set.
    await expect(rows.length).toBeLessThan(100);
    await expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) await expect(row.textContent).toContain("Row 1");
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    columns: COLS,
    rows: ROWS,
    virtual: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    const wrap = g.querySelector(".c-data-grid__wrap");
    await expect(wrap).toBeTruthy();
    const rows = table.querySelectorAll("tbody tr");
    await expect(rows.length).toBeLessThan(100);
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    columns: COLS,
    rows: ROWS,
    filter: "Row 1"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    const rows = table.querySelectorAll("tbody tr");
    await expect(rows.length).toBeLessThan(100);
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    columns: COLS,
    rows: JSON.stringify(Array.from({
      length: 5
    }, (_, i) => ({
      Name: \`Row \${i}\`,
      Value: i
    })))
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toBeTruthy();
    const before = g.querySelectorAll("tbody tr").length;
    g.setAttribute("rows", JSON.stringify(Array.from({
      length: 3
    }, (_, i) => ({
      Name: \`New \${i}\`,
      Value: i
    }))));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The rendered row set must follow the attribute; a no-op re-render keeps
    // the original rows and fails this assertion.
    const after = g.querySelectorAll("tbody tr").length;
    await expect(after).toBe(3);
    await expect(after).not.toBe(before);
    await expect(g.textContent).toContain("New 0");
  }
}`,...g.parameters?.docs?.source}}}})))()}v();export{f as Default,p as Filterable,g as Reactivity,h as SortAndFilter,m as VirtualWindowing,_ as __namedExportsOrder,c as default};