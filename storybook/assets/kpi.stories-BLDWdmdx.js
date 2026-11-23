import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./data-BwtPXPVz.js";var n,r,i,a,o,s;function c(){return(c=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Data/KPI`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{value:{control:`text`},label:{control:`text`},delta:{control:`text`},direction:{control:`select`,options:[``,`up`,`down`]}}},i=(e={})=>{let t=document.createElement(`contour-kpi`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Active users`),e.value?t.setAttribute(`value`,e.value):t.setAttribute(`value`,`1,234`),e.delta?t.setAttribute(`delta`,e.delta):t.setAttribute(`delta`,`+5%`),e.direction?t.setAttribute(`direction`,e.direction):t.setAttribute(`direction`,`up`),t},a={args:{label:`Active users`,value:`1,234`,delta:`+5%`,direction:`up`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-kpi`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-kpi/),await n(e.textContent).toContain(`Active users`),await n(e.textContent).toContain(`1,234`)}},o={args:{label:`Active users`,value:`1,234`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-kpi`);await n(t).toBeTruthy(),t.setAttribute(`value`,`2,000`),await n(e.textContent).toContain(`2,000`)}},s=[`Default`,`Reactivity`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Active users",
    value: "1,234",
    delta: "+5%",
    direction: "up"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const k = canvasElement.querySelector("contour-kpi");
    await expect(k).toBeTruthy();
    await expect(k).toHaveClass(/c-kpi/);
    await expect(canvasElement.textContent).toContain("Active users");
    await expect(canvasElement.textContent).toContain("1,234");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Active users",
    value: "1,234"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const k = canvasElement.querySelector("contour-kpi");
    await expect(k).toBeTruthy();
    k.setAttribute("value", "2,000");
    await expect(canvasElement.textContent).toContain("2,000");
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{a as Default,o as Reactivity,s as __namedExportsOrder,r as default};