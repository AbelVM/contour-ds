import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s;function c(){return(c=e((()=>{({expect:t}=__STORYBOOK_MODULE_TEST__),n={title:`Contour/Map/Panel`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`}}},r=(e={})=>{let t=document.createElement(`contour-map-panel`);return t.setAttribute(`title`,e.title||`Layers`),t},i={args:{title:`Layers`},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-map-panel`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-map-panel/),await t(n).toHaveAttribute(`role`,`region`),await t(n).toHaveAttribute(`aria-label`,`Layers`)}},a={args:{title:`Layers`},render:(e={})=>{let t=r(e);return t.setAttribute(`aria-label`,`Map layers`),t},play:async({canvasElement:e})=>{let n=e.querySelector(`contour-map-panel`);await t(n).toHaveAttribute(`aria-label`,`Map layers`),n.setAttribute(`title`,`Updated`),await t(n).toHaveAttribute(`aria-label`,`Map layers`)}},o={args:{title:`Layers`},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-map-panel`);await t(n).toHaveAttribute(`aria-label`,`Layers`),n.setAttribute(`title`,`Updated`),await t(n).toHaveAttribute(`aria-label`,`Updated`)}},s=[`Default`,`AuthorLabelWins`,`TitleFollows`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Layers"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const panel = canvasElement.querySelector("contour-map-panel");
    await expect(panel).toBeTruthy();
    await expect(panel).toHaveClass(/c-map-panel/);
    await expect(panel).toHaveAttribute("role", "region");
    await expect(panel).toHaveAttribute("aria-label", "Layers");
  }
}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Layers"
  },
  render: (args = {}) => {
    const panel = render(args);
    // An author-supplied name is the author's, not the component's: a later
    // \`title\` change must not overwrite it.
    panel.setAttribute("aria-label", "Map layers");
    return panel;
  },
  play: async ({
    canvasElement
  }) => {
    const panel = canvasElement.querySelector("contour-map-panel");
    await expect(panel).toHaveAttribute("aria-label", "Map layers");
    panel.setAttribute("title", "Updated");
    await expect(panel).toHaveAttribute("aria-label", "Map layers");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Layers"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const panel = canvasElement.querySelector("contour-map-panel");
    await expect(panel).toHaveAttribute("aria-label", "Layers");
    // When the name is the one the component generated, it follows the title
    // rather than going stale.
    panel.setAttribute("title", "Updated");
    await expect(panel).toHaveAttribute("aria-label", "Updated");
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{a as AuthorLabelWins,i as Default,o as TitleFollows,s as __namedExportsOrder,n as default};