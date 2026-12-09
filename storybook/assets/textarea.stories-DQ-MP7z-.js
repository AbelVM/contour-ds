import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-BKfw4WTE.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/Textarea`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{placeholder:{control:`text`},required:{control:`boolean`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},s=(e={})=>{let t=document.createElement(`contour-textarea`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Notes`),e.placeholder?t.setAttribute(`placeholder`,e.placeholder):t.setAttribute(`placeholder`,`Write something…`),e.value&&t.setAttribute(`value`,e.value),e.required&&t.setAttribute(`required`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},c={args:{label:`Notes`,placeholder:`Write something…`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-textarea`);await i(t).toBeTruthy(),await i(e.querySelector(`textarea.c-textarea`)).toBeTruthy();let n=e.querySelector(`textarea`);n&&await i(n).toHaveAttribute(`placeholder`,`Write something…`)}},l={args:{label:`Notes`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-textarea`);await i(t).toBeTruthy();let n=e.querySelector(`textarea`);await i(n).toHaveAttribute(`aria-label`,`Notes`),t.setAttribute(`label`,`Comments`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await i(e.querySelector(`textarea`)).toHaveAttribute(`aria-label`,`Comments`)}},u={args:{label:`Notes`,placeholder:`Write something…`},render:c.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-textarea`),n=e.querySelector(`textarea`),r=new Promise(e=>{t.addEventListener(`contour:input`,t=>e(t.detail),{once:!0})});await a.type(n,`N`);let o=await r;await i(o).toEqual({name:null,value:`N`,checked:null})}},d={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-textarea`);return t.setAttribute(`label`,e.label||`Notes`),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.value&&t.setAttribute(`value`,e.value),e.required&&t.setAttribute(`required`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),t};e.appendChild(t(`default`,n({placeholder:`Write something…`}))),e.appendChild(t(`value`,n({value:`Route 1 closed between 9 and 11.`}))),e.appendChild(t(`error`,n({error:`An operator note is required`}))),e.appendChild(t(`disabled`,n({disabled:!0}))),e.appendChild(t(`required`,n({required:!0})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`ملاحظات`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n({})),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n({})),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-textarea`).length).toBe(8),await i(e.querySelector(`[data-state="error"] contour-textarea`)).toHaveAttribute(`error`,`An operator note is required`),await i(e.querySelector(`[data-state="disabled"] textarea`)).toBeDisabled(),await i(e.querySelector(`[data-state="required"] textarea`)).toHaveAttribute(`required`,``),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},f=[`Default`,`Reactivity`,`InputEvent`,`StateMatrix`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "Notes", placeholder: "Write something…" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-textarea");
    await expect(t).toBeTruthy();
    await expect(canvasElement.querySelector("textarea.c-textarea")).toBeTruthy();
    const ta = canvasElement.querySelector("textarea");
    if (ta) await expect(ta).toHaveAttribute("placeholder", "Write something…");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "Notes" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-textarea");
    await expect(t).toBeTruthy();
    const ta = canvasElement.querySelector("textarea");
    await expect(ta).toHaveAttribute("aria-label", "Notes");
    t.setAttribute("label", "Comments");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The label is rendered as the textarea's aria-label; a no-op re-render
    // leaves the old accessible name and fails this assertion.
    await expect(canvasElement.querySelector("textarea")).toHaveAttribute("aria-label", "Comments");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Notes", placeholder: "Write something…" },
  render: Default.render,
  play: async ({ canvasElement }) => {
    const textarea = canvasElement.querySelector("contour-textarea");
    const control = canvasElement.querySelector("textarea");
    const changed = new Promise((resolve) => {
      textarea.addEventListener("contour:input", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.type(control, "N");
    const detail = await changed;
    await expect(detail).toEqual({ name: null, value: "N", checked: null });
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
    const ta = (args = {}) => {
      const t = document.createElement("contour-textarea");
      t.setAttribute("label", args.label || "Notes");
      if (args.placeholder) t.setAttribute("placeholder", args.placeholder);
      if (args.value) t.setAttribute("value", args.value);
      if (args.required) t.setAttribute("required", "");
      if (args.disabled) t.setAttribute("disabled", "");
      if (args.error) t.setAttribute("error", args.error);
      return t;
    };

    grid.appendChild(cell("default", ta({ placeholder: "Write something…" })));
    grid.appendChild(cell("value", ta({ value: "Route 1 closed between 9 and 11." })));
    grid.appendChild(cell("error", ta({ error: "An operator note is required" })));
    grid.appendChild(cell("disabled", ta({ disabled: true })));
    grid.appendChild(cell("required", ta({ required: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(ta({ label: "ملاحظات" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(ta({}));
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(ta({}));
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-textarea").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="error"] contour-textarea')).toHaveAttribute("error", "An operator note is required");
    await expect(canvasElement.querySelector('[data-state="disabled"] textarea')).toBeDisabled();
    await expect(canvasElement.querySelector('[data-state="required"] textarea')).toHaveAttribute("required", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{c as Default,u as InputEvent,l as Reactivity,d as StateMatrix,f as __namedExportsOrder,o as default};