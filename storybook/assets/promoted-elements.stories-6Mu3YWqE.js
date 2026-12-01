import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import"./iframe-ttT-cfEt.js";import{t}from"./interaction-D26ztE2Y.js";import{t as n}from"./feedback-5En_lbrr.js";import{n as r,r as i}from"./metadata-x5UmXlrQ.js";import{t as a}from"./ui-atoms-Bd92JIxA.js";import{t as o}from"./ui-feedback-Brof7_P1.js";import{n as s,r as c,t as l}from"./ui-data-CHivzivS.js";import{t as u}from"./ui-inputs-BWxLK84_.js";import{t as d}from"./data-B0cyOaLg.js";import{t as f}from"./content-BQ3I83_g.js";import{t as p}from"./dashboard-yZ4zfrlh.js";import{t as m}from"./docs-B4IcRPH9.js";import{t as h}from"./forms-fQ4iJkRk.js";import{t as g}from"./layout-DgyV_ITF.js";import{t as _}from"./map-B5WHuDPg.js";import{t as v}from"./misc-FyykEuEd.js";import{t as y}from"./navigation-DbZPqHh1.js";import{t as b}from"./registration-SNWcMJmG.js";import{t as x}from"./shadow-DD0oF566.js";import{n as S,r as C,t as w}from"./fixtures-eBgUsXs8.js";function T(e){return{args:S(e),argTypes:r(e),render:t=>{let n=w(document.createElement(e),e);for(let[e,r]of Object.entries(t))r!==void 0&&n.setAttribute(e,String(r));return n},play:async({canvasElement:t})=>{let n=t.querySelector(e);await E(n).toBeTruthy(),await E(n.matches(`:defined`)).toBe(!0);let r=/(^|\s)c-/.test(n.className)||!!n.querySelector(`svg`);await E(r).toBe(!0),Object.keys(S(e)).length&&await E((n.textContent||``).trim()).not.toMatch(/no data|error|empty/i)}}}var E,D,O,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G,K,q,J,Y,X,Z;function Q(){return(Q=e((()=>{f(),p(),d(),m(),n(),h(),t(),g(),_(),v(),y(),b(),x(),a(),o(),c(),s(),u(),l(),C(),i(),{expect:E,userEvent:D}=__STORYBOOK_MODULE_TEST__,O={title:`Contour/Promoted`,tags:[`autodocs`],parameters:{a11y:{test:`todo`},issue:`SB-31`,a11yTodo:{owner:`Contour maintainers`,rootCause:`generated fixture spans an incomplete context`,mitigation:`promote mature elements to focused stories`,review:`2026-12-01`}}},k={render:()=>{let e=document.createElement(`contour-check`);return e.setAttribute(`label`,`I accept the terms`),e.setAttribute(`name`,`terms`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-check`);await E(t).toHaveClass(/c-check/),await E(t).toHaveTextContent(/I accept the terms/);let n=t.querySelector(`input[type='checkbox']`);await E(n).toBeTruthy(),await E(n.checked).toBe(!1),await D.click(n),await E(n.checked).toBe(!0)}},A={render:()=>{let e=document.createElement(`contour-radio`);return e.setAttribute(`label`,`North loop`),e.setAttribute(`name`,`route`),e.setAttribute(`value`,`north`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-radio`);await E(t).toHaveClass(/c-radio/);let n=t.querySelector(`input[type='radio']`);await E(n).toBeTruthy(),await E(n.checked).toBe(!1),await D.click(n),await E(n.checked).toBe(!0)}},j={render:()=>{let e=document.createElement(`contour-number-field`);return e.setAttribute(`label`,`Stops`),e.setAttribute(`value`,`5`),e.setAttribute(`min`,`1`),e.setAttribute(`max`,`20`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-number-field`).querySelector(`input[type='number']`);await E(t).toBeTruthy(),await E(t.value).toBe(`5`),await E(t).toHaveAttribute(`role`,`spinbutton`)}},M={render:()=>{let e=document.createElement(`contour-color-picker`);return e.setAttribute(`label`,`Accent`),e.setAttribute(`value`,`#2563eb`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-color-picker`).querySelector(`input[type='color']`);await E(t).toBeTruthy(),await E(t.value).toBe(`#2563eb`)}},N={render:()=>{let e=document.createElement(`contour-time-picker`);return e.setAttribute(`label`,`Departure`),e.setAttribute(`value`,`09:30`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-picker`).querySelector(`input[type='time']`);await E(t).toBeTruthy(),await E(t.value).toBe(`09:30`)}},P={...T(`contour-breadcrumb`),parameters:{contour:{maturity:`complete-widget`}}},F={...T(`contour-range`),parameters:{contour:{maturity:`complete-widget`}}},I={...T(`contour-rating`),parameters:{contour:{maturity:`complete-widget`}}},L={...T(`contour-split-button`),parameters:{contour:{maturity:`complete-widget`}}},R={...T(`contour-dropdown`),parameters:{contour:{maturity:`complete-widget`}}},z={...T(`contour-fab`),parameters:{contour:{maturity:`complete-widget`}}},B={...T(`contour-skeleton`),parameters:{contour:{maturity:`scaffold`}}},V={...T(`contour-spinner`),parameters:{contour:{maturity:`complete-widget`}}},H={...T(`contour-steps`),parameters:{contour:{maturity:`complete-widget`}}},U={...T(`contour-pager`),parameters:{contour:{maturity:`complete-widget`}}},W={...T(`contour-icon`),parameters:{contour:{maturity:`complete-widget`}}},G={...T(`contour-avatar`),parameters:{contour:{maturity:`complete-widget`}}},K={...T(`contour-dot`),parameters:{contour:{maturity:`complete-widget`}}},q={...T(`contour-kbd`),parameters:{contour:{maturity:`complete-widget`}}},J={...T(`contour-swatch`),parameters:{contour:{maturity:`complete-widget`}}},Y={...T(`contour-small-multiples`),parameters:{contour:{maturity:`complete-widget`}}},X={...T(`contour-selection-group`),parameters:{contour:{maturity:`complete-widget`}}},Z=[`Check`,`Radio`,`NumberField`,`ColorPicker`,`TimePicker`,`Breadcrumb`,`Range`,`Rating`,`SplitButton`,`Dropdown`,`Fab`,`Skeleton`,`Spinner`,`Steps`,`Pager`,`Icon`,`Avatar`,`Dot`,`Kbd`,`Swatch`,`SmallMultiples`,`SelectionGroup`],k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-check");
    el.setAttribute("label", "I accept the terms");
    el.setAttribute("name", "terms");
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-check");
    await expect(el).toHaveClass(/c-check/);
    await expect(el).toHaveTextContent(/I accept the terms/);
    const input = el.querySelector("input[type='checkbox']");
    await expect(input).toBeTruthy();
    // The native checkbox starts unchecked and toggles on click.
    await expect(input.checked).toBe(false);
    await userEvent.click(input);
    await expect(input.checked).toBe(true);
  }
}`,...k.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-radio");
    el.setAttribute("label", "North loop");
    el.setAttribute("name", "route");
    el.setAttribute("value", "north");
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-radio");
    await expect(el).toHaveClass(/c-radio/);
    const input = el.querySelector("input[type='radio']");
    await expect(input).toBeTruthy();
    await expect(input.checked).toBe(false);
    await userEvent.click(input);
    await expect(input.checked).toBe(true);
  }
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-number-field");
    el.setAttribute("label", "Stops");
    el.setAttribute("value", "5");
    el.setAttribute("min", "1");
    el.setAttribute("max", "20");
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-number-field");
    const input = el.querySelector("input[type='number']");
    await expect(input).toBeTruthy();
    // The \`value\` attribute is reflected onto the native number input, and the
    // field is a real spinbutton a user can edit.
    await expect(input.value).toBe("5");
    await expect(input).toHaveAttribute("role", "spinbutton");
  }
}`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-color-picker");
    el.setAttribute("label", "Accent");
    el.setAttribute("value", "#2563eb");
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    const input = el.querySelector("input[type='color']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("#2563eb");
  }
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-time-picker");
    el.setAttribute("label", "Departure");
    el.setAttribute("value", "09:30");
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    const input = el.querySelector("input[type='time']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("09:30");
  }
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-breadcrumb"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-range"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-rating"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-split-button"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-dropdown"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-fab"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-skeleton"),
  parameters: {
    contour: {
      maturity: "scaffold"
    }
  }
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-spinner"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-steps"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-pager"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-icon"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-avatar"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-dot"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-kbd"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-swatch"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-small-multiples"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  ...makeStory("contour-selection-group"),
  parameters: {
    contour: {
      maturity: "complete-widget"
    }
  }
}`,...X.parameters?.docs?.source}}}})))()}Q();export{G as Avatar,P as Breadcrumb,k as Check,M as ColorPicker,K as Dot,R as Dropdown,z as Fab,W as Icon,q as Kbd,j as NumberField,U as Pager,A as Radio,F as Range,I as Rating,X as SelectionGroup,B as Skeleton,Y as SmallMultiples,V as Spinner,L as SplitButton,H as Steps,J as Swatch,N as TimePicker,Z as __namedExportsOrder,O as default};