import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./data-D_T1Bw0E.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Data/Pivot`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{rows:{control:`text`},columns:{control:`text`},values:{control:`text`},data:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-pivot`);return e.rows&&t.setAttribute(`rows`,e.rows),e.columns&&t.setAttribute(`columns`,e.columns),e.values&&t.setAttribute(`values`,e.values),e.data&&t.setAttribute(`data`,e.data),t},a={args:{rows:`North,South`,columns:`A,B`,values:`revenue`,data:JSON.stringify([{row:`North`,col:`A`,value:100},{row:`North`,col:`B`,value:200},{row:`South`,col:`A`,value:150}])},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pivot`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-pivot/);let r=t.querySelector(`table`);await n(r).toHaveAttribute(`role`,`grid`),await n(r).toHaveAttribute(`aria-rowcount`,`3`),await n(r).toHaveAttribute(`aria-colcount`,`3`),await n(t.querySelector(`.c-pivot__filter`)).toBeTruthy();let i=t.querySelector(`.c-pivot__aggregate`);await n(i).toBeTruthy(),await n(i.querySelectorAll(`option`).length).toBe(5)}},o={args:{rows:`North,South`,columns:`A,B`,values:`revenue`,data:JSON.stringify([{row:`North`,col:`A`,value:100},{row:`North`,col:`B`,value:200}])},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pivot`),r=null;t.addEventListener(`contour:aggregate`,e=>{r=e.detail});let i=t.querySelector(`.c-pivot__aggregate`);i.value=`avg`,i.dispatchEvent(new Event(`change`,{bubbles:!0})),await n(t).toHaveAttribute(`aggregate`,`avg`),await n(r).not.toBeNull(),await n(r.aggregate).toBe(`avg`)}},s={args:{rows:`North,South`,columns:`A,B`,values:`revenue`,data:JSON.stringify([{row:`North`,col:`A`,value:100},{row:`South`,col:`B`,value:200}])},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pivot`),r=null;t.addEventListener(`contour:filter`,e=>{r=e.detail});let i=t.querySelector(`.c-pivot__filter`);i.value=`north`,i.dispatchEvent(new Event(`input`,{bubbles:!0})),await n(t).toHaveAttribute(`filter`,`north`),await n(r).not.toBeNull(),await n(r.query).toBe(`north`)}},c=[`Default`,`AggregateEvent`,`FilterEvent`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}}})))()}l();export{o as AggregateEvent,a as Default,s as FilterEvent,c as __namedExportsOrder,r as default};