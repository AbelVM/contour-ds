import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./forms-CKN8zaIF.js";var n,r,i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{t(),{expect:n,userEvent:r,waitFor:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Forms/Combobox`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},options:{control:`text`},placeholder:{control:`text`},value:{control:`text`},multiple:{control:`boolean`},empty:{control:`text`},loading:{control:`boolean`},error:{control:`text`}}},o=JSON.stringify([`Apple`,`Banana`,`Cherry`,`Date`,`Elderberry`]),s=(e={})=>{let t=document.createElement(`contour-combobox`);return t.setAttribute(`label`,e.label||`Fruit`),t.setAttribute(`options`,e.options||o),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.value&&t.setAttribute(`value`,e.value),e.multiple&&t.setAttribute(`multiple`,``),e.empty&&t.setAttribute(`empty`,e.empty),e.loading&&t.setAttribute(`loading`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},c=e=>Array.from(e.querySelectorAll(`.c-combobox__option`)),l={args:{label:`Fruit`,options:o,multiple:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-combobox/);let r=t.querySelector(`.c-combobox__list`);await n(r).toBeTruthy(),await n(r).toHaveAttribute(`aria-multiselectable`,`true`);let i=t.querySelector(`.c-combobox__input`);await n(i).toHaveAttribute(`role`,`combobox`),await n(i).toHaveAttribute(`aria-controls`,r.id)}},u={args:{label:`Fruit`,options:o},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`),a=t.querySelector(`.c-combobox__input`),o=t.querySelector(`.c-combobox__list`);await r.click(a),await i(()=>n(o.hasAttribute(`hidden`)).toBe(!1)),await r.type(a,`ban`);let s=c(t).find(e=>e.textContent.includes(`Banana`)),l=c(t).find(e=>e.textContent.includes(`Apple`));await n(s.hidden).toBe(!1),await n(l.hidden).toBe(!0),await n(a).toHaveAttribute(`aria-expanded`,`true`)}},d={args:{label:`Fruit`,options:o},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`),i=t.querySelector(`.c-combobox__input`),a=null;t.addEventListener(`contour:select`,e=>{a=e.detail}),await r.click(i);let o=c(t).find(e=>e.textContent.includes(`Banana`));await r.click(o),await n(t).toHaveAttribute(`value`,`Banana`),await n(i.value).toBe(`Banana`),await n(t.querySelector(`.c-combobox__list`).hasAttribute(`hidden`)).toBe(!0),await n(a).not.toBeNull(),await n(a.value).toBe(`Banana`)}},f={args:{label:`Fruit`,options:o,value:`Banana`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`),i=t.querySelector(`.c-combobox__input`),a=t.querySelector(`.c-combobox__clear`);await n(a).toBeTruthy(),await n(i.value).toBe(`Banana`);let o=null;t.addEventListener(`contour:change`,e=>{o=e.detail}),await r.click(a),await n(t.hasAttribute(`value`)).toBe(!1),await n(t.querySelector(`.c-combobox__input`).value).toBe(``),await n(o).not.toBeNull(),await n(o.value).toBeNull()}},p={args:{label:`Fruit`,options:o,empty:`No fruit found`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`),i=t.querySelector(`.c-combobox__input`);await r.click(i),await r.type(i,`zzz`);let a=t.querySelector(`.c-combobox__list`);await n(a.hasAttribute(`hidden`)).toBe(!1),await n(c(t).every(e=>e.hidden)).toBe(!0)}},m=[`MultiSelect`,`Filtering`,`Selection`,`Clear`,`NoResults`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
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
}`,...p.parameters?.docs?.source}}}})))()}h();export{f as Clear,u as Filtering,l as MultiSelect,p as NoResults,d as Selection,m as __namedExportsOrder,a as default};