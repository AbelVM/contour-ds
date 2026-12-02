import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./forms-BQx4GEy1.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/Switch`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},checked:{control:`boolean`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},s=(e={})=>{let t=document.createElement(`contour-switch`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Enable notifications`),e.checked&&t.setAttribute(`checked`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},c={args:{label:`Enable notifications`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-switch`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-switch/),await i(e.textContent).toContain(`Enable notifications`)}},l={args:{label:`Enable notifications`,checked:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-switch`);await i(t).toBeTruthy(),await i(t).toHaveAttribute(`checked`,``)}},u={args:{label:`Enable notifications`},render:c.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-switch`),n=e.querySelector(`input`),r=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});await a.click(n);let o=await r;await i(o).toEqual({name:null,value:`on`,checked:!0}),await i(n).toBeChecked(),await i(n).toHaveAttribute(`aria-checked`,`true`)}},d=[`Default`,`Checked`,`ChangeEvent`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}}})))()}f();export{u as ChangeEvent,l as Checked,c as Default,d as __namedExportsOrder,o as default};