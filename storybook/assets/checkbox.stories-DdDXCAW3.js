import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./forms-UWZgeg63.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n,userEvent:r,within:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Forms/Checkbox group`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},name:{control:`text`},value:{control:`text`},required:{control:`boolean`},disabled:{control:`boolean`}}},o=JSON.stringify([`Email`,`SMS`,`Push`]),s=(e={})=>{let t=document.createElement(`contour-checkbox-group`);return t.setAttribute(`items`,e.items||o),e.name&&t.setAttribute(`name`,e.name),e.value&&t.setAttribute(`value`,e.value),e.required&&t.setAttribute(`required`,``),e.disabled&&t.setAttribute(`disabled`,``),t},c={render:s,args:{items:o,name:`channels`},play:async({canvasElement:e})=>{i(e);let t=e.querySelectorAll(`input[type="checkbox"]`);await n(t.length).toBeGreaterThan(0);let a=e.querySelector(`contour-checkbox-group`),o=0;a.addEventListener(`contour:change`,()=>{o+=1});let s=t[0],c=s.checked;await r.click(s),await n(s.checked).toBe(!c),await n(o).toBeGreaterThan(0)}},l={render:s,args:{items:o,name:`channels`,disabled:!0},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`input[type="checkbox"]`);await n(t.length).toBeGreaterThan(0);for(let e of t)await n(e).toBeDisabled()}},u=[`Default`,`Disabled`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    items: ITEMS,
    name: "channels"
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const boxes = canvasElement.querySelectorAll('input[type="checkbox"]');
    await expect(boxes.length).toBeGreaterThan(0);

    // Toggling a box flips its checked state and emits contour:change.
    const host = canvasElement.querySelector("contour-checkbox-group");
    let changes = 0;
    host.addEventListener("contour:change", () => {
      changes += 1;
    });
    const first = boxes[0];
    const before = first.checked;
    await userEvent.click(first);
    await expect(first.checked).toBe(!before);
    await expect(changes).toBeGreaterThan(0);
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    items: ITEMS,
    name: "channels",
    disabled: true
  },
  play: async ({
    canvasElement
  }) => {
    const boxes = canvasElement.querySelectorAll('input[type="checkbox"]');
    await expect(boxes.length).toBeGreaterThan(0);
    for (const b of boxes) await expect(b).toBeDisabled();
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{c as Default,l as Disabled,u as __namedExportsOrder,a as default};