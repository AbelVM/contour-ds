import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-Bc9IXlz2.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Map/Panel`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-map-panel`);return t.setAttribute(`title`,e.title||`Layers`),t},s={args:{title:`Layers`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-panel`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-map-panel/),await i(t).toHaveAttribute(`role`,`region`),await i(t).toHaveAttribute(`aria-label`,`Layers`)}},c={args:{title:`Layers`},render:(e={})=>{let t=o(e);return t.setAttribute(`aria-label`,`Map layers`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-panel`);await i(t).toHaveAttribute(`aria-label`,`Map layers`),t.setAttribute(`title`,`Updated`),await i(t).toHaveAttribute(`aria-label`,`Map layers`)}},l={args:{title:`Layers`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-panel`);await i(t).toHaveAttribute(`aria-label`,`Layers`),t.setAttribute(`title`,`Updated`),await i(t).toHaveAttribute(`aria-label`,`Updated`)}},u=[`Default`,`AuthorLabelWins`,`TitleFollows`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { title: "Layers" },
  render,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-map-panel");
    await expect(panel).toBeTruthy();
    await expect(panel).toHaveClass(/c-map-panel/);
    await expect(panel).toHaveAttribute("role", "region");
    await expect(panel).toHaveAttribute("aria-label", "Layers");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { title: "Layers" },
  render: (args = {}) => {
    const panel = render(args);
    // An author-supplied name is the author's, not the component's: a later
    // \`title\` change must not overwrite it.
    panel.setAttribute("aria-label", "Map layers");
    return panel;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-map-panel");
    await expect(panel).toHaveAttribute("aria-label", "Map layers");
    panel.setAttribute("title", "Updated");
    await expect(panel).toHaveAttribute("aria-label", "Map layers");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { title: "Layers" },
  render,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-map-panel");
    await expect(panel).toHaveAttribute("aria-label", "Layers");
    // When the name is the one the component generated, it follows the title
    // rather than going stale.
    panel.setAttribute("title", "Updated");
    await expect(panel).toHaveAttribute("aria-label", "Updated");
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{c as AuthorLabelWins,s as Default,l as TitleFollows,u as __namedExportsOrder,a as default};