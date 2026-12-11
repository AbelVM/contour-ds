import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-DPT9Kzqz.js";import{t as i}from"./content-Cho8I7G0.js";import{t as a}from"./map-Bruwtiwj.js";var o,s,c,l,u;function d(){return(d=e((()=>{n(),i(),a(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/JourneyPlanner`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},c=[{mode:`walk`,label:`Walk to station`,distance:`0.4 km`,duration:`5 min`,steps:[{instruction:`Head north`,distance:`0.2 km`},{instruction:`Turn right`,distance:`0.2 km`}]},{mode:`transit`,label:`Bus 42`,distance:`6.2 km`,duration:`18 min`,steps:[{instruction:`Board at stop A`,distance:`6.2 km`},{instruction:`Alight at stop B`,distance:`0 km`}]}],l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-geocoder`);t.setAttribute(`placeholder`,`Origin`);let n=document.createElement(`contour-geocoder`);n.setAttribute(`placeholder`,`Destination`),e.appendChild(t),e.appendChild(n);let r=document.createElement(`contour-route-panel`);r.setAttribute(`legs`,JSON.stringify(c)),e.appendChild(r);let i=document.createElement(`contour-elevation`);i.setAttribute(`points`,JSON.stringify([0,100,200,300,400])),i.setAttribute(`path`,JSON.stringify([{distance:0,lat:51.5,lng:-.1},{distance:4,lat:51.54,lng:-.06}])),i.setAttribute(`unit`,`m`),i.setAttribute(`distance-unit`,`km`),e.appendChild(i);let a=document.createElement(`contour-map-area`);a.style.blockSize=`14rem`,a.style.border=`1px solid var(--color-border)`,a.style.borderRadius=`var(--radius-md)`,e.appendChild(a);let o=document.createElement(`contour-layer-panel`);return e.appendChild(o),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-route-panel`),n=e.querySelector(`contour-elevation`),r=e.querySelector(`contour-map-area`);r.attachMap({on(){},off(){},getCenter:()=>({lng:0,lat:0}),getZoom:()=>10});let i=[];t.addEventListener(`contour:route-select`,e=>i.push(e.detail)),Array.from(t.querySelectorAll(`button`)).find(e=>e.textContent.includes(`Bus 42`)).click(),o(i.length).toBe(1),o(i[0].mode).toBe(`transit`);let a=t.querySelector(`.c-route-panel__steps:not([hidden])`);o(a).toBeTruthy();let s=[];r.addEventListener(`contour:elevation-marker`,e=>s.push(e.detail));let c=n.querySelector(`.c-elevation__plot`).getBoundingClientRect();n.dispatchEvent(new PointerEvent(`pointermove`,{clientX:c.left+c.width/2,bubbles:!0,composed:!0})),o(s.length).toBe(1),o(s[0].lat).toBeCloseTo(51.52,6),o(s[0].lng).toBeCloseTo(-.08,6)}},u=[`Default`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const origin = document.createElement("contour-geocoder");
    origin.setAttribute("placeholder", "Origin");
    const dest = document.createElement("contour-geocoder");
    dest.setAttribute("placeholder", "Destination");
    wrap.appendChild(origin);
    wrap.appendChild(dest);

    const panel = document.createElement("contour-route-panel");
    panel.setAttribute("legs", JSON.stringify(legs));
    wrap.appendChild(panel);

    const profile = document.createElement("contour-elevation");
    profile.setAttribute("points", JSON.stringify([0, 100, 200, 300, 400]));
    profile.setAttribute("path", JSON.stringify([
      { distance: 0, lat: 51.500, lng: -0.100 },
      { distance: 4, lat: 51.540, lng: -0.060 },
    ]));
    profile.setAttribute("unit", "m");
    profile.setAttribute("distance-unit", "km");
    wrap.appendChild(profile);

    const map = document.createElement("contour-map-area");
    map.style.blockSize = "14rem";
    map.style.border = "1px solid var(--color-border)";
    map.style.borderRadius = "var(--radius-md)";
    wrap.appendChild(map);

    const layerPanel = document.createElement("contour-layer-panel");
    wrap.appendChild(layerPanel);

    return wrap;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-route-panel");
    const profile = canvasElement.querySelector("contour-elevation");
    const map = canvasElement.querySelector("contour-map-area");

    const engine = { on() {}, off() {}, getCenter: () => ({ lng: 0, lat: 0 }), getZoom: () => 10 };
    map.attachMap(engine);

    const routeEvents = [];
    panel.addEventListener("contour:route-select", (e) => routeEvents.push(e.detail));
    const transitBtn = Array.from(panel.querySelectorAll("button")).find((b) => b.textContent.includes("Bus 42"));
    transitBtn.click();
    expect(routeEvents.length).toBe(1);
    expect(routeEvents[0].mode).toBe("transit");
    const steps = panel.querySelector(".c-route-panel__steps:not([hidden])");
    expect(steps).toBeTruthy();

    const markerEvents = [];
    map.addEventListener("contour:elevation-marker", (e) => markerEvents.push(e.detail));
    const plot = profile.querySelector(".c-elevation__plot");
    const rect = plot.getBoundingClientRect();
    profile.dispatchEvent(new PointerEvent("pointermove", {
      clientX: rect.left + rect.width / 2,
      bubbles: true, composed: true,
    }));

    expect(markerEvents.length).toBe(1);
    expect(markerEvents[0].lat).toBeCloseTo(51.520, 6);
    expect(markerEvents[0].lng).toBeCloseTo(-0.080, 6);
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as Default,u as __namedExportsOrder,s as default};