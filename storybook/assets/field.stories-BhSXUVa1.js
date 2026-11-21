import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{({expect:t,userEvent:n}=__STORYBOOK_MODULE_TEST__),r={title:`Contour/Forms/Field`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},hint:{control:`text`},error:{control:`text`},required:{control:`boolean`}}},i=(e={})=>{let t=document.createElement(`contour-field`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Email address`),e.hint?t.setAttribute(`hint`,e.hint):t.setAttribute(`hint`,`Used for release notifications`),e.error&&t.setAttribute(`error`,e.error),e.required&&t.setAttribute(`required`,``),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.type&&t.setAttribute(`type`,e.type),t},a={args:{label:`Email address`,hint:`Used for release notifications`,type:`email`,placeholder:`you@example.com`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-field`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-field/),await t(n.querySelector(`.c-field__label`)).toHaveTextContent(`Email address`),await t(n.querySelectorAll(`input`).length).toBe(1),await t(n.querySelector(`input`)).toHaveAttribute(`type`,`email`);let r=n.querySelector(`.c-field__hint`);await t(r).toHaveTextContent(`Used for release notifications`);let i=await n.querySelector(`input`).getAttribute(`aria-describedby`);await t(i).toContain(await r.getAttribute(`id`))}},o={args:{label:`Email address`,error:`That address is already registered.`,type:`email`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-field`),r=n.querySelector(`input`),i=n.querySelector(`.c-field__error`);await t(i).toHaveTextContent(`That address is already registered.`);let a=await r.getAttribute(`aria-describedby`);await t(a).toBeTruthy(),await t(a).toContain(await i.getAttribute(`id`))}},s={args:{label:`Email address`,required:!0,type:`email`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-field`).querySelector(`input`);await t(n).toHaveAttribute(`required`,``),await t(n).toHaveAttribute(`aria-required`,`true`),await t(n.checkValidity()).toBe(!1)}},c={render:()=>{let e=document.createElement(`contour-field`);return e.setAttribute(`label`,`Access code`),e.setAttribute(`custom-error`,`That code has expired.`),e.setAttribute(`name`,`code`),e},play:async({canvasElement:e})=>{let n=e.querySelector(`contour-field`),r=n.querySelector(`input`);await t(r).toHaveAttribute(`aria-invalid`,`true`),await t(n).toHaveClass(/is-invalid/),await t(n).toHaveAttribute(`data-invalid`,``),await t(n.querySelector(`.c-field__error`)).toHaveTextContent(`That code has expired.`),await t(r.validationMessage).toBe(``)}},l={args:{label:`Email address`,error:`Invalid.`,type:`email`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-field`);await t(n.querySelector(`.c-field__error`)).toBeTruthy(),n.removeAttribute(`error`),await t(n.querySelector(`.c-field__error`)).toBeNull()}},u={args:{label:`Email address`,required:!0,type:`email`},render:i,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-field`).querySelector(`input`);await t(r.checkValidity()).toBe(!1),await n.type(r,`abel@example.com`),await t(r.value).toBe(`abel@example.com`),await t(r.checkValidity()).toBe(!0)}},d=[`Default`,`ErrorIsLinkedToTheInput`,`RequiredReachesThePlatform`,`CustomErrorOverridesValidity`,`ClearingTheErrorClearsTheState`,`TypingDoesNotError`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}}})))()}f();export{l as ClearingTheErrorClearsTheState,c as CustomErrorOverridesValidity,a as Default,o as ErrorIsLinkedToTheInput,s as RequiredReachesThePlatform,u as TypingDoesNotError,d as __namedExportsOrder,r as default};