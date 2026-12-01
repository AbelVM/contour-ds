import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./data-DYY9fNw5.js";var n,r,i,a,o;function s(){return(s=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Compositions/ChartLegend`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},i={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-chart`);t.setAttribute(`axis`,`Weekly volume`),t.setAttribute(`series`,JSON.stringify([{label:`Volume`,type:`bar`,values:[10,20,15]}]));let n=document.createElement(`contour-legend`);return n.setAttribute(`items`,JSON.stringify([{label:`Volume`,color:`var(--chart-1)`},{label:`Target`,color:`var(--chart-2)`}])),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`),r=e.querySelector(`contour-legend`);await n(t).toBeTruthy(),await n(r).toBeTruthy(),await n(t.querySelector(`.c-chart__empty`)).toBeNull(),await n(t.querySelectorAll(`.c-chart__bar`).length).toBe(3),await n(r.textContent).toContain(`Volume`),await n(r.textContent).toContain(`Target`)}},a={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-legend`);t.setAttribute(`selectable`,``),t.setAttribute(`items`,JSON.stringify([{label:`A`,key:`a`,color:`var(--chart-1)`},{label:`B`,key:`b`,color:`var(--chart-2)`}]));let n=document.createElement(`p`);return n.id=`comp-legend-status`,n.textContent=`none`,e.addEventListener(`contour:legend-toggle`,e=>{n.textContent=`${e.detail.key}:${e.detail.pressed}`}),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-legend`),r=e.querySelector(`#comp-legend-status`),i=t.querySelector(`.c-legend__item`);await n(i).toBeTruthy(),i.click(),await n(r.textContent).toBe(`a:false`),await n(i).toHaveAttribute(`aria-pressed`,`false`)}},o=[`ChartWithLegend`,`LegendToggleEmitsIntent`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const chart = document.createElement("contour-chart");
    chart.setAttribute("axis", "Weekly volume");
    chart.setAttribute("series", JSON.stringify([{
      label: "Volume",
      type: "bar",
      values: [10, 20, 15]
    }]));
    const legend = document.createElement("contour-legend");
    legend.setAttribute("items", JSON.stringify([{
      label: "Volume",
      color: "var(--chart-1)"
    }, {
      label: "Target",
      color: "var(--chart-2)"
    }]));
    wrap.append(chart, legend);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const chart = canvasElement.querySelector("contour-chart");
    const legend = canvasElement.querySelector("contour-legend");
    await expect(chart).toBeTruthy();
    await expect(legend).toBeTruthy();
    // The chart must paint its series, not fall through to the empty branch:
    // \`data=\` is not an attribute ContourChart reads, so a chart fed that way
    // renders "No data" and the composition certifies nothing.
    await expect(chart.querySelector(".c-chart__empty")).toBeNull();
    await expect(chart.querySelectorAll(".c-chart__bar").length).toBe(3);
    await expect(legend.textContent).toContain("Volume");
    await expect(legend.textContent).toContain("Target");
  }
}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    const legend = document.createElement("contour-legend");
    legend.setAttribute("selectable", "");
    legend.setAttribute("items", JSON.stringify([{
      label: "A",
      key: "a",
      color: "var(--chart-1)"
    }, {
      label: "B",
      key: "b",
      color: "var(--chart-2)"
    }]));
    const status = document.createElement("p");
    status.id = "comp-legend-status";
    status.textContent = "none";
    // ContourLegend emits \`contour:legend-toggle\` (and \`contour:select\`), not
    // \`contour:toggle\`. A listener on the wrong name passes a presence check
    // while certifying an event no component dispatches.
    wrap.addEventListener("contour:legend-toggle", e => {
      status.textContent = \`\${e.detail.key}:\${e.detail.pressed}\`;
    });
    wrap.append(legend, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const legend = canvasElement.querySelector("contour-legend");
    const status = canvasElement.querySelector("#comp-legend-status");
    const item = legend.querySelector(".c-legend__item");
    await expect(item).toBeTruthy();
    item.click();
    await expect(status.textContent).toBe("a:false");
    await expect(item).toHaveAttribute("aria-pressed", "false");
  }
}`,...a.parameters?.docs?.source}}}})))()}s();export{i as ChartWithLegend,a as LegendToggleEmitsIntent,o as __namedExportsOrder,r as default};