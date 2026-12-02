import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./data-Cb1NeICN.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a=JSON.stringify([`#e8f1ed`,`#b8d8ca`,`#78b6a0`,`#d8dfe8`,`#9eb4c6`,`#5e8ca3`,`#d9b8a8`,`#ba8472`,`#8e5148`]),o=(e,t={})=>{let n=document.createElement(e);return n.setAttribute(`size`,t.size||`3`),n.setAttribute(`axis-x`,t[`axis-x`]||`Access`),n.setAttribute(`axis-y`,t[`axis-y`]||`Exposure`),n.setAttribute(`colors`,t.colors||a),n.setAttribute(`selected`,t.selected||`1,1`),n},s={title:`Contour/Data/Bivariate`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{size:{control:`text`},"axis-x":{control:`text`},"axis-y":{control:`text`},colors:{control:`text`},selected:{control:`text`}}},c={args:{size:`3`,"axis-x":`Access`,"axis-y":`Exposure`,colors:a,selected:`1,1`},render:e=>o(`contour-bivariate`,e),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-bivariate`);await i(t).toHaveClass(/c-bivariate/);let n=t.querySelectorAll(`.c-bivariate__cell`);await i(n.length).toBe(9),n[0].click(),await i(n[0]).toHaveAttribute(`data-selected`,``)}},l={args:{size:`3`,"axis-x":`Access`,"axis-y":`Exposure`,colors:a,selected:`1,1`},render:e=>o(`contour-bivariate-legend`,e),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-bivariate-legend`);await i(t).toHaveAttribute(`aria-label`,`Bivariate legend`),await i(t.querySelectorAll(`.c-bivariate-legend__cell`).length).toBe(9)}},u=[`Matrix`,`Legend`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { size: "3", "axis-x": "Access", "axis-y": "Exposure", colors: COLORS, selected: "1,1" },
  render: (args) => renderBivariate("contour-bivariate", args),
  play: async ({ canvasElement }) => {
    const matrix = canvasElement.querySelector("contour-bivariate");
    await expect(matrix).toHaveClass(/c-bivariate/);
    const cells = matrix.querySelectorAll(".c-bivariate__cell");
    await expect(cells.length).toBe(9);
    cells[0].click();
    await expect(cells[0]).toHaveAttribute("data-selected", "");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { size: "3", "axis-x": "Access", "axis-y": "Exposure", colors: COLORS, selected: "1,1" },
  render: (args) => renderBivariate("contour-bivariate-legend", args),
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-bivariate-legend");
    await expect(legend).toHaveAttribute("aria-label", "Bivariate legend");
    await expect(legend.querySelectorAll(".c-bivariate-legend__cell").length).toBe(9);
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as Legend,c as Matrix,u as __namedExportsOrder,s as default};