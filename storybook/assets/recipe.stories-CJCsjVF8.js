import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./content-DsgLgsMt.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Content/Recipe`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},body:{control:`text`},url:{control:`text`},head:{control:`text`},index:{control:`text`},tags:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-recipe`);return e.title&&t.setAttribute(`title`,e.title),e.body&&t.setAttribute(`body`,e.body),e.url&&t.setAttribute(`url`,e.url),e.head&&t.setAttribute(`head`,e.head),e.index&&t.setAttribute(`index`,e.index),e.tags&&t.setAttribute(`tags`,e.tags),t},s={args:{title:`Margherita`,body:`Tomato, mozzarella, basil.`,head:`Pizza`,index:`01`,tags:`italian,vegetarian`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-recipe`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-recipe/),await i(e.textContent).toContain(`Margherita`)}},c={args:{title:`Documentation recipe`,url:`https://example.com/contour`,head:`Docs`,index:`02`,tags:`guide,reference`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-recipe`);await i(t).toBeTruthy();let n=t.querySelector(`.c-recipe__frame`);await i(n).toBeTruthy();let r=t.querySelector(`.c-recipe__frame-url`);await i(r.textContent).toBe(`https://example.com/contour`)}},l={args:{title:`Original`,head:`Category`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-recipe`);await i(t).toBeTruthy(),t.setAttribute(`title`,`Updated`),await i(e.textContent).toContain(`Updated`)}},u=[`Default`,`WithFrame`,`Reactivity`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { title: "Margherita", body: "Tomato, mozzarella, basil.", head: "Pizza", index: "01", tags: "italian,vegetarian" },
  render,
  play: async ({ canvasElement }) => {
    const r = canvasElement.querySelector("contour-recipe");
    await expect(r).toBeTruthy();
    await expect(r).toHaveClass(/c-recipe/);
    await expect(canvasElement.textContent).toContain("Margherita");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { title: "Documentation recipe", url: "https://example.com/contour", head: "Docs", index: "02", tags: "guide,reference" },
  render,
  play: async ({ canvasElement }) => {
    const r = canvasElement.querySelector("contour-recipe");
    await expect(r).toBeTruthy();
    const frame = r.querySelector(".c-recipe__frame");
    await expect(frame).toBeTruthy();
    const url = r.querySelector(".c-recipe__frame-url");
    await expect(url.textContent).toBe("https://example.com/contour");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { title: "Original", head: "Category" },
  render,
  play: async ({ canvasElement }) => {
    const r = canvasElement.querySelector("contour-recipe");
    await expect(r).toBeTruthy();
    r.setAttribute("title", "Updated");
    await expect(canvasElement.textContent).toContain("Updated");
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,l as Reactivity,c as WithFrame,u as __namedExportsOrder,a as default};