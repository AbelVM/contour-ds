import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./navigation-CIMv49eg.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Navigation/Command`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{placeholder:{control:`text`},items:{control:`text`},recent:{control:`text`},empty:{control:`text`}}},a=JSON.stringify([{group:`Actions`,title:`Create new`,shortcut:`⌘N`},{group:`Actions`,title:`Open settings`,shortcut:`⌘,`},{title:`Search docs`}]),o=(e={})=>{let t=document.createElement(`contour-command`);return t.setAttribute(`items`,e.items||a),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.recent&&t.setAttribute(`recent`,e.recent),e.empty&&t.setAttribute(`empty`,e.empty),e.open!==!1&&t.setAttribute(`open`,``),t},s={args:{items:a,open:!0},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-command`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-command/);let r=t.querySelectorAll(`.c-command__item`);await n(r.length).toBeGreaterThan(0)}},c={args:{items:`[]`,empty:`No matches`,open:!0},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-command`);await n(t).toBeTruthy()}},l={args:{items:a,open:!0},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-command`),i=t.querySelector(`.c-command__field`);await n(i).toBeTruthy(),await n(i).toHaveAttribute(`aria-autocomplete`,`list`),await r.click(i),i.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowDown`,bubbles:!0})),i.dispatchEvent(new KeyboardEvent(`keydown`,{key:`End`,bubbles:!0}));let a=t.querySelectorAll(`.c-command__item`);await n(i).toHaveAttribute(`aria-activedescendant`,a[a.length-1].id);let o=new Promise(e=>t.addEventListener(`contour:select`,t=>e(t.detail),{once:!0}));i.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Enter`,bubbles:!0})),await n(await o).toEqual({index:2,label:`Search docs`})}},u=[`Default`,`EmptyResult`,`KeyboardNavigation`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    items: ITEMS,
    open: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const cmd = canvasElement.querySelector("contour-command");
    await expect(cmd).toBeTruthy();
    await expect(cmd).toHaveClass(/c-command/);
    const items = cmd.querySelectorAll(".c-command__item");
    await expect(items.length).toBeGreaterThan(0);
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    items: "[]",
    empty: "No matches",
    open: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const cmd = canvasElement.querySelector("contour-command");
    await expect(cmd).toBeTruthy();
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    items: ITEMS,
    open: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const cmd = canvasElement.querySelector("contour-command");
    // R24-38: the input is now .c-command__field inside the .c-command__input
    // wrapper (matching the palette structure).
    const input = cmd.querySelector(".c-command__field");
    await expect(input).toBeTruthy();
    await expect(input).toHaveAttribute("aria-autocomplete", "list");
    await userEvent.click(input);
    input.dispatchEvent(new KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: true
    }));
    input.dispatchEvent(new KeyboardEvent("keydown", {
      key: "End",
      bubbles: true
    }));
    const items = cmd.querySelectorAll(".c-command__item");
    await expect(input).toHaveAttribute("aria-activedescendant", items[items.length - 1].id);
    const selected = new Promise(resolve => cmd.addEventListener("contour:select", event => resolve(event.detail), {
      once: true
    }));
    input.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true
    }));
    await expect(await selected).toEqual({
      index: 2,
      label: "Search docs"
    });
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,c as EmptyResult,l as KeyboardNavigation,u as __namedExportsOrder,i as default};