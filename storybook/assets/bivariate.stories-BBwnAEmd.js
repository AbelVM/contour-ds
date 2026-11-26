import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./data-CBgWvXt8.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r=JSON.stringify([`#e8f1ed`,`#b8d8ca`,`#78b6a0`,`#d8dfe8`,`#9eb4c6`,`#5e8ca3`,`#d9b8a8`,`#ba8472`,`#8e5148`]),i=(e,t={})=>{let n=document.createElement(e);return n.setAttribute(`size`,t.size||`3`),n.setAttribute(`axis-x`,t[`axis-x`]||`Access`),n.setAttribute(`axis-y`,t[`axis-y`]||`Exposure`),n.setAttribute(`colors`,t.colors||r),n.setAttribute(`selected`,t.selected||`1,1`),n},a={title:`Contour/Data/Bivariate`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{size:{control:`text`},"axis-x":{control:`text`},"axis-y":{control:`text`},colors:{control:`text`},selected:{control:`text`}}},o={args:{size:`3`,"axis-x":`Access`,"axis-y":`Exposure`,colors:r,selected:`1,1`},render:e=>i(`contour-bivariate`,e),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-bivariate`);await n(t).toHaveClass(/c-bivariate/);let r=t.querySelectorAll(`.c-bivariate__cell`);await n(r.length).toBe(9),r[0].click(),await n(r[0]).toHaveAttribute(`data-selected`,``)}},s={args:{size:`3`,"axis-x":`Access`,"axis-y":`Exposure`,colors:r,selected:`1,1`},render:e=>i(`contour-bivariate-legend`,e),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-bivariate-legend`);await n(t).toHaveAttribute(`aria-label`,`Bivariate legend`),await n(t.querySelectorAll(`.c-bivariate-legend__cell`).length).toBe(9)}},c=[`Matrix`,`Legend`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    size: "3",
    "axis-x": "Access",
    "axis-y": "Exposure",
    colors: COLORS,
    selected: "1,1"
  },
  render: args => renderBivariate("contour-bivariate", args),
  play: async ({
    canvasElement
  }) => {
    const matrix = canvasElement.querySelector("contour-bivariate");
    await expect(matrix).toHaveClass(/c-bivariate/);
    const cells = matrix.querySelectorAll(".c-bivariate__cell");
    await expect(cells.length).toBe(9);
    cells[0].click();
    await expect(cells[0]).toHaveAttribute("data-selected", "");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    size: "3",
    "axis-x": "Access",
    "axis-y": "Exposure",
    colors: COLORS,
    selected: "1,1"
  },
  render: args => renderBivariate("contour-bivariate-legend", args),
  play: async ({
    canvasElement
  }) => {
    const legend = canvasElement.querySelector("contour-bivariate-legend");
    await expect(legend).toHaveAttribute("aria-label", "Bivariate legend");
    await expect(legend.querySelectorAll(".c-bivariate-legend__cell").length).toBe(9);
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{s as Legend,o as Matrix,c as __namedExportsOrder,a as default};