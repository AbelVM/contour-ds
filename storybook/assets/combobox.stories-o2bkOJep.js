import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{({expect:t,userEvent:n,waitFor:r}=__STORYBOOK_MODULE_TEST__),i={title:`Contour/Forms/Combobox`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},options:{control:`text`},placeholder:{control:`text`},value:{control:`text`},multiple:{control:`boolean`},empty:{control:`text`},loading:{control:`boolean`},error:{control:`text`}}},a=JSON.stringify([`Apple`,`Banana`,`Cherry`,`Date`,`Elderberry`]),o=(e={})=>{let t=document.createElement(`contour-combobox`);return t.setAttribute(`label`,e.label||`Fruit`),t.setAttribute(`options`,e.options||a),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.value&&t.setAttribute(`value`,e.value),e.multiple&&t.setAttribute(`multiple`,``),e.empty&&t.setAttribute(`empty`,e.empty),e.loading&&t.setAttribute(`loading`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},s=e=>Array.from(e.querySelectorAll(`.c-combobox__option`)),c={args:{label:`Fruit`,options:a,multiple:!0},render:o,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-combobox`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-combobox/);let r=n.querySelector(`.c-combobox__list`);await t(r).toBeTruthy(),await t(r).toHaveAttribute(`aria-multiselectable`,`true`);let i=n.querySelector(`.c-combobox__input`);await t(i).toHaveAttribute(`role`,`combobox`),await t(i).toHaveAttribute(`aria-controls`,r.id)}},l={args:{label:`Fruit`,options:a},render:o,play:async({canvasElement:e})=>{let i=e.querySelector(`contour-combobox`),a=i.querySelector(`.c-combobox__input`),o=i.querySelector(`.c-combobox__list`);await n.click(a),await r(()=>t(o.hasAttribute(`hidden`)).toBe(!1)),await n.type(a,`ban`);let c=s(i).find(e=>e.textContent.includes(`Banana`)),l=s(i).find(e=>e.textContent.includes(`Apple`));await t(c.hidden).toBe(!1),await t(l.hidden).toBe(!0),await t(a).toHaveAttribute(`aria-expanded`,`true`)}},u={args:{label:`Fruit`,options:a},render:o,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-combobox`),i=r.querySelector(`.c-combobox__input`),a=null;r.addEventListener(`contour:select`,e=>{a=e.detail}),await n.click(i);let o=s(r).find(e=>e.textContent.includes(`Banana`));await n.click(o),await t(r).toHaveAttribute(`value`,`Banana`),await t(i.value).toBe(`Banana`),await t(r.querySelector(`.c-combobox__list`).hasAttribute(`hidden`)).toBe(!0),await t(a).not.toBeNull(),await t(a.value).toBe(`Banana`)}},d={args:{label:`Fruit`,options:a,value:`Banana`},render:o,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-combobox`),i=r.querySelector(`.c-combobox__input`),a=r.querySelector(`.c-combobox__clear`);await t(a).toBeTruthy(),await t(i.value).toBe(`Banana`);let o=null;r.addEventListener(`contour:change`,e=>{o=e.detail}),await n.click(a),await t(r.hasAttribute(`value`)).toBe(!1),await t(r.querySelector(`.c-combobox__input`).value).toBe(``),await t(o).not.toBeNull(),await t(o.value).toBeNull()}},f={args:{label:`Fruit`,options:a,empty:`No fruit found`},render:o,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-combobox`),i=r.querySelector(`.c-combobox__input`);await n.click(i),await n.type(i,`zzz`);let a=r.querySelector(`.c-combobox__list`);await t(a.hasAttribute(`hidden`)).toBe(!1),await t(s(r).every(e=>e.hidden)).toBe(!0)}},p=[`MultiSelect`,`Filtering`,`Selection`,`Clear`,`NoResults`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Fruit",
    options: OPTIONS,
    multiple: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Fruit",
    options: OPTIONS
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    const list = c.querySelector(".c-combobox__list");
    await userEvent.click(input);
    await waitFor(() => expect(list.hasAttribute("hidden")).toBe(false));
    await userEvent.type(input, "ban");
    // Filtering hides non-matching options rather than rebuilding the list, so
    // the option nodes survive and only their \`hidden\` state changes.
    const banana = options(c).find(o => o.textContent.includes("Banana"));
    const apple = options(c).find(o => o.textContent.includes("Apple"));
    await expect(banana.hidden).toBe(false);
    await expect(apple.hidden).toBe(true);
    await expect(input).toHaveAttribute("aria-expanded", "true");
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Fruit",
    options: OPTIONS
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    let selected = null;
    c.addEventListener("contour:select", event => {
      selected = event.detail;
    });
    await userEvent.click(input);
    const banana = options(c).find(o => o.textContent.includes("Banana"));
    await userEvent.click(banana);

    // The committed value is the option's value, the field shows its label, and
    // the list closes on commit.
    await expect(c).toHaveAttribute("value", "Banana");
    await expect(input.value).toBe("Banana");
    await expect(c.querySelector(".c-combobox__list").hasAttribute("hidden")).toBe(true);
    await expect(selected).not.toBeNull();
    await expect(selected.value).toBe("Banana");
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Fruit",
    options: OPTIONS,
    value: "Banana"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    const clear = c.querySelector(".c-combobox__clear");
    await expect(clear).toBeTruthy();
    await expect(input.value).toBe("Banana");
    let changed = null;
    c.addEventListener("contour:change", event => {
      changed = event.detail;
    });
    await userEvent.click(clear);

    // The input is rebuilt on the attribute change, so re-query it rather than
    // holding the pre-clear node.
    await expect(c.hasAttribute("value")).toBe(false);
    await expect(c.querySelector(".c-combobox__input").value).toBe("");
    await expect(changed).not.toBeNull();
    await expect(changed.value).toBeNull();
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Fruit",
    options: OPTIONS,
    empty: "No fruit found"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    await userEvent.click(input);
    await userEvent.type(input, "zzz");
    // A non-virtual list filters by hiding options; the list stays open so the
    // reader can correct the query, and every option is hidden.
    const list = c.querySelector(".c-combobox__list");
    await expect(list.hasAttribute("hidden")).toBe(false);
    await expect(options(c).every(o => o.hidden)).toBe(true);
  }
}`,...f.parameters?.docs?.source}}}})))()}m();export{d as Clear,l as Filtering,c as MultiSelect,f as NoResults,u as Selection,p as __namedExportsOrder,i as default};