import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-CLUrTpEB.js";import{n as i,r as a}from"./fixtures-eBgUsXs8.js";var o,s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),r(),a(),t(),{expect:o,userEvent:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Forms/Select`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},placeholder:{control:`text`},options:{control:`text`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},l=(e={})=>{let t=document.createElement(`contour-select`);if(e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Country`),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.options&&t.setAttribute(`options`,e.options),e.value&&t.setAttribute(`value`,e.value),e.multiple&&t.setAttribute(`multiple`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),!e.options){let e=document.createElement(`select`),n=document.createElement(`option`);n.value=`us`,n.textContent=`United States`;let r=document.createElement(`option`);r.value=`ca`,r.textContent=`Canada`,e.appendChild(n),e.appendChild(r),t.appendChild(e)}return t},u={args:{label:`Country`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-select`);await o(t).toBeTruthy(),await o(t.querySelector(`select`)).toHaveClass(/c-select/),await o(e.textContent).toContain(`United States`)}},d={args:{label:`Country`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-select`);await o(t).toBeTruthy(),await o(e.textContent).toContain(`Country`),t.setAttribute(`label`,`Region`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await o(e.textContent).toContain(`Region`),await o(e.textContent).not.toContain(`Country`)}},f={args:i(`contour-select`),render:({options:e})=>{let t=document.createElement(`contour-select`);return t.setAttribute(`label`,`Country`),t.setAttribute(`options`,e),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-select`),n=e.querySelector(`select`),r=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});await s.selectOptions(n,`ca`);let i=await r;await o(i).toEqual({name:null,value:`ca`,checked:null})}},p=JSON.stringify([{value:`us`,label:`United States`},{value:`ca`,label:`Canada`},{value:`mx`,label:`Mexico`}]),m={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 12rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-select`);return t.setAttribute(`label`,e.label||`Country`),t.setAttribute(`options`,p),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.value&&t.setAttribute(`value`,e.value),e.disabled&&t.setAttribute(`disabled`,``),e.required&&t.setAttribute(`required`,``),e.error&&t.setAttribute(`error`,e.error),t};e.appendChild(t(`default`,n({placeholder:`Choose a country`}))),e.appendChild(t(`value`,n({value:`ca`}))),e.appendChild(t(`error`,n({error:`Select a country to continue`}))),e.appendChild(t(`disabled`,n({disabled:!0}))),e.appendChild(t(`required`,n({required:!0})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`الدولة`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n()),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n()),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await o(e.querySelectorAll(`contour-select`).length).toBe(8),await o(e.querySelector(`[data-state="value"] contour-select`)).toHaveAttribute(`value`,`ca`),await o(e.querySelector(`[data-state="error"] contour-select`)).toHaveAttribute(`error`,`Select a country to continue`),await o(e.querySelector(`[data-state="disabled"] select`)).toBeDisabled(),await o(e.querySelector(`[data-state="required"] select`)).toHaveAttribute(`required`,``),await o(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await o(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await o(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},h=[`Default`,`Reactivity`,`ChangeEvent`,`StateMatrix`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Country" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-select");
    await expect(s).toBeTruthy();
    await expect(s.querySelector("select")).toHaveClass(/c-select/);
    await expect(canvasElement.textContent).toContain("United States");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { label: "Country" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-select");
    await expect(s).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Country");
    s.setAttribute("label", "Region");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The rendered <label> text must follow the attribute, not just the attribute.
    await expect(canvasElement.textContent).toContain("Region");
    await expect(canvasElement.textContent).not.toContain("Country");
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: fixtureArgs("contour-select"),
  render: ({ options }) => {
    const select = document.createElement("contour-select");
    select.setAttribute("label", "Country");
    select.setAttribute("options", options);
    return select;
  },
  play: async ({ canvasElement }) => {
    const select = canvasElement.querySelector("contour-select");
    const control = canvasElement.querySelector("select");
    const changed = new Promise((resolve) => {
      select.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.selectOptions(control, "ca");
    const detail = await changed;
    await expect(detail).toEqual({ name: null, value: "ca", checked: null });
  },
}`,...f.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const sel = (args = {}) => {
      const s = document.createElement("contour-select");
      s.setAttribute("label", args.label || "Country");
      s.setAttribute("options", OPTIONS);
      if (args.placeholder) s.setAttribute("placeholder", args.placeholder);
      if (args.value) s.setAttribute("value", args.value);
      if (args.disabled) s.setAttribute("disabled", "");
      if (args.required) s.setAttribute("required", "");
      if (args.error) s.setAttribute("error", args.error);
      return s;
    };

    grid.appendChild(cell("default", sel({ placeholder: "Choose a country" })));
    grid.appendChild(cell("value", sel({ value: "ca" })));
    grid.appendChild(cell("error", sel({ error: "Select a country to continue" })));
    grid.appendChild(cell("disabled", sel({ disabled: true })));
    grid.appendChild(cell("required", sel({ required: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(sel({ label: "الدولة" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(sel());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(sel());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-select").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="value"] contour-select')).toHaveAttribute("value", "ca");
    await expect(canvasElement.querySelector('[data-state="error"] contour-select')).toHaveAttribute("error", "Select a country to continue");
    await expect(canvasElement.querySelector('[data-state="disabled"] select')).toBeDisabled();
    await expect(canvasElement.querySelector('[data-state="required"] select')).toHaveAttribute("required", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...m.parameters?.docs?.source}}}})))()}g();export{f as ChangeEvent,u as Default,d as Reactivity,m as StateMatrix,h as __namedExportsOrder,c as default};