import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-D82xn2Xy.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/KPI`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{value:{control:`text`},label:{control:`text`},delta:{control:`text`},direction:{control:`select`,options:[``,`up`,`down`]}}},o=(e={})=>{let t=document.createElement(`contour-kpi`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Active users`),e.value?t.setAttribute(`value`,e.value):t.setAttribute(`value`,`1,234`),e.delta?t.setAttribute(`delta`,e.delta):t.setAttribute(`delta`,`+5%`),e.direction?t.setAttribute(`direction`,e.direction):t.setAttribute(`direction`,`up`),t},s={args:{label:`Active users`,value:`1,234`,delta:`+5%`,direction:`up`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-kpi`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-kpi/),await i(e.textContent).toContain(`Active users`),await i(e.textContent).toContain(`1,234`)}},c={args:{label:`Active users`,value:`1,234`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-kpi`);await i(t).toBeTruthy(),t.setAttribute(`value`,`2,000`),await i(e.textContent).toContain(`2,000`)}},l=[`Default`,`Reactivity`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { label: "Active users", value: "1,234", delta: "+5%", direction: "up" },
  render,
  play: async ({ canvasElement }) => {
    const k = canvasElement.querySelector("contour-kpi");
    await expect(k).toBeTruthy();
    await expect(k).toHaveClass(/c-kpi/);
    await expect(canvasElement.textContent).toContain("Active users");
    await expect(canvasElement.textContent).toContain("1,234");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "Active users", value: "1,234" },
  render,
  play: async ({ canvasElement }) => {
    const k = canvasElement.querySelector("contour-kpi");
    await expect(k).toBeTruthy();
    k.setAttribute("value", "2,000");
    await expect(canvasElement.textContent).toContain("2,000");
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{s as Default,c as Reactivity,l as __namedExportsOrder,a as default};