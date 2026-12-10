import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-DMaeSIZK.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),t(),{expect:i,userEvent:a,within:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Forms/Checkbox group`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},name:{control:`text`},value:{control:`text`},required:{control:`boolean`},disabled:{control:`boolean`}}},c=JSON.stringify([`Email`,`SMS`,`Push`]),l=(e={})=>{let t=document.createElement(`contour-checkbox-group`);return t.setAttribute(`items`,e.items||c),e.name&&t.setAttribute(`name`,e.name),e.value&&t.setAttribute(`value`,e.value),e.required&&t.setAttribute(`required`,``),e.disabled&&t.setAttribute(`disabled`,``),t},u={render:l,args:{items:c,name:`channels`},play:async({canvasElement:e})=>{o(e);let t=e.querySelectorAll(`input[type="checkbox"]`);await i(t.length).toBeGreaterThan(0);let n=e.querySelector(`contour-checkbox-group`),r=0;n.addEventListener(`contour:change`,()=>{r+=1});let s=t[0],c=s.checked;await a.click(s),await i(s.checked).toBe(!c),await i(r).toBeGreaterThan(0)}},d={render:l,args:{items:c,name:`channels`,disabled:!0},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`input[type="checkbox"]`);await i(t.length).toBeGreaterThan(0);for(let e of t)await i(e).toBeDisabled()}},f={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-checkbox-group`);return t.setAttribute(`legend`,e.legend||`Channels`),t.setAttribute(`items`,e.items||c),t.setAttribute(`name`,`channels`),e.value&&t.setAttribute(`value`,e.value),e.disabled&&t.setAttribute(`disabled`,``),e.required&&t.setAttribute(`required`,``),t};e.appendChild(t(`default`,n())),e.appendChild(t(`selected`,n({value:`Email,Push`}))),e.appendChild(t(`disabled`,n({disabled:!0}))),e.appendChild(t(`required`,n({required:!0})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({legend:`قنوات الإشعار`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n()),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n()),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-checkbox-group`).length).toBe(7),await i(e.querySelector(`[data-state="selected"] contour-checkbox-group`)).toHaveAttribute(`value`,`Email,Push`),await i(e.querySelector(`[data-state="disabled"] contour-checkbox-group`)).toHaveAttribute(`disabled`,``),await i(e.querySelector(`[data-state="required"] contour-checkbox-group`)).toHaveAttribute(`required`,``),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},p=[`Default`,`Disabled`,`StateMatrix`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render,
  args: { items: ITEMS, name: "channels" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const boxes = canvasElement.querySelectorAll('input[type="checkbox"]');
    await expect(boxes.length).toBeGreaterThan(0);

    // Toggling a box flips its checked state and emits contour:change.
    const host = canvasElement.querySelector("contour-checkbox-group");
    let changes = 0;
    host.addEventListener("contour:change", () => { changes += 1; });
    const first = boxes[0];
    const before = first.checked;
    await userEvent.click(first);
    await expect(first.checked).toBe(!before);
    await expect(changes).toBeGreaterThan(0);
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render,
  args: { items: ITEMS, name: "channels", disabled: true },
  play: async ({ canvasElement }) => {
    const boxes = canvasElement.querySelectorAll('input[type="checkbox"]');
    await expect(boxes.length).toBeGreaterThan(0);
    for (const b of boxes) await expect(b).toBeDisabled();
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
    const group = (args = {}) => {
      const g = document.createElement("contour-checkbox-group");
      g.setAttribute("legend", args.legend || "Channels");
      g.setAttribute("items", args.items || ITEMS);
      g.setAttribute("name", "channels");
      if (args.value) g.setAttribute("value", args.value);
      if (args.disabled) g.setAttribute("disabled", "");
      if (args.required) g.setAttribute("required", "");
      return g;
    };

    grid.appendChild(cell("default", group()));
    grid.appendChild(cell("selected", group({ value: "Email,Push" })));
    grid.appendChild(cell("disabled", group({ disabled: true })));
    grid.appendChild(cell("required", group({ required: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(group({ legend: "قنوات الإشعار" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(group());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(group());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    // Seven state cells, each a real group in its state.
    await expect(canvasElement.querySelectorAll("contour-checkbox-group").length).toBe(7);
    await expect(canvasElement.querySelector('[data-state="selected"] contour-checkbox-group')).toHaveAttribute("value", "Email,Push");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-checkbox-group')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="required"] contour-checkbox-group')).toHaveAttribute("required", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{u as Default,d as Disabled,f as StateMatrix,p as __namedExportsOrder,s as default};