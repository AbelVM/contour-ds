import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-pickers-DRLZiql-.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/Rating`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`,block:`c-rating`}},argTypes:{value:{control:`number`,description:`Current rating (0 = unrated).`},max:{control:`number`,description:`Number of stars.`},color:{control:`text`,description:`Fill colour for rated stars.`},readonly:{control:`boolean`,description:`Stars cannot be changed.`},disabled:{control:`boolean`,description:`Stars are disabled.`},name:{control:`text`,description:`Form field name.`}}},s=(e={})=>{let t=document.createElement(`contour-rating`);return t.setAttribute(`value`,String(e.value??3)),t.setAttribute(`max`,String(e.max??5)),e.color&&t.setAttribute(`color`,e.color),e.readonly&&t.setAttribute(`readonly`,``),e.disabled&&t.setAttribute(`disabled`,``),e.name&&t.setAttribute(`name`,e.name),t},c={args:{value:3,max:5},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-rating`);await i(t).toHaveClass(/c-rating/),await i(t).toHaveAttribute(`role`,`radiogroup`);let n=t.querySelectorAll(`.c-rating__star`);await i(n.length).toBe(5),await i(n[2]).toHaveAttribute(`aria-checked`,`true`),await i(n[0]).toHaveClass(/c-rating__star--filled/),await i(n[4]).not.toHaveClass(/c-rating__star--filled/)}},l={args:{value:3,max:5},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-rating`),n=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})}),r=t.querySelectorAll(`.c-rating__star`)[4];await a.click(r);let o=await n;await i(o).toEqual({value:5}),await i(t).toHaveAttribute(`value`,`5`),await i(r).toHaveAttribute(`aria-checked`,`true`)}},u={args:{value:4,max:5,readonly:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-rating`).querySelectorAll(`.c-rating__star`);await i(t[0]).toBeDisabled(),await i(t[0]).toHaveAttribute(`aria-disabled`,`true`)}},d={args:{value:2,max:5,disabled:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-rating`);await i(t.querySelector(`.c-rating__star`)).toBeDisabled()}},f={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-rating`);return t.setAttribute(`value`,String(e.value??0)),t.setAttribute(`max`,`5`),e.readonly&&t.setAttribute(`readonly`,``),e.disabled&&t.setAttribute(`disabled`,``),t};e.appendChild(t(`unrated`,n())),e.appendChild(t(`rated`,n({value:4}))),e.appendChild(t(`readonly`,n({value:4,readonly:!0}))),e.appendChild(t(`disabled`,n({value:2,disabled:!0})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({value:3})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n({value:3})),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n({value:3})),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-rating`).length).toBe(7),await i(e.querySelector(`[data-state="rated"] contour-rating`)).toHaveAttribute(`value`,`4`),await i(e.querySelector(`[data-state="readonly"] contour-rating`)).toHaveAttribute(`readonly`,``),await i(e.querySelector(`[data-state="disabled"] contour-rating`)).toHaveAttribute(`disabled`,``),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},p=[`Default`,`SelectEvent`,`Readonly`,`Disabled`,`StateMatrix`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { value: 3, max: 5 },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-rating");
    await expect(el).toHaveClass(/c-rating/);
    await expect(el).toHaveAttribute("role", "radiogroup");
    const stars = el.querySelectorAll(".c-rating__star");
    await expect(stars.length).toBe(5);
    await expect(stars[2]).toHaveAttribute("aria-checked", "true");
    await expect(stars[0]).toHaveClass(/c-rating__star--filled/);
    await expect(stars[4]).not.toHaveClass(/c-rating__star--filled/);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { value: 3, max: 5 },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-rating");
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    const fifth = el.querySelectorAll(".c-rating__star")[4];
    await userEvent.click(fifth);
    const detail = await changed;
    await expect(detail).toEqual({ value: 5 });
    await expect(el).toHaveAttribute("value", "5");
    await expect(fifth).toHaveAttribute("aria-checked", "true");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { value: 4, max: 5, readonly: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-rating");
    const stars = el.querySelectorAll(".c-rating__star");
    await expect(stars[0]).toBeDisabled();
    await expect(stars[0]).toHaveAttribute("aria-disabled", "true");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { value: 2, max: 5, disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-rating");
    await expect(el.querySelector(".c-rating__star")).toBeDisabled();
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const rating = (args = {}) => {
      const el = document.createElement("contour-rating");
      el.setAttribute("value", String(args.value ?? 0));
      el.setAttribute("max", "5");
      if (args.readonly) el.setAttribute("readonly", "");
      if (args.disabled) el.setAttribute("disabled", "");
      return el;
    };

    grid.appendChild(cell("unrated", rating()));
    grid.appendChild(cell("rated", rating({ value: 4 })));
    grid.appendChild(cell("readonly", rating({ value: 4, readonly: true })));
    grid.appendChild(cell("disabled", rating({ value: 2, disabled: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(rating({ value: 3 }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(rating({ value: 3 }));
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(rating({ value: 3 }));
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-rating").length).toBe(7);
    await expect(canvasElement.querySelector('[data-state="rated"] contour-rating')).toHaveAttribute("value", "4");
    await expect(canvasElement.querySelector('[data-state="readonly"] contour-rating')).toHaveAttribute("readonly", "");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-rating')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{c as Default,d as Disabled,u as Readonly,l as SelectEvent,f as StateMatrix,p as __namedExportsOrder,o as default};