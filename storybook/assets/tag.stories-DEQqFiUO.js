import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{i as r,r as i}from"./metadata-CGJ7Ilhz.js";import{t as a}from"./ui-atoms-DPT9Kzqz.js";import{t as o}from"./ui-feedback-CNrblm3G.js";import{t as s}from"./ui-menus-CwdCEkow.js";import{t as c}from"./ui-overlays-BHYOKQI7.js";import{t as l}from"./ui-inputs-B0f2AETk.js";import{t as u}from"./ui-data-CXI6FJv4.js";var d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),a(),o(),s(),c(),l(),u(),i(),t(),{expect:d,userEvent:f}=__STORYBOOK_MODULE_TEST__,p={title:`Contour/UI/Tag`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:r(`c-tag`),removable:{control:`boolean`},label:{control:`text`}}},m=(e={})=>{let t=document.createElement(`contour-tag`);return e.variant&&t.setAttribute(`variant`,e.variant),e.removable&&t.setAttribute(`removable`,``),e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`v1.2`),t},h={args:{label:`v1.2`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`);await d(t).toBeTruthy(),await d(t).toHaveClass(/c-tag/),await d(t).toHaveTextContent(`v1.2`),await d(t.querySelector(`.c-tag__remove`)).toBeNull()}},g={args:{removable:!0,label:`beta`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`),n=t.querySelector(`.c-tag__remove`);await d(n).toBeTruthy(),await d(n).toHaveAttribute(`aria-label`,`Remove`);let r=null;t.addEventListener(`contour:remove`,e=>{r=e.detail}),await f.click(n),await d(r).not.toBeNull(),await d(r.label).toBe(`beta`),await d(t.isConnected).toBe(!1)}},_={args:{label:`Route`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`);await d(t).toBeTruthy(),await d(t).toHaveTextContent(`Route`)}},v={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 9rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-tag`);return e.variant&&t.setAttribute(`variant`,e.variant),e.removable&&t.setAttribute(`removable`,``),t.setAttribute(`label`,e.label||`v1.2`),t};e.appendChild(t(`default`,n({label:`v1.2`}))),e.appendChild(t(`primary`,n({variant:`primary`,label:`Route`}))),e.appendChild(t(`removable`,n({removable:!0,label:`beta`})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`مسار`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n({label:`Compact`})),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n({label:`Roomy`})),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await d(e.querySelectorAll(`contour-tag`).length).toBe(6),await d(e.querySelector(`[data-state="primary"] contour-tag`)).toHaveAttribute(`variant`,`primary`),await d(e.querySelector(`[data-state="removable"] contour-tag`)).toHaveAttribute(`removable`,``),await d(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await d(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await d(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},y=[`Default`,`Removable`,`WithIcon`,`StateMatrix`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { label: "v1.2" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tag");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tag/);
    await expect(t).toHaveTextContent("v1.2");
    // A static tag is not a control: no remove button unless asked for.
    await expect(t.querySelector(".c-tag__remove")).toBeNull();
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: { removable: true, label: "beta" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tag");
    const remove = t.querySelector(".c-tag__remove");
    await expect(remove).toBeTruthy();
    await expect(remove).toHaveAttribute("aria-label", "Remove");

    let removed = null;
    t.addEventListener("contour:remove", (event) => { removed = event.detail; });
    await userEvent.click(remove);

    // The remove control reports what it removed and detaches the tag.
    await expect(removed).not.toBeNull();
    await expect(removed.label).toBe("beta");
    await expect(t.isConnected).toBe(false);
  },
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: { label: "Route" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tag");
    await expect(t).toBeTruthy();
    await expect(t).toHaveTextContent("Route");
  },
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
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
    const tag = (args = {}) => {
      const t = document.createElement("contour-tag");
      if (args.variant) t.setAttribute("variant", args.variant);
      if (args.removable) t.setAttribute("removable", "");
      t.setAttribute("label", args.label || "v1.2");
      return t;
    };

    grid.appendChild(cell("default", tag({ label: "v1.2" })));
    grid.appendChild(cell("primary", tag({ variant: "primary", label: "Route" })));
    grid.appendChild(cell("removable", tag({ removable: true, label: "beta" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(tag({ label: "مسار" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(tag({ label: "Compact" }));
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(tag({ label: "Roomy" }));
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-tag").length).toBe(6);
    await expect(canvasElement.querySelector('[data-state="primary"] contour-tag')).toHaveAttribute("variant", "primary");
    await expect(canvasElement.querySelector('[data-state="removable"] contour-tag')).toHaveAttribute("removable", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...v.parameters?.docs?.source}}}})))()}b();export{h as Default,g as Removable,v as StateMatrix,_ as WithIcon,y as __namedExportsOrder,p as default};