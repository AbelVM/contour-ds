import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-Ou2NbJbB.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Data/DataGrid`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{columns:{control:`text`},rows:{control:`text`},filter:{control:`text`},virtual:{control:`boolean`},"page-size":{control:`text`},resizable:{control:`boolean`}}},a=JSON.stringify([`Name`,`Value`]),o=JSON.stringify(Array.from({length:100},(e,t)=>({Name:`Row ${t}`,Value:t}))),s=(e={})=>{let t=document.createElement(`contour-data-grid`);return t.setAttribute(`columns`,e.columns||a),t.setAttribute(`rows`,e.rows||o),e.filter&&t.setAttribute(`filter`,e.filter),e.virtual&&t.setAttribute(`virtual`,``),e[`page-size`]&&t.setAttribute(`page-size`,e[`page-size`]),e.resizable&&t.setAttribute(`resizable`,``),t},c={args:{columns:a,rows:o,virtual:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await n(t).toHaveClass(/c-data-grid/);let r=t.querySelector(`.c-data-grid__table`);await n(r).toBeTruthy();let i=t.querySelector(`.c-data-grid__wrap`);await n(i).toBeTruthy();let a=r.querySelectorAll(`tbody tr`);await n(a.length).toBeLessThan(100)}},l={args:{columns:a,rows:o,filter:`Row 1`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await n(t).toHaveClass(/c-data-grid/);let r=t.querySelector(`.c-data-grid__table`);await n(r).toBeTruthy();let i=r.querySelectorAll(`tbody tr`);await n(i.length).toBeLessThan(100)}},u=[`VirtualWindowing`,`SortAndFilter`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as SortAndFilter,c as VirtualWindowing,u as __namedExportsOrder,i as default};