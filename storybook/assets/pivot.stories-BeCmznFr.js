import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./data-C3C-nHeQ.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/Pivot`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{rows:{control:`text`},columns:{control:`text`},values:{control:`text`},data:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-pivot`);return e.rows&&t.setAttribute(`rows`,e.rows),e.columns&&t.setAttribute(`columns`,e.columns),e.values&&t.setAttribute(`values`,e.values),e.data&&t.setAttribute(`data`,e.data),t},s={args:{rows:`North,South`,columns:`A,B`,values:`revenue`,data:JSON.stringify([{row:`North`,col:`A`,value:100},{row:`North`,col:`B`,value:200},{row:`South`,col:`A`,value:150}])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pivot`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-pivot/);let n=t.querySelector(`table`);await i(n).toHaveAttribute(`role`,`grid`),await i(n).toHaveAttribute(`aria-rowcount`,`3`),await i(n).toHaveAttribute(`aria-colcount`,`3`),await i(t.querySelector(`.c-pivot__filter`)).toBeTruthy();let r=t.querySelector(`.c-pivot__aggregate`);await i(r).toBeTruthy(),await i(r.querySelectorAll(`option`).length).toBe(5)}},c={args:{rows:`North,South`,columns:`A,B`,values:`revenue`,data:JSON.stringify([{row:`North`,col:`A`,value:100},{row:`North`,col:`B`,value:200}])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pivot`),n=null;t.addEventListener(`contour:aggregate`,e=>{n=e.detail});let r=t.querySelector(`.c-pivot__aggregate`);r.value=`avg`,r.dispatchEvent(new Event(`change`,{bubbles:!0})),await i(t).toHaveAttribute(`aggregate`,`avg`),await i(n).not.toBeNull(),await i(n.aggregate).toBe(`avg`)}},l={args:{rows:`North,South`,columns:`A,B`,values:`revenue`,data:JSON.stringify([{row:`North`,col:`A`,value:100},{row:`South`,col:`B`,value:200}])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pivot`),n=null;t.addEventListener(`contour:filter`,e=>{n=e.detail});let r=t.querySelector(`.c-pivot__filter`);r.value=`north`,r.dispatchEvent(new Event(`input`,{bubbles:!0})),await i(t).toHaveAttribute(`filter`,`north`),await i(n).not.toBeNull(),await i(n.query).toBe(`north`)}},u=[`Default`,`AggregateEvent`,`FilterEvent`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    rows: "North,South",
    columns: "A,B",
    values: "revenue",
    data: JSON.stringify([
      { row: "North", col: "A", value: 100 },
      { row: "North", col: "B", value: 200 },
      { row: "South", col: "A", value: 150 },
    ]),
  },
  render,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-pivot");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-pivot/);
    const table = p.querySelector("table");
    await expect(table).toHaveAttribute("role", "grid");
    // Two row headers plus the corner, two column headers plus the corner.
    await expect(table).toHaveAttribute("aria-rowcount", "3");
    await expect(table).toHaveAttribute("aria-colcount", "3");
    // The toolbar is part of the component, not the author's markup.
    await expect(p.querySelector(".c-pivot__filter")).toBeTruthy();
    const agg = p.querySelector(".c-pivot__aggregate");
    await expect(agg).toBeTruthy();
    await expect(agg.querySelectorAll("option").length).toBe(5);
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    rows: "North,South",
    columns: "A,B",
    values: "revenue",
    data: JSON.stringify([
      { row: "North", col: "A", value: 100 },
      { row: "North", col: "B", value: 200 },
    ]),
  },
  render,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-pivot");
    let aggregate = null;
    p.addEventListener("contour:aggregate", (event) => { aggregate = event.detail; });

    const select = p.querySelector(".c-pivot__aggregate");
    select.value = "avg";
    select.dispatchEvent(new Event("change", { bubbles: true }));

    await expect(p).toHaveAttribute("aggregate", "avg");
    await expect(aggregate).not.toBeNull();
    await expect(aggregate.aggregate).toBe("avg");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    rows: "North,South",
    columns: "A,B",
    values: "revenue",
    data: JSON.stringify([
      { row: "North", col: "A", value: 100 },
      { row: "South", col: "B", value: 200 },
    ]),
  },
  render,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-pivot");
    let filtered = null;
    p.addEventListener("contour:filter", (event) => { filtered = event.detail; });

    const input = p.querySelector(".c-pivot__filter");
    input.value = "north";
    input.dispatchEvent(new Event("input", { bubbles: true }));

    await expect(p).toHaveAttribute("filter", "north");
    await expect(filtered).not.toBeNull();
    await expect(filtered.query).toBe("north");
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{c as AggregateEvent,s as Default,l as FilterEvent,u as __namedExportsOrder,a as default};