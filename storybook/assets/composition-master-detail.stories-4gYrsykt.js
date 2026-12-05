import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./interaction-DkGoEZGy.js";import{t as i}from"./data-table-_qIHI9Qn.js";import{t as a}from"./dashboard-Bhp8bJy5.js";var o,s,c,l,u;function d(){return(d=e((()=>{n(),i(),a(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/MasterDetail`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:"Master-detail composition (R34-172): a selectable table (master) drives a\nfeature inspector (detail) inside a split view. The deep-link state is the\n`selected`/`open` attributes, so a host can restore it from the URL."}}}},c=[{id:`r1`,name:`Route 1`,features:12},{id:`r2`,name:`Route 2`,features:8}],l={render:()=>{let e=document.createElement(`contour-split-view`);e.setAttribute(`left-label`,`Routes`);let t=document.createElement(`contour-data-table`);t.setAttribute(`label`,`Routes`),t.setAttribute(`columns`,JSON.stringify([{select:!0},`name`,`features`])),t.setAttribute(`rows`,JSON.stringify(c));let n=document.createElement(`contour-feature-inspector`);return n.setAttribute(`title`,`Route detail`),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-split-view`);await o(t).toBeTruthy(),await o(t.querySelector(`contour-data-table`)).toBeTruthy(),await o(t.querySelector(`contour-feature-inspector`)).toBeTruthy();let n=t.querySelector(`contour-data-table input[type='checkbox']`);await o(n).toBeTruthy(),n.click()}},u=[`TableToInspector`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const split = document.createElement("contour-split-view");
    split.setAttribute("left-label", "Routes");
    const table = document.createElement("contour-data-table");
    table.setAttribute("label", "Routes");
    table.setAttribute("columns", JSON.stringify([{ select: true }, "name", "features"]));
    table.setAttribute("rows", JSON.stringify(ROWS));
    const inspector = document.createElement("contour-feature-inspector");
    inspector.setAttribute("title", "Route detail");
    split.append(table, inspector);
    return split;
  },
  play: async ({ canvasElement }) => {
    const split = canvasElement.querySelector("contour-split-view");
    await expect(split).toBeTruthy();
    await expect(split.querySelector("contour-data-table")).toBeTruthy();
    await expect(split.querySelector("contour-feature-inspector")).toBeTruthy();
    // Selecting a row is the deep-link hook a host writes to the URL.
    const box = split.querySelector("contour-data-table input[type='checkbox']");
    await expect(box).toBeTruthy();
    box.click();
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as TableToInspector,u as __namedExportsOrder,s as default};