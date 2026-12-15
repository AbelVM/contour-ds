import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-overlays-Co6fA_mB.js";var i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Overlays/AnnotationList`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`,block:`c-annotation-list`}},argTypes:{label:{control:`text`,description:`Accessible name for the list.`},items:{control:`text`,description:"JSON array of `{ label, kind }` annotations."},selected:{control:`text`,description:`Label of the selected annotation.`}}},s=JSON.stringify([{label:`Gate A`,kind:`pin`},{label:`Gate B`,kind:`pin`}]),c=(e={})=>{let t=document.createElement(`contour-annotation-list`);return t.setAttribute(`label`,e.label||`Annotations`),t.setAttribute(`items`,e.items||s),e.selected&&t.setAttribute(`selected`,e.selected),t},l={args:{label:`Annotations`,items:s},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-annotation-list`);await i(t).toHaveClass(/c-annotation-list/),await i(t).toHaveAttribute(`role`,`list`),await i(t).toHaveAttribute(`aria-label`,`Annotations`);let n=t.querySelectorAll(`.c-annotation-list__item`);await i(n.length).toBe(2),await i(n[0]).toHaveTextContent(/Gate A/),await i(n[1]).toHaveTextContent(/Gate B/)}},u={args:{label:`Annotations`,items:s,selected:`Gate B`},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-annotation-list`).querySelectorAll(`.c-annotation-list__item`);await i(t[0]).not.toHaveClass(/is-selected/),await i(t[1]).toHaveClass(/is-selected/)}},d={args:{label:`Annotations`,items:s},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-annotation-list`),n=new Promise(e=>{t.addEventListener(`contour:select`,t=>e(t.detail),{once:!0})}),r=t.querySelectorAll(`.c-annotation-list__item`)[1];await a.click(r.querySelector(`button[data-action="select"]`));let o=await n;await i(o).toEqual({index:1,label:`Gate B`,key:`Gate B`});let s=t.querySelectorAll(`.c-annotation-list__item`);await i(s[1]).toHaveClass(/is-selected/)}},f={args:{label:`Annotations`,items:s},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-annotation-list`),n=new Promise(e=>{t.addEventListener(`contour:annotation-action`,t=>e(t.detail),{once:!0})}),r=t.querySelector(`.c-annotation-list__item`);await a.click(r.querySelector(`button[data-action="remove"]`));let o=await n;await i(o).toEqual({action:`remove`,label:`Gate A`,kind:`pin`}),await i(t.querySelectorAll(`.c-annotation-list__item`).length).toBe(1),await i(t).toHaveTextContent(/Gate B/)}},p={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-annotation-list`);return t.setAttribute(`label`,e.label||`Annotations`),t.setAttribute(`items`,e.items||s),e.selected&&t.setAttribute(`selected`,e.selected),t};e.appendChild(t(`default`,n())),e.appendChild(t(`selected`,n({selected:`Gate A`}))),e.appendChild(t(`single`,n({items:JSON.stringify([{label:`Only gate`}])})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`التعليقات`,items:JSON.stringify([{label:`البوابة أ`},{label:`البوابة ب`}])})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n()),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n()),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-annotation-list`).length).toBe(6),await i(e.querySelector(`[data-state="selected"] .c-annotation-list__item`)).toHaveClass(/is-selected/),await i(e.querySelector(`[data-state="single"] .c-annotation-list__item`)).toBeTruthy(),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},m=[`Default`,`Selected`,`SelectEvent`,`RemoveEvent`,`StateMatrix`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "Annotations", items: ITEMS },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-annotation-list");
    await expect(el).toHaveClass(/c-annotation-list/);
    await expect(el).toHaveAttribute("role", "list");
    await expect(el).toHaveAttribute("aria-label", "Annotations");
    const rows = el.querySelectorAll(".c-annotation-list__item");
    await expect(rows.length).toBe(2);
    await expect(rows[0]).toHaveTextContent(/Gate A/);
    await expect(rows[1]).toHaveTextContent(/Gate B/);
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Annotations", items: ITEMS, selected: "Gate B" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-annotation-list");
    const rows = el.querySelectorAll(".c-annotation-list__item");
    await expect(rows[0]).not.toHaveClass(/is-selected/);
    await expect(rows[1]).toHaveClass(/is-selected/);
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { label: "Annotations", items: ITEMS },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-annotation-list");
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:select", (event) => resolve(event.detail), { once: true });
    });
    const secondRow = el.querySelectorAll(".c-annotation-list__item")[1];
    await userEvent.click(secondRow.querySelector('button[data-action="select"]'));
    const detail = await selected;
    await expect(detail).toEqual({ index: 1, label: "Gate B", key: "Gate B" });
    // Selection re-renders the rows, so re-query before asserting the class.
    const rows = el.querySelectorAll(".c-annotation-list__item");
    await expect(rows[1]).toHaveClass(/is-selected/);
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { label: "Annotations", items: ITEMS },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-annotation-list");
    const removed = new Promise((resolve) => {
      el.addEventListener("contour:annotation-action", (event) => resolve(event.detail), { once: true });
    });
    const firstRow = el.querySelector(".c-annotation-list__item");
    await userEvent.click(firstRow.querySelector('button[data-action="remove"]'));
    const detail = await removed;
    await expect(detail).toEqual({ action: "remove", label: "Gate A", kind: "pin" });
    await expect(el.querySelectorAll(".c-annotation-list__item").length).toBe(1);
    await expect(el).toHaveTextContent(/Gate B/);
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const list = (args = {}) => {
      const el = document.createElement("contour-annotation-list");
      el.setAttribute("label", args.label || "Annotations");
      el.setAttribute("items", args.items || ITEMS);
      if (args.selected) el.setAttribute("selected", args.selected);
      return el;
    };

    grid.appendChild(cell("default", list()));
    grid.appendChild(cell("selected", list({ selected: "Gate A" })));
    grid.appendChild(cell("single", list({ items: JSON.stringify([{ label: "Only gate" }]) })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(list({ label: "التعليقات", items: JSON.stringify([{ label: "البوابة أ" }, { label: "البوابة ب" }]) }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(list());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(list());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-annotation-list").length).toBe(6);
    await expect(canvasElement.querySelector('[data-state="selected"] .c-annotation-list__item')).toHaveClass(/is-selected/);
    await expect(canvasElement.querySelector('[data-state="single"] .c-annotation-list__item')).toBeTruthy();
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{l as Default,f as RemoveEvent,d as SelectEvent,u as Selected,p as StateMatrix,m as __namedExportsOrder,o as default};