import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-nQSNAT-5.js";var i,a,o,s,c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{n(),r(),t(),{expect:i,userEvent:a,waitFor:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Forms/Combobox`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},options:{control:`text`},placeholder:{control:`text`},value:{control:`text`},multiple:{control:`boolean`},empty:{control:`text`},loading:{control:`boolean`},error:{control:`text`}}},c=JSON.stringify([`Apple`,`Banana`,`Cherry`,`Date`,`Elderberry`]),l=(e={})=>{let t=document.createElement(`contour-combobox`);return t.setAttribute(`label`,e.label||`Fruit`),t.setAttribute(`options`,e.options||c),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.value&&t.setAttribute(`value`,e.value),e.multiple&&t.setAttribute(`multiple`,``),e.empty&&t.setAttribute(`empty`,e.empty),e.loading&&t.setAttribute(`loading`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},u=e=>Array.from(e.querySelectorAll(`.c-combobox__option`)),d={args:{label:`Fruit`,options:c,multiple:!0},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-combobox/);let n=t.querySelector(`.c-combobox__list`);await i(n).toBeTruthy(),await i(n).toHaveAttribute(`aria-multiselectable`,`true`);let r=t.querySelector(`.c-combobox__input`);await i(r).toHaveAttribute(`role`,`combobox`),await i(r).toHaveAttribute(`aria-controls`,n.id)}},f={args:{label:`Fruit`,options:c},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`),n=t.querySelector(`.c-combobox__input`),r=t.querySelector(`.c-combobox__list`);await a.click(n),await o(()=>i(r.hasAttribute(`hidden`)).toBe(!1)),await a.type(n,`ban`);let s=u(t).find(e=>e.textContent.includes(`Banana`)),c=u(t).find(e=>e.textContent.includes(`Apple`));await i(s.hidden).toBe(!1),await i(c.hidden).toBe(!0),await i(n).toHaveAttribute(`aria-expanded`,`true`)}},p={args:{label:`Fruit`,options:c},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`),n=t.querySelector(`.c-combobox__input`),r=null;t.addEventListener(`contour:select`,e=>{r=e.detail}),await a.click(n);let o=u(t).find(e=>e.textContent.includes(`Banana`));await a.click(o),await i(t).toHaveAttribute(`value`,`Banana`),await i(n.value).toBe(`Banana`),await i(t.querySelector(`.c-combobox__list`).hasAttribute(`hidden`)).toBe(!0),await i(r).not.toBeNull(),await i(r.value).toBe(`Banana`)}},m={args:{label:`Fruit`,options:c,value:`Banana`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`),n=t.querySelector(`.c-combobox__input`),r=t.querySelector(`.c-combobox__clear`);await i(r).toBeTruthy(),await i(n.value).toBe(`Banana`);let o=null;t.addEventListener(`contour:change`,e=>{o=e.detail}),await a.click(r),await i(t.hasAttribute(`value`)).toBe(!1),await i(t.querySelector(`.c-combobox__input`).value).toBe(``),await i(o).not.toBeNull(),await i(o.value).toBeNull()}},h={args:{label:`Fruit`,options:c,empty:`No fruit found`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`),n=t.querySelector(`.c-combobox__input`);await a.click(n),await a.type(n,`zzz`);let r=t.querySelector(`.c-combobox__list`);await i(r.hasAttribute(`hidden`)).toBe(!1),await i(u(t).every(e=>e.hidden)).toBe(!0)}},g=[`MultiSelect`,`Filtering`,`Selection`,`Clear`,`NoResults`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { label: "Fruit", options: OPTIONS, multiple: true },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-combobox");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-combobox/);
    const list = c.querySelector(".c-combobox__list");
    await expect(list).toBeTruthy();
    await expect(list).toHaveAttribute("aria-multiselectable", "true");
    // The field is a real combobox, not a text input with a list beside it.
    const input = c.querySelector(".c-combobox__input");
    await expect(input).toHaveAttribute("role", "combobox");
    await expect(input).toHaveAttribute("aria-controls", list.id);
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { label: "Fruit", options: OPTIONS },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    const list = c.querySelector(".c-combobox__list");

    await userEvent.click(input);
    await waitFor(() => expect(list.hasAttribute("hidden")).toBe(false));

    await userEvent.type(input, "ban");
    // Filtering hides non-matching options rather than rebuilding the list, so
    // the option nodes survive and only their \`hidden\` state changes.
    const banana = options(c).find((o) => o.textContent.includes("Banana"));
    const apple = options(c).find((o) => o.textContent.includes("Apple"));
    await expect(banana.hidden).toBe(false);
    await expect(apple.hidden).toBe(true);
    await expect(input).toHaveAttribute("aria-expanded", "true");
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { label: "Fruit", options: OPTIONS },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    let selected = null;
    c.addEventListener("contour:select", (event) => { selected = event.detail; });

    await userEvent.click(input);
    const banana = options(c).find((o) => o.textContent.includes("Banana"));
    await userEvent.click(banana);

    // The committed value is the option's value, the field shows its label, and
    // the list closes on commit.
    await expect(c).toHaveAttribute("value", "Banana");
    await expect(input.value).toBe("Banana");
    await expect(c.querySelector(".c-combobox__list").hasAttribute("hidden")).toBe(true);
    await expect(selected).not.toBeNull();
    await expect(selected.value).toBe("Banana");
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { label: "Fruit", options: OPTIONS, value: "Banana" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    const clear = c.querySelector(".c-combobox__clear");
    await expect(clear).toBeTruthy();
    await expect(input.value).toBe("Banana");

    let changed = null;
    c.addEventListener("contour:change", (event) => { changed = event.detail; });
    await userEvent.click(clear);

    // The input is rebuilt on the attribute change, so re-query it rather than
    // holding the pre-clear node.
    await expect(c.hasAttribute("value")).toBe(false);
    await expect(c.querySelector(".c-combobox__input").value).toBe("");
    await expect(changed).not.toBeNull();
    await expect(changed.value).toBeNull();
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { label: "Fruit", options: OPTIONS, empty: "No fruit found" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    await userEvent.click(input);
    await userEvent.type(input, "zzz");
    // A non-virtual list filters by hiding options; the list stays open so the
    // reader can correct the query, and every option is hidden.
    const list = c.querySelector(".c-combobox__list");
    await expect(list.hasAttribute("hidden")).toBe(false);
    await expect(options(c).every((o) => o.hidden)).toBe(true);
  },
}`,...h.parameters?.docs?.source}}}})))()}_();export{m as Clear,f as Filtering,d as MultiSelect,h as NoResults,p as Selection,g as __namedExportsOrder,s as default};