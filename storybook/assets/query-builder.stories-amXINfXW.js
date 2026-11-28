import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./data-u1ozwD05.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Data/QueryBuilder`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{fields:{control:`text`},query:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-query-builder`);return e.fields&&t.setAttribute(`fields`,e.fields),e.query&&t.setAttribute(`query`,e.query),t},a={args:{fields:`["status","region","population"]`,query:`[{"field":"status","op":"=","value":"active"}]`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-query-builder`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-query-builder/);let r=t.querySelector(`.c-query-builder__row`);await n(r).toBeTruthy()}},o={args:{fields:`["status","region"]`,query:`[{"field":"status","op":"=","value":"active"},{"field":"region","op":"contains","value":"north","connector":"OR"}]`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-query-builder`);await n(t).toBeTruthy();let r=t.querySelectorAll(`.c-query-builder__row`);await n(r.length).toBe(2);let i=t.querySelector(`.c-query-builder__connector`);await n(i).toBeTruthy()}},s={args:{fields:`["status"]`,query:`[{"field":"status","op":"=","value":"active"},{"field":"status","op":"=","value":"pending"}]`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-query-builder`);await n(t).toBeTruthy();let r=t.querySelector(`.c-query-builder__remove`);await n(r).toBeTruthy(),r.click();let i=t.querySelectorAll(`.c-query-builder__row`);await n(i.length).toBe(1)}},c=[`Default`,`MultipleRules`,`RemoveRule`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    fields: '["status","region","population"]',
    query: '[{"field":"status","op":"=","value":"active"}]'
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const q = canvasElement.querySelector("contour-query-builder");
    await expect(q).toBeTruthy();
    await expect(q).toHaveClass(/c-query-builder/);
    const row = q.querySelector(".c-query-builder__row");
    await expect(row).toBeTruthy();
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    fields: '["status","region"]',
    query: '[{"field":"status","op":"=","value":"active"},{"field":"region","op":"contains","value":"north","connector":"OR"}]'
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const q = canvasElement.querySelector("contour-query-builder");
    await expect(q).toBeTruthy();
    const rows = q.querySelectorAll(".c-query-builder__row");
    await expect(rows.length).toBe(2);
    const connector = q.querySelector(".c-query-builder__connector");
    await expect(connector).toBeTruthy();
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    fields: '["status"]',
    query: '[{"field":"status","op":"=","value":"active"},{"field":"status","op":"=","value":"pending"}]'
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const q = canvasElement.querySelector("contour-query-builder");
    await expect(q).toBeTruthy();
    const removeBtn = q.querySelector(".c-query-builder__remove");
    await expect(removeBtn).toBeTruthy();
    removeBtn.click();
    const rows = q.querySelectorAll(".c-query-builder__row");
    await expect(rows.length).toBe(1);
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{a as Default,o as MultipleRules,s as RemoveRule,c as __namedExportsOrder,r as default};