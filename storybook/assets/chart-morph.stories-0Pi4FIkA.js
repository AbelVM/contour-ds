import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-DuOBRM6P.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/ChartMorph`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o=e=>JSON.stringify([{label:`Sales`,type:`bar`,values:e}]),s={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`series`,o(e.values||[1,2,3])),t.setAttribute(`data-animate`,``),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await i(t).toHaveAttribute(`data-animate`),t.setAttribute(`series`,o([6,2,9]));let n=0;for(let e=0;e<40&&n===0;e++){let e=t.querySelector(`.c-chart__bar`);n=e?e.getAnimations().length:t.getAnimations().length,n===0&&await new Promise(e=>setTimeout(e,25))}await i(n).toBeGreaterThan(0),await i(t.querySelectorAll(`.c-chart__bar`)).toHaveLength(3)}},c={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`series`,o([1,2,3])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);t.setAttribute(`series`,o([6,2,9])),await i(t.getAnimations().length).toBe(0)}},l=[`Morphing`,`Discrete`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("series", SERIES(args.values || [1, 2, 3]));
    chart.setAttribute("data-animate", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toHaveAttribute("data-animate");
    chart.setAttribute("series", SERIES([6, 2, 9]));
    // R37-061: same series count + same mark type under data-animate → the
    // bars morph via Web Animations instead of swapping discretely.
    // (Manual poll: this Storybook expect build has no expect.poll.)
    let animations = 0;
    for (let i = 0; i < 40 && animations === 0; i++) {
      // Bars carry the animations; WebKit getAnimations() is self-only.
      const bar = chart.querySelector(".c-chart__bar");
      animations = bar ? bar.getAnimations().length : chart.getAnimations().length;
      if (animations === 0) await new Promise((r) => setTimeout(r, 25));
    }
    await expect(animations).toBeGreaterThan(0);
    await expect(chart.querySelectorAll(".c-chart__bar")).toHaveLength(3);
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("series", SERIES([1, 2, 3]));
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    chart.setAttribute("series", SERIES([6, 2, 9]));
    // Without data-animate the swap is discrete: no Web Animations at all.
    await expect(chart.getAnimations().length).toBe(0);
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as Discrete,s as Morphing,l as __namedExportsOrder,a as default};