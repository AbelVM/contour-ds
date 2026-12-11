import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-Bucz6YsQ.js";import{t as i}from"./ui-overlays-BHYOKQI7.js";import{t as a}from"./map-BE4A5aC5.js";var o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),a(),r(),i(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Map/Elevation Sync`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},c=()=>({on(){},off(){},getCenter:()=>({lng:0,lat:0}),getZoom:()=>10}),l=(e,t)=>{let n=document.createElement(`div`);n.style.display=`flex`,n.style.gap=`var(--space-sm)`,n.style.padding=`var(--space-sm)`;let r=document.createElement(`contour-elevation`);r.setAttribute(`points`,JSON.stringify([0,100,200,300,400])),r.setAttribute(`path`,JSON.stringify([{distance:0,lat:51.5,lng:-.1},{distance:4,lat:51.54,lng:-.06}])),r.setAttribute(`unit`,`m`),r.setAttribute(`distance-unit`,`km`),n.appendChild(r);let i=document.createElement(`contour-map-area`);i.style.blockSize=`14rem`,i.style.inlineSize=`20rem`,i.style.border=`1px solid var(--color-border)`,i.style.borderRadius=`var(--radius-md)`,n.appendChild(i);let a=document.createElement(`contour-style-panel`);return a.setAttribute(`single`,``),i.appendChild(a),e.appendChild(n),{profile:r,map:i,panel:a}},u={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let{profile:t,map:n}=l(e,{}),r={...c(),__contourCapabilities:{}};n.attachMap(r);let i=[];n.addEventListener(`contour:elevation-marker`,e=>i.push(e.detail));let a=t.querySelector(`.c-elevation__plot`).getBoundingClientRect();t.dispatchEvent(new PointerEvent(`pointermove`,{clientX:a.left+a.width/2,bubbles:!0,composed:!0})),o(i).toHaveLength(1),o(i[0].lat).toBeCloseTo(51.52,6),o(i[0].lng).toBeCloseTo(-.08,6)}},d={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let{map:t,panel:n}=l(e,{});t.attachMap({...c(),__contourCapabilities:{pitch:!0,terrain:!0}}),n.attributeChangedCallback(`__rerender__`,null,``),o(n.querySelector(`.c-style-panel__pitch`)).toBeTruthy(),o(n.querySelector(`.c-style-panel__terrain`)).toBeTruthy();let r=null;n.addEventListener(`contour:map-control`,e=>{r=e.detail});let i=n.querySelector(`.c-style-panel__pitch`);i.value=`30`,i.dispatchEvent(new Event(`input`,{bubbles:!0})),o(r).toEqual({control:`pitch`,value:30}),n.addEventListener(`contour:map-control`,e=>{r=e.detail}),n.querySelector(`.c-style-panel__terrain`).dispatchEvent(new MouseEvent(`click`,{bubbles:!0})),o(r).toEqual({control:`terrain`,value:!0})}},f={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let{map:t,panel:n}=l(e,{});t.attachMap({...c(),__contourCapabilities:{}}),n.attributeChangedCallback(`__rerender__`,null,``),o(n.querySelector(`.c-style-panel__pitch`)).toBeNull(),o(n.querySelector(`.c-style-panel__terrain`)).toBeNull()}},p=[`Default`,`PitchOn`,`PitchOff`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { profile, map } = mount(canvasElement, {});
    const engine = { ...baseEngine(), __contourCapabilities: {} };
    map.attachMap(engine);
    const calls = [];
    map.addEventListener("contour:elevation-marker", (e) => calls.push(e.detail));

    // Scrub the profile at its horizontal midpoint: target distance is the path
    // midpoint (2 km), which interpolates to lat 51.520, lng -0.080.
    const plot = profile.querySelector(".c-elevation__plot");
    const rect = plot.getBoundingClientRect();
    profile.dispatchEvent(new PointerEvent("pointermove", {
      clientX: rect.left + rect.width / 2,
      bubbles: true, composed: true,
    }));

    expect(calls).toHaveLength(1);
    expect(calls[0].lat).toBeCloseTo(51.520, 6);
    expect(calls[0].lng).toBeCloseTo(-0.080, 6);
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map, panel } = mount(canvasElement, {});
    map.attachMap({ ...baseEngine(), __contourCapabilities: { pitch: true, terrain: true } });
    // The panel rendered before the engine was attached; re-render so it reads
    // the negotiated capabilities (R37-089).
    panel.attributeChangedCallback("__rerender__", null, "");

    expect(panel.querySelector(".c-style-panel__pitch")).toBeTruthy();
    expect(panel.querySelector(".c-style-panel__terrain")).toBeTruthy();

    let emitted = null;
    panel.addEventListener("contour:map-control", (e) => { emitted = e.detail; });
    const pitch = panel.querySelector(".c-style-panel__pitch");
    pitch.value = "30";
    pitch.dispatchEvent(new Event("input", { bubbles: true }));
    expect(emitted).toEqual({ control: "pitch", value: 30 });

    panel.addEventListener("contour:map-control", (e) => { emitted = e.detail; });
    const terrain = panel.querySelector(".c-style-panel__terrain");
    terrain.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(emitted).toEqual({ control: "terrain", value: true });
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map, panel } = mount(canvasElement, {});
    map.attachMap({ ...baseEngine(), __contourCapabilities: {} });
    panel.attributeChangedCallback("__rerender__", null, "");

    expect(panel.querySelector(".c-style-panel__pitch")).toBeNull();
    expect(panel.querySelector(".c-style-panel__terrain")).toBeNull();
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{u as Default,f as PitchOff,d as PitchOn,p as __namedExportsOrder,s as default};