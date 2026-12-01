import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./content-BQ3I83_g.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Content/Card`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},variant:{control:`text`},heading:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-card`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Card title`),e.variant&&t.setAttribute(`variant`,e.variant),e.heading&&t.setAttribute(`heading`,e.heading);let n=document.createElement(`p`);return n.textContent=e.body||`Card body content.`,t.appendChild(n),t},a={args:{title:`Card title`,body:`Card body content.`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-card`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-card/),await n(t.querySelector(`.c-card__title`)).toHaveTextContent(`Card title`),await n(e.textContent).toContain(`Card body`)}},o={args:{title:`Raised`,variant:`raised`,body:`Raised surface.`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-card`);await n(t).toBeTruthy(),await n(t.classList.contains(`c-card--raised`)).toBe(!0)}},s={args:{title:`Sunken`,variant:`sunken`,body:`Sunken surface.`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-card`);await n(t).toBeTruthy(),await n(t.classList.contains(`c-card--sunken`)).toBe(!0)}},c=[`Default`,`Raised`,`Sunken`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Card title",
    body: "Card body content."
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-card/);
    await expect(c.querySelector(".c-card__title")).toHaveTextContent("Card title");
    await expect(canvasElement.textContent).toContain("Card body");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Raised",
    variant: "raised",
    body: "Raised surface."
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c.classList.contains("c-card--raised")).toBe(true);
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Sunken",
    variant: "sunken",
    body: "Sunken surface."
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c.classList.contains("c-card--sunken")).toBe(true);
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{a as Default,o as Raised,s as Sunken,c as __namedExportsOrder,r as default};