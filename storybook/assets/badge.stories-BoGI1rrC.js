import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{i as r,r as i}from"./metadata-CGJ7Ilhz.js";import{t as a}from"./ui-atoms-DPT9Kzqz.js";import{t as o}from"./ui-feedback-CNrblm3G.js";import{t as s}from"./ui-menus-CwdCEkow.js";import{t as c}from"./ui-overlays-BHYOKQI7.js";import{t as l}from"./ui-inputs-B0f2AETk.js";import{t as u}from"./ui-data-CXI6FJv4.js";var d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{n(),a(),o(),s(),c(),l(),u(),i(),t(),{expect:d}=__STORYBOOK_MODULE_TEST__,f={title:`Contour/UI/Badge`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:r(`c-badge`),label:{control:`text`},size:{control:`text`},removable:{control:`boolean`}}},p=(e={})=>{let t=document.createElement(`contour-badge`);return e.variant&&t.setAttribute(`variant`,e.variant),e.size&&t.setAttribute(`size`,e.size),e.removable&&t.setAttribute(`removable`,``),t.textContent=e.label?e.label:`New`,t},m={args:{label:`New`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await d(t).toBeTruthy(),await d(t).toHaveClass(/c-badge/),await d(e.textContent).toContain(`New`)}},h={args:{variant:`primary`,label:`3`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await d(t).toBeTruthy(),await d(t).toHaveClass(/c-badge/),await d(e.textContent).toContain(`3`)}},g={args:{removable:!0,label:`Tag`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await d(t).toBeTruthy(),await d(t).toHaveClass(/c-badge/),await d(t).toHaveAttribute(`removable`,``);let n=t.querySelector(`.c-badge__remove`);await d(n).toBeTruthy()}},_={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 9rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-badge`);return e.variant&&t.setAttribute(`variant`,e.variant),e.removable&&t.setAttribute(`removable`,``),t.textContent=e.label||`New`,t};e.appendChild(t(`default`,n({label:`New`}))),e.appendChild(t(`primary`,n({variant:`primary`,label:`3`}))),e.appendChild(t(`success`,n({variant:`success`,label:`Live`}))),e.appendChild(t(`danger`,n({variant:`danger`,label:`Error`}))),e.appendChild(t(`outline`,n({variant:`outline`,label:`Beta`}))),e.appendChild(t(`removable`,n({removable:!0,label:`Route`})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`جديد`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);return i.setAttribute(`data-density`,`compact`),i.appendChild(n({label:`Compact`})),e.appendChild(t(`compact`,i)),e},play:async({canvasElement:e})=>{await d(e.querySelectorAll(`contour-badge`).length).toBe(8),await d(e.querySelector(`[data-state="primary"] contour-badge`)).toHaveAttribute(`variant`,`primary`),await d(e.querySelector(`[data-state="danger"] contour-badge`)).toHaveAttribute(`variant`,`danger`),await d(e.querySelector(`[data-state="removable"] contour-badge`)).toHaveAttribute(`removable`,``),await d(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await d(e.querySelector(`[data-density="compact"]`)).toBeTruthy()}},v=[`Default`,`Count`,`Removable`,`StateMatrix`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { label: "New" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(canvasElement.textContent).toContain("New");
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { variant: "primary", label: "3" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(canvasElement.textContent).toContain("3");
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: { removable: true, label: "Tag" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(b).toHaveAttribute("removable", "");
    const remove = b.querySelector(".c-badge__remove");
    await expect(remove).toBeTruthy();
  },
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 9rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const badge = (args = {}) => {
      const b = document.createElement("contour-badge");
      if (args.variant) b.setAttribute("variant", args.variant);
      if (args.removable) b.setAttribute("removable", "");
      b.textContent = args.label || "New";
      return b;
    };

    grid.appendChild(cell("default", badge({ label: "New" })));
    grid.appendChild(cell("primary", badge({ variant: "primary", label: "3" })));
    grid.appendChild(cell("success", badge({ variant: "success", label: "Live" })));
    grid.appendChild(cell("danger", badge({ variant: "danger", label: "Error" })));
    grid.appendChild(cell("outline", badge({ variant: "outline", label: "Beta" })));
    grid.appendChild(cell("removable", badge({ removable: true, label: "Route" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(badge({ label: "جديد" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(badge({ label: "Compact" }));
    grid.appendChild(cell("compact", compact));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-badge").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="primary"] contour-badge')).toHaveAttribute("variant", "primary");
    await expect(canvasElement.querySelector('[data-state="danger"] contour-badge')).toHaveAttribute("variant", "danger");
    await expect(canvasElement.querySelector('[data-state="removable"] contour-badge')).toHaveAttribute("removable", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
  },
}`,..._.parameters?.docs?.source}}}})))()}y();export{h as Count,m as Default,g as Removable,_ as StateMatrix,v as __namedExportsOrder,f as default};