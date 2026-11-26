import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./forms-BbnDEm3c.js";import{n,r}from"./fixtures-B2zQy-Gu.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{t(),r(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/Select`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},placeholder:{control:`text`},options:{control:`text`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},s=(e={})=>{let t=document.createElement(`contour-select`);if(e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Country`),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.options&&t.setAttribute(`options`,e.options),e.value&&t.setAttribute(`value`,e.value),e.multiple&&t.setAttribute(`multiple`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),!e.options){let e=document.createElement(`select`),n=document.createElement(`option`);n.value=`us`,n.textContent=`United States`;let r=document.createElement(`option`);r.value=`ca`,r.textContent=`Canada`,e.appendChild(n),e.appendChild(r),t.appendChild(e)}return t},c={args:{label:`Country`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-select`);await i(t).toBeTruthy(),await i(t.querySelector(`select`)).toHaveClass(/c-select/),await i(e.textContent).toContain(`United States`)}},l={args:{label:`Country`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-select`);await i(t).toBeTruthy(),await i(e.textContent).toContain(`Country`),t.setAttribute(`label`,`Region`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await i(e.textContent).toContain(`Region`),await i(e.textContent).not.toContain(`Country`)}},u={args:n(`contour-select`),render:({options:e})=>{let t=document.createElement(`contour-select`);return t.setAttribute(`label`,`Country`),t.setAttribute(`options`,e),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-select`),n=e.querySelector(`select`),r=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});await a.selectOptions(n,`ca`);let o=await r;await i(o).toEqual({name:null,value:`ca`,checked:null})}},d=[`Default`,`Reactivity`,`ChangeEvent`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Country"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-select");
    await expect(s).toBeTruthy();
    await expect(s.querySelector("select")).toHaveClass(/c-select/);
    await expect(canvasElement.textContent).toContain("United States");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Country"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-select");
    await expect(s).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Country");
    s.setAttribute("label", "Region");
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The rendered <label> text must follow the attribute, not just the attribute.
    await expect(canvasElement.textContent).toContain("Region");
    await expect(canvasElement.textContent).not.toContain("Country");
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: fixtureArgs("contour-select"),
  render: ({
    options
  }) => {
    const select = document.createElement("contour-select");
    select.setAttribute("label", "Country");
    select.setAttribute("options", options);
    return select;
  },
  play: async ({
    canvasElement
  }) => {
    const select = canvasElement.querySelector("contour-select");
    const control = canvasElement.querySelector("select");
    const changed = new Promise(resolve => {
      select.addEventListener("contour:change", event => resolve(event.detail), {
        once: true
      });
    });
    await userEvent.selectOptions(control, "ca");
    const detail = await changed;
    await expect(detail).toEqual({
      name: null,
      value: "ca",
      checked: null
    });
  }
}`,...u.parameters?.docs?.source}}}})))()}f();export{u as ChangeEvent,c as Default,l as Reactivity,d as __namedExportsOrder,o as default};