import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./forms-BQx4GEy1.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/Textarea`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{placeholder:{control:`text`},required:{control:`boolean`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},s=(e={})=>{let t=document.createElement(`contour-textarea`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Notes`),e.placeholder?t.setAttribute(`placeholder`,e.placeholder):t.setAttribute(`placeholder`,`Write something…`),e.value&&t.setAttribute(`value`,e.value),e.required&&t.setAttribute(`required`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},c={args:{label:`Notes`,placeholder:`Write something…`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-textarea`);await i(t).toBeTruthy(),await i(e.querySelector(`textarea.c-textarea`)).toBeTruthy();let n=e.querySelector(`textarea`);n&&await i(n).toHaveAttribute(`placeholder`,`Write something…`)}},l={args:{label:`Notes`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-textarea`);await i(t).toBeTruthy();let n=e.querySelector(`textarea`);await i(n).toHaveAttribute(`aria-label`,`Notes`),t.setAttribute(`label`,`Comments`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await i(e.querySelector(`textarea`)).toHaveAttribute(`aria-label`,`Comments`)}},u={args:{label:`Notes`,placeholder:`Write something…`},render:c.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-textarea`),n=e.querySelector(`textarea`),r=new Promise(e=>{t.addEventListener(`contour:input`,t=>e(t.detail),{once:!0})});await a.type(n,`N`);let o=await r;await i(o).toEqual({name:null,value:`N`,checked:null})}},d=[`Default`,`Reactivity`,`InputEvent`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "Notes", placeholder: "Write something…" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-textarea");
    await expect(t).toBeTruthy();
    await expect(canvasElement.querySelector("textarea.c-textarea")).toBeTruthy();
    const ta = canvasElement.querySelector("textarea");
    if (ta) await expect(ta).toHaveAttribute("placeholder", "Write something…");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "Notes" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-textarea");
    await expect(t).toBeTruthy();
    const ta = canvasElement.querySelector("textarea");
    await expect(ta).toHaveAttribute("aria-label", "Notes");
    t.setAttribute("label", "Comments");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The label is rendered as the textarea's aria-label; a no-op re-render
    // leaves the old accessible name and fails this assertion.
    await expect(canvasElement.querySelector("textarea")).toHaveAttribute("aria-label", "Comments");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Notes", placeholder: "Write something…" },
  render: Default.render,
  play: async ({ canvasElement }) => {
    const textarea = canvasElement.querySelector("contour-textarea");
    const control = canvasElement.querySelector("textarea");
    const changed = new Promise((resolve) => {
      textarea.addEventListener("contour:input", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.type(control, "N");
    const detail = await changed;
    await expect(detail).toEqual({ name: null, value: "N", checked: null });
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{c as Default,u as InputEvent,l as Reactivity,d as __namedExportsOrder,o as default};