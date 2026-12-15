import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-C4Ih4CFW.js";var i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/Range`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`,block:`c-range`}},argTypes:{label:{control:`text`,description:`Accessible name for the slider.`},min:{control:`number`,description:`Minimum value.`},max:{control:`number`,description:`Maximum value.`},value:{control:`number`,description:`Single-thumb value.`},step:{control:`number`,description:`Step increment.`},name:{control:`text`,description:`Form field name.`},disabled:{control:`boolean`,description:`Disables the slider.`},error:{control:`text`,description:`Error message shown under the control.`},help:{control:`text`,description:`Help text shown under the control.`}}},s=(e={})=>{let t=document.createElement(`contour-range`);return t.setAttribute(`label`,e.label||`Volume`),t.setAttribute(`min`,String(e.min??0)),t.setAttribute(`max`,String(e.max??100)),t.setAttribute(`value`,String(e.value??40)),e.step!=null&&t.setAttribute(`step`,String(e.step)),e.name&&t.setAttribute(`name`,e.name),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},c=e=>e.querySelector(`input.c-range:not(.c-range__low):not(.c-range__high)`),l={args:{label:`Volume`,value:40},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-range`);await i(t).toHaveClass(/c-range/);let n=c(t);await i(n).toBeTruthy(),await i(n.value).toBe(`40`),await i(n.min).toBe(`0`),await i(n.max).toBe(`100`)}},u={args:{label:`Volume`,value:40,name:`volume`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-range`),n=c(t),r=new Promise(e=>{t.addEventListener(`contour:input`,t=>e(t.detail),{once:!0})});n.value=`65`,n.dispatchEvent(new Event(`input`,{bubbles:!0}));let a=await r;await i(a).toEqual({name:`volume`,value:`65`,checked:null})}},d={render:()=>{let e=document.createElement(`contour-range`);return e.setAttribute(`label`,`Price window`),e.setAttribute(`min`,`0`),e.setAttribute(`max`,`100`),e.setAttribute(`low`,`20`),e.setAttribute(`high`,`80`),e.setAttribute(`name`,`price`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-range`),n=t.querySelector(`input.c-range__low`),r=t.querySelector(`input.c-range__high`);await i(n).toBeTruthy(),await i(r).toBeTruthy(),await i(n.value).toBe(`20`),await i(r.value).toBe(`80`);let a=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});n.value=`95`,n.dispatchEvent(new Event(`input`,{bubbles:!0})),n.dispatchEvent(new Event(`change`,{bubbles:!0}));let o=await a;await i(o.low).toBeLessThanOrEqual(o.high)}},f={args:{label:`Volume`,value:40,disabled:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-range`);await i(c(t)).toBeDisabled()}},p={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-range`);return t.setAttribute(`label`,e.label||`Volume`),t.setAttribute(`min`,`0`),t.setAttribute(`max`,`100`),t.setAttribute(`value`,String(e.value??40)),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),t};e.appendChild(t(`default`,n())),e.appendChild(t(`low`,n({value:5}))),e.appendChild(t(`high`,n({value:95}))),e.appendChild(t(`disabled`,n({disabled:!0}))),e.appendChild(t(`error`,n({error:`Choose a volume`})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`مستوى الصوت`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n()),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n()),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-range`).length).toBe(8),await i(e.querySelector(`[data-state="disabled"] contour-range`)).toHaveAttribute(`disabled`,``),await i(e.querySelector(`[data-state="error"] contour-range`)).toHaveAttribute(`error`,`Choose a volume`),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},m=[`Default`,`InputEvent`,`DualRange`,`Disabled`,`StateMatrix`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "Volume", value: 40 },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-range");
    await expect(el).toHaveClass(/c-range/);
    const input = singleInput(el);
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("40");
    await expect(input.min).toBe("0");
    await expect(input.max).toBe("100");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Volume", value: 40, name: "volume" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-range");
    const input = singleInput(el);
    const seen = new Promise((resolve) => {
      el.addEventListener("contour:input", (event) => resolve(event.detail), { once: true });
    });
    input.value = "65";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const detail = await seen;
    await expect(detail).toEqual({ name: "volume", value: "65", checked: null });
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-range");
    el.setAttribute("label", "Price window");
    el.setAttribute("min", "0");
    el.setAttribute("max", "100");
    el.setAttribute("low", "20");
    el.setAttribute("high", "80");
    el.setAttribute("name", "price");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-range");
    const low = el.querySelector("input.c-range__low");
    const high = el.querySelector("input.c-range__high");
    await expect(low).toBeTruthy();
    await expect(high).toBeTruthy();
    await expect(low.value).toBe("20");
    await expect(high.value).toBe("80");
    // The moved thumb cannot cross the other (R34-06): dragging low past
    // high clamps at high, and the committed change carries ordered values.
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    low.value = "95";
    low.dispatchEvent(new Event("input", { bubbles: true }));
    low.dispatchEvent(new Event("change", { bubbles: true }));
    const detail = await changed;
    await expect(detail.low).toBeLessThanOrEqual(detail.high);
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { label: "Volume", value: 40, disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-range");
    await expect(singleInput(el)).toBeDisabled();
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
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
    const range = (args = {}) => {
      const el = document.createElement("contour-range");
      el.setAttribute("label", args.label || "Volume");
      el.setAttribute("min", "0");
      el.setAttribute("max", "100");
      el.setAttribute("value", String(args.value ?? 40));
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.error) el.setAttribute("error", args.error);
      return el;
    };

    grid.appendChild(cell("default", range()));
    grid.appendChild(cell("low", range({ value: 5 })));
    grid.appendChild(cell("high", range({ value: 95 })));
    grid.appendChild(cell("disabled", range({ disabled: true })));
    grid.appendChild(cell("error", range({ error: "Choose a volume" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(range({ label: "مستوى الصوت" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(range());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(range());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-range").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-range')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-range')).toHaveAttribute("error", "Choose a volume");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{l as Default,f as Disabled,d as DualRange,u as InputEvent,p as StateMatrix,m as __namedExportsOrder,o as default};