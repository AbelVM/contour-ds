import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./content-65eD2dze.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Content/LandingHero`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},text:{control:`text`},preview:{control:`text`},actions:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-landing-hero`);return e.title&&t.setAttribute(`title`,e.title),e.text&&t.setAttribute(`text`,e.text),e.preview&&t.setAttribute(`preview`,e.preview),e.actions&&t.setAttribute(`actions`,e.actions),t},a={args:{title:`Build spatial apps`,text:`A design system for location intelligence.`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-landing-hero`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-landing-hero/),await n(e.textContent).toContain(`Build spatial apps`)}},o={args:{title:`Launch`,text:`Ship faster.`,preview:`<div>Product screenshot</div>`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-landing-hero`);await n(t).toBeTruthy();let r=t.querySelector(`.c-landing-hero__preview`);await n(r).toBeTruthy();let i=t.querySelector(`.c-landing-hero__preview-body`);await n(i).toBeTruthy()}},s={args:{title:`Original`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-landing-hero`);await n(t).toBeTruthy(),t.setAttribute(`title`,`Updated`),await n(e.textContent).toContain(`Updated`)}},c=[`Default`,`WithPreview`,`Reactivity`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Build spatial apps",
    text: "A design system for location intelligence."
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const h = canvasElement.querySelector("contour-landing-hero");
    await expect(h).toBeTruthy();
    await expect(h).toHaveClass(/c-landing-hero/);
    await expect(canvasElement.textContent).toContain("Build spatial apps");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Launch",
    text: "Ship faster.",
    preview: "<div>Product screenshot</div>"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const h = canvasElement.querySelector("contour-landing-hero");
    await expect(h).toBeTruthy();
    const preview = h.querySelector(".c-landing-hero__preview");
    await expect(preview).toBeTruthy();
    const body = h.querySelector(".c-landing-hero__preview-body");
    await expect(body).toBeTruthy();
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Original"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const h = canvasElement.querySelector("contour-landing-hero");
    await expect(h).toBeTruthy();
    h.setAttribute("title", "Updated");
    await expect(canvasElement.textContent).toContain("Updated");
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{a as Default,s as Reactivity,o as WithPreview,c as __namedExportsOrder,r as default};