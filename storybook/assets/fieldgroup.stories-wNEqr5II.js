import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-CcPkrIAK.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Forms/FieldGroup`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},hint:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-field-group`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Coordinates`),e.hint?t.setAttribute(`hint`,e.hint):t.setAttribute(`hint`,`Decimal degrees`),e.error&&t.setAttribute(`error`,e.error),e.required&&t.setAttribute(`required`,``),t},s={args:{label:`Coordinates`,hint:`Decimal degrees`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field-group`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-field-group/),await i(t).toHaveAttribute(`role`,`group`),await i(t.querySelector(`.c-field-group__label`)).toHaveTextContent(`Coordinates`),await i(t.querySelector(`.c-field-group__hint`)).toHaveTextContent(`Decimal degrees`)}},c={args:{label:`Coordinates`,hint:`Decimal degrees`},render:(e={})=>{let t=o(e),n=document.createElement(`input`);n.className=`c-input`,n.setAttribute(`placeholder`,`Lat`);let r=document.createElement(`input`);return r.className=`c-input`,r.setAttribute(`placeholder`,`Lon`),t.appendChild(n),t.appendChild(r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field-group`);await i(t).toBeTruthy(),await i(t.querySelectorAll(`input`).length).toBe(2)}},l={args:{label:`Coordinates`,hint:`Decimal degrees`,error:`Both fields are required`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field-group`);await i(t).toHaveClass(/is-error/),await i(t.querySelector(`.c-field-group__error`)).toHaveTextContent(`Both fields are required`)}},u={args:{label:`Coordinates`,hint:`Decimal degrees`,required:!0},render:(e={})=>{let t=o(e),n=document.createElement(`input`);return n.className=`c-input`,n.setAttribute(`placeholder`,`Lat`),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field-group`);await i(t).not.toHaveAttribute(`aria-required`),await i(t.querySelector(`input`)).toHaveAttribute(`aria-required`,`true`)}},d={args:{label:`Coordinates`,hint:`Decimal degrees`,error:`Invalid`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-field-group`);await i(t.querySelector(`.c-field-group__error`)).toBeTruthy(),t.removeAttribute(`error`),await i(t.querySelector(`.c-field-group__error`)).toBeNull(),await i(t.classList.contains(`is-error`)).toBe(!1)}},f=[`Default`,`WithFields`,`ErrorState`,`Required`,`Reactivity`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { label: "Coordinates", hint: "Decimal degrees" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g).toBeTruthy();
    await expect(g).toHaveClass(/c-field-group/);
    await expect(g).toHaveAttribute("role", "group");
    await expect(g.querySelector(".c-field-group__label")).toHaveTextContent("Coordinates");
    await expect(g.querySelector(".c-field-group__hint")).toHaveTextContent("Decimal degrees");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "Coordinates", hint: "Decimal degrees" },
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
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g).toBeTruthy();
    await expect(g.querySelectorAll("input").length).toBe(2);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "Coordinates", hint: "Decimal degrees", error: "Both fields are required" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g).toHaveClass(/is-error/);
    await expect(g.querySelector(".c-field-group__error")).toHaveTextContent("Both fields are required");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Coordinates", hint: "Decimal degrees", required: true },
  render: (args = {}) => {
    const g = render(args);
    const lat = document.createElement("input");
    lat.className = "c-input";
    lat.setAttribute("placeholder", "Lat");
    g.appendChild(lat);
    return g;
  },
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-field-group");
    // \`aria-required\` belongs on the control, not on role="group": the group
    // stays a plain group and the inner input carries the required state.
    await expect(g).not.toHaveAttribute("aria-required");
    await expect(g.querySelector("input")).toHaveAttribute("aria-required", "true");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { label: "Coordinates", hint: "Decimal degrees", error: "Invalid" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g.querySelector(".c-field-group__error")).toBeTruthy();
    g.removeAttribute("error");
    // Clearing the error removes the message and the error state together.
    await expect(g.querySelector(".c-field-group__error")).toBeNull();
    await expect(g.classList.contains("is-error")).toBe(false);
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{s as Default,l as ErrorState,d as Reactivity,u as Required,c as WithFields,f as __namedExportsOrder,a as default};