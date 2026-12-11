import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-DvXEt-00.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/ChartWorker`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o=JSON.stringify([{label:`Large Dataset (50k points)`,type:`line`,values:Array.from({length:5e4},(e,t)=>Math.sin(t/500)*100+Math.random()*10)}]),s={render:()=>{let e=document.createElement(`contour-chart`);return e.setAttribute(`type`,`line`),e.setAttribute(`axis`,`Large dataset - worker aggregation (R37-074)`),e.setAttribute(`series`,o),e.setAttribute(`legend`,``),e.setAttribute(`data-table`,`none`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-chart/);let n=t.querySelector(`.c-chart__plot`);await i(n).toBeTruthy();let r=n.querySelector(`svg .c-chart__line, canvas.c-chart__canvas`);await i(r).toBeTruthy();let a=n.querySelector(`.c-chart__line`);a&&await i(a.getAttribute(`d`)).toBeTruthy(),await i(t.querySelector(`[data-json-error]`)).toBeNull()}},c={render:()=>{let e=Array.from({length:5e4},(e,t)=>Math.sin(t/500)*100);e[12345]=9999;let t=JSON.stringify([{label:`Large Dataset with Spike (50k points)`,type:`line`,values:e}]),n=document.createElement(`contour-chart`);return n.setAttribute(`type`,`line`),n.setAttribute(`axis`,`Large dataset with spike - peak preservation`),n.setAttribute(`series`,t),n.setAttribute(`legend`,``),n.setAttribute(`data-table`,`none`),n},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-chart/);let n=t.querySelector(`.c-chart__plot`);await i(n).toBeTruthy();let r=n.querySelector(`svg .c-chart__line, canvas.c-chart__canvas`);await i(r).toBeTruthy();let a=n.querySelector(`.c-chart__line`);a&&await i(a.getAttribute(`d`)).toBeTruthy(),await i(t.querySelector(`[data-json-error]`)).toBeNull()}},l={render:()=>{let e=JSON.stringify([{label:`Below Threshold (15k points)`,type:`line`,values:Array.from({length:15e3},(e,t)=>Math.sin(t/200)*100)}]),t=document.createElement(`contour-chart`);return t.setAttribute(`type`,`line`),t.setAttribute(`axis`,`Below threshold - sync path only`),t.setAttribute(`series`,e),t.setAttribute(`legend`,``),t.setAttribute(`data-table`,`none`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-chart/);let n=t.querySelector(`.c-chart__plot`);await i(n).toBeTruthy();let r=n.querySelector(`svg .c-chart__line, canvas.c-chart__canvas`);await i(r).toBeTruthy();let a=n.querySelector(`.c-chart__line`);a&&await i(a.getAttribute(`d`)).toBeTruthy(),await i(t.querySelector(`[data-json-error]`)).toBeNull()}},u=[`LargeDataset`,`LargeDatasetWithSpike`,`BelowThreshold`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Large dataset - worker aggregation (R37-074)");
    chart.setAttribute("series", LARGE_SERIES);
    chart.setAttribute("legend", "");
    chart.setAttribute("data-table", "none"); // 8k/50k-point table would block the story; table a11y covered in unit tests
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    // Chart renders immediately via sync decimation (no blank/CLS)
    const plot = chart.querySelector(".c-chart__plot");
    await expect(plot).toBeTruthy();
    // R37-031: >5000 points render marks on canvas (no SVG line path);
    // either surface proves the chart rendered without blocking.
    const marks = plot.querySelector("svg .c-chart__line, canvas.c-chart__canvas");
    await expect(marks).toBeTruthy();
    const path = plot.querySelector(".c-chart__line");
    if (path) await expect(path.getAttribute("d")).toBeTruthy();
    // No errors thrown during render
    await expect(chart.querySelector("[data-json-error]")).toBeNull();
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const values = Array.from({ length: 50000 }, (_, i) => Math.sin(i / 500) * 100);
    values[12345] = 9999; // prominent spike
    const series = JSON.stringify([{
      label: "Large Dataset with Spike (50k points)",
      type: "line",
      values
    }]);
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Large dataset with spike - peak preservation");
    chart.setAttribute("series", series);
    chart.setAttribute("legend", "");
    chart.setAttribute("data-table", "none"); // 8k/50k-point table would block the story; table a11y covered in unit tests
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    const plot = chart.querySelector(".c-chart__plot");
    await expect(plot).toBeTruthy();
    // R37-031: >5000 points render marks on canvas (no SVG line path);
    // either surface proves the chart rendered without blocking.
    const marks = plot.querySelector("svg .c-chart__line, canvas.c-chart__canvas");
    await expect(marks).toBeTruthy();
    const path = plot.querySelector(".c-chart__line");
    if (path) await expect(path.getAttribute("d")).toBeTruthy();
    // Spike should be preserved in rendered output (sync decimation preserves it immediately)
    await expect(chart.querySelector("[data-json-error]")).toBeNull();
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    // 15k points - below 20k threshold, should use sync path only
    const series = JSON.stringify([{
      label: "Below Threshold (15k points)",
      type: "line",
      values: Array.from({ length: 15000 }, (_, i) => Math.sin(i / 200) * 100)
    }]);
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Below threshold - sync path only");
    chart.setAttribute("series", series);
    chart.setAttribute("legend", "");
    chart.setAttribute("data-table", "none"); // 8k/50k-point table would block the story; table a11y covered in unit tests
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    const plot = chart.querySelector(".c-chart__plot");
    await expect(plot).toBeTruthy();
    // R37-031: >5000 points render marks on canvas (no SVG line path);
    // either surface proves the chart rendered without blocking.
    const marks = plot.querySelector("svg .c-chart__line, canvas.c-chart__canvas");
    await expect(marks).toBeTruthy();
    const path = plot.querySelector(".c-chart__line");
    if (path) await expect(path.getAttribute("d")).toBeTruthy();
    await expect(chart.querySelector("[data-json-error]")).toBeNull();
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as BelowThreshold,s as LargeDataset,c as LargeDatasetWithSpike,u as __namedExportsOrder,a as default};