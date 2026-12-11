import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-Bruwtiwj.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i,userEvent:a,waitFor:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Map/TimeSlider`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},value:{control:`text`},loop:{control:`boolean`}}},c=(e={})=>{let t=document.createElement(`contour-time-slider`);return t.setAttribute(`value`,e.value||`25`),e.label&&t.setAttribute(`label`,e.label),e.loop&&t.setAttribute(`loop`,``),t},l={args:{value:`25`},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-slider`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-time-slider/),await i(t).toHaveAttribute(`role`,`group`);let n=t.querySelector(`.c-time-slider__track`);await i(n).toHaveAttribute(`type`,`range`),await i(n.value).toBe(`25`),await i(t.querySelector(`.c-time-slider__time`)).toHaveTextContent(`25`)}},u={args:{value:`25`},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-slider`);t.setAttribute(`value`,`75`),await o(()=>i(t.querySelector(`.c-time-slider__track`).value).toBe(`75`)),await i(t.querySelector(`.c-time-slider__time`)).toHaveTextContent(`75`)}},d={args:{value:`0`},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-slider`),n=0,r=0;t.addEventListener(`contour:play`,()=>{n+=1}),t.addEventListener(`contour:pause`,()=>{r+=1}),await a.click(t.querySelector(`.c-time-slider__play`)),await o(()=>i(t.hasAttribute(`is-playing`)).toBe(!0)),await i(t.querySelector(`.c-time-slider__play`)).toHaveAttribute(`data-state`,`pause`),await i(n).toBe(1),await a.click(t.querySelector(`.c-time-slider__play`)),await o(()=>i(t.hasAttribute(`is-playing`)).toBe(!1)),await i(t.querySelector(`.c-time-slider__play`)).toHaveAttribute(`data-state`,`play`),await i(r).toBe(1)}},f=[`Default`,`ValueReflects`,`PlayPause`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { value: "25" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-time-slider");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-time-slider/);
    await expect(s).toHaveAttribute("role", "group");
    const track = s.querySelector(".c-time-slider__track");
    await expect(track).toHaveAttribute("type", "range");
    await expect(track.value).toBe("25");
    await expect(s.querySelector(".c-time-slider__time")).toHaveTextContent("25");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { value: "25" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-time-slider");
    s.setAttribute("value", "75");
    // The track is rebuilt on the attribute change, so re-query it.
    await waitFor(() => expect(s.querySelector(".c-time-slider__track").value).toBe("75"));
    await expect(s.querySelector(".c-time-slider__time")).toHaveTextContent("75");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { value: "0" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-time-slider");
    let played = 0;
    let paused = 0;
    s.addEventListener("contour:play", () => { played += 1; });
    s.addEventListener("contour:pause", () => { paused += 1; });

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
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{l as Default,d as PlayPause,u as ValueReflects,f as __namedExportsOrder,s as default};