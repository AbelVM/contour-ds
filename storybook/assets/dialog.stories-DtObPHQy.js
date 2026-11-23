import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./feedback-CG3EjbMJ.js";var n,r,i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{t(),{expect:n,userEvent:r,within:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Overlays/Dialog`,tags:[`autodocs`],argTypes:{title:{control:`text`},size:{control:`text`}},parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o={render:(e={})=>{let t=document.createElement(`contour-btn`);t.setAttribute(`label`,`Open dialog`);let n=document.createElement(`contour-dialog`);e.title?n.setAttribute(`title`,e.title):n.setAttribute(`title`,`Confirm`),e.size&&n.setAttribute(`size`,e.size);let r=document.createElement(`p`);r.textContent=`Dialog body content.`,n.appendChild(r);let i=document.createElement(`div`);return i.appendChild(t),i.appendChild(n),i},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-dialog/),await n(e.textContent).toContain(`Dialog body content.`)}},s={render:(e={})=>{let t=document.createElement(`contour-dialog`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Confirm`),e.size&&t.setAttribute(`size`,e.size);let n=document.createElement(`p`);return n.textContent=`Dialog body content.`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`);t.show(),await n(t).toHaveAttribute(`open`,``),t.close(),await n(t).not.toHaveAttribute(`open`)}},c={render:(e={})=>{let t=document.createElement(`contour-dialog`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Confirm`),e.size&&t.setAttribute(`size`,e.size);let n=document.createElement(`p`);return n.textContent=`Dialog body content.`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`);t.show(),await n(t).toHaveAttribute(`open`,``),await r.keyboard(`{Escape}`),await n(t).not.toHaveAttribute(`open`)}},l={render:(e={})=>{let t=document.createElement(`contour-dialog`);return e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Confirm`),e.size&&t.setAttribute(`size`,e.size),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`),r=!1;t.addEventListener(`contour:open`,()=>{r=!0}),t.show(),await n(r).toBe(!0),t.close()}},u={render:(e={})=>{let t=document.createElement(`button`);t.textContent=`Open dialog`;let n=document.createElement(`contour-dialog`);e.title?n.setAttribute(`title`,e.title):n.setAttribute(`title`,`Confirm`),e.size&&n.setAttribute(`size`,e.size);let r=document.createElement(`div`);return r.appendChild(t),r.appendChild(n),r},play:async({canvasElement:e})=>{let t=e.querySelector(`button`),r=e.querySelector(`contour-dialog`);t.focus(),r.show(),r.close(),await n(r).not.toHaveAttribute(`open`),await n(r).not.toHaveAttribute(`aria-modal`)}},d={render:(e={})=>{let t=document.createElement(`contour-dialog`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Confirm`),e.size&&t.setAttribute(`size`,e.size);let n=document.createElement(`button`);n.textContent=`Cancel`;let r=document.createElement(`button`);return r.textContent=`Confirm`,t.append(n,r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`),i=t.querySelector(`.c-dialog__close`),a=Array.from(t.querySelectorAll(`button`)).at(-1);t.show(),a.focus(),await r.tab(),await n(i).toHaveFocus(),t.close()}},f={render:(e={})=>{let t=document.createElement(`div`),n=document.createElement(`contour-dialog`);e.title&&n.setAttribute(`title`,e.title),e.size&&n.setAttribute(`size`,e.size),e.title?n.setAttribute(`title`,e.title):n.setAttribute(`title`,`Parent dialog`);let r=document.createElement(`contour-drawer`);return r.setAttribute(`title`,`Nested drawer`),t.append(n,r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`),r=e.querySelector(`contour-drawer`);t.show(),r.show(),await n(t).toHaveAttribute(`open`,``),await n(r).toHaveAttribute(`open`,``),r.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await n(r).not.toHaveAttribute(`open`),await n(t).toHaveAttribute(`open`,``),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await n(t).not.toHaveAttribute(`open`)}},p=[`Default`,`OpenClose`,`EscapeCloses`,`OpenEvent`,`FocusReturn`,`ModalTabTrap`,`NestedOverlayEscape`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const btn = document.createElement("contour-btn");
    btn.setAttribute("label", "Open dialog");
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title);else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    const p = document.createElement("p");
    p.textContent = "Dialog body content.";
    dlg.appendChild(p);
    const wrap = document.createElement("div");
    wrap.appendChild(btn);
    wrap.appendChild(dlg);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    await expect(dlg).toBeTruthy();
    await expect(dlg).toHaveClass(/c-dialog/);
    await expect(canvasElement.textContent).toContain("Dialog body content.");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title);else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    const p = document.createElement("p");
    p.textContent = "Dialog body content.";
    dlg.appendChild(p);
    return dlg;
  },
  play: async ({
    canvasElement
  }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    dlg.show();
    await expect(dlg).toHaveAttribute("open", "");
    dlg.close();
    await expect(dlg).not.toHaveAttribute("open");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title);else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    const p = document.createElement("p");
    p.textContent = "Dialog body content.";
    dlg.appendChild(p);
    return dlg;
  },
  play: async ({
    canvasElement
  }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    dlg.show();
    await expect(dlg).toHaveAttribute("open", "");
    await userEvent.keyboard("{Escape}");
    await expect(dlg).not.toHaveAttribute("open");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title);else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    return dlg;
  },
  play: async ({
    canvasElement
  }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    let opened = false;
    dlg.addEventListener("contour:open", () => {
      opened = true;
    });
    dlg.show();
    await expect(opened).toBe(true);
    dlg.close();
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const trigger = document.createElement("button");
    trigger.textContent = "Open dialog";
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title);else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    const wrap = document.createElement("div");
    wrap.appendChild(trigger);
    wrap.appendChild(dlg);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const trigger = canvasElement.querySelector("button");
    const dlg = canvasElement.querySelector("contour-dialog");
    trigger.focus();
    dlg.show();
    dlg.close();
    await expect(dlg).not.toHaveAttribute("open");
    await expect(dlg).not.toHaveAttribute("aria-modal");
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title);else dlg.setAttribute("title", "Confirm");
    if (args.size) dlg.setAttribute("size", args.size);
    const first = document.createElement("button");
    first.textContent = "Cancel";
    const last = document.createElement("button");
    last.textContent = "Confirm";
    dlg.append(first, last);
    return dlg;
  },
  play: async ({
    canvasElement
  }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    const close = dlg.querySelector(".c-dialog__close");
    const last = Array.from(dlg.querySelectorAll("button")).at(-1);
    dlg.show();
    last.focus();
    await userEvent.tab();
    await expect(close).toHaveFocus();
    dlg.close();
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const wrap = document.createElement("div");
    const dlg = document.createElement("contour-dialog");
    if (args.title) dlg.setAttribute("title", args.title);
    if (args.size) dlg.setAttribute("size", args.size);
    if (args.title) dlg.setAttribute("title", args.title);else dlg.setAttribute("title", "Parent dialog");
    const drawer = document.createElement("contour-drawer");
    drawer.setAttribute("title", "Nested drawer");
    wrap.append(dlg, drawer);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const dlg = canvasElement.querySelector("contour-dialog");
    const drawer = canvasElement.querySelector("contour-drawer");
    dlg.show();
    drawer.show();
    await expect(dlg).toHaveAttribute("open", "");
    await expect(drawer).toHaveAttribute("open", "");
    drawer.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true
    }));
    await expect(drawer).not.toHaveAttribute("open");
    await expect(dlg).toHaveAttribute("open", "");
    dlg.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true
    }));
    await expect(dlg).not.toHaveAttribute("open");
  }
}`,...f.parameters?.docs?.source}}}})))()}m();export{o as Default,c as EscapeCloses,u as FocusReturn,d as ModalTabTrap,f as NestedOverlayEscape,s as OpenClose,l as OpenEvent,p as __namedExportsOrder,a as default};