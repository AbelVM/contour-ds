import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-C33eP9ml.js";var n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Data/DataGrid`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{columns:{control:`text`},rows:{control:`text`},"page-size":{control:`text`},filter:{control:`boolean`},virtual:{control:`boolean`}}},i=e=>Array.from({length:e},(e,t)=>({id:t+1,name:`Row ${t+1}`,value:(t+1)*10})),a=(e={})=>{let t=document.createElement(`contour-data-grid`);return e.columns&&t.setAttribute(`columns`,e.columns),e.rows&&t.setAttribute(`rows`,e.rows),e[`page-size`]&&t.setAttribute(`page-size`,e[`page-size`]),e.filter&&t.setAttribute(`filter`,``),e.virtual&&t.setAttribute(`virtual`,``),t},o={args:{columns:`[{"key":"id","label":"ID"},{"key":"name","label":"Name"},{"key":"value","label":"Value"}]`,rows:JSON.stringify(i(10)),"page-size":`5`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-data-grid/);let r=t.querySelector(`table`);await n(r).toBeTruthy()}},s={args:{columns:`[{"key":"name","label":"Name"},{"key":"value","label":"Value"}]`,rows:JSON.stringify(i(20)),"page-size":`10`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await n(t).toBeTruthy();let r=t.querySelector(`table`);await n(r).toBeTruthy()}},c={args:{columns:`[{"key":"name","label":"Name"}]`,rows:JSON.stringify(i(5))},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-grid`);await n(t).toBeTruthy(),t.setAttribute(`rows`,JSON.stringify(i(3))),await n(t).toHaveAttribute(`rows`)}},l=[`Default`,`Filterable`,`Reactivity`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    columns: '[{"key":"id","label":"ID"},{"key":"name","label":"Name"},{"key":"value","label":"Value"}]',
    rows: JSON.stringify(makeRows(10)),
    "page-size": "5"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toBeTruthy();
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector("table");
    await expect(table).toBeTruthy();
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    columns: '[{"key":"name","label":"Name"},{"key":"value","label":"Value"}]',
    rows: JSON.stringify(makeRows(20)),
    "page-size": "10"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toBeTruthy();
    const table = g.querySelector("table");
    await expect(table).toBeTruthy();
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    columns: '[{"key":"name","label":"Name"}]',
    rows: JSON.stringify(makeRows(5))
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toBeTruthy();
    g.setAttribute("rows", JSON.stringify(makeRows(3)));
    await expect(g).toHaveAttribute("rows");
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{o as Default,s as Filterable,c as Reactivity,l as __namedExportsOrder,r as default};