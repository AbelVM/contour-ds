import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./forms-BYacyz6-.js";var n,r,i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Forms/Form`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{"submit-label":{control:`text`},submitting:{control:`boolean`},error:{control:`text`},summary:{control:`text`}}},a=(e={})=>{let t=document.createElement(`contour-form`);return t.setAttribute(`title`,e.title||`Route form`),t.setAttribute(`submit-label`,e[`submit-label`]||`Save`),e.submitting&&t.setAttribute(`submitting`,``),e.error&&t.setAttribute(`error`,e.error),e.summary&&t.setAttribute(`summary`,e.summary),t},o={args:{title:`Route form`,"submit-label":`Save`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-form`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-form/),await n(t.querySelector(`.c-form__title`)).toHaveTextContent(`Route form`);let r=t.querySelector(`.c-form__submit`);await n(r).toHaveTextContent(`Save`),await n(r).toHaveAttribute(`type`,`submit`)}},s={args:{title:`Route form`,"submit-label":`Save`},render:(e={})=>{let t=a(e),n=document.createElement(`contour-input`);return n.setAttribute(`label`,`Route name`),n.setAttribute(`placeholder`,`Morning loop`),t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-form`);await n(t).toBeTruthy(),await n(t.querySelector(`contour-input`)).toBeTruthy()}},c={args:{title:`Route form`,"submit-label":`Save`,submitting:!0},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-form`);await n(t).toHaveClass(/is-submitting/),await n(t.querySelector(`.c-form__submit`)).toBeDisabled()}},l={args:{title:`Route form`,"submit-label":`Save`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-form`),i=null;t.addEventListener(`contour:submit`,e=>{i=e.detail}),await r.click(t.querySelector(`.c-form__submit`)),await n(i).not.toBeNull(),await n(i.submitting).toBe(!0),await n(t).toHaveClass(/is-submitting/)}},u={args:{title:`Route form`,"submit-label":`Save`,error:`Route name is required`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-form`).querySelector(`.c-form__summary`);await n(t).toHaveTextContent(`Route name is required`),await n(t).toHaveAttribute(`role`,`alert`)}},d=[`Default`,`WithFields`,`SubmitState`,`SubmitEvent`,`ErrorSummary`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}}})))()}f();export{o as Default,u as ErrorSummary,l as SubmitEvent,c as SubmitState,s as WithFields,d as __namedExportsOrder,i as default};