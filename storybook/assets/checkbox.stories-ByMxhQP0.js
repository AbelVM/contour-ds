import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./forms-DSBzudEF.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i,userEvent:a,within:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Forms/Checkbox group`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},name:{control:`text`},value:{control:`text`},required:{control:`boolean`},disabled:{control:`boolean`}}},c=JSON.stringify([`Email`,`SMS`,`Push`]),l=(e={})=>{let t=document.createElement(`contour-checkbox-group`);return t.setAttribute(`items`,e.items||c),e.name&&t.setAttribute(`name`,e.name),e.value&&t.setAttribute(`value`,e.value),e.required&&t.setAttribute(`required`,``),e.disabled&&t.setAttribute(`disabled`,``),t},u={render:l,args:{items:c,name:`channels`},play:async({canvasElement:e})=>{o(e);let t=e.querySelectorAll(`input[type="checkbox"]`);await i(t.length).toBeGreaterThan(0);let n=e.querySelector(`contour-checkbox-group`),r=0;n.addEventListener(`contour:change`,()=>{r+=1});let s=t[0],c=s.checked;await a.click(s),await i(s.checked).toBe(!c),await i(r).toBeGreaterThan(0)}},d={render:l,args:{items:c,name:`channels`,disabled:!0},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`input[type="checkbox"]`);await i(t.length).toBeGreaterThan(0);for(let e of t)await i(e).toBeDisabled()}},f=[`Default`,`Disabled`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}}})))()}p();export{u as Default,d as Disabled,f as __namedExportsOrder,s as default};