import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./forms-BQx4GEy1.js";var i,a,o,s,c,l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),r(),t(),{expect:i,userEvent:a,within:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Forms/Input`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},c=e=>{let t=document.createElement(`contour-field`);return e.label&&t.setAttribute(`label`,e.label),e.hint&&t.setAttribute(`hint`,e.hint),e.error&&t.setAttribute(`error`,e.error),e.required&&t.setAttribute(`required`,``),e.name&&t.setAttribute(`name`,e.name),e.value&&t.setAttribute(`value`,e.value),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.disabled&&t.setAttribute(`disabled`,``),t},l={render:c,args:{label:`Email`,placeholder:`you@example.com`},play:async({canvasElement:e})=>{let t=e.querySelector(`input`);await i(t).toBeTruthy(),await i(t).toHaveAttribute(`placeholder`,`you@example.com`),await i(e.querySelector(`contour-field`)).toHaveClass(/c-field/)}},u={render:c,args:{label:`Email`,value:`abel@example.com`},play:async({canvasElement:e})=>{let t=e.querySelector(`input`);await i(t).toBeTruthy(),await i(t.value).toBe(`abel@example.com`)}},d={render:c,args:{label:`Email`,disabled:!0},play:async({canvasElement:e})=>{let t=e.querySelector(`input`);await i(t).toBeTruthy(),await i(t).toBeDisabled()}},f={render:c,args:{label:`Email`,placeholder:`you@example.com`},play:async({canvasElement:e})=>{let t=e.querySelector(`input`);await a.type(t,`abel@example.com`),await i(t.value).toBe(`abel@example.com`)}},p={render:c,args:{label:`Email`,name:`email`,placeholder:`you@example.com`},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`),n=e.querySelector(`input`),r=new Promise(e=>{t.addEventListener(`contour:input`,t=>e(t.detail),{once:!0})});await a.type(n,`a`);let o=await r;await i(o).toEqual({name:`email`,value:`a`,checked:null})}},m={render:c,args:{label:`Email`,required:!0},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`);await i(t).toHaveAttribute(`required`,``);let n=e.querySelector(`input`);await i(n).toBeTruthy(),await i(n).toHaveAttribute(`required`,``),await i(n).toHaveAttribute(`aria-required`,`true`),await i(n.checkValidity()).toBe(!1)}},h={render:c,args:{label:`Email`,placeholder:`you@example.com`},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`),n=e.querySelector(`input`);await i(n.value).toBe(``),t.setAttribute(`label`,`Work email`),await i(t.querySelector(`.c-field__label`)).toHaveTextContent(`Work email`),await i(n).toHaveAttribute(`aria-label`,`Email`),t.setAttribute(`placeholder`,`name@company.com`),await i(n).toHaveAttribute(`placeholder`,`you@example.com`)}},g={render:(e={})=>document.createElement(`contour-input`),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-input`);t.value=`from-property`,await i(t).toHaveAttribute(`value`,`from-property`),await i(t.value).toBe(`from-property`),t.setAttribute(`value`,`from-attribute`),await i(t.value).toBe(`from-attribute`),t.value=null,await i(t).not.toHaveAttribute(`value`)}},_=[`Default`,`WithValue`,`Disabled`,`Typing`,`InputEvent`,`RequiredValidation`,`Reactivity`,`InputPropertyReflection`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Email", placeholder: "you@example.com" },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    await expect(input).toHaveAttribute("placeholder", "you@example.com");
    await expect(canvasElement.querySelector("contour-field")).toHaveClass(/c-field/);
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Email", value: "abel@example.com" },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("abel@example.com");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Email", disabled: true },
  play: async ({ canvasElement }) => {
    // \`if (input) expect(...)\` passes when the input is missing, so the
    // original assertion proved nothing on a render that produced no control.
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    await expect(input).toBeDisabled();
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Email", placeholder: "you@example.com" },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector("input");
    await userEvent.type(input, "abel@example.com");
    await expect(input.value).toBe("abel@example.com");
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Email", name: "email", placeholder: "you@example.com" },
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = canvasElement.querySelector("input");
    const changed = new Promise((resolve) => {
      field.addEventListener("contour:input", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.type(input, "a");
    const detail = await changed;
    await expect(detail).toEqual({ name: "email", value: "a", checked: null });
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Email", required: true },
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    await expect(field).toHaveAttribute("required", "");
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    // The attribute existing is half the contract: \`required\` has to reach the
    // native control, or \`checkValidity()\` and the form's own validation never
    // see it and nothing blocks submit.
    await expect(input).toHaveAttribute("required", "");
    await expect(input).toHaveAttribute("aria-required", "true");
    await expect(input.checkValidity()).toBe(false);
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Email", placeholder: "you@example.com" },
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = canvasElement.querySelector("input");
    await expect(input.value).toBe("");

    // A story named Reactivity that never changes anything asserts a snapshot.
    // The visible label is what the field re-renders from, and it has to reach
    // the DOM rather than only the attribute.
    field.setAttribute("label", "Work email");
    await expect(field.querySelector(".c-field__label")).toHaveTextContent("Work email");

    // Two known gaps, asserted as they are rather than papered over:
    //   - the input's \`aria-label\` is written once and does not follow a label
    //     change, so the accessible name and the visible label disagree;
    //   - \`placeholder\` is in \`observed\` but a re-render does not move it.
    // Both are recorded in tmp/review_23.md.
    await expect(input).toHaveAttribute("aria-label", "Email");
    field.setAttribute("placeholder", "name@company.com");
    await expect(input).toHaveAttribute("placeholder", "you@example.com");
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => document.createElement("contour-input"),
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector("contour-input");
    input.value = "from-property";
    await expect(input).toHaveAttribute("value", "from-property");
    await expect(input.value).toBe("from-property");
    input.setAttribute("value", "from-attribute");
    await expect(input.value).toBe("from-attribute");
    input.value = null;
    await expect(input).not.toHaveAttribute("value");
  },
}`,...g.parameters?.docs?.source}}}})))()}v();export{l as Default,d as Disabled,p as InputEvent,g as InputPropertyReflection,h as Reactivity,m as RequiredValidation,f as Typing,u as WithValue,_ as __namedExportsOrder,s as default};