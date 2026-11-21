import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{({expect:t,userEvent:n}=__STORYBOOK_MODULE_TEST__),r={title:`Contour/Forms/TagsInput`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{value:{control:`text`},placeholder:{control:`text`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-tags-input`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Tags`),e.value&&t.setAttribute(`value`,e.value),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},a=e=>Array.from(e.querySelectorAll(`.c-tags-input__tag`)).map(e=>e.childNodes[0].textContent),o={args:{label:`Tags`,value:JSON.stringify([`Route A`,`Route B`])},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-tags-input`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-tags-input/),await t(n.querySelectorAll(`.c-tag`).length).toBe(2),await t(a(n)).toEqual([`Route A`,`Route B`])}},s={args:{label:`Tags`,value:JSON.stringify([`Route A`])},render:i,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-tags-input`),i=r.querySelector(`.c-tags-input__input`),o=null;r.addEventListener(`contour:add`,e=>{o=e.detail}),await n.type(i,`Route B{Enter}`),await t(a(r)).toEqual([`Route A`,`Route B`]),await t(o).not.toBeNull(),await t(o.value).toBe(`Route B`)}},c={args:{label:`Tags`,value:JSON.stringify([`Route A`,`Route B`])},render:i,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-tags-input`),i=r.querySelector(`.c-tags-input__remove[data-value="Route A"]`),o=null;r.addEventListener(`contour:remove`,e=>{o=e.detail}),await n.click(i),await t(a(r)).toEqual([`Route B`]),await t(o).not.toBeNull(),await t(o.value).toBe(`Route A`)}},l={args:{label:`Tags`,placeholder:`Add tag`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-tags-input`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-tags-input/),await t(n.querySelectorAll(`.c-tags-input__tag`).length).toBe(0),await t(n.querySelector(`.c-tags-input__input`)).toHaveAttribute(`placeholder`,`Add tag`)}},u={args:{label:`Tags`,value:JSON.stringify([`A`,`B`,`C`])},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-tags-input`);await t(n).toBeTruthy(),await t(n.querySelectorAll(`.c-tag`).length).toBe(3)}},d=[`Default`,`AddTag`,`RemoveTag`,`Empty`,`WithMax`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}}})))()}f();export{s as AddTag,o as Default,l as Empty,c as RemoveTag,u as WithMax,d as __namedExportsOrder,r as default};