import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./forms-5Z9JqirD.js";var n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Forms/Textarea`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{placeholder:{control:`text`},required:{control:`boolean`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},a=(e={})=>{let t=document.createElement(`contour-textarea`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Notes`),e.placeholder?t.setAttribute(`placeholder`,e.placeholder):t.setAttribute(`placeholder`,`Write something…`),e.value&&t.setAttribute(`value`,e.value),e.required&&t.setAttribute(`required`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},o={args:{label:`Notes`,placeholder:`Write something…`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-textarea`);await n(t).toBeTruthy(),await n(e.querySelector(`textarea.c-textarea`)).toBeTruthy();let r=e.querySelector(`textarea`);r&&await n(r).toHaveAttribute(`placeholder`,`Write something…`)}},s={args:{label:`Notes`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-textarea`);await n(t).toBeTruthy();let r=e.querySelector(`textarea`);await n(r).toHaveAttribute(`aria-label`,`Notes`),t.setAttribute(`label`,`Comments`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await n(e.querySelector(`textarea`)).toHaveAttribute(`aria-label`,`Comments`)}},c={args:{label:`Notes`,placeholder:`Write something…`},render:o.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-textarea`),i=e.querySelector(`textarea`),a=new Promise(e=>{t.addEventListener(`contour:input`,t=>e(t.detail),{once:!0})});await r.type(i,`N`);let o=await a;await n(o).toEqual({name:null,value:`N`,checked:null})}},l=[`Default`,`Reactivity`,`InputEvent`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Notes",
    placeholder: "Write something…"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-textarea");
    await expect(t).toBeTruthy();
    await expect(canvasElement.querySelector("textarea.c-textarea")).toBeTruthy();
    const ta = canvasElement.querySelector("textarea");
    if (ta) await expect(ta).toHaveAttribute("placeholder", "Write something…");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Notes"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-textarea");
    await expect(t).toBeTruthy();
    const ta = canvasElement.querySelector("textarea");
    await expect(ta).toHaveAttribute("aria-label", "Notes");
    t.setAttribute("label", "Comments");
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The label is rendered as the textarea's aria-label; a no-op re-render
    // leaves the old accessible name and fails this assertion.
    await expect(canvasElement.querySelector("textarea")).toHaveAttribute("aria-label", "Comments");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Notes",
    placeholder: "Write something…"
  },
  render: Default.render,
  play: async ({
    canvasElement
  }) => {
    const textarea = canvasElement.querySelector("contour-textarea");
    const control = canvasElement.querySelector("textarea");
    const changed = new Promise(resolve => {
      textarea.addEventListener("contour:input", event => resolve(event.detail), {
        once: true
      });
    });
    await userEvent.type(control, "N");
    const detail = await changed;
    await expect(detail).toEqual({
      name: null,
      value: "N",
      checked: null
    });
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{o as Default,c as InputEvent,s as Reactivity,l as __namedExportsOrder,i as default};