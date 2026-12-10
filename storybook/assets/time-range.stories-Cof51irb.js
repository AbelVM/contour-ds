import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./layout-Dy_uF4nz.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/TimeRange`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`},docs:{description:{component:"Time range — a range *display*, distinct from `contour-time-slider` (a\nplayback control). The element labels a slotted `<input>` and renders a row of\npresentational ticks; the page owns the input, the element owns the label and\nthe `contour:time-range-change` event."}}},argTypes:{label:{control:`text`},value:{control:`text`},ticks:{control:`text`},disabled:{control:`boolean`}}},o=(e={})=>{let t=document.createElement(`contour-time-range`);e.label&&t.setAttribute(`label`,e.label),e.value&&t.setAttribute(`value`,e.value),e.ticks&&t.setAttribute(`ticks`,e.ticks),e.disabled&&t.setAttribute(`disabled`,``);let n=document.createElement(`input`);return n.type=`range`,n.min=`0`,n.max=`100`,e.value&&(n.value=e.value),t.appendChild(n),t},s={args:{label:`Window`,value:`25`,ticks:`0h,6h,12h,24h`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-range`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-time-range/),await i(t).toHaveAttribute(`role`,`group`),await i(t.querySelector(`.c-time-range__label`)).toHaveTextContent(`Window`),await i(t.querySelector(`input`)).toHaveAttribute(`aria-label`,`Window`),await i(t.querySelectorAll(`.c-time-range__tick`).length).toBe(4)}},c={args:{label:`Window`,ticks:`0h,12h,24h`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-range`);t.setAttribute(`ticks`,`Mon,Tue,Wed,Thu,Fri`),await i(t.querySelectorAll(`.c-time-range__tick`).length).toBe(5)}},l={args:{label:`Window`,value:`25`},render:()=>{let e=document.createElement(`div`),t=o({label:`Window`,value:`25`}),n=document.createElement(`p`);return n.id=`tr-out`,n.textContent=`idle`,e.addEventListener(`contour:time-range-change`,e=>{n.textContent=String(e.detail.value)}),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-range`).querySelector(`input`);t.value=`60`,t.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0})),await i(e.querySelector(`#tr-out`)).toHaveTextContent(`60`)}},u=[`Default`,`TicksReflectAttribute`,`EmitsChange`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { label: "Window", value: "25", ticks: "0h,6h,12h,24h" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-range");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-time-range/);
    await expect(el).toHaveAttribute("role", "group");
    await expect(el.querySelector(".c-time-range__label")).toHaveTextContent("Window");
    // The slotted input inherits the host label when it has none of its own.
    await expect(el.querySelector("input")).toHaveAttribute("aria-label", "Window");
    await expect(el.querySelectorAll(".c-time-range__tick").length).toBe(4);
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "Window", ticks: "0h,12h,24h" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-range");
    el.setAttribute("ticks", "Mon,Tue,Wed,Thu,Fri");
    await expect(el.querySelectorAll(".c-time-range__tick").length).toBe(5);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "Window", value: "25" },
  render: () => {
    const wrap = document.createElement("div");
    const el = render({ label: "Window", value: "25" });
    const out = document.createElement("p");
    out.id = "tr-out";
    out.textContent = "idle";
    wrap.addEventListener("contour:time-range-change", (e) => {
      out.textContent = String(e.detail.value);
    });
    wrap.append(el, out);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-range");
    const input = el.querySelector("input");
    input.value = "60";
    input.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await expect(canvasElement.querySelector("#tr-out")).toHaveTextContent("60");
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,l as EmitsChange,c as TicksReflectAttribute,u as __namedExportsOrder,a as default};