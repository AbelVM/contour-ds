import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-DONhnTgF.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/Switch`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},checked:{control:`boolean`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},s=(e={})=>{let t=document.createElement(`contour-switch`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Enable notifications`),e.checked&&t.setAttribute(`checked`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},c={args:{label:`Enable notifications`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-switch`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-switch/),await i(e.textContent).toContain(`Enable notifications`)}},l={args:{label:`Enable notifications`,checked:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-switch`);await i(t).toBeTruthy(),await i(t).toHaveAttribute(`checked`,``)}},u={args:{label:`Enable notifications`},render:c.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-switch`),n=e.querySelector(`input`),r=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});await a.click(n);let o=await r;await i(o).toEqual({name:null,value:`on`,checked:!0}),await i(n).toBeChecked(),await i(n).toHaveAttribute(`aria-checked`,`true`)}},d={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 12rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-switch`);return t.setAttribute(`label`,e.label||`Enable notifications`),e.checked&&t.setAttribute(`checked`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),t};e.appendChild(t(`default`,n())),e.appendChild(t(`checked`,n({checked:!0}))),e.appendChild(t(`disabled`,n({disabled:!0}))),e.appendChild(t(`error`,n({error:`This setting is required`})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`تمكين الإشعارات`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n()),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n()),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-switch`).length).toBe(7),await i(e.querySelector(`[data-state="checked"] contour-switch`)).toHaveAttribute(`checked`,``),await i(e.querySelector(`[data-state="disabled"] contour-switch`)).toHaveAttribute(`disabled`,``),await i(e.querySelector(`[data-state="error"] contour-switch`)).toHaveAttribute(`error`,`This setting is required`),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},f=[`Default`,`Checked`,`ChangeEvent`,`StateMatrix`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "Enable notifications" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-switch");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-switch/);
    await expect(canvasElement.textContent).toContain("Enable notifications");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "Enable notifications", checked: true },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-switch");
    await expect(s).toBeTruthy();
    await expect(s).toHaveAttribute("checked", "");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Enable notifications" },
  render: Default.render,
  play: async ({ canvasElement }) => {
    const switchControl = canvasElement.querySelector("contour-switch");
    const input = canvasElement.querySelector("input");
    const changed = new Promise((resolve) => {
      switchControl.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(input);
    const detail = await changed;
    await expect(detail).toEqual({ name: null, value: "on", checked: true });
    await expect(input).toBeChecked();
    await expect(input).toHaveAttribute("aria-checked", "true");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
    const sw = (args = {}) => {
      const s = document.createElement("contour-switch");
      s.setAttribute("label", args.label || "Enable notifications");
      if (args.checked) s.setAttribute("checked", "");
      if (args.disabled) s.setAttribute("disabled", "");
      if (args.error) s.setAttribute("error", args.error);
      return s;
    };

    grid.appendChild(cell("default", sw()));
    grid.appendChild(cell("checked", sw({ checked: true })));
    grid.appendChild(cell("disabled", sw({ disabled: true })));
    grid.appendChild(cell("error", sw({ error: "This setting is required" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(sw({ label: "تمكين الإشعارات" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(sw());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(sw());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-switch").length).toBe(7);
    await expect(canvasElement.querySelector('[data-state="checked"] contour-switch')).toHaveAttribute("checked", "");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-switch')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-switch')).toHaveAttribute("error", "This setting is required");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{u as ChangeEvent,l as Checked,c as Default,d as StateMatrix,f as __namedExportsOrder,o as default};