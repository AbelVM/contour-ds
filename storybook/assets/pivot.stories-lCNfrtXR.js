import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s;function c(){return(c=e((()=>{({expect:t}=__STORYBOOK_MODULE_TEST__),n={title:`Contour/Data/Pivot`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{rows:{control:`text`},columns:{control:`text`},values:{control:`text`},data:{control:`text`}}},r=(e={})=>{let t=document.createElement(`contour-pivot`);return e.rows&&t.setAttribute(`rows`,e.rows),e.columns&&t.setAttribute(`columns`,e.columns),e.values&&t.setAttribute(`values`,e.values),e.data&&t.setAttribute(`data`,e.data),t},i={args:{rows:`North,South`,columns:`A,B`,values:`revenue`,data:JSON.stringify([{row:`North`,col:`A`,value:100},{row:`North`,col:`B`,value:200},{row:`South`,col:`A`,value:150}])},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-pivot`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-pivot/);let r=n.querySelector(`table`);await t(r).toHaveAttribute(`role`,`grid`),await t(r).toHaveAttribute(`aria-rowcount`,`3`),await t(r).toHaveAttribute(`aria-colcount`,`3`),await t(n.querySelector(`.c-pivot__filter`)).toBeTruthy();let i=n.querySelector(`.c-pivot__aggregate`);await t(i).toBeTruthy(),await t(i.querySelectorAll(`option`).length).toBe(5)}},a={args:{rows:`North,South`,columns:`A,B`,values:`revenue`,data:JSON.stringify([{row:`North`,col:`A`,value:100},{row:`North`,col:`B`,value:200}])},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-pivot`),r=null;n.addEventListener(`contour:aggregate`,e=>{r=e.detail});let i=n.querySelector(`.c-pivot__aggregate`);i.value=`avg`,i.dispatchEvent(new Event(`change`,{bubbles:!0})),await t(n).toHaveAttribute(`aggregate`,`avg`),await t(r).not.toBeNull(),await t(r.aggregate).toBe(`avg`)}},o={args:{rows:`North,South`,columns:`A,B`,values:`revenue`,data:JSON.stringify([{row:`North`,col:`A`,value:100},{row:`South`,col:`B`,value:200}])},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-pivot`),r=null;n.addEventListener(`contour:filter`,e=>{r=e.detail});let i=n.querySelector(`.c-pivot__filter`);i.value=`north`,i.dispatchEvent(new Event(`input`,{bubbles:!0})),await t(n).toHaveAttribute(`filter`,`north`),await t(r).not.toBeNull(),await t(r.query).toBe(`north`)}},s=[`Default`,`AggregateEvent`,`FilterEvent`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    rows: "North,South",
    columns: "A,B",
    values: "revenue",
    data: JSON.stringify([{
      row: "North",
      col: "A",
      value: 100
    }, {
      row: "North",
      col: "B",
      value: 200
    }, {
      row: "South",
      col: "A",
      value: 150
    }])
  },
  render,
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    rows: "North,South",
    columns: "A,B",
    values: "revenue",
    data: JSON.stringify([{
      row: "North",
      col: "A",
      value: 100
    }, {
      row: "North",
      col: "B",
      value: 200
    }])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-pivot");
    let aggregate = null;
    p.addEventListener("contour:aggregate", event => {
      aggregate = event.detail;
    });
    const select = p.querySelector(".c-pivot__aggregate");
    select.value = "avg";
    select.dispatchEvent(new Event("change", {
      bubbles: true
    }));
    await expect(p).toHaveAttribute("aggregate", "avg");
    await expect(aggregate).not.toBeNull();
    await expect(aggregate.aggregate).toBe("avg");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    rows: "North,South",
    columns: "A,B",
    values: "revenue",
    data: JSON.stringify([{
      row: "North",
      col: "A",
      value: 100
    }, {
      row: "South",
      col: "B",
      value: 200
    }])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-pivot");
    let filtered = null;
    p.addEventListener("contour:filter", event => {
      filtered = event.detail;
    });
    const input = p.querySelector(".c-pivot__filter");
    input.value = "north";
    input.dispatchEvent(new Event("input", {
      bubbles: true
    }));
    await expect(p).toHaveAttribute("filter", "north");
    await expect(filtered).not.toBeNull();
    await expect(filtered.query).toBe("north");
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{a as AggregateEvent,i as Default,o as FilterEvent,s as __namedExportsOrder,n as default};