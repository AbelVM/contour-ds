import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-Bruwtiwj.js";var i,a,o,s;function c(){return(c=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Map/TemporalDeck`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o={render:()=>{let e=document.createElement(`contour-temporal-deck`);e.setAttribute(`label`,`Playback time`),e.setAttribute(`min`,`0`),e.setAttribute(`max`,`100`),e.setAttribute(`value`,`20`),e.setAttribute(`step`,`5`);let t=document.createElement(`contour-time-slider`);e.appendChild(t);let n=document.createElement(`span`);return n.setAttribute(`slot`,`status`),n.textContent=`All layers in range`,e.appendChild(n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-temporal-deck`);await i(t).toHaveClass(/c-temporal-deck/);let n=t.querySelector(`contour-time-slider`);await i(n).toBeTruthy(),await i(t.querySelector(`.c-temporal-deck__readout`).textContent).toContain(`20`),t.querySelector(`.c-temporal-deck__next`).click(),await i(n.getAttribute(`value`)).toBe(`25`),await i(t.getAttribute(`value`)).toBe(`25`),t.querySelector(`.c-temporal-deck__prev`).click(),await i(n.getAttribute(`value`)).toBe(`20`),t.querySelector(`.c-temporal-deck__play`).click(),await i(n.hasAttribute(`is-playing`)).toBe(!0),t.querySelector(`.c-temporal-deck__play`).click(),await i(n.hasAttribute(`is-playing`)).toBe(!1)}},s=[`Default`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => {
    const deck = document.createElement("contour-temporal-deck");
    deck.setAttribute("label", "Playback time");
    deck.setAttribute("min", "0");
    deck.setAttribute("max", "100");
    deck.setAttribute("value", "20");
    deck.setAttribute("step", "5");
    const slider = document.createElement("contour-time-slider");
    deck.appendChild(slider);
    const status = document.createElement("span");
    status.setAttribute("slot", "status");
    status.textContent = "All layers in range";
    deck.appendChild(status);
    return deck;
  },
  play: async ({ canvasElement }) => {
    const deck = canvasElement.querySelector("contour-temporal-deck");
    await expect(deck).toHaveClass(/c-temporal-deck/);
    const slider = deck.querySelector("contour-time-slider");
    await expect(slider).toBeTruthy();
    await expect(deck.querySelector(".c-temporal-deck__readout").textContent).toContain("20");
    deck.querySelector(".c-temporal-deck__next").click();
    await expect(slider.getAttribute("value")).toBe("25");
    await expect(deck.getAttribute("value")).toBe("25");
    deck.querySelector(".c-temporal-deck__prev").click();
    await expect(slider.getAttribute("value")).toBe("20");
    deck.querySelector(".c-temporal-deck__play").click();
    await expect(slider.hasAttribute("is-playing")).toBe(true);
    deck.querySelector(".c-temporal-deck__play").click();
    await expect(slider.hasAttribute("is-playing")).toBe(false);
  },
}`,...o.parameters?.docs?.source}}}})))()}c();export{o as Default,s as __namedExportsOrder,a as default};