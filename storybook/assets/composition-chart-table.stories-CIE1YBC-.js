import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-ByDo0Jl0.js";import{t as i}from"./map-CdUZ443c.js";var a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),i(),t(),{expect:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Compositions/ChartTable`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},s={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gridTemplateColumns=`1fr 1fr`,e.style.gap=`var(--space-sm)`,e.innerHTML=`
      <div>
        <h3>Volume by Region</h3>
        <contour-chart
          id="demo-chart"
          axis="Volume"
          series='[{"label":"Volume","type":"bar","values":[842,617,423,291]}]'
        ></contour-chart>
        <contour-legend
          id="demo-legend"
          items='[{"label":"Volume","color":"var(--chart-1)"}]'
        ></contour-legend>
      </div>
      <div>
        <h3>Regional Data</h3>
        <div class="c-table-wrap">
          <contour-table
            id="demo-table"
            columns='["Region","Volume","Status"]'
            rows='[["North","842","Open"],["South","617","Review"],["East","423","Closed"],["West","291","Open"]]'
          ></contour-table>
        </div>
      </div>
    `,e},play:async({canvasElement:e})=>{await a(e.querySelector(`contour-chart`)).toBeTruthy(),await a(e.querySelector(`contour-table`)).toBeTruthy(),await a(e.querySelector(`contour-legend`)).toBeTruthy(),await a(e.querySelector(`contour-chart .c-chart__empty`)).toBeNull(),await a(e.querySelectorAll(`contour-chart .c-chart__bar`).length).toBe(4)}},c={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.innerHTML=`
      <contour-chart
        id="timeseries-chart"
        axis="Time"
        series='[{"label":"Volume","type":"line","values":[10,15,13,18,22,20]}]'
      ></contour-chart>
      <contour-animation-controls
        id="time-slider"
        min="0"
        max="5"
        step="1"
        value="0"
        markers='["Jan","Feb","Mar","Apr","May","Jun"]'
        loop
      ></contour-animation-controls>
    `,e},play:async({canvasElement:e})=>{await a(e.querySelector(`contour-chart`)).toBeTruthy(),await a(e.querySelector(`contour-animation-controls`)).toBeTruthy(),await a(e.querySelector(`contour-chart .c-chart__empty`)).toBeNull(),await a(e.querySelectorAll(`contour-chart .c-chart__line`).length).toBe(1)}},l={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.innerHTML=`
      <contour-chart
        id="multi-chart"
        axis="Time"
        series='[{"label":"Actual","type":"line","values":[10,15,13,18,22]},{"label":"Target","type":"line","values":[12,14,16,18,20]}]'
      ></contour-chart>
      <contour-legend
        id="multi-legend"
        items='[{"label":"Actual","color":"var(--chart-1)"},{"label":"Target","color":"var(--chart-2)"}]'
      ></contour-legend>
    `,e},play:async({canvasElement:e})=>{await a(e.querySelector(`contour-chart`)).toBeTruthy(),await a(e.querySelector(`contour-legend`)).toBeTruthy(),await a(e.querySelector(`contour-chart .c-chart__empty`)).toBeNull(),await a(e.querySelectorAll(`contour-chart .c-chart__line`).length).toBe(2)}},u=[`ChartWithTableCrossSelection`,`ChartWithTimeSlider`,`MultiSeriesChartWithLegendToggle`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gridTemplateColumns = "1fr 1fr";
    wrap.style.gap = "var(--space-sm)";
    wrap.innerHTML = \`
      <div>
        <h3>Volume by Region</h3>
        <contour-chart
          id="demo-chart"
          axis="Volume"
          series='[{"label":"Volume","type":"bar","values":[842,617,423,291]}]'
        ></contour-chart>
        <contour-legend
          id="demo-legend"
          items='[{"label":"Volume","color":"var(--chart-1)"}]'
        ></contour-legend>
      </div>
      <div>
        <h3>Regional Data</h3>
        <div class="c-table-wrap">
          <contour-table
            id="demo-table"
            columns='["Region","Volume","Status"]'
            rows='[["North","842","Open"],["South","617","Review"],["East","423","Closed"],["West","291","Open"]]'
          ></contour-table>
        </div>
      </div>
    \`;
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-chart")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-table")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-legend")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-chart .c-chart__empty")).toBeNull();
    await expect(canvasElement.querySelectorAll("contour-chart .c-chart__bar").length).toBe(4);
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.innerHTML = \`
      <contour-chart
        id="timeseries-chart"
        axis="Time"
        series='[{"label":"Volume","type":"line","values":[10,15,13,18,22,20]}]'
      ></contour-chart>
      <contour-animation-controls
        id="time-slider"
        min="0"
        max="5"
        step="1"
        value="0"
        markers='["Jan","Feb","Mar","Apr","May","Jun"]'
        loop
      ></contour-animation-controls>
    \`;
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-chart")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-animation-controls")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-chart .c-chart__empty")).toBeNull();
    await expect(canvasElement.querySelectorAll("contour-chart .c-chart__line").length).toBe(1);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.innerHTML = \`
      <contour-chart
        id="multi-chart"
        axis="Time"
        series='[{"label":"Actual","type":"line","values":[10,15,13,18,22]},{"label":"Target","type":"line","values":[12,14,16,18,20]}]'
      ></contour-chart>
      <contour-legend
        id="multi-legend"
        items='[{"label":"Actual","color":"var(--chart-1)"},{"label":"Target","color":"var(--chart-2)"}]'
      ></contour-legend>
    \`;
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-chart")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-legend")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-chart .c-chart__empty")).toBeNull();
    await expect(canvasElement.querySelectorAll("contour-chart .c-chart__line").length).toBe(2);
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as ChartWithTableCrossSelection,c as ChartWithTimeSlider,l as MultiSeriesChartWithLegendToggle,u as __namedExportsOrder,o as default};