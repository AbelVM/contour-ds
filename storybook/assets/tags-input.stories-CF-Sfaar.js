import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-DPT9Kzqz.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-CXI6FJv4.js";var l,u,d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l,userEvent:u}=__STORYBOOK_MODULE_TEST__,d={title:`Contour/Forms/TagsInput`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{value:{control:`text`},placeholder:{control:`text`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`}}},f=(e={})=>{let t=document.createElement(`contour-tags-input`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Tags`),e.value&&t.setAttribute(`value`,e.value),e.placeholder&&t.setAttribute(`placeholder`,e.placeholder),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},p=e=>Array.from(e.querySelectorAll(`.c-tags-input__tag`)).map(e=>e.childNodes[0].textContent),m={args:{label:`Tags`,value:JSON.stringify([`Route A`,`Route B`])},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-tags-input/),await l(t.querySelectorAll(`.c-tag`).length).toBe(2),await l(p(t)).toEqual([`Route A`,`Route B`])}},h={args:{label:`Tags`,value:JSON.stringify([`Route A`])},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`),n=t.querySelector(`.c-tags-input__input`),r=null;t.addEventListener(`contour:add`,e=>{r=e.detail}),await u.type(n,`Route B{Enter}`),await l(p(t)).toEqual([`Route A`,`Route B`]),await l(r).not.toBeNull(),await l(r.value).toBe(`Route B`)}},g={args:{label:`Tags`,value:JSON.stringify([`Route A`,`Route B`])},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`),n=t.querySelector(`.c-tags-input__remove[data-value="Route A"]`),r=null;t.addEventListener(`contour:remove`,e=>{r=e.detail}),await u.click(n),await l(p(t)).toEqual([`Route B`]),await l(r).not.toBeNull(),await l(r.value).toBe(`Route A`)}},_={args:{label:`Tags`,placeholder:`Add tag`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-tags-input/),await l(t.querySelectorAll(`.c-tags-input__tag`).length).toBe(0),await l(t.querySelector(`.c-tags-input__input`)).toHaveAttribute(`placeholder`,`Add tag`)}},v={args:{label:`Tags`,value:JSON.stringify([`A`,`B`,`C`])},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tags-input`);await l(t).toBeTruthy(),await l(t.querySelectorAll(`.c-tag`).length).toBe(3)}},y=[`Default`,`AddTag`,`RemoveTag`,`Empty`,`WithMax`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { label: "Tags", value: JSON.stringify(["Route A", "Route B"]) },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tags-input/);
    await expect(t.querySelectorAll(".c-tag").length).toBe(2);
    await expect(tags(t)).toEqual(["Route A", "Route B"]);
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { label: "Tags", value: JSON.stringify(["Route A"]) },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    const input = t.querySelector(".c-tags-input__input");
    let added = null;
    t.addEventListener("contour:add", (event) => { added = event.detail; });

    await userEvent.type(input, "Route B{Enter}");
    // Enter commits the typed segment into the value and reports it.
    await expect(tags(t)).toEqual(["Route A", "Route B"]);
    await expect(added).not.toBeNull();
    await expect(added.value).toBe("Route B");
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: { label: "Tags", value: JSON.stringify(["Route A", "Route B"]) },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    const remove = t.querySelector('.c-tags-input__remove[data-value="Route A"]');
    let removed = null;
    t.addEventListener("contour:remove", (event) => { removed = event.detail; });

    await userEvent.click(remove);
    await expect(tags(t)).toEqual(["Route B"]);
    await expect(removed).not.toBeNull();
    await expect(removed.value).toBe("Route A");
  },
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: { label: "Tags", placeholder: "Add tag" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tags-input/);
    await expect(t.querySelectorAll(".c-tags-input__tag").length).toBe(0);
    await expect(t.querySelector(".c-tags-input__input")).toHaveAttribute("placeholder", "Add tag");
  },
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: { label: "Tags", value: JSON.stringify(["A", "B", "C"]) },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    await expect(t).toBeTruthy();
    await expect(t.querySelectorAll(".c-tag").length).toBe(3);
  },
}`,...v.parameters?.docs?.source}}}})))()}b();export{h as AddTag,m as Default,_ as Empty,g as RemoveTag,v as WithMax,y as __namedExportsOrder,d as default};