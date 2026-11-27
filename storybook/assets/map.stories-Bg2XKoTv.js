import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./map-LjovBn_T.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Map/Panel`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-map-panel`);return t.setAttribute(`title`,e.title||`Layers`),t},a={args:{title:`Layers`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-panel`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-map-panel/),await n(t).toHaveAttribute(`role`,`region`),await n(t).toHaveAttribute(`aria-label`,`Layers`)}},o={args:{title:`Layers`},render:(e={})=>{let t=i(e);return t.setAttribute(`aria-label`,`Map layers`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-panel`);await n(t).toHaveAttribute(`aria-label`,`Map layers`),t.setAttribute(`title`,`Updated`),await n(t).toHaveAttribute(`aria-label`,`Map layers`)}},s={args:{title:`Layers`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-panel`);await n(t).toHaveAttribute(`aria-label`,`Layers`),t.setAttribute(`title`,`Updated`),await n(t).toHaveAttribute(`aria-label`,`Updated`)}},c=[`Default`,`AuthorLabelWins`,`TitleFollows`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}}})))()}l();export{o as AuthorLabelWins,a as Default,s as TitleFollows,c as __namedExportsOrder,r as default};