import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{({expect:t,userEvent:n,waitFor:r}=__STORYBOOK_MODULE_TEST__),i={title:`Contour/Map/TimeSlider`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},value:{control:`text`},loop:{control:`boolean`}}},a=(e={})=>{let t=document.createElement(`contour-time-slider`);return t.setAttribute(`value`,e.value||`25`),e.label&&t.setAttribute(`label`,e.label),e.loop&&t.setAttribute(`loop`,``),t},o={args:{value:`25`},render:a,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-time-slider`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-time-slider/),await t(n).toHaveAttribute(`role`,`group`);let r=n.querySelector(`.c-time-slider__track`);await t(r).toHaveAttribute(`type`,`range`),await t(r.value).toBe(`25`),await t(n.querySelector(`.c-time-slider__time`)).toHaveTextContent(`25`)}},s={args:{value:`25`},render:a,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-time-slider`);n.setAttribute(`value`,`75`),await r(()=>t(n.querySelector(`.c-time-slider__track`).value).toBe(`75`)),await t(n.querySelector(`.c-time-slider__time`)).toHaveTextContent(`75`)}},c={args:{value:`0`},render:a,play:async({canvasElement:e})=>{let i=e.querySelector(`contour-time-slider`),a=0,o=0;i.addEventListener(`contour:play`,()=>{a+=1}),i.addEventListener(`contour:pause`,()=>{o+=1}),await n.click(i.querySelector(`.c-time-slider__play`)),await r(()=>t(i.hasAttribute(`is-playing`)).toBe(!0)),await t(i.querySelector(`.c-time-slider__play`)).toHaveAttribute(`data-state`,`pause`),await t(a).toBe(1),await n.click(i.querySelector(`.c-time-slider__play`)),await r(()=>t(i.hasAttribute(`is-playing`)).toBe(!1)),await t(i.querySelector(`.c-time-slider__play`)).toHaveAttribute(`data-state`,`play`),await t(o).toBe(1)}},l=[`Default`,`ValueReflects`,`PlayPause`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}}})))()}u();export{o as Default,c as PlayPause,s as ValueReflects,l as __namedExportsOrder,i as default};