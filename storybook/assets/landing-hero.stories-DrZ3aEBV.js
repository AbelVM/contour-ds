import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./content-DcXq0Fc9.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Content/LandingHero`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},text:{control:`text`},preview:{control:`text`},actions:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-landing-hero`);return e.title&&t.setAttribute(`title`,e.title),e.text&&t.setAttribute(`text`,e.text),e.preview&&t.setAttribute(`preview`,e.preview),e.actions&&t.setAttribute(`actions`,e.actions),t},s={args:{title:`Build spatial apps`,text:`A design system for location intelligence.`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-landing-hero`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-landing-hero/),await i(e.textContent).toContain(`Build spatial apps`)}},c={args:{title:`Launch`,text:`Ship faster.`,preview:`<div>Product screenshot</div>`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-landing-hero`);await i(t).toBeTruthy();let n=t.querySelector(`.c-landing-hero__preview`);await i(n).toBeTruthy();let r=t.querySelector(`.c-landing-hero__preview-body`);await i(r).toBeTruthy()}},l={args:{title:`Original`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-landing-hero`);await i(t).toBeTruthy(),t.setAttribute(`title`,`Updated`),await i(e.textContent).toContain(`Updated`)}},u=[`Default`,`WithPreview`,`Reactivity`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { title: "Build spatial apps", text: "A design system for location intelligence." },
  render,
  play: async ({ canvasElement }) => {
    const h = canvasElement.querySelector("contour-landing-hero");
    await expect(h).toBeTruthy();
    await expect(h).toHaveClass(/c-landing-hero/);
    await expect(canvasElement.textContent).toContain("Build spatial apps");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { title: "Launch", text: "Ship faster.", preview: "<div>Product screenshot</div>" },
  render,
  play: async ({ canvasElement }) => {
    const h = canvasElement.querySelector("contour-landing-hero");
    await expect(h).toBeTruthy();
    const preview = h.querySelector(".c-landing-hero__preview");
    await expect(preview).toBeTruthy();
    const body = h.querySelector(".c-landing-hero__preview-body");
    await expect(body).toBeTruthy();
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { title: "Original" },
  render,
  play: async ({ canvasElement }) => {
    const h = canvasElement.querySelector("contour-landing-hero");
    await expect(h).toBeTruthy();
    h.setAttribute("title", "Updated");
    await expect(canvasElement.textContent).toContain("Updated");
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,l as Reactivity,c as WithPreview,u as __namedExportsOrder,a as default};