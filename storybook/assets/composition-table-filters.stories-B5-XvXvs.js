import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-4M3Us410.js";import{t as i}from"./forms-BCyzW9Sl.js";var a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),i(),t(),{expect:a,userEvent:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/TableFilters`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},c={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.innerHTML=`
      <contour-filter-bar
        label="Filters"
        items='[{"name":"status","label":"Status","type":"select","options":[{"value":"all","label":"All"},{"value":"open","label":"Open"},{"value":"closed","label":"Closed"}]}'
        count="2"
        clearable
      ></contour-filter-bar>
      <div class="c-table-wrap">
        <contour-table
          columns='["Region","Volume","Status"]'
          rows='[["North","842","Open"],["South","617","Review"],["East","423","Closed"],["West","291","Open"]]'
        ></contour-table>
      </div>
    `,e},play:async({canvasElement:e})=>{await a(e.querySelector(`contour-filter-bar`)).toBeTruthy(),await a(e.querySelector(`contour-table`)).toBeTruthy(),await a(e.querySelector(`.c-table-wrap`)).toBeTruthy()}},l={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.innerHTML=`
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3>Regional Metrics</h3>
        <contour-pagination pages="5" current="1" persist="storage" id="demo-pagination"></contour-pagination>
      </div>
      <div class="c-table-wrap">
        <contour-table
          columns='["Region","Volume","Status","Last Updated"]'
          rows='[["North","842","Open","2024-01-15"],["South","617","Review","2024-01-14"],["East","423","Closed","2024-01-13"],["West","291","Open","2024-01-12"],["Central","156","Pending","2024-01-11"]]'
        ></contour-table>
      </div>
    `,e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pagination`);await a(e.querySelector(`contour-table`)).toBeTruthy(),await a(t).toBeTruthy(),await a(t.querySelector(`[aria-current='page']`)?.textContent).toBe(`1`);let n=t.querySelector(`[data-action='next']`);await a(n).toBeTruthy(),await o.click(n),await a(t).toHaveAttribute(`page`,`2`),await a(t.querySelector(`[aria-current='page']`)?.textContent).toBe(`2`)}},u={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.innerHTML=`
      <div style="display:flex;gap:0.5rem;align-items:center">
        <span id="selection-count">0 selected</span>
        <button class="c-button c-button--secondary" id="bulk-action" disabled>Bulk Action</button>
      </div>
      <div class="c-table-wrap">
        <contour-table
          id="selection-table"
          columns='["Select","Region","Volume","Status"]'
          rows='[["","North","842","Open"],["","South","617","Review"],["","East","423","Closed"],["","West","291","Open"]]'
        ></contour-table>
      </div>
    `,e},play:async({canvasElement:e})=>{await a(e.querySelector(`contour-table`)).toBeTruthy(),await a(e.querySelector(`#selection-count`)).toBeTruthy()}},d=[`TableWithFilterBar`,`TableWithPaginationAndSorting`,`TableWithSelectionAndBulkActions`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.innerHTML = \`
      <contour-filter-bar
        label="Filters"
        items='[{"name":"status","label":"Status","type":"select","options":[{"value":"all","label":"All"},{"value":"open","label":"Open"},{"value":"closed","label":"Closed"}]}'
        count="2"
        clearable
      ></contour-filter-bar>
      <div class="c-table-wrap">
        <contour-table
          columns='["Region","Volume","Status"]'
          rows='[["North","842","Open"],["South","617","Review"],["East","423","Closed"],["West","291","Open"]]'
        ></contour-table>
      </div>
    \`;
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-filter-bar")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-table")).toBeTruthy();
    await expect(canvasElement.querySelector(".c-table-wrap")).toBeTruthy();
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.innerHTML = \`
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3>Regional Metrics</h3>
        <contour-pagination pages="5" current="1" persist="storage" id="demo-pagination"></contour-pagination>
      </div>
      <div class="c-table-wrap">
        <contour-table
          columns='["Region","Volume","Status","Last Updated"]'
          rows='[["North","842","Open","2024-01-15"],["South","617","Review","2024-01-14"],["East","423","Closed","2024-01-13"],["West","291","Open","2024-01-12"],["Central","156","Pending","2024-01-11"]]'
        ></contour-table>
      </div>
    \`;
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const pagination = canvasElement.querySelector("contour-pagination");
    await expect(canvasElement.querySelector("contour-table")).toBeTruthy();
    await expect(pagination).toBeTruthy();
    await expect(pagination.querySelector("[aria-current='page']")?.textContent).toBe("1");
    const next = pagination.querySelector("[data-action='next']");
    await expect(next).toBeTruthy();
    await userEvent.click(next);
    await expect(pagination).toHaveAttribute("page", "2");
    await expect(pagination.querySelector("[aria-current='page']")?.textContent).toBe("2");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.innerHTML = \`
      <div style="display:flex;gap:0.5rem;align-items:center">
        <span id="selection-count">0 selected</span>
        <button class="c-button c-button--secondary" id="bulk-action" disabled>Bulk Action</button>
      </div>
      <div class="c-table-wrap">
        <contour-table
          id="selection-table"
          columns='["Select","Region","Volume","Status"]'
          rows='[["","North","842","Open"],["","South","617","Review"],["","East","423","Closed"],["","West","291","Open"]]'
        ></contour-table>
      </div>
    \`;
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-table")).toBeTruthy();
    await expect(canvasElement.querySelector("#selection-count")).toBeTruthy();
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{c as TableWithFilterBar,l as TableWithPaginationAndSorting,u as TableWithSelectionAndBulkActions,d as __namedExportsOrder,s as default};