import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{({expect:t}=__STORYBOOK_MODULE_TEST__),n={title:`Contour/Data/Gauge`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{value:{control:`number`},max:{control:`number`}}},r=(e={})=>{let t=document.createElement(`contour-gauge`);return t.setAttribute(`value`,e.value==null?`72`:String(e.value)),t.setAttribute(`max`,e.max==null?`100`:String(e.max)),t.setAttribute(`heading`,e.heading||`CPU`),e.thresholds&&t.setAttribute(`thresholds`,e.thresholds),e.unit&&t.setAttribute(`unit`,e.unit),t},i={args:{value:`72`,max:`100`,heading:`CPU`},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-gauge`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-gauge/);let r=n.querySelector(`.c-gauge__dial`);await t(r).toBeTruthy(),await t(r.querySelector(`.c-gauge__track`)).toBeTruthy(),await t(n.querySelector(`.c-gauge__value`)).toHaveTextContent(`72`),await t(n.querySelector(`.c-gauge__title`)).toHaveTextContent(`CPU`)}},a={args:{value:`85`,heading:`Queue depth`,thresholds:JSON.stringify([{value:0,label:`ok`},{value:70,label:`warn`},{value:90,label:`crit`}])},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-gauge`),r=n.querySelector(`.c-gauge__band`);await t(r).toBeTruthy(),await t(r).toHaveTextContent(`warn`),await t(n.querySelectorAll(`.c-gauge__dial path`).length).toBeGreaterThan(1)}},o={args:{value:`150`,max:`100`,heading:`Saturation`},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-gauge`);await t(n.querySelector(`.c-gauge__value`)).toHaveTextContent(`150`);let r=n.querySelector(`.c-gauge__dial path`);await t(r).toBeTruthy(),await t(await r.getAttribute(`d`)).not.toContain(`NaN`)}},s={render:()=>{let e=document.createElement(`contour-gauge`);return e.setAttribute(`heading`,`Coverage`),e.setAttribute(`no-data-message`,`No readings in view`),e},play:async({canvasElement:e})=>{let n=e.querySelector(`contour-gauge`);await t(n.querySelector(`.c-gauge__empty`)).toHaveTextContent(`No readings in view`),await t(n.querySelector(`.c-gauge__dial`)).toBeNull(),await t(n.querySelector(`.c-gauge__title`)).toHaveTextContent(`Coverage`)}},c={args:{value:`72`,heading:`Throughput`,unit:`req/s`},render:r,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-gauge`);await t(n.textContent).toContain(`req/s`)}},l=[`Default`,`ThresholdsSelectABand`,`OutOfRangeClamps`,`EmptyStateSaysSo`,`UnitIsPublished`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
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
}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}}})))()}u();export{i as Default,s as EmptyStateSaysSo,o as OutOfRangeClamps,a as ThresholdsSelectABand,c as UnitIsPublished,l as __namedExportsOrder,n as default};