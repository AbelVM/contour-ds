import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./forms-B7XlbdhN.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Forms/FieldGroup`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},hint:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-field-group`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Coordinates`),e.hint?t.setAttribute(`hint`,e.hint):t.setAttribute(`hint`,`Decimal degrees`),e.error&&t.setAttribute(`error`,e.error),e.required&&t.setAttribute(`required`,``),t},a={args:{label:`Coordinates`,hint:`Decimal degrees`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field-group`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-field-group/),await n(t).toHaveAttribute(`role`,`group`),await n(t.querySelector(`.c-field-group__label`)).toHaveTextContent(`Coordinates`),await n(t.querySelector(`.c-field-group__hint`)).toHaveTextContent(`Decimal degrees`)}},o={args:{label:`Coordinates`,hint:`Decimal degrees`},render:(e={})=>{let t=i(e),n=document.createElement(`input`);n.className=`c-input`,n.setAttribute(`placeholder`,`Lat`);let r=document.createElement(`input`);return r.className=`c-input`,r.setAttribute(`placeholder`,`Lon`),t.appendChild(n),t.appendChild(r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field-group`);await n(t).toBeTruthy(),await n(t.querySelectorAll(`input`).length).toBe(2)}},s={args:{label:`Coordinates`,hint:`Decimal degrees`,error:`Both fields are required`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field-group`);await n(t).toHaveClass(/is-error/),await n(t.querySelector(`.c-field-group__error`)).toHaveTextContent(`Both fields are required`)}},c={args:{label:`Coordinates`,hint:`Decimal degrees`,required:!0},render:(e={})=>{let t=i(e),n=document.createElement(`input`);return n.className=`c-input`,n.setAttribute(`placeholder`,`Lat`),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field-group`);await n(t).not.toHaveAttribute(`aria-required`),await n(t.querySelector(`input`)).toHaveAttribute(`aria-required`,`true`)}},l={args:{label:`Coordinates`,hint:`Decimal degrees`,error:`Invalid`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field-group`);await n(t.querySelector(`.c-field-group__error`)).toBeTruthy(),t.removeAttribute(`error`),await n(t.querySelector(`.c-field-group__error`)).toBeNull(),await n(t.classList.contains(`is-error`)).toBe(!1)}},u=[`Default`,`WithFields`,`ErrorState`,`Required`,`Reactivity`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Coordinates",
    hint: "Decimal degrees"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g).toBeTruthy();
    await expect(g).toHaveClass(/c-field-group/);
    await expect(g).toHaveAttribute("role", "group");
    await expect(g.querySelector(".c-field-group__label")).toHaveTextContent("Coordinates");
    await expect(g.querySelector(".c-field-group__hint")).toHaveTextContent("Decimal degrees");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Coordinates",
    hint: "Decimal degrees"
  },
  render: (args = {}) => {
    const g = render(args);
    const lat = document.createElement("input");
    lat.className = "c-input";
    lat.setAttribute("placeholder", "Lat");
    const lon = document.createElement("input");
    lon.className = "c-input";
    lon.setAttribute("placeholder", "Lon");
    g.appendChild(lat);
    g.appendChild(lon);
    return g;
  },
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g).toBeTruthy();
    await expect(g.querySelectorAll("input").length).toBe(2);
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Coordinates",
    hint: "Decimal degrees",
    error: "Both fields are required"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g).toHaveClass(/is-error/);
    await expect(g.querySelector(".c-field-group__error")).toHaveTextContent("Both fields are required");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Coordinates",
    hint: "Decimal degrees",
    required: true
  },
  render: (args = {}) => {
    const g = render(args);
    const lat = document.createElement("input");
    lat.className = "c-input";
    lat.setAttribute("placeholder", "Lat");
    g.appendChild(lat);
    return g;
  },
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-field-group");
    // \`aria-required\` belongs on the control, not on role="group": the group
    // stays a plain group and the inner input carries the required state.
    await expect(g).not.toHaveAttribute("aria-required");
    await expect(g.querySelector("input")).toHaveAttribute("aria-required", "true");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Coordinates",
    hint: "Decimal degrees",
    error: "Invalid"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g.querySelector(".c-field-group__error")).toBeTruthy();
    g.removeAttribute("error");
    // Clearing the error removes the message and the error state together.
    await expect(g.querySelector(".c-field-group__error")).toBeNull();
    await expect(g.classList.contains("is-error")).toBe(false);
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{a as Default,s as ErrorState,l as Reactivity,c as Required,o as WithFields,u as __namedExportsOrder,r as default};