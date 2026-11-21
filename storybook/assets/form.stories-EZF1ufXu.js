import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{({expect:t,userEvent:n}=__STORYBOOK_MODULE_TEST__),r={title:`Contour/Forms/Form`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{"submit-label":{control:`text`},submitting:{control:`boolean`},error:{control:`text`},summary:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-form`);return t.setAttribute(`title`,e.title||`Route form`),t.setAttribute(`submit-label`,e[`submit-label`]||`Save`),e.submitting&&t.setAttribute(`submitting`,``),e.error&&t.setAttribute(`error`,e.error),e.summary&&t.setAttribute(`summary`,e.summary),t},a={args:{title:`Route form`,"submit-label":`Save`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-form`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-form/),await t(n.querySelector(`.c-form__title`)).toHaveTextContent(`Route form`);let r=n.querySelector(`.c-form__submit`);await t(r).toHaveTextContent(`Save`),await t(r).toHaveAttribute(`type`,`submit`)}},o={args:{title:`Route form`,"submit-label":`Save`},render:(e={})=>{let t=i(e),n=document.createElement(`contour-input`);return n.setAttribute(`label`,`Route name`),n.setAttribute(`placeholder`,`Morning loop`),t.appendChild(n),t},play:async({canvasElement:e})=>{let n=e.querySelector(`contour-form`);await t(n).toBeTruthy(),await t(n.querySelector(`contour-input`)).toBeTruthy()}},s={args:{title:`Route form`,"submit-label":`Save`,submitting:!0},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-form`);await t(n).toHaveClass(/is-submitting/),await t(n.querySelector(`.c-form__submit`)).toBeDisabled()}},c={args:{title:`Route form`,"submit-label":`Save`},render:i,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-form`),i=null;r.addEventListener(`contour:submit`,e=>{i=e.detail}),await n.click(r.querySelector(`.c-form__submit`)),await t(i).not.toBeNull(),await t(i.submitting).toBe(!0),await t(r).toHaveClass(/is-submitting/)}},l={args:{title:`Route form`,"submit-label":`Save`,error:`Route name is required`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-form`).querySelector(`.c-form__summary`);await t(n).toHaveTextContent(`Route name is required`),await t(n).toHaveAttribute(`role`,`alert`)}},u=[`Default`,`WithFields`,`SubmitState`,`SubmitEvent`,`ErrorSummary`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Route form",
    "submit-label": "Save"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const f = canvasElement.querySelector("contour-form");
    await expect(f).toBeTruthy();
    await expect(f).toHaveClass(/c-form/);
    await expect(f.querySelector(".c-form__title")).toHaveTextContent("Route form");
    // The component owns its submit control, so an empty form still renders one.
    const submit = f.querySelector(".c-form__submit");
    await expect(submit).toHaveTextContent("Save");
    await expect(submit).toHaveAttribute("type", "submit");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Route form",
    "submit-label": "Save"
  },
  render: (args = {}) => {
    const f = render(args);
    const input = document.createElement("contour-input");
    input.setAttribute("label", "Route name");
    input.setAttribute("placeholder", "Morning loop");
    f.appendChild(input);
    return f;
  },
  play: async ({
    canvasElement
  }) => {
    const f = canvasElement.querySelector("contour-form");
    await expect(f).toBeTruthy();
    await expect(f.querySelector("contour-input")).toBeTruthy();
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Route form",
    "submit-label": "Save",
    submitting: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const f = canvasElement.querySelector("contour-form");
    await expect(f).toHaveClass(/is-submitting/);
    // A submitting form must not accept a second submission.
    await expect(f.querySelector(".c-form__submit")).toBeDisabled();
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Route form",
    "submit-label": "Save"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const f = canvasElement.querySelector("contour-form");
    let detail = null;
    f.addEventListener("contour:submit", event => {
      detail = event.detail;
    });
    await userEvent.click(f.querySelector(".c-form__submit"));
    // The component owns submission: it emits the intent and enters the
    // submitting state rather than navigating.
    await expect(detail).not.toBeNull();
    await expect(detail.submitting).toBe(true);
    await expect(f).toHaveClass(/is-submitting/);
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Route form",
    "submit-label": "Save",
    error: "Route name is required"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const f = canvasElement.querySelector("contour-form");
    const summary = f.querySelector(".c-form__summary");
    await expect(summary).toHaveTextContent("Route name is required");
    // The summary is announced, not just drawn.
    await expect(summary).toHaveAttribute("role", "alert");
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{a as Default,l as ErrorSummary,c as SubmitEvent,s as SubmitState,o as WithFields,u as __namedExportsOrder,r as default};