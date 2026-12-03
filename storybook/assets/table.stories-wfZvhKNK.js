import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./data-C3C-nHeQ.js";var i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Data/Table`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{columns:{control:`text`},rows:{control:`text`},page:{control:`text`},"page-size":{control:`text`},"sort-dir":{control:`text`}}},s=JSON.stringify([{key:`name`,label:`Name`},{key:`value`,label:`Value`}]),c=JSON.stringify([[`Alpha`,`1`],[`Beta`,`2`]]),l={render:(e={})=>{let t=document.createElement(`div`);t.className=`c-table-wrap`;let n=document.createElement(`contour-table`);return n.setAttribute(`columns`,e.columns||s),n.setAttribute(`rows`,e.rows||c),e.page&&n.setAttribute(`page`,e.page),e[`page-size`]&&n.setAttribute(`page-size`,String(e[`page-size`])),e[`sort-dir`]&&n.setAttribute(`sort-dir`,String(e[`sort-dir`])),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`);await i(t).toBeTruthy(),await i(e.querySelector(`table.c-table`)).toBeTruthy(),await i(t.textContent).toContain(`Alpha`)}},u={render:(e={})=>{let t=document.createElement(`div`);t.className=`c-table-wrap`;let n=document.createElement(`contour-table`);return n.setAttribute(`loading`,e.loading||`Loading…`),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`);await i(t).toBeTruthy(),await i(t.textContent).toContain(`Loading`),await i(e.querySelector(`table.c-table`)).toBeFalsy()}},d={render:(e={})=>{let t=document.createElement(`div`);t.className=`c-table-wrap`;let n=document.createElement(`contour-table`);return n.setAttribute(`empty`,e.empty||`No rows`),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`);await i(t).toBeTruthy(),await i(t.textContent).toContain(`No rows`),await i(t.textContent).not.toContain(`Loading`)}},f={render:l.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`);t.rows=JSON.stringify([[`Gamma`,`3`]]),await i(t).toHaveAttribute(`rows`,JSON.stringify([[`Gamma`,`3`]])),await i(t.textContent).toContain(`Gamma`),await i(t.textContent).not.toContain(`Alpha`)}},p={render:(e={})=>{let t=document.createElement(`div`);t.className=`c-table-wrap`;let n=document.createElement(`contour-table`);return n.setAttribute(`columns`,e.columns||s),n.setAttribute(`rows`,e.rows||c),e.page&&n.setAttribute(`page`,e.page),n.setAttribute(`error`,`Could not load rows`),n.setAttribute(`retry`,`Try again`),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`),n=e.querySelector(`.c-table-wrap`),r=null;n.addEventListener(`contour:retry`,e=>{r=e.detail}),await i(e.textContent).toContain(`Could not load rows`),await a.click(t.querySelector(`button[data-action='retry']`)),await i(r).toEqual({src:null})}},m=[`Default`,`Loading`,`Empty`,`TableControlledRows`,`ErrorRetry`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("columns", args.columns || COLS);
    table.setAttribute("rows", args.rows || ROWS);
    if (args.page) table.setAttribute("page", args.page);
    if (args["page-size"]) table.setAttribute("page-size", String(args["page-size"]));
    if (args["sort-dir"]) table.setAttribute("sort-dir", String(args["sort-dir"]));
    wrap.appendChild(table);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    await expect(table).toBeTruthy();
    await expect(canvasElement.querySelector("table.c-table")).toBeTruthy();
    await expect(table.textContent).toContain("Alpha");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("loading", args.loading || "Loading…");
    wrap.appendChild(table);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    await expect(table).toBeTruthy();
    // The loading state renders its message; assert the rendered output, not
    // just that the element exists (which an empty render also satisfies).
    await expect(table.textContent).toContain("Loading");
    await expect(canvasElement.querySelector("table.c-table")).toBeFalsy();
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("empty", args.empty || "No rows");
    wrap.appendChild(table);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    await expect(table).toBeTruthy();
    // Distinct from Loading: the empty state renders its own message and no rows.
    await expect(table.textContent).toContain("No rows");
    await expect(table.textContent).not.toContain("Loading");
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: Default.render,
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    table.rows = JSON.stringify([["Gamma", "3"]]);
    await expect(table).toHaveAttribute("rows", JSON.stringify([["Gamma", "3"]]));
    await expect(table.textContent).toContain("Gamma");
    await expect(table.textContent).not.toContain("Alpha");
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("columns", args.columns || COLS);
    table.setAttribute("rows", args.rows || ROWS);
    if (args.page) table.setAttribute("page", args.page);
    table.setAttribute("error", "Could not load rows");
    table.setAttribute("retry", "Try again");
    wrap.appendChild(table);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    const wrapper = canvasElement.querySelector(".c-table-wrap");
    let detail = null;
    wrapper.addEventListener("contour:retry", (event) => { detail = event.detail; });
    await expect(canvasElement.textContent).toContain("Could not load rows");
    await userEvent.click(table.querySelector("button[data-action='retry']"));
    await expect(detail).toEqual({ src: null });
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{l as Default,d as Empty,p as ErrorRetry,u as Loading,f as TableControlledRows,m as __namedExportsOrder,o as default};