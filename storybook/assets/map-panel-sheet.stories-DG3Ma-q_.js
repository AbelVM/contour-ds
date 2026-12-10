import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-CdUZ443c.js";var i,a,o,s;function c(){return(c=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Map/PanelSheet`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},o={render:()=>{let e=document.createElement(`contour-map-area`);e.setAttribute(`aria-label`,`Map with panel sheet`);let t=document.createElement(`div`);t.className=`c-map-panel c-map-panel--bottom`,t.setAttribute(`data-snap`,`half`);let n=document.createElement(`button`);n.className=`c-map-panel__handle`,n.setAttribute(`aria-label`,`Drag to resize panel`),n.type=`button`,t.appendChild(n);let r=document.createElement(`div`);r.className=`c-map-panel__content`,r.textContent=`Panel content `;let i=document.createElement(`button`);return i.type=`button`,i.className=`c-btn c-btn--sm`,i.textContent=`Panel action`,r.appendChild(i),t.appendChild(r),e.appendChild(t),n.addEventListener(`click`,()=>{let e=[`peek`,`half`,`full`],n=e.indexOf(t.getAttribute(`data-snap`));t.setAttribute(`data-snap`,e[(n+1)%e.length])}),e},play:async({canvasElement:e})=>{let t=e.querySelector(`.c-map-panel`);await i(t).toBeTruthy();let n=t.querySelector(`.c-map-panel__handle`);await i(n).toBeTruthy(),await i(n.tagName).toBe(`BUTTON`),await i(n.getAttribute(`aria-label`)).toBeTruthy();let r=t.querySelector(`.c-map-panel__content`);await i(r).toBeTruthy(),n.click(),await i(t.getAttribute(`data-snap`)).toBe(`full`)}},s=[`Default`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => {
    const area = document.createElement("contour-map-area");
    area.setAttribute("aria-label", "Map with panel sheet");
    const panel = document.createElement("div");
    panel.className = "c-map-panel c-map-panel--bottom";
    panel.setAttribute("data-snap", "half");
    const handle = document.createElement("button");
    handle.className = "c-map-panel__handle";
    handle.setAttribute("aria-label", "Drag to resize panel");
    handle.type = "button";
    panel.appendChild(handle);
    const content = document.createElement("div");
    content.className = "c-map-panel__content";
    content.textContent = "Panel content ";
    // Visible focusable content: the handle is display:none at >=40rem, and
    // a scrollable region needs keyboard access at every width (axe
    // scrollable-region-focusable).
    const action = document.createElement("button");
    action.type = "button";
    action.className = "c-btn c-btn--sm";
    action.textContent = "Panel action";
    content.appendChild(action);
    panel.appendChild(content);
    area.appendChild(panel);
    // consumer JS cycles snaps
    handle.addEventListener("click", () => {
      const snaps = ["peek", "half", "full"];
      const i = snaps.indexOf(panel.getAttribute("data-snap"));
      panel.setAttribute("data-snap", snaps[(i + 1) % snaps.length]);
    });
    return area;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector(".c-map-panel");
    await expect(panel).toBeTruthy();
    const handle = panel.querySelector(".c-map-panel__handle");
    await expect(handle).toBeTruthy();
    await expect(handle.tagName).toBe("BUTTON");
    await expect(handle.getAttribute("aria-label")).toBeTruthy();
    const content = panel.querySelector(".c-map-panel__content");
    await expect(content).toBeTruthy();
    handle.click();
    await expect(panel.getAttribute("data-snap")).toBe("full");
  },
}`,...o.parameters?.docs?.source}}}})))()}c();export{o as Default,s as __namedExportsOrder,a as default};