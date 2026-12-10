import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-CdUZ443c.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Map/MapDescription`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o=e=>({on(){},off(){},__contourCapabilities:{},transform:e}),s=e=>{let t=document.createElement(`contour-map-area`);return t.style.blockSize=`14rem`,t.style.inlineSize=`20rem`,t.style.border=`1px solid var(--color-border)`,t.style.borderRadius=`var(--radius-md)`,e.appendChild(t),t},c={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let t=s(e),n=o({zoom:12,center:{lat:51.505,lng:-.09}});t.attachMap(n);let r=t.querySelector(`.c-map-area__description`);await i(r).toBeTruthy(),await i(t).toHaveAttribute(`aria-describedby`,r.id),await i(r).toHaveClass(`visually-hidden`),i(r.textContent).toBe(``),await new Promise(e=>setTimeout(e,400)),i(r.textContent).toBe(`Map centred 51.505, -0.09 at zoom 12.`),n.transform.center={lat:48.856,lng:2.352},n.transform.zoom=13,t._emitViewport(),i(r.textContent).toBe(`Map centred 51.505, -0.09 at zoom 12.`),await new Promise(e=>setTimeout(e,400)),i(r.textContent).toBe(`Map centred 48.856, 2.352 at zoom 13.`),await i(t).toHaveAttribute(`aria-describedby`,r.id)}},l=[`Default`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const map = mount(canvasElement);
    const engine = baseEngine({ zoom: 12, center: { lat: 51.505, lng: -0.09 } });
    map.attachMap(engine);

    const desc = map.querySelector(".c-map-area__description");
    await expect(desc).toBeTruthy();
    await expect(map).toHaveAttribute("aria-describedby", desc.id);
    await expect(desc).toHaveClass("visually-hidden");
    // Empty before any viewport settle.
    expect(desc.textContent).toBe("");

    // Viewport settle (debounced ~300 ms) populates the description.
    await new Promise((r) => setTimeout(r, 400));
    expect(desc.textContent).toBe("Map centred 51.505, -0.09 at zoom 12.");

    // Moving the viewport updates the description after the next settle.
    engine.transform.center = { lat: 48.856, lng: 2.352 };
    engine.transform.zoom = 13;
    map._emitViewport();
    expect(desc.textContent).toBe("Map centred 51.505, -0.09 at zoom 12.");
    await new Promise((r) => setTimeout(r, 400));
    expect(desc.textContent).toBe("Map centred 48.856, 2.352 at zoom 13.");
    await expect(map).toHaveAttribute("aria-describedby", desc.id);
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as Default,l as __namedExportsOrder,a as default};