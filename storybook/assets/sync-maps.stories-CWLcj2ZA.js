import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-Bruwtiwj.js";var i,a,o,s,c;function l(){return(l=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Map/SyncMaps`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o=e=>({on(){},off(){},getCenter:()=>({lng:-.1,lat:51.5}),getZoom:()=>12,jumpTo(t){e.push(t)},flyTo(t){e.push(t)}}),s={render:()=>{let e=document.createElement(`contour-sync-maps`);e.setAttribute(`label`,`Synchronized maps`);for(let t=0;t<2;t++){let n=document.createElement(`contour-map-area`);n.setAttribute(`aria-label`,`Map ${t+1}`),e.appendChild(n)}return e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sync-maps`);await i(t).toHaveClass(/c-sync-maps/);let n=t.querySelectorAll(`contour-map-area`);await i(n.length).toBe(2);let r=[],a=[];n[0].attachMap(o(r)),n[1].attachMap(o(a)),n[0].dispatchEvent(new CustomEvent(`contour:map-viewport`,{bubbles:!0,composed:!0,detail:{center:{lng:-.08,lat:51.52},zoom:13}})),await i(a.length).toBe(1),await i(a[0].center).toEqual({lng:-.08,lat:51.52}),await i(a[0].zoom).toBe(13),await i(r.length).toBe(0),await i(t.querySelector(`.c-sync-maps__readout`).textContent).toContain(`51.520`)}},c=[`Default`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const deck = document.createElement("contour-sync-maps");
    deck.setAttribute("label", "Synchronized maps");
    for (let i = 0; i < 2; i++) {
      const map = document.createElement("contour-map-area");
      map.setAttribute("aria-label", \`Map \${i + 1}\`);
      deck.appendChild(map);
    }
    return deck;
  },
  play: async ({ canvasElement }) => {
    const deck = canvasElement.querySelector("contour-sync-maps");
    await expect(deck).toHaveClass(/c-sync-maps/);
    const maps = deck.querySelectorAll("contour-map-area");
    await expect(maps.length).toBe(2);
    const callsA = [];
    const callsB = [];
    maps[0].attachMap(stubEngine(callsA));
    maps[1].attachMap(stubEngine(callsB));
    // Leader moves: dispatch the viewport event the engine seam emits.
    maps[0].dispatchEvent(new CustomEvent("contour:map-viewport", {
      bubbles: true,
      composed: true,
      detail: { center: { lng: -0.08, lat: 51.52 }, zoom: 13 },
    }));
    await expect(callsB.length).toBe(1);
    await expect(callsB[0].center).toEqual({ lng: -0.08, lat: 51.52 });
    await expect(callsB[0].zoom).toBe(13);
    await expect(callsA.length).toBe(0);
    await expect(deck.querySelector(".c-sync-maps__readout").textContent).toContain("51.520");
  },
}`,...s.parameters?.docs?.source}}}})))()}l();export{s as Default,c as __namedExportsOrder,a as default};