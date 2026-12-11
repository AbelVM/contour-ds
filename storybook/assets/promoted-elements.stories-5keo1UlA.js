import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import"./iframe-BXFi4Qht.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./interaction-BFIihTvG.js";import{t as i}from"./feedback-eXYSHOfW.js";import{n as a,r as ee}from"./metadata-OvX-_BZD.js";import{t as o}from"./ui-atoms-Bucz6YsQ.js";import{t as s}from"./ui-feedback-CNrblm3G.js";import{t as c}from"./ui-menus-CwdCEkow.js";import{t as l}from"./ui-overlays-BHYOKQI7.js";import{t as u}from"./ui-inputs-B0f2AETk.js";import{t as d}from"./ui-data-K02wjjKd.js";import{t as f}from"./data-DvXEt-00.js";import{t as p}from"./content-Cho8I7G0.js";import{t as m}from"./dashboard-BUwzmrwj.js";import{t as h}from"./docs-CVR0zc5q.js";import{t as g}from"./forms-C7LBbiR2.js";import{t as _}from"./layout-BVnManNG.js";import{t as v}from"./map-BE4A5aC5.js";import{t as y}from"./misc-WlHkAjeV.js";import{t as b}from"./navigation-B0EYIGNi.js";import{t as x}from"./registration-frBNrntc.js";import{t as S}from"./shadow-B-9EkaR_.js";import{n as C,r as w,t as T}from"./fixtures-eBgUsXs8.js";function E(e){return{args:C(e),argTypes:a(e),render:t=>{let n=T(document.createElement(e),e);for(let[e,r]of Object.entries(t))r!==void 0&&n.setAttribute(e,String(r));return n},play:async({canvasElement:t})=>{let n=t.querySelector(e);await D(n).toBeTruthy(),await D(n.matches(`:defined`)).toBe(!0);let r=/(^|\s)c-/.test(n.className)||!!n.querySelector(`svg`);await D(r).toBe(!0),Object.keys(C(e)).length&&await D((n.textContent||``).trim()).not.toMatch(/no data|error|empty/i)}}}var D,O,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{n(),p(),m(),f(),h(),i(),g(),r(),_(),v(),y(),b(),x(),S(),o(),s(),c(),l(),u(),d(),w(),ee(),t(),{expect:D,userEvent:O}=__STORYBOOK_MODULE_TEST__,k={title:`Contour/Promoted`,tags:[`autodocs`],parameters:{a11y:{test:`todo`},issue:`SB-31`,a11yTodo:{owner:`Contour maintainers`,rootCause:`generated fixture spans an incomplete context`,mitigation:`promote mature elements to focused stories`,review:`2027-01-09`}}},A={render:()=>{let e=document.createElement(`contour-check`);return e.setAttribute(`label`,`I accept the terms`),e.setAttribute(`name`,`terms`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-check`);await D(t).toHaveClass(/c-check/),await D(t).toHaveTextContent(/I accept the terms/);let n=t.querySelector(`input[type='checkbox']`);await D(n).toBeTruthy(),await D(n.checked).toBe(!1),await O.click(n),await D(n.checked).toBe(!0)}},j={render:()=>{let e=document.createElement(`contour-radio`);return e.setAttribute(`label`,`North loop`),e.setAttribute(`name`,`route`),e.setAttribute(`value`,`north`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-radio`);await D(t).toHaveClass(/c-radio/);let n=t.querySelector(`input[type='radio']`);await D(n).toBeTruthy(),await D(n.checked).toBe(!1),await O.click(n),await D(n.checked).toBe(!0)}},M={render:()=>{let e=document.createElement(`contour-number-field`);return e.setAttribute(`label`,`Stops`),e.setAttribute(`value`,`5`),e.setAttribute(`min`,`1`),e.setAttribute(`max`,`20`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-number-field`).querySelector(`input[type='number']`);await D(t).toBeTruthy(),await D(t.value).toBe(`5`),await D(t).toHaveAttribute(`role`,`spinbutton`)}},N={render:()=>{let e=document.createElement(`contour-color-picker`);return e.setAttribute(`label`,`Accent`),e.setAttribute(`value`,`#2563eb`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-color-picker`).querySelector(`input[type='color']`);await D(t).toBeTruthy(),await D(t.value).toBe(`#2563eb`)}},P={render:()=>{let e=document.createElement(`contour-time-picker`);return e.setAttribute(`label`,`Departure`),e.setAttribute(`value`,`09:30`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-picker`).querySelector(`input[type='time']`);await D(t).toBeTruthy(),await D(t.value).toBe(`09:30`)}},F={...E(`contour-breadcrumb`),parameters:{contour:{maturity:`complete-widget`}}},I={...E(`contour-range`),parameters:{contour:{maturity:`complete-widget`}}},L={...E(`contour-rating`),parameters:{contour:{maturity:`complete-widget`}}},R={...E(`contour-split-button`),parameters:{contour:{maturity:`complete-widget`}}},z={...E(`contour-dropdown`),parameters:{contour:{maturity:`complete-widget`}}},B={...E(`contour-fab`),parameters:{contour:{maturity:`complete-widget`}}},V={...E(`contour-skeleton`),parameters:{contour:{maturity:`scaffold`}}},H={...E(`contour-spinner`),parameters:{contour:{maturity:`complete-widget`}}},U={...E(`contour-steps`),parameters:{contour:{maturity:`complete-widget`}}},W={...E(`contour-pager`),parameters:{contour:{maturity:`complete-widget`}}},G={...E(`contour-icon`),parameters:{contour:{maturity:`complete-widget`}}},K={...E(`contour-avatar`),parameters:{contour:{maturity:`complete-widget`}}},q={...E(`contour-dot`),parameters:{contour:{maturity:`complete-widget`}}},J={...E(`contour-kbd`),parameters:{contour:{maturity:`complete-widget`}}},Y={...E(`contour-swatch`),parameters:{contour:{maturity:`complete-widget`}}},X={...E(`contour-small-multiples`),parameters:{contour:{maturity:`complete-widget`}}},Z={...E(`contour-selection-group`),parameters:{contour:{maturity:`complete-widget`}}},Q=[`Check`,`Radio`,`NumberField`,`ColorPicker`,`TimePicker`,`Breadcrumb`,`Range`,`Rating`,`SplitButton`,`Dropdown`,`Fab`,`Skeleton`,`Spinner`,`Steps`,`Pager`,`Icon`,`Avatar`,`Dot`,`Kbd`,`Swatch`,`SmallMultiples`,`SelectionGroup`],A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-check");
    el.setAttribute("label", "I accept the terms");
    el.setAttribute("name", "terms");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-check");
    await expect(el).toHaveClass(/c-check/);
    await expect(el).toHaveTextContent(/I accept the terms/);
    const input = el.querySelector("input[type='checkbox']");
    await expect(input).toBeTruthy();
    // The native checkbox starts unchecked and toggles on click.
    await expect(input.checked).toBe(false);
    await userEvent.click(input);
    await expect(input.checked).toBe(true);
  },
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-radio");
    el.setAttribute("label", "North loop");
    el.setAttribute("name", "route");
    el.setAttribute("value", "north");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-radio");
    await expect(el).toHaveClass(/c-radio/);
    const input = el.querySelector("input[type='radio']");
    await expect(input).toBeTruthy();
    await expect(input.checked).toBe(false);
    await userEvent.click(input);
    await expect(input.checked).toBe(true);
  },
}`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-number-field");
    el.setAttribute("label", "Stops");
    el.setAttribute("value", "5");
    el.setAttribute("min", "1");
    el.setAttribute("max", "20");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-number-field");
    const input = el.querySelector("input[type='number']");
    await expect(input).toBeTruthy();
    // The \`value\` attribute is reflected onto the native number input, and the
    // field is a real spinbutton a user can edit.
    await expect(input.value).toBe("5");
    await expect(input).toHaveAttribute("role", "spinbutton");
  },
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-color-picker");
    el.setAttribute("label", "Accent");
    el.setAttribute("value", "#2563eb");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    const input = el.querySelector("input[type='color']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("#2563eb");
  },
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-time-picker");
    el.setAttribute("label", "Departure");
    el.setAttribute("value", "09:30");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    const input = el.querySelector("input[type='time']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("09:30");
  },
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-breadcrumb"), parameters: { contour: { maturity: "complete-widget" } } }`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-range"), parameters: { contour: { maturity: "complete-widget" } } }`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-rating"), parameters: { contour: { maturity: "complete-widget" } } }`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-split-button"), parameters: { contour: { maturity: "complete-widget" } } }`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-dropdown"), parameters: { contour: { maturity: "complete-widget" } } }`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-fab"), parameters: { contour: { maturity: "complete-widget" } } }`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-skeleton"), parameters: { contour: { maturity: "scaffold" } } }`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-spinner"), parameters: { contour: { maturity: "complete-widget" } } }`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-steps"), parameters: { contour: { maturity: "complete-widget" } } }`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-pager"), parameters: { contour: { maturity: "complete-widget" } } }`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-icon"), parameters: { contour: { maturity: "complete-widget" } } }`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-avatar"), parameters: { contour: { maturity: "complete-widget" } } }`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-dot"), parameters: { contour: { maturity: "complete-widget" } } }`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-kbd"), parameters: { contour: { maturity: "complete-widget" } } }`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-swatch"), parameters: { contour: { maturity: "complete-widget" } } }`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-small-multiples"), parameters: { contour: { maturity: "complete-widget" } } }`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-selection-group"), parameters: { contour: { maturity: "complete-widget" } } }`,...Z.parameters?.docs?.source}}}})))()}$();export{K as Avatar,F as Breadcrumb,A as Check,N as ColorPicker,q as Dot,z as Dropdown,B as Fab,G as Icon,J as Kbd,M as NumberField,W as Pager,j as Radio,I as Range,L as Rating,Z as SelectionGroup,V as Skeleton,X as SmallMultiples,H as Spinner,R as SplitButton,U as Steps,Y as Swatch,P as TimePicker,Q as __namedExportsOrder,k as default};