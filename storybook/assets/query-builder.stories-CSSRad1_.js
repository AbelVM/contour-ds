import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-ByDo0Jl0.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/QueryBuilder`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{fields:{control:`text`},query:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-query-builder`);return e.fields&&t.setAttribute(`fields`,e.fields),e.query&&t.setAttribute(`query`,e.query),t},s={args:{fields:`["status","region","population"]`,query:`[{"field":"status","op":"=","value":"active"}]`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-query-builder`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-query-builder/);let n=t.querySelector(`.c-query-builder__row`);await i(n).toBeTruthy()}},c={args:{fields:`["status","region"]`,query:`[{"field":"status","op":"=","value":"active"},{"field":"region","op":"contains","value":"north","connector":"OR"}]`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-query-builder`);await i(t).toBeTruthy();let n=t.querySelectorAll(`.c-query-builder__row`);await i(n.length).toBe(2);let r=t.querySelector(`.c-query-builder__connector`);await i(r).toBeTruthy()}},l={args:{fields:`["status"]`,query:`[{"field":"status","op":"=","value":"active"},{"field":"status","op":"=","value":"pending"}]`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-query-builder`);await i(t).toBeTruthy();let n=t.querySelector(`.c-query-builder__remove`);await i(n).toBeTruthy(),n.click();let r=t.querySelectorAll(`.c-query-builder__row`);await i(r.length).toBe(1)}},u=[`Default`,`MultipleRules`,`RemoveRule`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    fields: '["status","region","population"]',
    query: '[{"field":"status","op":"=","value":"active"}]',
  },
  render,
  play: async ({ canvasElement }) => {
    const q = canvasElement.querySelector("contour-query-builder");
    await expect(q).toBeTruthy();
    await expect(q).toHaveClass(/c-query-builder/);
    const row = q.querySelector(".c-query-builder__row");
    await expect(row).toBeTruthy();
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    fields: '["status","region"]',
    query: '[{"field":"status","op":"=","value":"active"},{"field":"region","op":"contains","value":"north","connector":"OR"}]',
  },
  render,
  play: async ({ canvasElement }) => {
    const q = canvasElement.querySelector("contour-query-builder");
    await expect(q).toBeTruthy();
    const rows = q.querySelectorAll(".c-query-builder__row");
    await expect(rows.length).toBe(2);
    const connector = q.querySelector(".c-query-builder__connector");
    await expect(connector).toBeTruthy();
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    fields: '["status"]',
    query: '[{"field":"status","op":"=","value":"active"},{"field":"status","op":"=","value":"pending"}]',
  },
  render,
  play: async ({ canvasElement }) => {
    const q = canvasElement.querySelector("contour-query-builder");
    await expect(q).toBeTruthy();
    const removeBtn = q.querySelector(".c-query-builder__remove");
    await expect(removeBtn).toBeTruthy();
    removeBtn.click();
    const rows = q.querySelectorAll(".c-query-builder__row");
    await expect(rows.length).toBe(1);
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,c as MultipleRules,l as RemoveRule,u as __namedExportsOrder,a as default};