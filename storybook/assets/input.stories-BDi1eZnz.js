import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./forms-BUUTi6jh.js";var n,r,i,a,o,s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{t(),{expect:n,userEvent:r,within:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Forms/Input`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o=e=>{let t=document.createElement(`contour-field`);return e.label&&t.setAttribute(`label`,e.label),e.hint&&t.setAttribute(`hint`,e.hint),e.error&&t.setAttribute(`error`,e.error),e.required&&t.setAttribute(`required`,``),e.name&&t.setAttribute(`name`,e.name),e.value&&t.setAttribute(`value`,e.value),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.disabled&&t.setAttribute(`disabled`,``),t},s={render:o,args:{label:`Email`,placeholder:`you@example.com`},play:async({canvasElement:e})=>{let t=e.querySelector(`input`);await n(t).toBeTruthy(),await n(t).toHaveAttribute(`placeholder`,`you@example.com`),await n(e.querySelector(`contour-field`)).toHaveClass(/c-field/)}},c={render:o,args:{label:`Email`,value:`abel@example.com`},play:async({canvasElement:e})=>{let t=e.querySelector(`input`);await n(t).toBeTruthy(),await n(t.value).toBe(`abel@example.com`)}},l={render:o,args:{label:`Email`,disabled:!0},play:async({canvasElement:e})=>{let t=e.querySelector(`input`);await n(t).toBeTruthy(),await n(t).toBeDisabled()}},u={render:o,args:{label:`Email`,placeholder:`you@example.com`},play:async({canvasElement:e})=>{let t=e.querySelector(`input`);await r.type(t,`abel@example.com`),await n(t.value).toBe(`abel@example.com`)}},d={render:o,args:{label:`Email`,name:`email`,placeholder:`you@example.com`},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`),i=e.querySelector(`input`),a=new Promise(e=>{t.addEventListener(`contour:input`,t=>e(t.detail),{once:!0})});await r.type(i,`a`);let o=await a;await n(o).toEqual({name:`email`,value:`a`,checked:null})}},f={render:o,args:{label:`Email`,required:!0},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`);await n(t).toHaveAttribute(`required`,``);let r=e.querySelector(`input`);await n(r).toBeTruthy(),await n(r).toHaveAttribute(`required`,``),await n(r).toHaveAttribute(`aria-required`,`true`),await n(r.checkValidity()).toBe(!1)}},p={render:o,args:{label:`Email`,placeholder:`you@example.com`},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field`),r=e.querySelector(`input`);await n(r.value).toBe(``),t.setAttribute(`label`,`Work email`),await n(t.querySelector(`.c-field__label`)).toHaveTextContent(`Work email`),await n(r).toHaveAttribute(`aria-label`,`Email`),t.setAttribute(`placeholder`,`name@company.com`),await n(r).toHaveAttribute(`placeholder`,`you@example.com`)}},m={render:(e={})=>document.createElement(`contour-input`),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-input`);t.value=`from-property`,await n(t).toHaveAttribute(`value`,`from-property`),await n(t.value).toBe(`from-property`),t.setAttribute(`value`,`from-attribute`),await n(t.value).toBe(`from-attribute`),t.value=null,await n(t).not.toHaveAttribute(`value`)}},h=[`Default`,`WithValue`,`Disabled`,`Typing`,`InputEvent`,`RequiredValidation`,`Reactivity`,`InputPropertyReflection`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Email",
    placeholder: "you@example.com"
  },
  play: async ({
    canvasElement
  }) => {
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    await expect(input).toHaveAttribute("placeholder", "you@example.com");
    await expect(canvasElement.querySelector("contour-field")).toHaveClass(/c-field/);
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Email",
    value: "abel@example.com"
  },
  play: async ({
    canvasElement
  }) => {
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("abel@example.com");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Email",
    disabled: true
  },
  play: async ({
    canvasElement
  }) => {
    // \`if (input) expect(...)\` passes when the input is missing, so the
    // original assertion proved nothing on a render that produced no control.
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    await expect(input).toBeDisabled();
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Email",
    placeholder: "you@example.com"
  },
  play: async ({
    canvasElement
  }) => {
    const input = canvasElement.querySelector("input");
    await userEvent.type(input, "abel@example.com");
    await expect(input.value).toBe("abel@example.com");
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Email",
    name: "email",
    placeholder: "you@example.com"
  },
  play: async ({
    canvasElement
  }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = canvasElement.querySelector("input");
    const changed = new Promise(resolve => {
      field.addEventListener("contour:input", event => resolve(event.detail), {
        once: true
      });
    });
    await userEvent.type(input, "a");
    const detail = await changed;
    await expect(detail).toEqual({
      name: "email",
      value: "a",
      checked: null
    });
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Email",
    required: true
  },
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Email",
    placeholder: "you@example.com"
  },
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => document.createElement("contour-input"),
  play: async ({
    canvasElement
  }) => {
    const input = canvasElement.querySelector("contour-input");
    input.value = "from-property";
    await expect(input).toHaveAttribute("value", "from-property");
    await expect(input.value).toBe("from-property");
    input.setAttribute("value", "from-attribute");
    await expect(input.value).toBe("from-attribute");
    input.value = null;
    await expect(input).not.toHaveAttribute("value");
  }
}`,...m.parameters?.docs?.source}}}})))()}g();export{s as Default,l as Disabled,d as InputEvent,m as InputPropertyReflection,p as Reactivity,f as RequiredValidation,u as Typing,c as WithValue,h as __namedExportsOrder,a as default};