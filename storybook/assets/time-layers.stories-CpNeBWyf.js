import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-DeZwpkSr.js";var i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),r(),t(),{expect:i,userEvent:a,waitFor:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Map/TimeLayers`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`,block:`c-layer-panel`}},argTypes:{value:{control:`number`,description:`Current time on the slider axis (0–24).`}}},c=JSON.stringify([{name:`Always`,visible:!0},{name:`Morning`,visible:!0,"time-from":`6`,"time-to":`12`},{name:`Evening`,visible:!0,"time-from":`18`,"time-to":`23`}]),l=(e={})=>{let t=document.createElement(`div`);t.style.display=`grid`,t.style.gap=`var(--space-md)`;let n=document.createElement(`contour-layer-panel`);n.setAttribute(`label`,`Timed layers`),n.setAttribute(`items`,c);let r=document.createElement(`contour-time-slider`);return r.setAttribute(`label`,`Time of day`),r.setAttribute(`min`,`0`),r.setAttribute(`max`,`24`),r.setAttribute(`value`,String(e.value??8)),t.append(n,r),t},u=(e,t)=>[...e.querySelectorAll(`.c-layer-panel__item`)].find(e=>e.querySelector(`.c-layer-panel__name`)?.textContent===t),d={parameters:{a11y:{test:`todo`},issue:`SB-DISABLED-CONTRAST`,a11yTodo:{owner:`Contour maintainers`,rootCause:`out-of-range layer rows are intentionally muted; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)`,mitigation:`play asserts the time-window seam; in-range rows are gated by the error story in this file`,review:`2027-01-09`}},args:{value:8},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-panel`);await i(t).toHaveClass(/c-layer-panel/),await i(e.querySelector(`contour-time-slider`)).toHaveClass(/c-time-slider/),e.querySelector(`.c-time-slider__track`).dispatchEvent(new Event(`input`,{bubbles:!0})),await o(()=>i(u(e,`Evening`)).toHaveClass(/is-out-of-range/)),await i(u(e,`Morning`)).not.toHaveClass(/is-out-of-range/),await i(u(e,`Always`)).not.toHaveClass(/is-out-of-range/)}},f={parameters:{a11y:{test:`todo`},issue:`SB-DISABLED-CONTRAST`,a11yTodo:{owner:`Contour maintainers`,rootCause:`out-of-range layer rows are intentionally muted; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)`,mitigation:`play asserts the time-window seam; in-range rows are gated by the error story in this file`,review:`2027-01-09`}},args:{value:8},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-panel`),n=e.querySelector(`contour-time-slider`).querySelector(`.c-time-slider__track`);await i(n).toBeTruthy();let r=[];t.addEventListener(`contour:layer-time`,e=>r.push(e.detail)),n.dispatchEvent(new Event(`input`,{bubbles:!0})),await o(()=>i(u(e,`Evening`)).toHaveClass(/is-out-of-range/)),n.value=`20`,n.dispatchEvent(new Event(`input`,{bubbles:!0})),await o(()=>i(u(e,`Evening`)).not.toHaveClass(/is-out-of-range/)),await i(u(e,`Morning`)).toHaveClass(/is-out-of-range/),await i(u(e,`Morning`).querySelector(`.c-layer-panel__toggle`)).toHaveAttribute(`aria-disabled`,`true`),await i(r.some(e=>(e.key===`evening`||e.key===`Evening`)&&e.inRange===!0)).toBe(!0),await i(r.some(e=>(e.key===`morning`||e.key===`Morning`)&&e.inRange===!1)).toBe(!0)}},p={args:{value:5},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-slider`);await a.click(t.querySelector(`.c-time-slider__play`)),await o(()=>i(t.hasAttribute(`is-playing`)).toBe(!0)),await o(()=>i(Number(t.querySelector(`.c-time-slider__track`).value)).toBeGreaterThan(5)),await a.click(t.querySelector(`.c-time-slider__play`)),await o(()=>i(t.hasAttribute(`is-playing`)).toBe(!1))}},m=[`Default`,`ScrubMovesLayers`,`PlayAdvancesTime`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  parameters: {
    a11y: { test: "todo" },
    issue: "SB-DISABLED-CONTRAST",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "out-of-range layer rows are intentionally muted; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)",
      mitigation: "play asserts the time-window seam; in-range rows are gated by the error story in this file",
      review: "2027-01-09",
    },
  },
  args: { value: 8 },
  render,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-layer-panel");
    await expect(panel).toHaveClass(/c-layer-panel/);
    await expect(canvasElement.querySelector("contour-time-slider")).toHaveClass(/c-time-slider/);
    // The panel evaluates windows on \`contour:time-change\` (no initial pass),
    // so seed it with the slider's current value, as a consumer's first scrub
    // would. At 08:00 Morning (06–12) is in range; Evening (18–23) is not.
    const track = canvasElement.querySelector(".c-time-slider__track");
    track.dispatchEvent(new Event("input", { bubbles: true }));
    await waitFor(() => expect(rowFor(canvasElement, "Evening")).toHaveClass(/is-out-of-range/));
    await expect(rowFor(canvasElement, "Morning")).not.toHaveClass(/is-out-of-range/);
    await expect(rowFor(canvasElement, "Always")).not.toHaveClass(/is-out-of-range/);
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  parameters: {
    a11y: { test: "todo" },
    issue: "SB-DISABLED-CONTRAST",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "out-of-range layer rows are intentionally muted; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)",
      mitigation: "play asserts the time-window seam; in-range rows are gated by the error story in this file",
      review: "2027-01-09",
    },
  },
  args: { value: 8 },
  render,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-layer-panel");
    const slider = canvasElement.querySelector("contour-time-slider");
    const track = slider.querySelector(".c-time-slider__track");
    await expect(track).toBeTruthy();

    const timeEvents = [];
    panel.addEventListener("contour:layer-time", (event) => timeEvents.push(event.detail));

    // Seed at 08:00 first (the panel evaluates on time-change only), so both
    // transitions are observable when we scrub.
    track.dispatchEvent(new Event("input", { bubbles: true }));
    await waitFor(() => expect(rowFor(canvasElement, "Evening")).toHaveClass(/is-out-of-range/));

    // Scrub to 20:00 — Morning leaves its window, Evening enters its own.
    track.value = "20";
    track.dispatchEvent(new Event("input", { bubbles: true }));
    await waitFor(() => expect(rowFor(canvasElement, "Evening")).not.toHaveClass(/is-out-of-range/));
    await expect(rowFor(canvasElement, "Morning")).toHaveClass(/is-out-of-range/);
    await expect(rowFor(canvasElement, "Morning").querySelector(".c-layer-panel__toggle"))
      .toHaveAttribute("aria-disabled", "true");
    // \`key\` is the layer id (slug of the name), falling back to the name.
    await expect(timeEvents.some((d) => (d.key === "evening" || d.key === "Evening") && d.inRange === true)).toBe(true);
    await expect(timeEvents.some((d) => (d.key === "morning" || d.key === "Morning") && d.inRange === false)).toBe(true);
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { value: 5 },
  render,
  play: async ({ canvasElement }) => {
    const slider = canvasElement.querySelector("contour-time-slider");
    await userEvent.click(slider.querySelector(".c-time-slider__play"));
    await waitFor(() => expect(slider.hasAttribute("is-playing")).toBe(true));
    // Playback advances the track and re-evaluates the windows.
    await waitFor(() => expect(Number(slider.querySelector(".c-time-slider__track").value)).toBeGreaterThan(5));
    // Stop before the story ends so the timer cannot leak into the next one.
    await userEvent.click(slider.querySelector(".c-time-slider__play"));
    await waitFor(() => expect(slider.hasAttribute("is-playing")).toBe(false));
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{d as Default,p as PlayAdvancesTime,f as ScrubMovesLayers,m as __namedExportsOrder,s as default};