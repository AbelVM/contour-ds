import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-ChG0DARx.js";var n,r,i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Forms/TagsInput`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{value:{control:`text`},placeholder:{control:`text`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},a=(e={})=>{let t=document.createElement(`contour-tags-input`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Tags`),e.value&&t.setAttribute(`value`,e.value),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},o=e=>Array.from(e.querySelectorAll(`.c-tags-input__tag`)).map(e=>e.childNodes[0].textContent),s={args:{label:`Tags`,value:JSON.stringify([`Route A`,`Route B`])},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-tags-input/),await n(t.querySelectorAll(`.c-tag`).length).toBe(2),await n(o(t)).toEqual([`Route A`,`Route B`])}},c={args:{label:`Tags`,value:JSON.stringify([`Route A`])},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`),i=t.querySelector(`.c-tags-input__input`),a=null;t.addEventListener(`contour:add`,e=>{a=e.detail}),await r.type(i,`Route B{Enter}`),await n(o(t)).toEqual([`Route A`,`Route B`]),await n(a).not.toBeNull(),await n(a.value).toBe(`Route B`)}},l={args:{label:`Tags`,value:JSON.stringify([`Route A`,`Route B`])},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`),i=t.querySelector(`.c-tags-input__remove[data-value="Route A"]`),a=null;t.addEventListener(`contour:remove`,e=>{a=e.detail}),await r.click(i),await n(o(t)).toEqual([`Route B`]),await n(a).not.toBeNull(),await n(a.value).toBe(`Route A`)}},u={args:{label:`Tags`,placeholder:`Add tag`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-tags-input/),await n(t.querySelectorAll(`.c-tags-input__tag`).length).toBe(0),await n(t.querySelector(`.c-tags-input__input`)).toHaveAttribute(`placeholder`,`Add tag`)}},d={args:{label:`Tags`,value:JSON.stringify([`A`,`B`,`C`])},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`);await n(t).toBeTruthy(),await n(t.querySelectorAll(`.c-tag`).length).toBe(3)}},f=[`Default`,`AddTag`,`RemoveTag`,`Empty`,`WithMax`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Tags",
    value: JSON.stringify(["Route A", "Route B"])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tags-input/);
    await expect(t.querySelectorAll(".c-tag").length).toBe(2);
    await expect(tags(t)).toEqual(["Route A", "Route B"]);
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Tags",
    value: JSON.stringify(["Route A"])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    const input = t.querySelector(".c-tags-input__input");
    let added = null;
    t.addEventListener("contour:add", event => {
      added = event.detail;
    });
    await userEvent.type(input, "Route B{Enter}");
    // Enter commits the typed segment into the value and reports it.
    await expect(tags(t)).toEqual(["Route A", "Route B"]);
    await expect(added).not.toBeNull();
    await expect(added.value).toBe("Route B");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Tags",
    value: JSON.stringify(["Route A", "Route B"])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    const remove = t.querySelector('.c-tags-input__remove[data-value="Route A"]');
    let removed = null;
    t.addEventListener("contour:remove", event => {
      removed = event.detail;
    });
    await userEvent.click(remove);
    await expect(tags(t)).toEqual(["Route B"]);
    await expect(removed).not.toBeNull();
    await expect(removed.value).toBe("Route A");
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Tags",
    placeholder: "Add tag"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tags-input/);
    await expect(t.querySelectorAll(".c-tags-input__tag").length).toBe(0);
    await expect(t.querySelector(".c-tags-input__input")).toHaveAttribute("placeholder", "Add tag");
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Tags",
    value: JSON.stringify(["A", "B", "C"])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    await expect(t).toBeTruthy();
    await expect(t.querySelectorAll(".c-tag").length).toBe(3);
  }
}`,...d.parameters?.docs?.source}}}})))()}p();export{c as AddTag,s as Default,u as Empty,l as RemoveTag,d as WithMax,f as __namedExportsOrder,i as default};