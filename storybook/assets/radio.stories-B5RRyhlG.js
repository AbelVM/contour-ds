import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./forms-UWZgeg63.js";var n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{t(),{expect:n,userEvent:r,within:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Forms/Radio list`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},name:{control:`text`},value:{control:`text`},required:{control:`boolean`}}},o=JSON.stringify([`Standard`,`Express`,`Overnight`]),s=(e={})=>{let t=document.createElement(`contour-radio-list`);return t.setAttribute(`items`,e.items||o),e.name&&t.setAttribute(`name`,e.name),e.value&&t.setAttribute(`value`,e.value),e.required&&t.setAttribute(`required`,``),t},c={render:s,args:{items:o,name:`shipping`},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`input[type="radio"]`);await n(t.length).toBeGreaterThan(0);let i=e.querySelector(`contour-radio-list`),a=0;i.addEventListener(`contour:change`,()=>{a+=1});let o=t[t.length-1];await r.click(o),await n(o.checked).toBe(!0),await n(a).toBeGreaterThan(0)}},l=[`Default`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    items: ITEMS,
    name: "shipping"
  },
  play: async ({
    canvasElement
  }) => {
    const radios = canvasElement.querySelectorAll('input[type="radio"]');
    await expect(radios.length).toBeGreaterThan(0);

    // Selecting a radio checks it and emits contour:change.
    const host = canvasElement.querySelector("contour-radio-list");
    let changes = 0;
    host.addEventListener("contour:change", () => {
      changes += 1;
    });
    const target = radios[radios.length - 1];
    await userEvent.click(target);
    await expect(target.checked).toBe(true);
    await expect(changes).toBeGreaterThan(0);
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as Default,l as __namedExportsOrder,a as default};