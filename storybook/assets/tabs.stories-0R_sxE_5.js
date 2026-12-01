import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{r as t,t as n}from"./metadata-BM9vSRvJ.js";import{t as r}from"./navigation-DbZPqHh1.js";var i,a,o,s,c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{r(),t(),{expect:i,userEvent:a,within:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Navigation/Tabs`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{...n(`c-tabs`),tabs:{control:`text`},orientation:{control:`text`}}},c=JSON.stringify([`Overview`,`Details`,`Settings`]),l=(e={})=>{let t=document.createElement(`contour-tabs`);return t.setAttribute(`tabs`,e.tabs||c),e.orientation&&t.setAttribute(`orientation`,e.orientation),t},u={render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-tabs/);let n=t.querySelectorAll(`[role='tab']`);await i(n.length).toBe(3)}},d={render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`),n=Array.from(t.querySelectorAll(`[role='tab']`));n[0].focus(),await a.keyboard(`{ArrowRight}`),await i(document.activeElement).toBe(n[1])}},f={render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`),n=null;t.addEventListener(`contour:tab-change`,e=>{n=e.detail});let r=Array.from(t.querySelectorAll(`[role='tab']`));r[0].focus(),await a.keyboard(`{ArrowRight}`),await i(n.index).toBe(1),await i(n.label).toBe(r[1].textContent.trim()),await i(r[1]).toHaveAttribute(`aria-selected`,`true`)}},p={render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`),n=Array.from(t.querySelectorAll(`[role='tab']`));n[0].focus(),await a.keyboard(`{ArrowRight}{End}`),await i(n[2]).toHaveFocus(),await a.keyboard(`{ArrowLeft}{Home}`),await i(n[0]).toHaveFocus()}},m={render:()=>{let e=l();return e.setAttribute(`orientation`,`vertical`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`),n=Array.from(t.querySelectorAll(`[role='tab']`));n[0].focus(),await a.keyboard(`{ArrowDown}{End}`),await i(n[2]).toHaveFocus(),await a.keyboard(`{ArrowUp}{Home}`),await i(n[0]).toHaveFocus()}},h={render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tabs`);await i(t.querySelectorAll(`[role='tab']`).length).toBe(3),t.setAttribute(`tabs`,JSON.stringify([`Overview`,`Details`,`Settings`,`Billing`])),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await i(t.querySelectorAll(`[role='tab']`).length).toBe(4)}},g=[`Default`,`KeyboardRoving`,`TabChangeEvent`,`HorizontalKeyboardMatrix`,`VerticalKeyboardMatrix`,`Reactivity`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({
    canvasElement
  }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    await expect(tabs).toBeTruthy();
    await expect(tabs).toHaveClass(/c-tabs/);
    const tabButtons = tabs.querySelectorAll("[role='tab']");
    await expect(tabButtons.length).toBe(3);
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({
    canvasElement
  }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    const tabButtons = Array.from(tabs.querySelectorAll("[role='tab']"));
    tabButtons[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(tabButtons[1]);
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({
    canvasElement
  }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    let detail = null;
    tabs.addEventListener("contour:tab-change", e => {
      detail = e.detail;
    });
    const tabButtons = Array.from(tabs.querySelectorAll("[role='tab']"));
    tabButtons[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(detail.index).toBe(1);
    await expect(detail.label).toBe(tabButtons[1].textContent.trim());
    await expect(tabButtons[1]).toHaveAttribute("aria-selected", "true");
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({
    canvasElement
  }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    const tabButtons = Array.from(tabs.querySelectorAll("[role='tab']"));
    tabButtons[0].focus();
    await userEvent.keyboard("{ArrowRight}{End}");
    await expect(tabButtons[2]).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{Home}");
    await expect(tabButtons[0]).toHaveFocus();
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => {
    const tabs = render();
    tabs.setAttribute("orientation", "vertical");
    return tabs;
  },
  play: async ({
    canvasElement
  }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    const tabButtons = Array.from(tabs.querySelectorAll("[role='tab']"));
    tabButtons[0].focus();
    await userEvent.keyboard("{ArrowDown}{End}");
    await expect(tabButtons[2]).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}{Home}");
    await expect(tabButtons[0]).toHaveFocus();
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({
    canvasElement
  }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    await expect(tabs.querySelectorAll("[role='tab']").length).toBe(3);
    tabs.setAttribute("tabs", JSON.stringify(["Overview", "Details", "Settings", "Billing"]));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The rendered tab set must follow the attribute; a no-op re-render keeps 3.
    await expect(tabs.querySelectorAll("[role='tab']").length).toBe(4);
  }
}`,...h.parameters?.docs?.source}}}})))()}_();export{u as Default,p as HorizontalKeyboardMatrix,d as KeyboardRoving,h as Reactivity,f as TabChangeEvent,m as VerticalKeyboardMatrix,g as __namedExportsOrder,s as default};