import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./content-65eD2dze.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Content/Recipe`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},body:{control:`text`},url:{control:`text`},head:{control:`text`},index:{control:`text`},tags:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-recipe`);return e.title&&t.setAttribute(`title`,e.title),e.body&&t.setAttribute(`body`,e.body),e.url&&t.setAttribute(`url`,e.url),e.head&&t.setAttribute(`head`,e.head),e.index&&t.setAttribute(`index`,e.index),e.tags&&t.setAttribute(`tags`,e.tags),t},a={args:{title:`Margherita`,body:`Tomato, mozzarella, basil.`,head:`Pizza`,index:`01`,tags:`italian,vegetarian`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-recipe`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-recipe/),await n(e.textContent).toContain(`Margherita`)}},o={args:{title:`Documentation recipe`,url:`https://example.com/contour`,head:`Docs`,index:`02`,tags:`guide,reference`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-recipe`);await n(t).toBeTruthy();let r=t.querySelector(`.c-recipe__frame`);await n(r).toBeTruthy();let i=t.querySelector(`.c-recipe__frame-url`);await n(i.textContent).toBe(`https://example.com/contour`)}},s={args:{title:`Original`,head:`Category`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-recipe`);await n(t).toBeTruthy(),t.setAttribute(`title`,`Updated`),await n(e.textContent).toContain(`Updated`)}},c=[`Default`,`WithFrame`,`Reactivity`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Margherita",
    body: "Tomato, mozzarella, basil.",
    head: "Pizza",
    index: "01",
    tags: "italian,vegetarian"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const r = canvasElement.querySelector("contour-recipe");
    await expect(r).toBeTruthy();
    await expect(r).toHaveClass(/c-recipe/);
    await expect(canvasElement.textContent).toContain("Margherita");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Documentation recipe",
    url: "https://example.com/contour",
    head: "Docs",
    index: "02",
    tags: "guide,reference"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const r = canvasElement.querySelector("contour-recipe");
    await expect(r).toBeTruthy();
    const frame = r.querySelector(".c-recipe__frame");
    await expect(frame).toBeTruthy();
    const url = r.querySelector(".c-recipe__frame-url");
    await expect(url.textContent).toBe("https://example.com/contour");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Original",
    head: "Category"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const r = canvasElement.querySelector("contour-recipe");
    await expect(r).toBeTruthy();
    r.setAttribute("title", "Updated");
    await expect(canvasElement.textContent).toContain("Updated");
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{a as Default,s as Reactivity,o as WithFrame,c as __namedExportsOrder,r as default};