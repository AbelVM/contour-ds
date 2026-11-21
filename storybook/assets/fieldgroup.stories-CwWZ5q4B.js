import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{({expect:t}=__STORYBOOK_MODULE_TEST__),n={title:`Contour/Forms/FieldGroup`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},hint:{control:`text`}}},r=(e={})=>{let t=document.createElement(`contour-field-group`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Coordinates`),e.hint?t.setAttribute(`hint`,e.hint):t.setAttribute(`hint`,`Decimal degrees`),e.error&&t.setAttribute(`error`,e.error),e.required&&t.setAttribute(`required`,``),t},i={args:{label:`Coordinates`,hint:`Decimal degrees`},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-field-group`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-field-group/),await t(n).toHaveAttribute(`role`,`group`),await t(n.querySelector(`.c-field-group__label`)).toHaveTextContent(`Coordinates`),await t(n.querySelector(`.c-field-group__hint`)).toHaveTextContent(`Decimal degrees`)}},a={args:{label:`Coordinates`,hint:`Decimal degrees`},render:(e={})=>{let t=r(e),n=document.createElement(`input`);n.className=`c-input`,n.setAttribute(`placeholder`,`Lat`);let i=document.createElement(`input`);return i.className=`c-input`,i.setAttribute(`placeholder`,`Lon`),t.appendChild(n),t.appendChild(i),t},play:async({canvasElement:e})=>{let n=e.querySelector(`contour-field-group`);await t(n).toBeTruthy(),await t(n.querySelectorAll(`input`).length).toBe(2)}},o={args:{label:`Coordinates`,hint:`Decimal degrees`,error:`Both fields are required`},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-field-group`);await t(n).toHaveClass(/is-error/),await t(n.querySelector(`.c-field-group__error`)).toHaveTextContent(`Both fields are required`)}},s={args:{label:`Coordinates`,hint:`Decimal degrees`,required:!0},render:(e={})=>{let t=r(e),n=document.createElement(`input`);return n.className=`c-input`,n.setAttribute(`placeholder`,`Lat`),t.appendChild(n),t},play:async({canvasElement:e})=>{let n=e.querySelector(`contour-field-group`);await t(n).not.toHaveAttribute(`aria-required`),await t(n.querySelector(`input`)).toHaveAttribute(`aria-required`,`true`)}},c={args:{label:`Coordinates`,hint:`Decimal degrees`,error:`Invalid`},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-field-group`);await t(n.querySelector(`.c-field-group__error`)).toBeTruthy(),n.removeAttribute(`error`),await t(n.querySelector(`.c-field-group__error`)).toBeNull(),await t(n.classList.contains(`is-error`)).toBe(!1)}},l=[`Default`,`WithFields`,`ErrorState`,`Required`,`Reactivity`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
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
}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}}})))()}u();export{i as Default,o as ErrorState,c as Reactivity,s as Required,a as WithFields,l as __namedExportsOrder,n as default};