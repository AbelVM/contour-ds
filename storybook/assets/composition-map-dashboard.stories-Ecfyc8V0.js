import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-readout-BcGZinij.js";import{t as i}from"./data-chart-DUjeMNYF.js";import{t as a}from"./dashboard-CyfsJLLB.js";import{t as o}from"./map-Br1rCHTD.js";import{t as s}from"./navigation-tree-TOCckPb6.js";var c,l,u,d,f;function p(){return(p=e((()=>{n(),o(),a(),r(),i(),s(),t(),{expect:c}=__STORYBOOK_MODULE_TEST__,l={title:`Contour/Compositions/MapDashboard`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Map-first dashboard reference composition (R33-29 / R32-26). The map stage is
the primary surface; chrome (layer panel, filter bar, KPI row, chart panel)
frames it. No engine is attached here — the composition is the seam a
Libreship page wires a real engine into, so the story stays headless-safe and
asserts the structure a consumer copies.`}}}},u={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`minmax(0, 1fr) minmax(0, 22rem)`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-map-area`);t.setAttribute(`controls`,JSON.stringify([{label:`+`},{label:`−`}])),t.setAttribute(`style`,`block-size: 28rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)`);let n=document.createElement(`div`);n.style.display=`grid`,n.style.gap=`var(--space-sm)`,n.style.alignContent=`start`;let r=document.createElement(`contour-filter-bar`);r.setAttribute(`label`,`Filters`),r.setAttribute(`scope`,`viewport`),r.setAttribute(`items`,JSON.stringify([{key:`mode`,value:`drive`}]));let i=document.createElement(`contour-dash-kpi-row`);i.setAttribute(`items`,JSON.stringify([{label:`Sessions`,value:`8,401`,delta:`+2.1%`},{label:`Avg trip`,value:`14m`,delta:`-0.5%`}]));let a=document.createElement(`contour-panel`);a.setAttribute(`title`,`Volume by hour`);let o=document.createElement(`contour-chart`);o.setAttribute(`axis`,`Volume by hour`),o.setAttribute(`series`,JSON.stringify([{label:`Volume`,type:`line`,values:[3,5,8,6]}])),a.appendChild(o);let s=document.createElement(`contour-layer-panel`);return s.setAttribute(`items`,JSON.stringify([{name:`Catchment`,color:`#2f8f83`,count:12,visible:!0},{name:`Routes`,color:`#61758a`,count:86,visible:!0}])),n.append(r,i,a,s),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-area`);await c(t).toBeTruthy(),await c(e.querySelector(`contour-filter-bar`)).toHaveClass(/c-filter-bar/);let n=e.querySelector(`contour-dash-kpi-row`);await c(n).toBeTruthy(),await c(n.querySelectorAll(`contour-kpi`).length).toBe(2),await c(e.querySelector(`contour-chart`)).toBeTruthy();let r=e.querySelector(`contour-chart`);await c(r.querySelector(`.c-chart__empty`)).toBeNull(),await c(r.querySelectorAll(`.c-chart__line`).length).toBe(1);let i=e.querySelector(`contour-layer-panel`);await c(i.querySelectorAll(`.c-layer-panel__toggle`).length).toBe(2)}},d={render:()=>{let e=document.createElement(`contour-map-area`);return e.setAttribute(`label`,`Fleet map`),e.setAttribute(`fallback`,`Map engine unavailable — showing the last known extent.`),e.setAttribute(`style`,`block-size: 20rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-area`),n=t.querySelector(`.c-map-slot__fallback`);await c(n).toBeTruthy(),await c(n).toHaveAttribute(`role`,`note`),await c(n).toHaveTextContent(/Map engine unavailable/),t.removeAttribute(`fallback`),await c(t.querySelector(`.c-map-slot__fallback`)).toBeNull()}},f=[`MapFirst`,`EngineUnavailable`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gridTemplateColumns = "minmax(0, 1fr) minmax(0, 22rem)";
    wrap.style.gap = "var(--space-sm)";

    // Left: the map stage with authored chrome (engine attaches at runtime).
    const stage = document.createElement("contour-map-area");
    stage.setAttribute("controls", JSON.stringify([{ label: "+" }, { label: "−" }]));
    stage.setAttribute("style", "block-size: 28rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)");

    // Right rail: filter bar, KPI row, chart panel, layer panel.
    const rail = document.createElement("div");
    rail.style.display = "grid";
    rail.style.gap = "var(--space-sm)";
    rail.style.alignContent = "start";

    const filter = document.createElement("contour-filter-bar");
    filter.setAttribute("label", "Filters");
    filter.setAttribute("scope", "viewport");
    filter.setAttribute("items", JSON.stringify([{ key: "mode", value: "drive" }]));

    const kpis = document.createElement("contour-dash-kpi-row");
    kpis.setAttribute("items", JSON.stringify([
      { label: "Sessions", value: "8,401", delta: "+2.1%" },
      { label: "Avg trip", value: "14m", delta: "-0.5%" },
    ]));

    const chartPanel = document.createElement("contour-panel");
    chartPanel.setAttribute("title", "Volume by hour");
    const chart = document.createElement("contour-chart");
    // R34-133: ContourChart reads \`series\`/\`axis\`, not \`type\`/\`data\`. A chart
    // fed \`type\`/\`data\` falls through to the empty branch and certifies nothing.
    chart.setAttribute("axis", "Volume by hour");
    chart.setAttribute("series", JSON.stringify([{ label: "Volume", type: "line", values: [3, 5, 8, 6] }]));
    chartPanel.appendChild(chart);

    const layers = document.createElement("contour-layer-panel");
    layers.setAttribute("items", JSON.stringify([
      { name: "Catchment", color: "#2f8f83", count: 12, visible: true },
      { name: "Routes", color: "#61758a", count: 86, visible: true },
    ]));

    rail.append(filter, kpis, chartPanel, layers);
    wrap.append(stage, rail);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const stage = canvasElement.querySelector("contour-map-area");
    await expect(stage).toBeTruthy();
    // The rail carries the four framing blocks.
    await expect(canvasElement.querySelector("contour-filter-bar")).toHaveClass(/c-filter-bar/);
    const kpis = canvasElement.querySelector("contour-dash-kpi-row");
    await expect(kpis).toBeTruthy();
    await expect(kpis.querySelectorAll("contour-kpi").length).toBe(2);
    await expect(canvasElement.querySelector("contour-chart")).toBeTruthy();
    // The chart must paint its series, not fall through to the empty branch.
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart.querySelector(".c-chart__empty")).toBeNull();
    await expect(chart.querySelectorAll(".c-chart__line").length).toBe(1);
    const layers = canvasElement.querySelector("contour-layer-panel");
    await expect(layers.querySelectorAll(".c-layer-panel__toggle").length).toBe(2);
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => {
    const stage = document.createElement("contour-map-area");
    stage.setAttribute("label", "Fleet map");
    stage.setAttribute("fallback", "Map engine unavailable — showing the last known extent.");
    stage.setAttribute("style", "block-size: 20rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)");
    return stage;
  },
  play: async ({ canvasElement }) => {
    const stage = canvasElement.querySelector("contour-map-area");
    const note = stage.querySelector(".c-map-slot__fallback");
    await expect(note).toBeTruthy();
    await expect(note).toHaveAttribute("role", "note");
    await expect(note).toHaveTextContent(/Map engine unavailable/);
    // Clearing the attribute (host's \`load\` handler) removes the fallback.
    stage.removeAttribute("fallback");
    await expect(stage.querySelector(".c-map-slot__fallback")).toBeNull();
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{d as EngineUnavailable,u as MapFirst,f as __namedExportsOrder,l as default};