import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./data-readout-CPqNAna1.js";import{t as n}from"./data-chart-B4Smh4y9.js";import{t as r}from"./dashboard-yZ4zfrlh.js";import{t as i}from"./map-B5WHuDPg.js";import{t as a}from"./navigation-tree-BoXlTEH8.js";var o,s,c,l,u;function d(){return(d=e((()=>{i(),r(),t(),n(),a(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/MapDashboard`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Map-first dashboard reference composition (R33-29 / R32-26). The map stage is
the primary surface; chrome (layer panel, filter bar, KPI row, chart panel)
frames it. No engine is attached here — the composition is the seam a
Libreship page wires a real engine into, so the story stays headless-safe and
asserts the structure a consumer copies.`}}}},c={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`minmax(0, 1fr) minmax(0, 22rem)`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-map-area`);t.setAttribute(`controls`,JSON.stringify([{label:`+`},{label:`−`}])),t.setAttribute(`style`,`block-size: 28rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)`);let n=document.createElement(`div`);n.style.display=`grid`,n.style.gap=`var(--space-sm)`,n.style.alignContent=`start`;let r=document.createElement(`contour-filter-bar`);r.setAttribute(`label`,`Filters`),r.setAttribute(`scope`,`viewport`),r.setAttribute(`items`,JSON.stringify([{key:`mode`,value:`drive`}]));let i=document.createElement(`contour-dash-kpi-row`);i.setAttribute(`items`,JSON.stringify([{label:`Sessions`,value:`8,401`,delta:`+2.1%`},{label:`Avg trip`,value:`14m`,delta:`-0.5%`}]));let a=document.createElement(`contour-panel`);a.setAttribute(`title`,`Volume by hour`);let o=document.createElement(`contour-chart`);o.setAttribute(`type`,`line`),o.setAttribute(`data`,JSON.stringify({labels:[`0`,`6`,`12`,`18`],values:[3,5,8,6]})),a.appendChild(o);let s=document.createElement(`contour-layer-panel`);return s.setAttribute(`items`,JSON.stringify([{name:`Catchment`,color:`#2f8f83`,count:12,visible:!0},{name:`Routes`,color:`#61758a`,count:86,visible:!0}])),n.append(r,i,a,s),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-area`);await o(t).toBeTruthy(),await o(e.querySelector(`contour-filter-bar`)).toHaveClass(/c-filter-bar/);let n=e.querySelector(`contour-dash-kpi-row`);await o(n).toBeTruthy(),await o(n.querySelectorAll(`contour-kpi`).length).toBe(2),await o(e.querySelector(`contour-chart`)).toBeTruthy();let r=e.querySelector(`contour-layer-panel`);await o(r.querySelectorAll(`.c-layer-panel__toggle`).length).toBe(2)}},l={render:()=>{let e=document.createElement(`contour-map-area`);return e.setAttribute(`label`,`Fleet map`),e.setAttribute(`fallback`,`Map engine unavailable — showing the last known extent.`),e.setAttribute(`style`,`block-size: 20rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-area`),n=t.querySelector(`.c-map-slot__fallback`);await o(n).toBeTruthy(),await o(n).toHaveAttribute(`role`,`note`),await o(n).toHaveTextContent(/Map engine unavailable/),t.removeAttribute(`fallback`),await o(t.querySelector(`.c-map-slot__fallback`)).toBeNull()}},u=[`MapFirst`,`EngineUnavailable`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gridTemplateColumns = "minmax(0, 1fr) minmax(0, 22rem)";
    wrap.style.gap = "var(--space-sm)";

    // Left: the map stage with authored chrome (engine attaches at runtime).
    const stage = document.createElement("contour-map-area");
    stage.setAttribute("controls", JSON.stringify([{
      label: "+"
    }, {
      label: "−"
    }]));
    stage.setAttribute("style", "block-size: 28rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)");

    // Right rail: filter bar, KPI row, chart panel, layer panel.
    const rail = document.createElement("div");
    rail.style.display = "grid";
    rail.style.gap = "var(--space-sm)";
    rail.style.alignContent = "start";
    const filter = document.createElement("contour-filter-bar");
    filter.setAttribute("label", "Filters");
    filter.setAttribute("scope", "viewport");
    filter.setAttribute("items", JSON.stringify([{
      key: "mode",
      value: "drive"
    }]));
    const kpis = document.createElement("contour-dash-kpi-row");
    kpis.setAttribute("items", JSON.stringify([{
      label: "Sessions",
      value: "8,401",
      delta: "+2.1%"
    }, {
      label: "Avg trip",
      value: "14m",
      delta: "-0.5%"
    }]));
    const chartPanel = document.createElement("contour-panel");
    chartPanel.setAttribute("title", "Volume by hour");
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("data", JSON.stringify({
      labels: ["0", "6", "12", "18"],
      values: [3, 5, 8, 6]
    }));
    chartPanel.appendChild(chart);
    const layers = document.createElement("contour-layer-panel");
    layers.setAttribute("items", JSON.stringify([{
      name: "Catchment",
      color: "#2f8f83",
      count: 12,
      visible: true
    }, {
      name: "Routes",
      color: "#61758a",
      count: 86,
      visible: true
    }]));
    rail.append(filter, kpis, chartPanel, layers);
    wrap.append(stage, rail);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const stage = canvasElement.querySelector("contour-map-area");
    await expect(stage).toBeTruthy();
    // The rail carries the four framing blocks.
    await expect(canvasElement.querySelector("contour-filter-bar")).toHaveClass(/c-filter-bar/);
    const kpis = canvasElement.querySelector("contour-dash-kpi-row");
    await expect(kpis).toBeTruthy();
    await expect(kpis.querySelectorAll("contour-kpi").length).toBe(2);
    await expect(canvasElement.querySelector("contour-chart")).toBeTruthy();
    const layers = canvasElement.querySelector("contour-layer-panel");
    await expect(layers.querySelectorAll(".c-layer-panel__toggle").length).toBe(2);
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const stage = document.createElement("contour-map-area");
    stage.setAttribute("label", "Fleet map");
    stage.setAttribute("fallback", "Map engine unavailable — showing the last known extent.");
    stage.setAttribute("style", "block-size: 20rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)");
    return stage;
  },
  play: async ({
    canvasElement
  }) => {
    const stage = canvasElement.querySelector("contour-map-area");
    const note = stage.querySelector(".c-map-slot__fallback");
    await expect(note).toBeTruthy();
    await expect(note).toHaveAttribute("role", "note");
    await expect(note).toHaveTextContent(/Map engine unavailable/);
    // Clearing the attribute (host's \`load\` handler) removes the fallback.
    stage.removeAttribute("fallback");
    await expect(stage.querySelector(".c-map-slot__fallback")).toBeNull();
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as EngineUnavailable,c as MapFirst,u as __namedExportsOrder,s as default};