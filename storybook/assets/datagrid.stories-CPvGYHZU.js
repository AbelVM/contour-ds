import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-DxNyrBFH.js";var n,r,i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Data/DataGrid`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{columns:{control:`text`},rows:{control:`text`},filter:{control:`text`},virtual:{control:`boolean`},"page-size":{control:`text`},resizable:{control:`boolean`}}},i=JSON.stringify([`Name`,`Value`]),a=JSON.stringify(Array.from({length:100},(e,t)=>({Name:`Row ${t}`,Value:t}))),o=(e={})=>{let t=document.createElement(`contour-data-grid`);return t.setAttribute(`columns`,e.columns||i),t.setAttribute(`rows`,e.rows||a),e.filter&&t.setAttribute(`filter`,e.filter),e.virtual&&t.setAttribute(`virtual`,``),e[`page-size`]&&t.setAttribute(`page-size`,e[`page-size`]),e.resizable&&t.setAttribute(`resizable`,``),t},s={args:{columns:i,rows:a,"page-size":`10`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await n(t).toHaveClass(/c-data-grid/);let r=t.querySelector(`.c-data-grid__table`);await n(r).toBeTruthy(),await n(r.querySelectorAll(`tbody tr`).length).toBeGreaterThan(0)}},c={args:{columns:i,rows:a,filter:`Row 1`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await n(t).toHaveClass(/c-data-grid/);let r=t.querySelector(`.c-data-grid__table`);await n(r).toBeTruthy();let i=r.querySelectorAll(`tbody tr`);await n(i.length).toBeLessThan(100),await n(i.length).toBeGreaterThan(0);for(let e of i)await n(e.textContent).toContain(`Row 1`)}},l={args:{columns:i,rows:a,virtual:!0},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await n(t).toHaveClass(/c-data-grid/);let r=t.querySelector(`.c-data-grid__table`);await n(r).toBeTruthy();let i=t.querySelector(`.c-data-grid__wrap`);await n(i).toBeTruthy();let a=r.querySelectorAll(`tbody tr`);await n(a.length).toBeLessThan(100)}},u={args:{columns:i,rows:a,filter:`Row 1`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await n(t).toHaveClass(/c-data-grid/);let r=t.querySelector(`.c-data-grid__table`);await n(r).toBeTruthy();let i=r.querySelectorAll(`tbody tr`);await n(i.length).toBeLessThan(100)}},d={args:{columns:i,rows:JSON.stringify(Array.from({length:5},(e,t)=>({Name:`Row ${t}`,Value:t})))},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await n(t).toBeTruthy();let r=t.querySelectorAll(`tbody tr`).length;t.setAttribute(`rows`,JSON.stringify(Array.from({length:3},(e,t)=>({Name:`New ${t}`,Value:t})))),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e)));let i=t.querySelectorAll(`tbody tr`).length;await n(i).toBe(3),await n(i).not.toBe(r),await n(t.textContent).toContain(`New 0`)}},f=[`Default`,`Filterable`,`VirtualWindowing`,`SortAndFilter`,`Reactivity`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}}})))()}p();export{s as Default,c as Filterable,d as Reactivity,u as SortAndFilter,l as VirtualWindowing,f as __namedExportsOrder,r as default};