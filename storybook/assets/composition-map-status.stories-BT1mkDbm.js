import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-D4bD7nSH.js";import{t as i}from"./data-export-qR5K8kcV.js";import{t as a}from"./dashboard-Bhp8bJy5.js";import{t as o}from"./map-Bc9IXlz2.js";var s,c,l,u;function d(){return(d=e((()=>{n(),o(),a(),r(),i(),t(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Compositions/MapStatus`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Map/status orchestration strip (R34-174): the map stage plus a status strip
that names the engine, tiles, query, viewport, selection, freshness and export
state. Each status light is a labelled graphic, so colour is not the only
carrier. No engine attaches here — the composition is the seam a host wires.`}}}},l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-map-area`);t.setAttribute(`label`,`Fleet map`),t.setAttribute(`style`,`block-size: 24rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)`);let n=document.createElement(`div`);n.className=`c-map-footer`,n.style.display=`flex`,n.style.gap=`var(--space-sm)`,n.style.flexWrap=`wrap`,[[`ready`,`Engine ready`],[`ready`,`Tiles loaded`],[`idle`,`No query`],[`ready`,`Viewport set`],[`idle`,`No selection`]].forEach(([e,t])=>{let r=document.createElement(`contour-status-light`);r.setAttribute(`status`,e),r.setAttribute(`label`,t),n.appendChild(r)});let r=document.createElement(`contour-dash-freshness`);r.setAttribute(`label`,`Updated`),r.setAttribute(`value`,`2026-12-02T10:00:00Z`);let i=document.createElement(`contour-data-export`);return i.setAttribute(`label`,`Export`),i.setAttribute(`format`,`csv`),i.setAttribute(`data`,JSON.stringify([{id:`r1`}])),n.append(r,i),e.append(t,n),e},play:async({canvasElement:e})=>{await s(e.querySelector(`contour-map-area`)).toBeTruthy();let t=e.querySelectorAll(`contour-status-light`);s(t.length).toBe(5),await s(e.querySelector(`contour-dash-freshness`)).toBeTruthy(),await s(e.querySelector(`contour-data-export`)).toBeTruthy()}},u=[`MapWithStatus`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const stage = document.createElement("contour-map-area");
    stage.setAttribute("label", "Fleet map");
    stage.setAttribute("style", "block-size: 24rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)");
    const strip = document.createElement("div");
    strip.className = "c-map-footer";
    strip.style.display = "flex";
    strip.style.gap = "var(--space-sm)";
    strip.style.flexWrap = "wrap";
    const lights = [
      ["ready", "Engine ready"],
      ["ready", "Tiles loaded"],
      ["idle", "No query"],
      ["ready", "Viewport set"],
      ["idle", "No selection"],
    ];
    lights.forEach(([status, label]) => {
      const l = document.createElement("contour-status-light");
      l.setAttribute("status", status);
      l.setAttribute("label", label);
      strip.appendChild(l);
    });
    const freshness = document.createElement("contour-dash-freshness");
    freshness.setAttribute("label", "Updated");
    freshness.setAttribute("value", "2026-12-02T10:00:00Z");
    const exporter = document.createElement("contour-data-export");
    exporter.setAttribute("label", "Export");
    exporter.setAttribute("format", "csv");
    exporter.setAttribute("data", JSON.stringify([{ id: "r1" }]));
    strip.append(freshness, exporter);
    wrap.append(stage, strip);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-map-area")).toBeTruthy();
    const lights = canvasElement.querySelectorAll("contour-status-light");
    expect(lights.length).toBe(5);
    await expect(canvasElement.querySelector("contour-dash-freshness")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-data-export")).toBeTruthy();
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as MapWithStatus,u as __namedExportsOrder,c as default};