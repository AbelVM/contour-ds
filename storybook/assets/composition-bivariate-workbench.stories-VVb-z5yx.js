import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-gauge-CFBbpdtY.js";import{t as i}from"./data-series-DXgaxIUH.js";var a,o,s,c,l;function u(){return(u=e((()=>{n(),i(),r(),t(),{expect:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Compositions/BivariateWorkbench`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},s=[{x:12,y:34},{x:24,y:56},{x:36,y:22},{x:48,y:78},{x:60,y:45},{x:72,y:67}],c={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-bivariate-legend`);t.setAttribute(`size`,`3`),t.setAttribute(`axis-x`,`Income`),t.setAttribute(`axis-y`,`Density`);let n=document.createElement(`contour-bivariate`);n.setAttribute(`size`,`3`),n.setAttribute(`axis-x`,`Income`),n.setAttribute(`axis-y`,`Density`);let r=document.createElement(`contour-chart`);r.setAttribute(`label`,`Scatter`),r.setAttribute(`axis`,`Value`),r.setAttribute(`brush`,``),r.setAttribute(`brush-min`,`0`),r.setAttribute(`brush-max`,`100`),r.setAttribute(`series`,JSON.stringify([{label:`Points`,type:`scatter`,values:s.map(e=>e.y)}]));let i=document.createElement(`p`);i.id=`bivariate-status`,i.setAttribute(`role`,`status`),i.textContent=`No selection`,t.addEventListener(`contour:select`,e=>{let t=e.detail||{};i.textContent=`Selected cell ${t.row},${t.col}`}),r.addEventListener(`contour:brush-end`,e=>{e.detail&&Array.isArray(e.detail.range)&&(i.textContent=`Brush range [${e.detail.range[0]}, ${e.detail.range[1]}]`)});let a=document.createElement(`input`);return a.type=`text`,a.setAttribute(`aria-label`,`X axis`),a.value=`Income`,a.addEventListener(`change`,()=>{t.setAttribute(`axis-x`,a.value),n.setAttribute(`axis-x`,a.value),i.textContent=`X axis: ${a.value}`}),e.append(t,n,r,a,i),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-bivariate-legend`),n=e.querySelector(`contour-chart`),r=e.querySelector(`#bivariate-status`),i=e.querySelector(`input[aria-label="X axis"]`),o=e.querySelector(`contour-brush`);await a(t).toBeTruthy(),await a(n).toBeTruthy(),await a(o).toBeTruthy(),o.dispatchEvent(new CustomEvent(`contour:brush-end`,{bubbles:!0,composed:!0,detail:{start:20,end:60,value:60,range:[20,60]}})),await a(r.textContent).toContain(`[20, 60]`),i.value=`Wealth`,i.dispatchEvent(new Event(`change`,{bubbles:!0})),await a(r.textContent).toContain(`Wealth`),await a(t.getAttribute(`axis-x`)).toBe(`Wealth`)}},l=[`BivariateWorkbench`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const legend = document.createElement("contour-bivariate-legend");
    legend.setAttribute("size", "3");
    legend.setAttribute("axis-x", "Income");
    legend.setAttribute("axis-y", "Density");

    const biv = document.createElement("contour-bivariate");
    biv.setAttribute("size", "3");
    biv.setAttribute("axis-x", "Income");
    biv.setAttribute("axis-y", "Density");

    const chart = document.createElement("contour-chart");
    chart.setAttribute("label", "Scatter");
    chart.setAttribute("axis", "Value");
    chart.setAttribute("brush", "");
    chart.setAttribute("brush-min", "0");
    chart.setAttribute("brush-max", "100");
    chart.setAttribute(
      "series",
      JSON.stringify([{ label: "Points", type: "scatter", values: POINTS.map((p) => p.y) }]),
    );

    const status = document.createElement("p");
    status.id = "bivariate-status";
    status.setAttribute("role", "status");
    status.textContent = "No selection";

    legend.addEventListener("contour:select", (e) => {
      const d = e.detail || {};
      status.textContent = \`Selected cell \${d.row},\${d.col}\`;
    });

    chart.addEventListener("contour:brush-end", (e) => {
      if (!e.detail || !Array.isArray(e.detail.range)) return;
      status.textContent = \`Brush range [\${e.detail.range[0]}, \${e.detail.range[1]}]\`;
    });

    // axis editors: changing legend axis reflects into status + bivariate
    const axisXInput = document.createElement("input");
    axisXInput.type = "text";
    axisXInput.setAttribute("aria-label", "X axis");
    axisXInput.value = "Income";
    axisXInput.addEventListener("change", () => {
      legend.setAttribute("axis-x", axisXInput.value);
      biv.setAttribute("axis-x", axisXInput.value);
      status.textContent = \`X axis: \${axisXInput.value}\`;
    });

    wrap.append(legend, biv, chart, axisXInput, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-bivariate-legend");
    const chart = canvasElement.querySelector("contour-chart");
    const status = canvasElement.querySelector("#bivariate-status");
    const axisXInput = canvasElement.querySelector('input[aria-label="X axis"]');
    const brush = canvasElement.querySelector("contour-brush");

    await expect(legend).toBeTruthy();
    await expect(chart).toBeTruthy();
    await expect(brush).toBeTruthy();

    // brush selection updates readout text
    brush.dispatchEvent(
      new CustomEvent("contour:brush-end", {
        bubbles: true,
        composed: true,
        detail: { start: 20, end: 60, value: 60, range: [20, 60] },
      }),
    );
    await expect(status.textContent).toContain("[20, 60]");

    // legend axis change is reflected
    axisXInput.value = "Wealth";
    axisXInput.dispatchEvent(new Event("change", { bubbles: true }));
    await expect(status.textContent).toContain("Wealth");
    await expect(legend.getAttribute("axis-x")).toBe("Wealth");
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as BivariateWorkbench,l as __namedExportsOrder,o as default};