import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-DuOBRM6P.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Compositions/Crossfilter`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},o=[{region:`North`,volume:842,status:`Open`},{region:`South`,volume:617,status:`Review`},{region:`East`,volume:423,status:`Closed`},{region:`West`,volume:291,status:`Open`},{region:`Central`,volume:156,status:`Pending`}],s=[0,1e3],c=o.reduce((e,t)=>e+t.volume,0),l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-chart`);t.setAttribute(`label`,`Volume by region`),t.setAttribute(`axis`,`Volume`),t.setAttribute(`brush`,``),t.setAttribute(`brush-min`,`0`),t.setAttribute(`brush-max`,`1000`),t.setAttribute(`series`,JSON.stringify([{label:`Volume`,type:`bar`,values:o.map(e=>e.volume)}]));let n=document.createElement(`contour-kpi`);n.setAttribute(`label`,`Matching volume`),n.setAttribute(`value`,c.toLocaleString(`en-US`));let r=document.createElement(`contour-kpi`);r.setAttribute(`label`,`Regions`),r.setAttribute(`value`,String(o.length));let i=document.createElement(`contour-table`);i.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`])),i.setAttribute(`rows`,JSON.stringify(o.map(e=>[e.region,e.volume,e.status])));let a=document.createElement(`p`);a.id=`crossfilter-status`,a.setAttribute(`role`,`status`),a.textContent=`Showing all ${o.length} regions`;let l=document.createElement(`button`);l.type=`button`,l.className=`c-button`,l.textContent=`Clear all`;let u=[],d=[];e.addEventListener(`contour:filter-change`,e=>u.push(e.detail)),e.addEventListener(`contour:select`,e=>d.push(e.detail));let f=([e,t])=>{let s=o.filter(n=>n.volume>=e&&n.volume<=t);i.setAttribute(`rows`,JSON.stringify(s.map(e=>[e.region,e.volume,e.status])));let c=s.reduce((e,t)=>e+t.volume,0);n.setAttribute(`value`,c.toLocaleString(`en-US`)),r.setAttribute(`value`,String(s.length)),a.textContent=s.length?`${s.length} region(s) in range [${e}, ${t}]`:`No regions in this range`};return t.addEventListener(`contour:brush-end`,e=>{e.detail&&Array.isArray(e.detail.range)&&f(e.detail.range)}),t.addEventListener(`contour:brush`,e=>{e.detail&&Array.isArray(e.detail.range)&&f(e.detail.range)}),l.addEventListener(`click`,()=>{t.dispatchEvent(new CustomEvent(`contour:clear-all`,{bubbles:!0,composed:!0}))}),e.addEventListener(`contour:filter-change`,e=>{let t=e.detail&&e.detail.filter;t&&t.brush===null&&(f(s),a.textContent=`Showing all ${o.length} regions`)}),e.append(t,n,r,i,a,l),e.__applies=u,e.__selects=d,t.__applies=u,t.__selects=d,e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`),n=e.querySelector(`contour-table`),r=e.querySelectorAll(`contour-kpi`),a=e.querySelector(`#crossfilter-status`),o=t.__applies,s=t.__selects;await i(t).toBeTruthy(),await i(n).toBeTruthy(),await i(t.querySelectorAll(`.c-chart__bar`).length).toBe(5),await i(JSON.parse(n.getAttribute(`rows`)).length).toBe(5),await i(r[0]).toHaveAttribute(`value`,`2,329`),await i(r[1]).toHaveAttribute(`value`,`5`);let c=e.querySelector(`contour-brush`);await i(c).toBeTruthy(),c.dispatchEvent(new CustomEvent(`contour:brush-end`,{bubbles:!0,composed:!0,detail:{start:300,end:700,value:700,range:[300,700]}})),await i(JSON.parse(n.getAttribute(`rows`)).length).toBe(2),await i(r[0]).toHaveAttribute(`value`,`1,040`),await i(r[1]).toHaveAttribute(`value`,`2`),await i(a.textContent).toContain(`[300, 700]`),await i(s.some(e=>e&&e.range&&e.range[0]===300&&e.range[1]===700)).toBe(!0),t.dispatchEvent(new CustomEvent(`contour:clear-all`,{bubbles:!0,composed:!0})),await new Promise(e=>setTimeout(e,0)),await i(t.hasAttribute(`brush`)).toBe(!1),await i(JSON.parse(n.getAttribute(`rows`)).length).toBe(5),await i(r[0]).toHaveAttribute(`value`,`2,329`),await i(r[1]).toHaveAttribute(`value`,`5`),await i(o.some(e=>e&&e.source===`chart`&&e.filter&&e.filter.brush===null)).toBe(!0)}},u=[`CrossfilterBrushTableKpi`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const chart = document.createElement("contour-chart");
    chart.setAttribute("label", "Volume by region");
    chart.setAttribute("axis", "Volume");
    chart.setAttribute("brush", "");
    chart.setAttribute("brush-min", "0");
    chart.setAttribute("brush-max", "1000");
    chart.setAttribute(
      "series",
      JSON.stringify([{ label: "Volume", type: "bar", values: REGIONS.map((r) => r.volume) }]),
    );

    const kpi = document.createElement("contour-kpi");
    kpi.setAttribute("label", "Matching volume");
    kpi.setAttribute("value", TOTAL.toLocaleString("en-US"));

    const count = document.createElement("contour-kpi");
    count.setAttribute("label", "Regions");
    count.setAttribute("value", String(REGIONS.length));

    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify(REGIONS.map((r) => [r.region, r.volume, r.status])));

    const status = document.createElement("p");
    status.id = "crossfilter-status";
    status.setAttribute("role", "status");
    status.textContent = \`Showing all \${REGIONS.length} regions\`;

    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "c-button";
    clear.textContent = "Clear all";

    const applies = [];
    const selects = [];
    wrap.addEventListener("contour:filter-change", (e) => applies.push(e.detail));
    wrap.addEventListener("contour:select", (e) => selects.push(e.detail));

    const applyRange = ([lo, hi]) => {
      const rows = REGIONS.filter((r) => r.volume >= lo && r.volume <= hi);
      table.setAttribute("rows", JSON.stringify(rows.map((r) => [r.region, r.volume, r.status])));
      const sum = rows.reduce((t, r) => t + r.volume, 0);
      kpi.setAttribute("value", sum.toLocaleString("en-US"));
      count.setAttribute("value", String(rows.length));
      status.textContent = rows.length
        ? \`\${rows.length} region(s) in range [\${lo}, \${hi}]\`
        : "No regions in this range";
    };

    // contour:brush commits the drag live; contour:brush-end commits it.
    // The chart re-broadcasts brush-end as contour:select with the brush detail.
    chart.addEventListener("contour:brush-end", (e) => {
      if (!e.detail || !Array.isArray(e.detail.range)) return;
      applyRange(e.detail.range);
    });
    chart.addEventListener("contour:brush", (e) => {
      if (!e.detail || !Array.isArray(e.detail.range)) return;
      applyRange(e.detail.range);
    });

    clear.addEventListener("click", () => {
      chart.dispatchEvent(new CustomEvent("contour:clear-all", { bubbles: true, composed: true }));
    });

    // Clear-all resets chart + brush and they re-publish contour:filter-change;
    // the composition re-opens the window when it sees filter.brush === null.
    wrap.addEventListener("contour:filter-change", (e) => {
      const f = e.detail && e.detail.filter;
      if (f && f.brush === null) {
        applyRange(FULL);
        status.textContent = \`Showing all \${REGIONS.length} regions\`;
      }
    });

    wrap.append(chart, kpi, count, table, status, clear);
    wrap.__applies = applies;
    wrap.__selects = selects;
    chart.__applies = applies;
    chart.__selects = selects;
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    const table = canvasElement.querySelector("contour-table");
    const kpis = canvasElement.querySelectorAll("contour-kpi");
    const status = canvasElement.querySelector("#crossfilter-status");
    const applies = chart.__applies;
    const selects = chart.__selects;

    await expect(chart).toBeTruthy();
    await expect(table).toBeTruthy();
    await expect(chart.querySelectorAll(".c-chart__bar").length).toBe(5);
    await expect(JSON.parse(table.getAttribute("rows")).length).toBe(5);
    await expect(kpis[0]).toHaveAttribute("value", "2,329");
    await expect(kpis[1]).toHaveAttribute("value", "5");

    const brush = canvasElement.querySelector("contour-brush");
    await expect(brush).toBeTruthy();

    // Commit a range through the real event the brush emits, detail shape
    // copied from ContourBrush._brushDetail (data-gauge.mjs).
    brush.dispatchEvent(
      new CustomEvent("contour:brush-end", {
        bubbles: true,
        composed: true,
        detail: { start: 300, end: 700, value: 700, range: [300, 700] },
      }),
    );

    await expect(JSON.parse(table.getAttribute("rows")).length).toBe(2);
    await expect(kpis[0]).toHaveAttribute("value", "1,040");
    await expect(kpis[1]).toHaveAttribute("value", "2");
    await expect(status.textContent).toContain("[300, 700]");
    await expect(selects.some((d) => d && d.range && d.range[0] === 300 && d.range[1] === 700)).toBe(
      true,
    );

    // Clear-all resets chart + brush and restores every view.
    chart.dispatchEvent(
      new CustomEvent("contour:clear-all", { bubbles: true, composed: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    await expect(chart.hasAttribute("brush")).toBe(false);
    await expect(JSON.parse(table.getAttribute("rows")).length).toBe(5);
    await expect(kpis[0]).toHaveAttribute("value", "2,329");
    await expect(kpis[1]).toHaveAttribute("value", "5");
    await expect(
      applies.some((d) => d && d.source === "chart" && d.filter && d.filter.brush === null),
    ).toBe(true);
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as CrossfilterBrushTableKpi,u as __namedExportsOrder,a as default};