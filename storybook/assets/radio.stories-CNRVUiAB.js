import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-BCyzW9Sl.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),t(),{expect:i,userEvent:a,within:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Forms/Radio list`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},name:{control:`text`},value:{control:`text`},required:{control:`boolean`}}},c=JSON.stringify([`Standard`,`Express`,`Overnight`]),l=(e={})=>{let t=document.createElement(`contour-radio-list`);return t.setAttribute(`items`,e.items||c),e.name&&t.setAttribute(`name`,e.name),e.value&&t.setAttribute(`value`,e.value),e.required&&t.setAttribute(`required`,``),t},u={render:l,args:{items:c,name:`shipping`},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`input[type="radio"]`);await i(t.length).toBeGreaterThan(0);let n=e.querySelector(`contour-radio-list`),r=0;n.addEventListener(`contour:change`,()=>{r+=1});let o=t[t.length-1];await a.click(o),await i(o.checked).toBe(!0),await i(r).toBeGreaterThan(0)}},d=[`Default`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render,
  args: { items: ITEMS, name: "shipping" },
  play: async ({ canvasElement }) => {
    const radios = canvasElement.querySelectorAll('input[type="radio"]');
    await expect(radios.length).toBeGreaterThan(0);

    // Selecting a radio checks it and emits contour:change.
    const host = canvasElement.querySelector("contour-radio-list");
    let changes = 0;
    host.addEventListener("contour:change", () => { changes += 1; });
    const target = radios[radios.length - 1];
    await userEvent.click(target);
    await expect(target.checked).toBe(true);
    await expect(changes).toBeGreaterThan(0);
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{u as Default,d as __namedExportsOrder,s as default};