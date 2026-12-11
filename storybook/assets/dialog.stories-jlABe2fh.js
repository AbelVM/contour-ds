import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-eXYSHOfW.js";var i,a,o,s,c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{n(),r(),t(),{expect:i,userEvent:a,within:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Overlays/Dialog`,tags:[`autodocs`],argTypes:{title:{control:`text`},size:{control:`text`}},parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},c={render:(e={})=>{let t=document.createElement(`contour-btn`);t.setAttribute(`label`,`Open dialog`);let n=document.createElement(`contour-dialog`);e.title?n.setAttribute(`title`,e.title):n.setAttribute(`title`,`Confirm`),e.size&&n.setAttribute(`size`,e.size);let r=document.createElement(`p`);r.textContent=`Dialog body content.`,n.appendChild(r);let i=document.createElement(`div`);return i.appendChild(t),i.appendChild(n),i},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-dialog/),await i(e.textContent).toContain(`Dialog body content.`)}},l={render:(e={})=>{let t=document.createElement(`contour-dialog`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Confirm`),e.size&&t.setAttribute(`size`,e.size);let n=document.createElement(`p`);return n.textContent=`Dialog body content.`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`);t.show(),await i(t).toHaveAttribute(`open`,``),t.close(),await i(t).not.toHaveAttribute(`open`)}},u={render:(e={})=>{let t=document.createElement(`contour-dialog`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Confirm`),e.size&&t.setAttribute(`size`,e.size);let n=document.createElement(`p`);return n.textContent=`Dialog body content.`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`);t.show(),await i(t).toHaveAttribute(`open`,``),await a.keyboard(`{Escape}`),await i(t).not.toHaveAttribute(`open`)}},d={render:(e={})=>{let t=document.createElement(`contour-dialog`);return e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Confirm`),e.size&&t.setAttribute(`size`,e.size),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`),n=!1;t.addEventListener(`contour:open`,()=>{n=!0}),t.show(),await i(n).toBe(!0),t.close()}},f={render:(e={})=>{let t=document.createElement(`button`);t.textContent=`Open dialog`;let n=document.createElement(`contour-dialog`);e.title?n.setAttribute(`title`,e.title):n.setAttribute(`title`,`Confirm`),e.size&&n.setAttribute(`size`,e.size);let r=document.createElement(`div`);return r.appendChild(t),r.appendChild(n),r},play:async({canvasElement:e})=>{let t=e.querySelector(`button`),n=e.querySelector(`contour-dialog`);t.focus(),n.show(),n.close(),await i(n).not.toHaveAttribute(`open`),await i(n).not.toHaveAttribute(`aria-modal`)}},p={render:(e={})=>{let t=document.createElement(`contour-dialog`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Confirm`),e.size&&t.setAttribute(`size`,e.size);let n=document.createElement(`button`);n.textContent=`Cancel`;let r=document.createElement(`button`);return r.textContent=`Confirm`,t.append(n,r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`),n=t.querySelector(`.c-dialog__close`),r=Array.from(t.querySelectorAll(`button`)).at(-1);t.show(),r.focus(),await a.tab(),await i(n).toHaveFocus(),t.close()}},m={render:(e={})=>{let t=document.createElement(`div`),n=document.createElement(`contour-dialog`);e.title&&n.setAttribute(`title`,e.title),e.size&&n.setAttribute(`size`,e.size),e.title?n.setAttribute(`title`,e.title):n.setAttribute(`title`,`Parent dialog`);let r=document.createElement(`contour-drawer`);return r.setAttribute(`title`,`Nested drawer`),t.append(n,r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`),n=e.querySelector(`contour-drawer`);t.show(),n.show(),await i(t).toHaveAttribute(`open`,``),await i(n).toHaveAttribute(`open`,``),n.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await i(n).not.toHaveAttribute(`open`),await i(t).toHaveAttribute(`open`,``),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await i(t).not.toHaveAttribute(`open`)}},h={render:(e={})=>{let t=document.createElement(`contour-dialog`);t.setAttribute(`title`,e.title||`Confirm`);let n=document.createElement(`p`);return n.textContent=`Dialog body content.`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`);t.show(),await i(t).toHaveAttribute(`open`,``),t.setAttribute(`title`,`Renamed`),await i(t).toHaveAttribute(`open`,``),await i(e.textContent).toContain(`Dialog body content.`),t.close(),await i(t).not.toHaveAttribute(`open`)}},g=[`Default`,`OpenClose`,`EscapeCloses`,`OpenEvent`,`FocusReturn`,`ModalTabTrap`,`NestedOverlayEscape`,`ReRenderPreservesOpen`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const btn = document.createElement("contour-btn");
    btn.setAttribute("label", "Open dialog");
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title); else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    const p = document.createElement("p");
    p.textContent = "Dialog body content.";
    dlg.appendChild(p);
    const wrap = document.createElement("div");
    wrap.appendChild(btn);
    wrap.appendChild(dlg);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    await expect(dlg).toBeTruthy();
    await expect(dlg).toHaveClass(/c-dialog/);
    await expect(canvasElement.textContent).toContain("Dialog body content.");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title); else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    const p = document.createElement("p");
    p.textContent = "Dialog body content.";
    dlg.appendChild(p);
    return dlg;
  },
  play: async ({ canvasElement }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    dlg.show();
    await expect(dlg).toHaveAttribute("open", "");
    dlg.close();
    await expect(dlg).not.toHaveAttribute("open");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title); else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    const p = document.createElement("p");
    p.textContent = "Dialog body content.";
    dlg.appendChild(p);
    return dlg;
  },
  play: async ({ canvasElement }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    dlg.show();
    await expect(dlg).toHaveAttribute("open", "");
    await userEvent.keyboard("{Escape}");
    await expect(dlg).not.toHaveAttribute("open");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title); else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    return dlg;
  },
  play: async ({ canvasElement }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    let opened = false;
    dlg.addEventListener("contour:open", () => { opened = true; });
    dlg.show();
    await expect(opened).toBe(true);
    dlg.close();
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const trigger = document.createElement("button");
    trigger.textContent = "Open dialog";
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title); else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    const wrap = document.createElement("div");
    wrap.appendChild(trigger);
    wrap.appendChild(dlg);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector("button");
    const dlg = canvasElement.querySelector("contour-dialog");
    trigger.focus();
    dlg.show();
    dlg.close();
    await expect(dlg).not.toHaveAttribute("open");
    await expect(dlg).not.toHaveAttribute("aria-modal");
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title); else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    const first = document.createElement("button");
    first.textContent = "Cancel";
    const last = document.createElement("button");
    last.textContent = "Confirm";
    dlg.append(first, last);
    return dlg;
  },
  play: async ({ canvasElement }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    const close = dlg.querySelector(".c-dialog__close");
    const last = Array.from(dlg.querySelectorAll("button")).at(-1);
    dlg.show();
    last.focus();
    await userEvent.tab();
    await expect(close).toHaveFocus();
    dlg.close();
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const wrap = document.createElement("div");
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title);
    if (args.size) dlg.setAttribute("size", args.size);
    if (args.title) dlg.setAttribute("title", args.title); else dlg.setAttribute("title", "Parent dialog");
    const drawer = document.createElement("contour-drawer");
    drawer.setAttribute("title", "Nested drawer");
    wrap.append(dlg, drawer);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    const drawer = canvasElement.querySelector("contour-drawer");
    dlg.show();
    drawer.show();
    await expect(dlg).toHaveAttribute("open", "");
    await expect(drawer).toHaveAttribute("open", "");
    drawer.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await expect(drawer).not.toHaveAttribute("open");
    await expect(dlg).toHaveAttribute("open", "");
    dlg.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await expect(dlg).not.toHaveAttribute("open");
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const dlg = document.createElement("contour-dialog");
    dlg.setAttribute("title", args.title || "Confirm");
    const p = document.createElement("p");
    p.textContent = "Dialog body content.";
    dlg.appendChild(p);
    return dlg;
  },
  play: async ({ canvasElement }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    dlg.show();
    await expect(dlg).toHaveAttribute("open", "");
    dlg.setAttribute("title", "Renamed");
    await expect(dlg).toHaveAttribute("open", "");
    await expect(canvasElement.textContent).toContain("Dialog body content.");
    dlg.close();
    await expect(dlg).not.toHaveAttribute("open");
  },
}`,...h.parameters?.docs?.source}}}})))()}_();export{c as Default,u as EscapeCloses,f as FocusReturn,p as ModalTabTrap,m as NestedOverlayEscape,l as OpenClose,d as OpenEvent,h as ReRenderPreservesOpen,g as __namedExportsOrder,s as default};