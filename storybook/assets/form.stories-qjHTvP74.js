import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-DMaeSIZK.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/Form`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{"submit-label":{control:`text`},submitting:{control:`boolean`},error:{control:`text`},summary:{control:`text`}}},s=(e={})=>{let t=document.createElement(`contour-form`);return t.setAttribute(`title`,e.title||`Route form`),t.setAttribute(`submit-label`,e[`submit-label`]||`Save`),e.submitting&&t.setAttribute(`submitting`,``),e.error&&t.setAttribute(`error`,e.error),e.summary&&t.setAttribute(`summary`,e.summary),t},c={args:{title:`Route form`,"submit-label":`Save`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-form`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-form/),await i(t.querySelector(`.c-form__title`)).toHaveTextContent(`Route form`);let n=t.querySelector(`.c-form__submit`);await i(n).toHaveTextContent(`Save`),await i(n).toHaveAttribute(`type`,`submit`)}},l={args:{title:`Route form`,"submit-label":`Save`},render:(e={})=>{let t=s(e),n=document.createElement(`contour-input`);return n.setAttribute(`label`,`Route name`),n.setAttribute(`placeholder`,`Morning loop`),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-form`);await i(t).toBeTruthy(),await i(t.querySelector(`contour-input`)).toBeTruthy()}},u={args:{title:`Route form`,"submit-label":`Save`,submitting:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-form`);await i(t).toHaveClass(/is-submitting/),await i(t.querySelector(`.c-form__submit`)).toBeDisabled()}},d={args:{title:`Route form`,"submit-label":`Save`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-form`),n=null;t.addEventListener(`contour:submit`,e=>{n=e.detail}),await a.click(t.querySelector(`.c-form__submit`)),await i(n).not.toBeNull(),await i(n.submitting).toBe(!0),await i(t).toHaveClass(/is-submitting/)}},f={args:{title:`Route form`,"submit-label":`Save`,error:`Route name is required`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-form`).querySelector(`.c-form__summary`);await i(t).toHaveTextContent(`Route name is required`),await i(t).toHaveAttribute(`role`,`alert`)}},p=[`Default`,`WithFields`,`SubmitState`,`SubmitEvent`,`ErrorSummary`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { title: "Route form", "submit-label": "Save" },
  render,
  play: async ({ canvasElement }) => {
    const f = canvasElement.querySelector("contour-form");
    await expect(f).toBeTruthy();
    await expect(f).toHaveClass(/c-form/);
    await expect(f.querySelector(".c-form__title")).toHaveTextContent("Route form");
    // The component owns its submit control, so an empty form still renders one.
    const submit = f.querySelector(".c-form__submit");
    await expect(submit).toHaveTextContent("Save");
    await expect(submit).toHaveAttribute("type", "submit");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { title: "Route form", "submit-label": "Save" },
  render: (args = {}) => {
    const f = render(args);
    const input = document.createElement("contour-input");
    input.setAttribute("label", "Route name");
    input.setAttribute("placeholder", "Morning loop");
    f.appendChild(input);
    return f;
  },
  play: async ({ canvasElement }) => {
    const f = canvasElement.querySelector("contour-form");
    await expect(f).toBeTruthy();
    await expect(f.querySelector("contour-input")).toBeTruthy();
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { title: "Route form", "submit-label": "Save", submitting: true },
  render,
  play: async ({ canvasElement }) => {
    const f = canvasElement.querySelector("contour-form");
    await expect(f).toHaveClass(/is-submitting/);
    // A submitting form must not accept a second submission.
    await expect(f.querySelector(".c-form__submit")).toBeDisabled();
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { title: "Route form", "submit-label": "Save" },
  render,
  play: async ({ canvasElement }) => {
    const f = canvasElement.querySelector("contour-form");
    let detail = null;
    f.addEventListener("contour:submit", (event) => { detail = event.detail; });

    await userEvent.click(f.querySelector(".c-form__submit"));
    // The component owns submission: it emits the intent and enters the
    // submitting state rather than navigating.
    await expect(detail).not.toBeNull();
    await expect(detail.submitting).toBe(true);
    await expect(f).toHaveClass(/is-submitting/);
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { title: "Route form", "submit-label": "Save", error: "Route name is required" },
  render,
  play: async ({ canvasElement }) => {
    const f = canvasElement.querySelector("contour-form");
    const summary = f.querySelector(".c-form__summary");
    await expect(summary).toHaveTextContent("Route name is required");
    // The summary is announced, not just drawn.
    await expect(summary).toHaveAttribute("role", "alert");
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{c as Default,f as ErrorSummary,d as SubmitEvent,u as SubmitState,l as WithFields,p as __namedExportsOrder,o as default};