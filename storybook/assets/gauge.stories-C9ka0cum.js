import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./data-yj26Xc6P.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Data/Gauge`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{value:{control:`number`},max:{control:`number`}}},i=(e={})=>{let t=document.createElement(`contour-gauge`);return t.setAttribute(`value`,e.value==null?`72`:String(e.value)),t.setAttribute(`max`,e.max==null?`100`:String(e.max)),t.setAttribute(`heading`,e.heading||`CPU`),e.thresholds&&t.setAttribute(`thresholds`,e.thresholds),e.unit&&t.setAttribute(`unit`,e.unit),t},a={args:{value:`72`,max:`100`,heading:`CPU`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-gauge`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-gauge/);let r=t.querySelector(`.c-gauge__dial`);await n(r).toBeTruthy(),await n(r.querySelector(`.c-gauge__track`)).toBeTruthy(),await n(t.querySelector(`.c-gauge__value`)).toHaveTextContent(`72`),await n(t.querySelector(`.c-gauge__title`)).toHaveTextContent(`CPU`)}},o={args:{value:`85`,heading:`Queue depth`,thresholds:JSON.stringify([{value:0,label:`ok`},{value:70,label:`warn`},{value:90,label:`crit`}])},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-gauge`),r=t.querySelector(`.c-gauge__band`);await n(r).toBeTruthy(),await n(r).toHaveTextContent(`warn`),await n(t.querySelectorAll(`.c-gauge__dial path`).length).toBeGreaterThan(1)}},s={args:{value:`150`,max:`100`,heading:`Saturation`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-gauge`);await n(t.querySelector(`.c-gauge__value`)).toHaveTextContent(`150`);let r=t.querySelector(`.c-gauge__dial path`);await n(r).toBeTruthy(),await n(await r.getAttribute(`d`)).not.toContain(`NaN`)}},c={render:()=>{let e=document.createElement(`contour-gauge`);return e.setAttribute(`heading`,`Coverage`),e.setAttribute(`no-data-message`,`No readings in view`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-gauge`);await n(t.querySelector(`.c-gauge__empty`)).toHaveTextContent(`No readings in view`),await n(t.querySelector(`.c-gauge__dial`)).toBeNull(),await n(t.querySelector(`.c-gauge__title`)).toHaveTextContent(`Coverage`)}},l={args:{value:`72`,heading:`Throughput`,unit:`req/s`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-gauge`);await n(t.textContent).toContain(`req/s`)}},u=[`Default`,`ThresholdsSelectABand`,`OutOfRangeClamps`,`EmptyStateSaysSo`,`UnitIsPublished`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    value: "72",
    max: "100",
    heading: "CPU"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-gauge");
    await expect(g).toBeTruthy();
    await expect(g).toHaveClass(/c-gauge/);

    // The dial is the component: a gauge that renders its heading but no arc
    // is a label, not a gauge.
    const dial = g.querySelector(".c-gauge__dial");
    await expect(dial).toBeTruthy();
    await expect(dial.querySelector(".c-gauge__track")).toBeTruthy();

    // 72 of 100 is 72%, and the value has to be readable as text — the arc
    // alone carries no number for a screen reader.
    await expect(g.querySelector(".c-gauge__value")).toHaveTextContent("72");
    await expect(g.querySelector(".c-gauge__title")).toHaveTextContent("CPU");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    value: "85",
    heading: "Queue depth",
    thresholds: JSON.stringify([{
      value: 0,
      label: "ok"
    }, {
      value: 70,
      label: "warn"
    }, {
      value: 90,
      label: "crit"
    }])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-gauge");
    // 85 falls in the 70..90 band, so the warn band is the selected one.
    // The band element carries the threshold's own label as text; the class is
    // always \`c-gauge__band\`, so the label is the only thing that distinguishes
    // one band from another.
    const band = g.querySelector(".c-gauge__band");
    await expect(band).toBeTruthy();
    await expect(band).toHaveTextContent("warn");
    // The zones are drawn as arcs along the track, not stacked on top of it.
    await expect(g.querySelectorAll(".c-gauge__dial path").length).toBeGreaterThan(1);
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    value: "150",
    max: "100",
    heading: "Saturation"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-gauge");
    // The readout is the reading, not a clamped percentage — 150 of 100 is the
    // truth and hiding it would be worse than showing it. What must not happen
    // is a NaN arc, which is what an unclamped ratio produces.
    await expect(g.querySelector(".c-gauge__value")).toHaveTextContent("150");
    const arc = g.querySelector(".c-gauge__dial path");
    await expect(arc).toBeTruthy();
    await expect(await arc.getAttribute("d")).not.toContain("NaN");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const g = document.createElement("contour-gauge");
    g.setAttribute("heading", "Coverage");
    g.setAttribute("no-data-message", "No readings in view");
    return g;
  },
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-gauge");
    // No value is a state with words, not a dial drawn at zero.
    await expect(g.querySelector(".c-gauge__empty")).toHaveTextContent("No readings in view");
    await expect(g.querySelector(".c-gauge__dial")).toBeNull();
    await expect(g.querySelector(".c-gauge__title")).toHaveTextContent("Coverage");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    value: "72",
    heading: "Throughput",
    unit: "req/s"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const g = canvasElement.querySelector("contour-gauge");
    // The unit has to reach the readout; a bare number with no unit is
    // ambiguous in a dashboard of mixed measures.
    await expect(g.textContent).toContain("req/s");
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{a as Default,c as EmptyStateSaysSo,s as OutOfRangeClamps,o as ThresholdsSelectABand,l as UnitIsPublished,u as __namedExportsOrder,r as default};