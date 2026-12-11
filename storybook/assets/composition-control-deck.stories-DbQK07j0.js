import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-BE4A5aC5.js";import{t as i}from"./navigation-menu-CnyMPVeA.js";var a,o,s,c;function l(){return(l=e((()=>{n(),r(),i(),t(),{expect:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Compositions/ControlDeck`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},s={render:()=>{let e=document.createElement(`div`);e.className=`c-map-deck`;let t=document.createElement(`contour-tabs`);t.setAttribute(`items`,JSON.stringify([{label:`Layers`,value:`layers`},{label:`Legend`,value:`legend`},{label:`Style`,value:`style`}])),t.setAttribute(`value`,`layers`),e.appendChild(t);let n=document.createElement(`div`);n.className=`c-map-deck__body`;let r=document.createElement(`div`);r.className=`c-map-deck__section`,r.dataset.tab=`layers`;let i=document.createElement(`contour-layer-panel`);i.setAttribute(`items`,JSON.stringify([{name:`Catchment`,color:`#2f8f83`,count:12,visible:!0},{name:`Routes`,color:`#61758a`,count:86,visible:!0}])),r.appendChild(i);let a=document.createElement(`div`);a.className=`c-map-deck__section`,a.dataset.tab=`legend`,a.hidden=!0;let o=document.createElement(`contour-map-legend`);o.setAttribute(`items`,JSON.stringify([{label:`Catchment`,color:`#2f8f83`,pressed:!0},{label:`Routes`,color:`#61758a`}])),a.appendChild(o);let s=document.createElement(`div`);s.className=`c-map-deck__section`,s.dataset.tab=`style`,s.hidden=!0;let c=document.createElement(`contour-style-panel`);c.setAttribute(`title`,`Style`);let l=document.createElement(`contour-basemap-switcher`);return l.setAttribute(`items`,JSON.stringify([{label:`Streets`},{label:`Satellite`}])),c.appendChild(l),s.appendChild(c),n.append(r,a,s),e.appendChild(n),t.addEventListener(`change`,e=>{let n=e.detail?.value??t.getAttribute(`value`);[r,a,s].forEach(e=>{e.hidden=e.dataset.tab!==n})}),i.addEventListener(`change`,()=>{let e=JSON.parse(o.getAttribute(`items`));o.setAttribute(`items`,JSON.stringify(e))}),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`);await a(t).toBeTruthy(),await a(e.querySelector(`.c-map-deck`)).toBeTruthy(),await a(e.querySelectorAll(`.c-map-deck__section`).length).toBe(3),await a(e.querySelector(`contour-layer-panel .c-layer-panel__toggle`)).toBeTruthy(),t.setAttribute(`value`,`legend`),t.dispatchEvent(new CustomEvent(`change`,{detail:{value:`legend`},bubbles:!0}));let n=e.querySelector(`[data-tab="legend"]`);await a(n.hidden).toBe(!1)}},c=[`LayerLegendStyle`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const deck = document.createElement("div");
    deck.className = "c-map-deck";

    const tabs = document.createElement("contour-tabs");
    tabs.setAttribute("items", JSON.stringify([
      { label: "Layers", value: "layers" },
      { label: "Legend", value: "legend" },
      { label: "Style", value: "style" },
    ]));
    tabs.setAttribute("value", "layers");
    deck.appendChild(tabs);

    const body = document.createElement("div");
    body.className = "c-map-deck__body";

    const secLayers = document.createElement("div");
    secLayers.className = "c-map-deck__section";
    secLayers.dataset.tab = "layers";
    const layers = document.createElement("contour-layer-panel");
    layers.setAttribute("items", JSON.stringify([
      { name: "Catchment", color: "#2f8f83", count: 12, visible: true },
      { name: "Routes", color: "#61758a", count: 86, visible: true },
    ]));
    secLayers.appendChild(layers);

    const secLegend = document.createElement("div");
    secLegend.className = "c-map-deck__section";
    secLegend.dataset.tab = "legend";
    secLegend.hidden = true;
    const legend = document.createElement("contour-map-legend");
    legend.setAttribute("items", JSON.stringify([
      { label: "Catchment", color: "#2f8f83", pressed: true },
      { label: "Routes", color: "#61758a" },
    ]));
    secLegend.appendChild(legend);

    const secStyle = document.createElement("div");
    secStyle.className = "c-map-deck__section";
    secStyle.dataset.tab = "style";
    secStyle.hidden = true;
    const style = document.createElement("contour-style-panel");
    style.setAttribute("title", "Style");
    const basemap = document.createElement("contour-basemap-switcher");
    basemap.setAttribute("items", JSON.stringify([{ label: "Streets" }, { label: "Satellite" }]));
    style.appendChild(basemap);
    secStyle.appendChild(style);

    body.append(secLayers, secLegend, secStyle);
    deck.appendChild(body);

    tabs.addEventListener("change", (e) => {
      const v = e.detail?.value ?? tabs.getAttribute("value");
      [secLayers, secLegend, secStyle].forEach((s) => {
        s.hidden = s.dataset.tab !== v;
      });
    });

    // consumer wiring: layer toggle syncs legend pressed state
    layers.addEventListener("change", () => {
      const items = JSON.parse(legend.getAttribute("items"));
      legend.setAttribute("items", JSON.stringify(items));
    });

    return deck;
  },
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    await expect(tabs).toBeTruthy();
    await expect(canvasElement.querySelector(".c-map-deck")).toBeTruthy();
    await expect(canvasElement.querySelectorAll(".c-map-deck__section").length).toBe(3);
    await expect(canvasElement.querySelector("contour-layer-panel .c-layer-panel__toggle")).toBeTruthy();
    tabs.setAttribute("value", "legend");
    tabs.dispatchEvent(new CustomEvent("change", { detail: { value: "legend" }, bubbles: true }));
    const legendSection = canvasElement.querySelector('[data-tab="legend"]');
    await expect(legendSection.hidden).toBe(false);
  },
}`,...s.parameters?.docs?.source}}}})))()}l();export{s as LayerLegendStyle,c as __namedExportsOrder,o as default};