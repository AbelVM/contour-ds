import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-CdUZ443c.js";var i,a,o,s;function c(){return(c=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Map/Fullscreen`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o={render:()=>{let e=document.createElement(`contour-map-area`);return e.setAttribute(`aria-label`,`Fullscreen map`),e.setAttribute(`controls`,JSON.stringify([{label:`Zoom in`,action:`zoomIn`},{label:`Fullscreen`,action:`fullscreen`}])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-area`);await i(t).toBeTruthy();let n=t.querySelector(`.c-map-slot__control[data-map-action="fullscreen"]`);await i(n).toBeTruthy(),await i(n.querySelector(`use`)?.getAttribute(`href`)).toBe(`#i-maximize`);let r=0;t.requestFullscreen=()=>(r++,Promise.resolve()),n.click(),await i(r).toBe(1);let a=[];t.addEventListener(`contour:map-fullscreen`,e=>a.push(e.detail)),Object.defineProperty(document,"fullscreenElement",{configurable:!0,get:()=>t});try{document.dispatchEvent(new Event(`fullscreenchange`)),await i(a).toEqual([{fullscreen:!0}])}finally{delete document.fullscreenElement}}},s=[`Default`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => {
    const map = document.createElement("contour-map-area");
    map.setAttribute("aria-label", "Fullscreen map");
    map.setAttribute("controls", JSON.stringify([
      { label: "Zoom in", action: "zoomIn" },
      { label: "Fullscreen", action: "fullscreen" },
    ]));
    return map;
  },
  play: async ({ canvasElement }) => {
    const map = canvasElement.querySelector("contour-map-area");
    await expect(map).toBeTruthy();
    const btn = map.querySelector('.c-map-slot__control[data-map-action="fullscreen"]');
    await expect(btn).toBeTruthy();
    await expect(btn.querySelector("use")?.getAttribute("href")).toBe("#i-maximize");

    // Stub the DOM fullscreen API: the story asserts the toggle contract,
    // not the browser's permission prompt.
    let entered = 0;
    map.requestFullscreen = () => { entered++; return Promise.resolve(); };
    btn.click();
    await expect(entered).toBe(1);

    // Simulate the browser entering fullscreen on this host: the component
    // resizes the engine, announces contour:map-fullscreen and focuses.
    const seen = [];
    map.addEventListener("contour:map-fullscreen", (e) => seen.push(e.detail));
    Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => map });
    try {
      document.dispatchEvent(new Event("fullscreenchange"));
      await expect(seen).toEqual([{ fullscreen: true }]);
    } finally {
      delete document.fullscreenElement;
    }
  },
}`,...o.parameters?.docs?.source}}}})))()}c();export{o as Default,s as __namedExportsOrder,a as default};