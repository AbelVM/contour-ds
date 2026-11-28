import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./data-BdkdaMMW.js";var n,r,i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Data/Table`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{columns:{control:`text`},rows:{control:`text`},page:{control:`text`},"page-size":{control:`text`},"sort-dir":{control:`text`}}},a=JSON.stringify([{key:`name`,label:`Name`},{key:`value`,label:`Value`}]),o=JSON.stringify([[`Alpha`,`1`],[`Beta`,`2`]]),s={render:(e={})=>{let t=document.createElement(`div`);t.className=`c-table-wrap`;let n=document.createElement(`contour-table`);return n.setAttribute(`columns`,e.columns||a),n.setAttribute(`rows`,e.rows||o),e.page&&n.setAttribute(`page`,e.page),e[`page-size`]&&n.setAttribute(`page-size`,String(e[`page-size`])),e[`sort-dir`]&&n.setAttribute(`sort-dir`,String(e[`sort-dir`])),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`);await n(t).toBeTruthy(),await n(e.querySelector(`table.c-table`)).toBeTruthy(),await n(t.textContent).toContain(`Alpha`)}},c={render:(e={})=>{let t=document.createElement(`div`);t.className=`c-table-wrap`;let n=document.createElement(`contour-table`);return n.setAttribute(`loading`,e.loading||`Loading…`),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`);await n(t).toBeTruthy(),await n(t.textContent).toContain(`Loading`),await n(e.querySelector(`table.c-table`)).toBeFalsy()}},l={render:(e={})=>{let t=document.createElement(`div`);t.className=`c-table-wrap`;let n=document.createElement(`contour-table`);return n.setAttribute(`empty`,e.empty||`No rows`),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`);await n(t).toBeTruthy(),await n(t.textContent).toContain(`No rows`),await n(t.textContent).not.toContain(`Loading`)}},u={render:s.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`);t.rows=JSON.stringify([[`Gamma`,`3`]]),await n(t).toHaveAttribute(`rows`,JSON.stringify([[`Gamma`,`3`]])),await n(t.textContent).toContain(`Gamma`),await n(t.textContent).not.toContain(`Alpha`)}},d={render:(e={})=>{let t=document.createElement(`div`);t.className=`c-table-wrap`;let n=document.createElement(`contour-table`);return n.setAttribute(`columns`,e.columns||a),n.setAttribute(`rows`,e.rows||o),e.page&&n.setAttribute(`page`,e.page),n.setAttribute(`error`,`Could not load rows`),n.setAttribute(`retry`,`Try again`),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`),i=e.querySelector(`.c-table-wrap`),a=null;i.addEventListener(`contour:retry`,e=>{a=e.detail}),await n(e.textContent).toContain(`Could not load rows`),await r.click(t.querySelector(`button[data-action='retry']`)),await n(a).toEqual({src:null})}},f=[`Default`,`Loading`,`Empty`,`TableControlledRows`,`ErrorRetry`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
  play: async ({
    canvasElement
  }) => {
    const table = canvasElement.querySelector("contour-table");
    await expect(table).toBeTruthy();
    await expect(canvasElement.querySelector("table.c-table")).toBeTruthy();
    await expect(table.textContent).toContain("Alpha");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("loading", args.loading || "Loading…");
    wrap.appendChild(table);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const table = canvasElement.querySelector("contour-table");
    await expect(table).toBeTruthy();
    // The loading state renders its message; assert the rendered output, not
    // just that the element exists (which an empty render also satisfies).
    await expect(table.textContent).toContain("Loading");
    await expect(canvasElement.querySelector("table.c-table")).toBeFalsy();
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("empty", args.empty || "No rows");
    wrap.appendChild(table);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const table = canvasElement.querySelector("contour-table");
    await expect(table).toBeTruthy();
    // Distinct from Loading: the empty state renders its own message and no rows.
    await expect(table.textContent).toContain("No rows");
    await expect(table.textContent).not.toContain("Loading");
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: Default.render,
  play: async ({
    canvasElement
  }) => {
    const table = canvasElement.querySelector("contour-table");
    table.rows = JSON.stringify([["Gamma", "3"]]);
    await expect(table).toHaveAttribute("rows", JSON.stringify([["Gamma", "3"]]));
    await expect(table.textContent).toContain("Gamma");
    await expect(table.textContent).not.toContain("Alpha");
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
  play: async ({
    canvasElement
  }) => {
    const table = canvasElement.querySelector("contour-table");
    const wrapper = canvasElement.querySelector(".c-table-wrap");
    let detail = null;
    wrapper.addEventListener("contour:retry", event => {
      detail = event.detail;
    });
    await expect(canvasElement.textContent).toContain("Could not load rows");
    await userEvent.click(table.querySelector("button[data-action='retry']"));
    await expect(detail).toEqual({
      src: null
    });
  }
}`,...d.parameters?.docs?.source}}}})))()}p();export{s as Default,l as Empty,d as ErrorRetry,c as Loading,u as TableControlledRows,f as __namedExportsOrder,i as default};