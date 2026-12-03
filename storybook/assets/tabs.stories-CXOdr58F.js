import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{r,t as i}from"./metadata-NmzJKYYD.js";import{t as a}from"./navigation-BxJNqFAt.js";var o,s,c,l,u,d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{n(),a(),r(),t(),{expect:o,userEvent:s,within:c}=__STORYBOOK_MODULE_TEST__,l={title:`Contour/Navigation/Tabs`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{...i(`c-tabs`),tabs:{control:`text`},orientation:{control:`text`}}},u=JSON.stringify([`Overview`,`Details`,`Settings`]),d=(e={})=>{let t=document.createElement(`contour-tabs`);return t.setAttribute(`tabs`,e.tabs||u),e.orientation&&t.setAttribute(`orientation`,e.orientation),t},f={render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-tabs/);let n=t.querySelectorAll(`[role='tab']`);await o(n.length).toBe(3)}},p={render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`),n=Array.from(t.querySelectorAll(`[role='tab']`));n[0].focus(),await s.keyboard(`{ArrowRight}`),await o(document.activeElement).toBe(n[1])}},m={render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`),n=null;t.addEventListener(`contour:tab-change`,e=>{n=e.detail});let r=Array.from(t.querySelectorAll(`[role='tab']`));r[0].focus(),await s.keyboard(`{ArrowRight}`),await o(n.index).toBe(1),await o(n.label).toBe(r[1].textContent.trim()),await o(r[1]).toHaveAttribute(`aria-selected`,`true`)}},h={render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`),n=Array.from(t.querySelectorAll(`[role='tab']`));n[0].focus(),await s.keyboard(`{ArrowRight}{End}`),await o(n[2]).toHaveFocus(),await s.keyboard(`{ArrowLeft}{Home}`),await o(n[0]).toHaveFocus()}},g={render:()=>{let e=d();return e.setAttribute(`orientation`,`vertical`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`),n=Array.from(t.querySelectorAll(`[role='tab']`));n[0].focus(),await s.keyboard(`{ArrowDown}{End}`),await o(n[2]).toHaveFocus(),await s.keyboard(`{ArrowUp}{Home}`),await o(n[0]).toHaveFocus()}},_={render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`);await o(t.querySelectorAll(`[role='tab']`).length).toBe(3),t.setAttribute(`tabs`,JSON.stringify([`Overview`,`Details`,`Settings`,`Billing`])),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await o(t.querySelectorAll(`[role='tab']`).length).toBe(4)}},v=[`Default`,`KeyboardRoving`,`TabChangeEvent`,`HorizontalKeyboardMatrix`,`VerticalKeyboardMatrix`,`Reactivity`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    await expect(tabs).toBeTruthy();
    await expect(tabs).toHaveClass(/c-tabs/);
    const tabButtons = tabs.querySelectorAll("[role='tab']");
    await expect(tabButtons.length).toBe(3);
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    const tabButtons = Array.from(tabs.querySelectorAll("[role='tab']"));
    tabButtons[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(tabButtons[1]);
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    let detail = null;
    tabs.addEventListener("contour:tab-change", (e) => { detail = e.detail; });
    const tabButtons = Array.from(tabs.querySelectorAll("[role='tab']"));
    tabButtons[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(detail.index).toBe(1);
    await expect(detail.label).toBe(tabButtons[1].textContent.trim());
    await expect(tabButtons[1]).toHaveAttribute("aria-selected", "true");
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    const tabButtons = Array.from(tabs.querySelectorAll("[role='tab']"));
    tabButtons[0].focus();
    await userEvent.keyboard("{ArrowRight}{End}");
    await expect(tabButtons[2]).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{Home}");
    await expect(tabButtons[0]).toHaveFocus();
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => {
    const tabs = render();
    tabs.setAttribute("orientation", "vertical");
    return tabs;
  },
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    const tabButtons = Array.from(tabs.querySelectorAll("[role='tab']"));
    tabButtons[0].focus();
    await userEvent.keyboard("{ArrowDown}{End}");
    await expect(tabButtons[2]).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}{Home}");
    await expect(tabButtons[0]).toHaveFocus();
  },
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    await expect(tabs.querySelectorAll("[role='tab']").length).toBe(3);
    tabs.setAttribute("tabs", JSON.stringify(["Overview", "Details", "Settings", "Billing"]));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The rendered tab set must follow the attribute; a no-op re-render keeps 3.
    await expect(tabs.querySelectorAll("[role='tab']").length).toBe(4);
  },
}`,..._.parameters?.docs?.source}}}})))()}y();export{f as Default,h as HorizontalKeyboardMatrix,p as KeyboardRoving,_ as Reactivity,m as TabChangeEvent,g as VerticalKeyboardMatrix,v as __namedExportsOrder,l as default};