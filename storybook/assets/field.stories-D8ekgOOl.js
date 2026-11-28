import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./forms-weGQj0w7.js";var n,r,i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Forms/Field`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},hint:{control:`text`},error:{control:`text`},required:{control:`boolean`}}},a=(e={})=>{let t=document.createElement(`contour-field`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Email address`),e.hint?t.setAttribute(`hint`,e.hint):t.setAttribute(`hint`,`Used for release notifications`),e.error&&t.setAttribute(`error`,e.error),e.required&&t.setAttribute(`required`,``),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.type&&t.setAttribute(`type`,e.type),t},o={args:{label:`Email address`,hint:`Used for release notifications`,type:`email`,placeholder:`you@example.com`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-field/),await n(t.querySelector(`.c-field__label`)).toHaveTextContent(`Email address`),await n(t.querySelectorAll(`input`).length).toBe(1),await n(t.querySelector(`input`)).toHaveAttribute(`type`,`email`);let r=t.querySelector(`.c-field__hint`);await n(r).toHaveTextContent(`Used for release notifications`);let i=await t.querySelector(`input`).getAttribute(`aria-describedby`);await n(i).toContain(await r.getAttribute(`id`))}},s={args:{label:`Email address`,error:`That address is already registered.`,type:`email`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`),r=t.querySelector(`input`),i=t.querySelector(`.c-field__error`);await n(i).toHaveTextContent(`That address is already registered.`);let a=await r.getAttribute(`aria-describedby`);await n(a).toBeTruthy(),await n(a).toContain(await i.getAttribute(`id`))}},c={args:{label:`Email address`,required:!0,type:`email`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`).querySelector(`input`);await n(t).toHaveAttribute(`required`,``),await n(t).toHaveAttribute(`aria-required`,`true`),await n(t.checkValidity()).toBe(!1)}},l={render:()=>{let e=document.createElement(`contour-field`);return e.setAttribute(`label`,`Access code`),e.setAttribute(`custom-error`,`That code has expired.`),e.setAttribute(`name`,`code`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`),r=t.querySelector(`input`);await n(r).toHaveAttribute(`aria-invalid`,`true`),await n(t).toHaveClass(/is-invalid/),await n(t).toHaveAttribute(`data-invalid`,``),await n(t.querySelector(`.c-field__error`)).toHaveTextContent(`That code has expired.`),await n(r.validationMessage).toBe(``)}},u={args:{label:`Email address`,error:`Invalid.`,type:`email`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`);await n(t.querySelector(`.c-field__error`)).toBeTruthy(),t.removeAttribute(`error`),await n(t.querySelector(`.c-field__error`)).toBeNull()}},d={args:{label:`Email address`,required:!0,type:`email`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`).querySelector(`input`);await n(t.checkValidity()).toBe(!1),await r.type(t,`abel@example.com`),await n(t.value).toBe(`abel@example.com`),await n(t.checkValidity()).toBe(!0)}},f=[`Default`,`ErrorIsLinkedToTheInput`,`RequiredReachesThePlatform`,`CustomErrorOverridesValidity`,`ClearingTheErrorClearsTheState`,`TypingDoesNotError`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Email address",
    hint: "Used for release notifications",
    type: "email",
    placeholder: "you@example.com"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const field = canvasElement.querySelector("contour-field");
    await expect(field).toBeTruthy();
    await expect(field).toHaveClass(/c-field/);
    await expect(field.querySelector(".c-field__label")).toHaveTextContent("Email address");
    // Exactly one control: a field that renders two inputs labels only one of
    // them, which is the defect a presence assertion would not see.
    await expect(field.querySelectorAll("input").length).toBe(1);
    await expect(field.querySelector("input")).toHaveAttribute("type", "email");

    // The hint is only useful if it is actually linked to the input; a hint
    // that renders but is not in aria-describedby is decoration.
    const hint = field.querySelector(".c-field__hint");
    await expect(hint).toHaveTextContent("Used for release notifications");
    const describedBy = await field.querySelector("input").getAttribute("aria-describedby");
    await expect(describedBy).toContain(await hint.getAttribute("id"));
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Email address",
    error: "That address is already registered.",
    type: "email"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = field.querySelector("input");
    const error = field.querySelector(".c-field__error");
    await expect(error).toHaveTextContent("That address is already registered.");
    // The error has to be announced with the field, not merely visible under
    // it: an unlinked message is one a screen reader never reads.
    // \`toHaveAttribute\` with a regex is parsed as a literal string here, so
    // assert the property and check it in JS.
    const describedBy = await input.getAttribute("aria-describedby");
    await expect(describedBy).toBeTruthy();
    await expect(describedBy).toContain(await error.getAttribute("id"));
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Email address",
    required: true,
    type: "email"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = field.querySelector("input");

    // ARIA alone never blocks submit. The field must reflect \`required\` onto
    // the native control so \`checkValidity()\` and the form see it.
    await expect(input).toHaveAttribute("required", "");
    await expect(input).toHaveAttribute("aria-required", "true");
    await expect(input.checkValidity()).toBe(false);
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const field = document.createElement("contour-field");
    field.setAttribute("label", "Access code");
    field.setAttribute("custom-error", "That code has expired.");
    field.setAttribute("name", "code");
    return field;
  },
  play: async ({
    canvasElement
  }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = field.querySelector("input");

    // \`custom-error\` is the declarative setCustomValidity(): the message wins
    // over the platform's own, and the field is marked invalid for styling.
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveClass(/is-invalid/);
    await expect(field).toHaveAttribute("data-invalid", "");
    await expect(field.querySelector(".c-field__error")).toHaveTextContent("That code has expired.");
    // The attribute drives ARIA and the styling hooks; it does not call
    // setCustomValidity(), so \`validationMessage\` stays empty. Asserting the
    // platform message here would be asserting a behaviour the component does
    // not claim.
    await expect(input.validationMessage).toBe("");
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Email address",
    error: "Invalid.",
    type: "email"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const field = canvasElement.querySelector("contour-field");
    await expect(field.querySelector(".c-field__error")).toBeTruthy();

    // Reactivity is the half a static story cannot show: removing the
    // attribute has to remove the message and the node, not leave both behind.
    field.removeAttribute("error");
    await expect(field.querySelector(".c-field__error")).toBeNull();
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Email address",
    required: true,
    type: "email"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = field.querySelector("input");
    await expect(input.checkValidity()).toBe(false);
    await userEvent.type(input, "abel@example.com");
    await expect(input.value).toBe("abel@example.com");
    // A required field with a value is valid; the story would catch a field
    // that only ever reports invalid.
    await expect(input.checkValidity()).toBe(true);
  }
}`,...d.parameters?.docs?.source}}}})))()}p();export{u as ClearingTheErrorClearsTheState,l as CustomErrorOverridesValidity,o as Default,s as ErrorIsLinkedToTheInput,c as RequiredReachesThePlatform,d as TypingDoesNotError,f as __namedExportsOrder,i as default};