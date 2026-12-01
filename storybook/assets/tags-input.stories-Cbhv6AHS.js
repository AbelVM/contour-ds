import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-B95J5YYw.js";import{t as n}from"./ui-feedback-DzNO0p0n.js";import{n as r,r as i,t as a}from"./ui-data-CDwiqDZm.js";import{t as o}from"./ui-inputs-BnqgxqUh.js";var s,c,l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s,userEvent:c}=__STORYBOOK_MODULE_TEST__,l={title:`Contour/Forms/TagsInput`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{value:{control:`text`},placeholder:{control:`text`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},u=(e={})=>{let t=document.createElement(`contour-tags-input`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Tags`),e.value&&t.setAttribute(`value`,e.value),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},d=e=>Array.from(e.querySelectorAll(`.c-tags-input__tag`)).map(e=>e.childNodes[0].textContent),f={args:{label:`Tags`,value:JSON.stringify([`Route A`,`Route B`])},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-tags-input/),await s(t.querySelectorAll(`.c-tag`).length).toBe(2),await s(d(t)).toEqual([`Route A`,`Route B`])}},p={args:{label:`Tags`,value:JSON.stringify([`Route A`])},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`),n=t.querySelector(`.c-tags-input__input`),r=null;t.addEventListener(`contour:add`,e=>{r=e.detail}),await c.type(n,`Route B{Enter}`),await s(d(t)).toEqual([`Route A`,`Route B`]),await s(r).not.toBeNull(),await s(r.value).toBe(`Route B`)}},m={args:{label:`Tags`,value:JSON.stringify([`Route A`,`Route B`])},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`),n=t.querySelector(`.c-tags-input__remove[data-value="Route A"]`),r=null;t.addEventListener(`contour:remove`,e=>{r=e.detail}),await c.click(n),await s(d(t)).toEqual([`Route B`]),await s(r).not.toBeNull(),await s(r.value).toBe(`Route A`)}},h={args:{label:`Tags`,placeholder:`Add tag`},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-tags-input/),await s(t.querySelectorAll(`.c-tags-input__tag`).length).toBe(0),await s(t.querySelector(`.c-tags-input__input`)).toHaveAttribute(`placeholder`,`Add tag`)}},g={args:{label:`Tags`,value:JSON.stringify([`A`,`B`,`C`])},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`);await s(t).toBeTruthy(),await s(t.querySelectorAll(`.c-tag`).length).toBe(3)}},_=[`Default`,`AddTag`,`RemoveTag`,`Empty`,`WithMax`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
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
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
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
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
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
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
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
}`,...g.parameters?.docs?.source}}}})))()}v();export{p as AddTag,f as Default,h as Empty,m as RemoveTag,g as WithMax,_ as __namedExportsOrder,l as default};