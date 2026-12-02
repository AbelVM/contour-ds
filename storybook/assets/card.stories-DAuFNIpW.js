import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./content-BYVpGkU1.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Content/Card`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},variant:{control:`text`},heading:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-card`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Card title`),e.variant&&t.setAttribute(`variant`,e.variant),e.heading&&t.setAttribute(`heading`,e.heading);let n=document.createElement(`p`);return n.textContent=e.body||`Card body content.`,t.appendChild(n),t},s={args:{title:`Card title`,body:`Card body content.`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-card`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-card/),await i(t.querySelector(`.c-card__title`)).toHaveTextContent(`Card title`),await i(e.textContent).toContain(`Card body`)}},c={args:{title:`Raised`,variant:`raised`,body:`Raised surface.`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-card`);await i(t).toBeTruthy(),await i(t.classList.contains(`c-card--raised`)).toBe(!0)}},l={args:{title:`Sunken`,variant:`sunken`,body:`Sunken surface.`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-card`);await i(t).toBeTruthy(),await i(t.classList.contains(`c-card--sunken`)).toBe(!0)}},u=[`Default`,`Raised`,`Sunken`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { title: "Card title", body: "Card body content." },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-card/);
    await expect(c.querySelector(".c-card__title")).toHaveTextContent("Card title");
    await expect(canvasElement.textContent).toContain("Card body");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { title: "Raised", variant: "raised", body: "Raised surface." },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c.classList.contains("c-card--raised")).toBe(true);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { title: "Sunken", variant: "sunken", body: "Sunken surface." },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c.classList.contains("c-card--sunken")).toBe(true);
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,c as Raised,l as Sunken,u as __namedExportsOrder,a as default};