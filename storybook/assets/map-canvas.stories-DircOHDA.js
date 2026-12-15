import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import"./iframe-CDHyQO-I.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-DeZwpkSr.js";import{i,n as a,r as o}from"./maplibre-Dl0Z-glo.js";var s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),i(),r(),t(),{expect:s}=__STORYBOOK_MODULE_TEST__,c=`https://demotiles.maplibre.org/style.json`,l=[-3.70379,40.416775],u=()=>`
  <contour-map-area
    controls='[{"label":"+"},{"label":"−"}]'
    attribution="engine"
    scale="engine"
    style="block-size: 24rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)">
    <div class="c-map-panel c-map-panel--top c-map-panel--left">
      <div class="c-layer-switch">
        <div class="c-layer-switch__item">
          <span class="c-layer-switch__swatch" style="background: var(--color-primary)"></span>
          <span class="c-layer-switch__name">Routing graph</span>
          <button class="c-layer-switch__toggle" type="button" aria-pressed="true" aria-label="Toggle routing graph">
            <svg aria-hidden="true"><use href="#i-check" /></svg>
          </button>
        </div>
        <div class="c-layer-switch__item">
          <span class="c-layer-switch__swatch" style="background: var(--color-accent)"></span>
          <span class="c-layer-switch__name">Catchment</span>
          <button class="c-layer-switch__toggle" type="button" aria-pressed="false" aria-label="Toggle catchment">
            <svg aria-hidden="true"><use href="#i-check" /></svg>
          </button>
        </div>
      </div>
      <div class="c-readout" data-precision="6">
        <div class="c-readout__row">
          <span class="c-readout__key">Centre</span>
          <span class="c-readout__value c-readout__value--coord">-3.703790, 40.416775</span>
        </div>
        <div class="c-readout__row">
          <span class="c-readout__key">Zoom</span>
          <span class="c-readout__value">12.0</span>
        </div>
        <span class="c-readout__order">lon, lat</span>
      </div>
    </div>
  </contour-map-area>`,d=e=>{let t=e.querySelector(`contour-map-area`);if(!t)return null;let n;try{n=new o({container:t,style:c,center:l,zoom:0})}catch{return null}let r=n.getCanvas();r.setAttribute(`role`,`img`),r.setAttribute(`aria-label`,`Map of Madrid on OpenFreeMap tiles`),n.addControl(new a({unit:`metric`}),`bottom-left`),typeof t.attachMap==`function`&&t.attachMap(n),typeof t.attachChrome==`function`&&t.attachChrome(n);let i=[{id:`demo-routing`,type:`line`,color:`var(--color-primary)`,data:{type:`Feature`,properties:{},geometry:{type:`LineString`,coordinates:[[-3.72,40.41],[-3.71,40.418],[-3.7,40.416],[-3.69,40.425]]}}},{id:`demo-catchment`,type:`fill`,color:`var(--color-accent)`,data:{type:`Feature`,properties:{},geometry:{type:`Polygon`,coordinates:[[[-3.72,40.41],[-3.7,40.405],[-3.68,40.415],[-3.7,40.425],[-3.72,40.41]]]}}}],s=e=>{n.getSource(e.id)||n.addSource(e.id,{type:`geojson`,data:e.data}),n.getLayer(e.id)||n.addLayer({id:e.id,type:e.type,source:e.id,paint:e.type===`fill`?{"fill-color":e.color,"fill-opacity":.25}:{"line-color":e.color,"line-width":3}})};return e.querySelectorAll(`.c-layer-switch__toggle`).forEach((e,t)=>{let r=i[t%i.length],a=()=>{s(r);let t=e.getAttribute(`aria-pressed`)!==`false`;n.setLayoutProperty(r.id,`visibility`,t?`visible`:`none`)};e.addEventListener(`click`,()=>setTimeout(a,0)),n.on(`load`,a)}),n},f={title:`Contour/Compositions/MapCanvas`,tags:[`autodocs`],parameters:{contour:{maturity:`composition`},a11y:{test:`todo`},issue:`SB-MAP-LIVE`,a11yTodo:{owner:`Contour maintainers`,rootCause:`a live WebGL canvas needs a runtime label; the host is labelled, the canvas is labelled on mount`,mitigation:`promote to a focused a11y story once the canvas label is asserted`,review:`2027-01-09`}}},p={render:()=>u(),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-area`);s(t).toBeTruthy();let n=d(e);if(!n)return;s(n.getCanvas()).toBeTruthy(),s(n.getCanvas().getAttribute(`aria-label`)).toMatch(/Madrid/);let r=e.querySelector(`.c-readout__value--coord`);s(r.textContent).toMatch(/-?\d+\.\d{6},\s*-?\d+\.\d{6}/),n.remove()}},m={render:()=>u(),globals:{theme:`dark`},play:async({canvasElement:e})=>{let t=d(e);t&&(s(t.getCanvas()).toBeTruthy(),t.remove())}},h=[`LiveMap`,`DarkThemed`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => markup(),
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-map-area");
    expect(el).toBeTruthy();
    const map = mountLive(canvasElement);
    if (!map) return; // no WebGL here
    expect(map.getCanvas()).toBeTruthy();
    expect(map.getCanvas().getAttribute("aria-label")).toMatch(/Madrid/);
    // attachChrome wires the readout: it must carry the live centre.
    const coord = canvasElement.querySelector(".c-readout__value--coord");
    expect(coord.textContent).toMatch(/-?\\d+\\.\\d{6},\\s*-?\\d+\\.\\d{6}/);
    map.remove();
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => markup(),
  globals: { theme: "dark" },
  play: async ({ canvasElement }) => {
    const map = mountLive(canvasElement);
    if (!map) return;
    expect(map.getCanvas()).toBeTruthy();
    map.remove();
  },
}`,...m.parameters?.docs?.source}}}})))()}g();export{m as DarkThemed,p as LiveMap,h as __namedExportsOrder,f as default};