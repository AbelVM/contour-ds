import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-BhdpECP4.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Map/MapKeyboard`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o=(e={})=>({on(){},off(){},getCenter:()=>({lng:0,lat:0}),getZoom:()=>10,zoomIn:()=>{},zoomOut:()=>{},__contourCapabilities:{keyboardNav:!0,...e}}),s=(e,t)=>{let n=document.createElement(`div`);n.style.display=`flex`,n.style.gap=`var(--space-sm)`,n.style.padding=`var(--space-sm)`;let r=document.createElement(`contour-map-area`);return r.style.blockSize=`14rem`,r.style.inlineSize=`20rem`,r.style.border=`1px solid var(--color-border)`,r.style.borderRadius=`var(--radius-md)`,n.appendChild(r),e.appendChild(n),{map:r}},c={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let{map:t}=s(e,{}),n=o();t.attachMap(n),i(t.getAttribute(`aria-keyshortcuts`)).toBe(`ArrowUp ArrowDown ArrowLeft ArrowRight + - 0`);let r=[];t.addEventListener(`contour:map-control`,e=>r.push(e.detail)),t.focus(),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowRight`,bubbles:!0,composed:!0})),i(r).toHaveLength(1),i(r[0]).toEqual({control:`pan`,value:{dx:1,dy:0}}),r.length=0,t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`+`,bubbles:!0,composed:!0})),i(r).toHaveLength(1),i(r[0]).toEqual({control:`zoom`,value:1}),r.length=0,t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`0`,bubbles:!0,composed:!0})),i(r).toHaveLength(1),i(r[0]).toEqual({control:`reset`})}},l={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let{map:t}=s(e,{}),n=o({keyboardNav:!1});t.attachMap(n),i(t.hasAttribute(`aria-keyshortcuts`)).toBe(!1);let r=[];t.addEventListener(`contour:map-control`,e=>r.push(e.detail)),t.focus(),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowRight`,bubbles:!0,composed:!0})),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`+`,bubbles:!0,composed:!0})),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`0`,bubbles:!0,composed:!0})),i(r).toHaveLength(0)}},u={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let{map:t}=s(e,{}),n=o();t.attachMap(n);let r=[];t.addEventListener(`contour:map-control`,e=>r.push(e.detail));let a=document.createElement(`input`);a.setAttribute(`aria-label`,`Search places`),t.appendChild(a),a.focus(),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowRight`,bubbles:!0,composed:!0})),i(r).toHaveLength(0),t.focus(),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowRight`,bubbles:!0,composed:!0})),i(r).toHaveLength(1),i(r[0]).toEqual({control:`pan`,value:{dx:1,dy:0}})}},d={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let{map:t}=s(e,{}),n=o();t.attachMap(n);let r=[];t.addEventListener(`contour:map-control`,e=>r.push(e.detail)),t.focus(),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowUp`,bubbles:!0,composed:!0})),i(r[r.length-1]).toEqual({control:`pan`,value:{dx:0,dy:-1}}),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowDown`,bubbles:!0,composed:!0})),i(r[r.length-1]).toEqual({control:`pan`,value:{dx:0,dy:1}}),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowLeft`,bubbles:!0,composed:!0})),i(r[r.length-1]).toEqual({control:`pan`,value:{dx:-1,dy:0}}),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowRight`,bubbles:!0,composed:!0})),i(r[r.length-1]).toEqual({control:`pan`,value:{dx:1,dy:0}})}},f={render:()=>document.createElement(`div`),play:async({canvasElement:e})=>{let{map:t}=s(e,{}),n=o();t.attachMap(n);let r=[];t.addEventListener(`contour:map-control`,e=>r.push(e.detail)),t.focus(),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`+`,bubbles:!0,composed:!0})),i(r[r.length-1]).toEqual({control:`zoom`,value:1}),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`=`,bubbles:!0,composed:!0})),i(r[r.length-1]).toEqual({control:`zoom`,value:1}),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`-`,bubbles:!0,composed:!0})),i(r[r.length-1]).toEqual({control:`zoom`,value:-1}),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`_`,bubbles:!0,composed:!0})),i(r[r.length-1]).toEqual({control:`zoom`,value:-1})}},p=[`KeyboardNavEnabled`,`KeyboardNavDisabled`,`TypingGuard`,`AllArrowKeys`,`ZoomKeys`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map } = mount(canvasElement, {});
    const engine = baseEngine();
    map.attachMap(engine);

    // Verify aria-keyshortcuts is advertised.
    expect(map.getAttribute("aria-keyshortcuts")).toBe("ArrowUp ArrowDown ArrowLeft ArrowRight + - 0");

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    // Focus the map container.
    map.focus();

    // ArrowRight → pan recorded.
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "pan", value: { dx: 1, dy: 0 } });

    // "+" → zoom.
    controls.length = 0;
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true, composed: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "zoom", value: 1 });

    // "0" → reset.
    controls.length = 0;
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true, composed: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "reset" });
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map } = mount(canvasElement, {});
    const engine = baseEngine({ keyboardNav: false });
    map.attachMap(engine);

    // No aria-keyshortcuts when capability is false.
    expect(map.hasAttribute("aria-keyshortcuts")).toBe(false);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.focus();
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true, composed: true }));
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true, composed: true }));

    // No controls emitted when capability is false.
    expect(controls).toHaveLength(0);
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map } = mount(canvasElement, {});
    const engine = baseEngine();
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    // Focus an input inside the host, then press ArrowRight — should not pan.
    const input = document.createElement("input");
    input.setAttribute("aria-label", "Search places");
    map.appendChild(input);
    input.focus();

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(controls).toHaveLength(0);

    // Focus the map itself, ArrowRight should pan.
    map.focus();
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "pan", value: { dx: 1, dy: 0 } });
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map } = mount(canvasElement, {});
    const engine = baseEngine();
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.focus();

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "pan", value: { dx: 0, dy: -1 } });

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "pan", value: { dx: 0, dy: 1 } });

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "pan", value: { dx: -1, dy: 0 } });

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "pan", value: { dx: 1, dy: 0 } });
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map } = mount(canvasElement, {});
    const engine = baseEngine();
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.focus();

    // "+" and "=" both zoom in.
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "zoom", value: 1 });

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "=", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "zoom", value: 1 });

    // "-" and "_" both zoom out.
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "-", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "zoom", value: -1 });

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "_", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "zoom", value: -1 });
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{d as AllArrowKeys,l as KeyboardNavDisabled,c as KeyboardNavEnabled,u as TypingGuard,f as ZoomKeys,p as __namedExportsOrder,a as default};