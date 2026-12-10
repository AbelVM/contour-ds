import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./navigation-CZNrp--j.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Navigation/Command`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{placeholder:{control:`text`},items:{control:`text`},recent:{control:`text`},empty:{control:`text`}}},s=JSON.stringify([{group:`Actions`,title:`Create new`,shortcut:`⌘N`},{group:`Actions`,title:`Open settings`,shortcut:`⌘,`},{title:`Search docs`}]),c=(e={})=>{let t=document.createElement(`contour-command`);return t.setAttribute(`items`,e.items||s),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.recent&&t.setAttribute(`recent`,e.recent),e.empty&&t.setAttribute(`empty`,e.empty),e.open!==!1&&t.setAttribute(`open`,``),t},l={args:{items:s,open:!0},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-command`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-command/);let n=t.querySelectorAll(`.c-command__item`);await i(n.length).toBeGreaterThan(0)}},u={args:{items:`[]`,empty:`No matches`,open:!0},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-command`);await i(t).toBeTruthy()}},d={args:{items:s,open:!0},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-command`),n=t.querySelector(`.c-command__field`);await i(n).toBeTruthy(),await i(n).toHaveAttribute(`aria-autocomplete`,`list`),await a.click(n),n.value=`settings`,n.dispatchEvent(new Event(`input`,{bubbles:!0})),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e)));let r=t.querySelector(`.c-command__item:not([hidden])`);await i(r).toBeTruthy(),await i(r).toHaveAttribute(`aria-selected`,`true`),await i(n).toHaveAttribute(`aria-activedescendant`,r.id),n.value=``,n.dispatchEvent(new Event(`input`,{bubbles:!0})),n.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowDown`,bubbles:!0})),n.dispatchEvent(new KeyboardEvent(`keydown`,{key:`End`,bubbles:!0}));let o=t.querySelectorAll(`.c-command__item`);await i(n).toHaveAttribute(`aria-activedescendant`,o[o.length-1].id);let s=new Promise(e=>t.addEventListener(`contour:select`,t=>e(t.detail),{once:!0}));n.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Enter`,bubbles:!0})),await i(await s).toEqual({index:2,label:`Search docs`}),await i(t).not.toHaveAttribute(`open`)}},f=[`Default`,`EmptyResult`,`KeyboardNavigation`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { items: ITEMS, open: true },
  render,
  play: async ({ canvasElement }) => {
    const cmd = canvasElement.querySelector("contour-command");
    await expect(cmd).toBeTruthy();
    await expect(cmd).toHaveClass(/c-command/);
    const items = cmd.querySelectorAll(".c-command__item");
    await expect(items.length).toBeGreaterThan(0);
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { items: "[]", empty: "No matches", open: true },
  render,
  play: async ({ canvasElement }) => {
    const cmd = canvasElement.querySelector("contour-command");
    await expect(cmd).toBeTruthy();
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { items: ITEMS, open: true },
  render,
  play: async ({ canvasElement }) => {
    const cmd = canvasElement.querySelector("contour-command");
    // R24-38: the input is now .c-command__field inside the .c-command__input
    // wrapper (matching the palette structure).
    const input = cmd.querySelector(".c-command__field");
    await expect(input).toBeTruthy();
    await expect(input).toHaveAttribute("aria-autocomplete", "list");
    await userEvent.click(input);
    // NAV-23: typing highlights the first result so it is immediately actionable.
    input.value = "settings";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const first = cmd.querySelector(".c-command__item:not([hidden])");
    await expect(first).toBeTruthy();
    await expect(first).toHaveAttribute("aria-selected", "true");
    await expect(input).toHaveAttribute("aria-activedescendant", first.id);
    // Clear, then walk to the last item.
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    const items = cmd.querySelectorAll(".c-command__item");
    await expect(input).toHaveAttribute("aria-activedescendant", items[items.length - 1].id);
    const selected = new Promise((resolve) => cmd.addEventListener("contour:select", (event) => resolve(event.detail), { once: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await expect(await selected).toEqual({ index: 2, label: "Search docs" });
    // NAV-23: selecting a result closes the palette.
    await expect(cmd).not.toHaveAttribute("open");
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{l as Default,u as EmptyResult,d as KeyboardNavigation,f as __namedExportsOrder,o as default};