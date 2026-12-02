import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./forms-BQx4GEy1.js";import{n as i,r as a}from"./fixtures-eBgUsXs8.js";var o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),a(),t(),{expect:o,userEvent:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Forms/Select`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},placeholder:{control:`text`},options:{control:`text`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},l=(e={})=>{let t=document.createElement(`contour-select`);if(e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Country`),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.options&&t.setAttribute(`options`,e.options),e.value&&t.setAttribute(`value`,e.value),e.multiple&&t.setAttribute(`multiple`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),!e.options){let e=document.createElement(`select`),n=document.createElement(`option`);n.value=`us`,n.textContent=`United States`;let r=document.createElement(`option`);r.value=`ca`,r.textContent=`Canada`,e.appendChild(n),e.appendChild(r),t.appendChild(e)}return t},u={args:{label:`Country`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-select`);await o(t).toBeTruthy(),await o(t.querySelector(`select`)).toHaveClass(/c-select/),await o(e.textContent).toContain(`United States`)}},d={args:{label:`Country`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-select`);await o(t).toBeTruthy(),await o(e.textContent).toContain(`Country`),t.setAttribute(`label`,`Region`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await o(e.textContent).toContain(`Region`),await o(e.textContent).not.toContain(`Country`)}},f={args:i(`contour-select`),render:({options:e})=>{let t=document.createElement(`contour-select`);return t.setAttribute(`label`,`Country`),t.setAttribute(`options`,e),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-select`),n=e.querySelector(`select`),r=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});await s.selectOptions(n,`ca`);let i=await r;await o(i).toEqual({name:null,value:`ca`,checked:null})}},p=[`Default`,`Reactivity`,`ChangeEvent`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Country" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-select");
    await expect(s).toBeTruthy();
    await expect(s.querySelector("select")).toHaveClass(/c-select/);
    await expect(canvasElement.textContent).toContain("United States");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { label: "Country" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-select");
    await expect(s).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Country");
    s.setAttribute("label", "Region");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The rendered <label> text must follow the attribute, not just the attribute.
    await expect(canvasElement.textContent).toContain("Region");
    await expect(canvasElement.textContent).not.toContain("Country");
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: fixtureArgs("contour-select"),
  render: ({ options }) => {
    const select = document.createElement("contour-select");
    select.setAttribute("label", "Country");
    select.setAttribute("options", options);
    return select;
  },
  play: async ({ canvasElement }) => {
    const select = canvasElement.querySelector("contour-select");
    const control = canvasElement.querySelector("select");
    const changed = new Promise((resolve) => {
      select.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.selectOptions(control, "ca");
    const detail = await changed;
    await expect(detail).toEqual({ name: null, value: "ca", checked: null });
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{f as ChangeEvent,u as Default,d as Reactivity,p as __namedExportsOrder,c as default};