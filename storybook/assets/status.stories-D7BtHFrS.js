import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-B-fxotKi.js";import{t as i}from"./ui-feedback-CRSJN--Z.js";var a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),i(),t(),{expect:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/UI/Status`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},s={render:()=>{let e=document.createElement(`contour-badge`);return e.setAttribute(`variant`,`success`),e.textContent=`Live`,e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await a(t).toHaveClass(/c-badge/),await a(t).toHaveTextContent(`Live`)}},c={render:()=>{let e=document.createElement(`contour-live-badge`);return e.setAttribute(`label`,`Streaming`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-live-badge`);await a(t).toBeTruthy(),await a(t).toHaveTextContent(/Streaming/i)}},l={render:()=>{let e=document.createElement(`contour-status-light`);return e.setAttribute(`state`,`ok`),e.setAttribute(`label`,`All systems normal`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-status-light`);await a(t).toHaveAttribute(`state`,`ok`),await a(t).toHaveTextContent(/normal/i)}},u={render:()=>{let e=document.createElement(`contour-banner`);return e.setAttribute(`variant`,`warning`),e.textContent=`Deprecation scheduled`,e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await a(t).toHaveClass(/c-banner/),await a(t).toHaveTextContent(/Deprecation/)}},d=[`Badge`,`LiveBadge`,`StatusLight`,`Banner`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const b = document.createElement("contour-badge");
    b.setAttribute("variant", "success");
    b.textContent = "Live";
    return b;
  },
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toHaveClass(/c-badge/);
    await expect(b).toHaveTextContent("Live");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const b = document.createElement("contour-live-badge");
    b.setAttribute("label", "Streaming");
    return b;
  },
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-live-badge");
    await expect(b).toBeTruthy();
    // The live state is a word, not a pulsing dot alone.
    await expect(b).toHaveTextContent(/Streaming/i);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const s = document.createElement("contour-status-light");
    s.setAttribute("state", "ok");
    s.setAttribute("label", "All systems normal");
    return s;
  },
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-status-light");
    await expect(s).toHaveAttribute("state", "ok");
    await expect(s).toHaveTextContent(/normal/i);
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const b = document.createElement("contour-banner");
    b.setAttribute("variant", "warning");
    b.textContent = "Deprecation scheduled";
    return b;
  },
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-banner");
    await expect(b).toHaveClass(/c-banner/);
    await expect(b).toHaveTextContent(/Deprecation/);
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{s as Badge,u as Banner,c as LiveBadge,l as StatusLight,d as __namedExportsOrder,o as default};