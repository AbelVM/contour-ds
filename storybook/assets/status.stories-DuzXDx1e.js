import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-DA4IhA55.js";import{t as n}from"./ui-feedback-1Lw7Onmi.js";var r,i,a,o,s,c,l;function u(){return(u=e((()=>{t(),n(),{expect:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/UI/Status`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},a={render:()=>{let e=document.createElement(`contour-badge`);return e.setAttribute(`variant`,`success`),e.textContent=`Live`,e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await r(t).toHaveClass(/c-badge/),await r(t).toHaveTextContent(`Live`)}},o={render:()=>{let e=document.createElement(`contour-live-badge`);return e.setAttribute(`label`,`Streaming`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-live-badge`);await r(t).toBeTruthy(),await r(t).toHaveTextContent(/Streaming/i)}},s={render:()=>{let e=document.createElement(`contour-status-light`);return e.setAttribute(`state`,`ok`),e.setAttribute(`label`,`All systems normal`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-status-light`);await r(t).toHaveAttribute(`state`,`ok`),await r(t).toHaveTextContent(/normal/i)}},c={render:()=>{let e=document.createElement(`contour-banner`);return e.setAttribute(`variant`,`warning`),e.textContent=`Deprecation scheduled`,e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await r(t).toHaveClass(/c-banner/),await r(t).toHaveTextContent(/Deprecation/)}},l=[`Badge`,`LiveBadge`,`StatusLight`,`Banner`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => {
    const b = document.createElement("contour-badge");
    b.setAttribute("variant", "success");
    b.textContent = "Live";
    return b;
  },
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toHaveClass(/c-badge/);
    await expect(b).toHaveTextContent("Live");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => {
    const b = document.createElement("contour-live-badge");
    b.setAttribute("label", "Streaming");
    return b;
  },
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-live-badge");
    await expect(b).toBeTruthy();
    // The live state is a word, not a pulsing dot alone.
    await expect(b).toHaveTextContent(/Streaming/i);
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const s = document.createElement("contour-status-light");
    s.setAttribute("state", "ok");
    s.setAttribute("label", "All systems normal");
    return s;
  },
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-status-light");
    await expect(s).toHaveAttribute("state", "ok");
    await expect(s).toHaveTextContent(/normal/i);
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const b = document.createElement("contour-banner");
    b.setAttribute("variant", "warning");
    b.textContent = "Deprecation scheduled";
    return b;
  },
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-banner");
    await expect(b).toHaveClass(/c-banner/);
    await expect(b).toHaveTextContent(/Deprecation/);
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{a as Badge,c as Banner,o as LiveBadge,s as StatusLight,l as __namedExportsOrder,i as default};