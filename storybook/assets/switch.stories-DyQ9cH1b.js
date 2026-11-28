import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./forms-B8xVt1iQ.js";var n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Forms/Switch`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},checked:{control:`boolean`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},a=(e={})=>{let t=document.createElement(`contour-switch`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Enable notifications`),e.checked&&t.setAttribute(`checked`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},o={args:{label:`Enable notifications`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-switch`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-switch/),await n(e.textContent).toContain(`Enable notifications`)}},s={args:{label:`Enable notifications`,checked:!0},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-switch`);await n(t).toBeTruthy(),await n(t).toHaveAttribute(`checked`,``)}},c={args:{label:`Enable notifications`},render:o.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-switch`),i=e.querySelector(`input`),a=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});await r.click(i);let o=await a;await n(o).toEqual({name:null,value:`on`,checked:!0}),await n(i).toBeChecked(),await n(i).toHaveAttribute(`aria-checked`,`true`)}},l=[`Default`,`Checked`,`ChangeEvent`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Enable notifications"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-switch");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-switch/);
    await expect(canvasElement.textContent).toContain("Enable notifications");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Enable notifications",
    checked: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-switch");
    await expect(s).toBeTruthy();
    await expect(s).toHaveAttribute("checked", "");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Enable notifications"
  },
  render: Default.render,
  play: async ({
    canvasElement
  }) => {
    const switchControl = canvasElement.querySelector("contour-switch");
    const input = canvasElement.querySelector("input");
    const changed = new Promise(resolve => {
      switchControl.addEventListener("contour:change", event => resolve(event.detail), {
        once: true
      });
    });
    await userEvent.click(input);
    const detail = await changed;
    await expect(detail).toEqual({
      name: null,
      value: "on",
      checked: true
    });
    await expect(input).toBeChecked();
    await expect(input).toHaveAttribute("aria-checked", "true");
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as ChangeEvent,s as Checked,o as Default,l as __namedExportsOrder,i as default};