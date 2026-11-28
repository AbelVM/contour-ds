import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./map-DdpwZ-x0.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n,userEvent:r,waitFor:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Map/TimeSlider`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},value:{control:`text`},loop:{control:`boolean`}}},o=(e={})=>{let t=document.createElement(`contour-time-slider`);return t.setAttribute(`value`,e.value||`25`),e.label&&t.setAttribute(`label`,e.label),e.loop&&t.setAttribute(`loop`,``),t},s={args:{value:`25`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-slider`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-time-slider/),await n(t).toHaveAttribute(`role`,`group`);let r=t.querySelector(`.c-time-slider__track`);await n(r).toHaveAttribute(`type`,`range`),await n(r.value).toBe(`25`),await n(t.querySelector(`.c-time-slider__time`)).toHaveTextContent(`25`)}},c={args:{value:`25`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-slider`);t.setAttribute(`value`,`75`),await i(()=>n(t.querySelector(`.c-time-slider__track`).value).toBe(`75`)),await n(t.querySelector(`.c-time-slider__time`)).toHaveTextContent(`75`)}},l={args:{value:`0`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-slider`),a=0,o=0;t.addEventListener(`contour:play`,()=>{a+=1}),t.addEventListener(`contour:pause`,()=>{o+=1}),await r.click(t.querySelector(`.c-time-slider__play`)),await i(()=>n(t.hasAttribute(`is-playing`)).toBe(!0)),await n(t.querySelector(`.c-time-slider__play`)).toHaveAttribute(`data-state`,`pause`),await n(a).toBe(1),await r.click(t.querySelector(`.c-time-slider__play`)),await i(()=>n(t.hasAttribute(`is-playing`)).toBe(!1)),await n(t.querySelector(`.c-time-slider__play`)).toHaveAttribute(`data-state`,`play`),await n(o).toBe(1)}},u=[`Default`,`ValueReflects`,`PlayPause`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    value: "25"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-time-slider");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-time-slider/);
    await expect(s).toHaveAttribute("role", "group");
    const track = s.querySelector(".c-time-slider__track");
    await expect(track).toHaveAttribute("type", "range");
    await expect(track.value).toBe("25");
    await expect(s.querySelector(".c-time-slider__time")).toHaveTextContent("25");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    value: "25"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-time-slider");
    s.setAttribute("value", "75");
    // The track is rebuilt on the attribute change, so re-query it.
    await waitFor(() => expect(s.querySelector(".c-time-slider__track").value).toBe("75"));
    await expect(s.querySelector(".c-time-slider__time")).toHaveTextContent("75");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    value: "0"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-time-slider");
    let played = 0;
    let paused = 0;
    s.addEventListener("contour:play", () => {
      played += 1;
    });
    s.addEventListener("contour:pause", () => {
      paused += 1;
    });
    await userEvent.click(s.querySelector(".c-time-slider__play"));
    await waitFor(() => expect(s.hasAttribute("is-playing")).toBe(true));
    // The play button is rebuilt with the state, so re-query it.
    await expect(s.querySelector(".c-time-slider__play")).toHaveAttribute("data-state", "pause");
    await expect(played).toBe(1);

    // Stop the timer before the story ends so it cannot leak into the next one.
    await userEvent.click(s.querySelector(".c-time-slider__play"));
    await waitFor(() => expect(s.hasAttribute("is-playing")).toBe(false));
    await expect(s.querySelector(".c-time-slider__play")).toHaveAttribute("data-state", "play");
    await expect(paused).toBe(1);
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,l as PlayPause,c as ValueReflects,u as __namedExportsOrder,a as default};