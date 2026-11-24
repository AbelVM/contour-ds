import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./interaction-CEJ-HZXx.js";var n,r,i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{t(),{expect:n,userEvent:r,waitFor:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Interaction/SortableList`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-sortable-list`);return e.items&&t.setAttribute(`items`,e.items),t},s=e=>Array.from(e.querySelectorAll(`.c-sortable-list__label`)).map(e=>e.textContent),c={args:{items:JSON.stringify([`First`,`Second`,`Third`])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-sortable-list/),await n(s(t)).toEqual([`First`,`Second`,`Third`]);let r=t.querySelector(`.c-sortable-list__handle`);await n(r).toHaveAttribute(`role`,`button`),await n(r).toHaveAttribute(`aria-label`,`Reorder First`)}},l={args:{items:JSON.stringify([`First`,`Second`,`Third`])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`),a=null;t.addEventListener(`contour:reorder`,e=>{a=e.detail}),t.querySelector(`.c-sortable-list__handle`).focus(),await r.keyboard(`{ArrowDown}`),await i(()=>n(t.getAttribute(`order`)).toBe(`[1,0,2]`)),await n(s(t)).toEqual([`Second`,`First`,`Third`]),await n(a).not.toBeNull(),await n(a.from).toBe(0),await n(a.to).toBe(1)}},u={args:{items:JSON.stringify([`A`,`B`])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`);await n(s(t)).toEqual([`A`,`B`]),t.setAttribute(`items`,JSON.stringify([`X`,`Y`,`Z`])),await n(s(t)).toEqual([`X`,`Y`,`Z`])}},d=[`Default`,`KeyboardReorder`,`Reactivity`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    items: JSON.stringify(["First", "Second", "Third"])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-sortable-list/);
    await expect(labels(s)).toEqual(["First", "Second", "Third"]);
    // The handle is a named control, not a bare glyph.
    const handle = s.querySelector(".c-sortable-list__handle");
    await expect(handle).toHaveAttribute("role", "button");
    await expect(handle).toHaveAttribute("aria-label", "Reorder First");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    items: JSON.stringify(["First", "Second", "Third"])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    let reorder = null;
    s.addEventListener("contour:reorder", event => {
      reorder = event.detail;
    });
    const handle = s.querySelector(".c-sortable-list__handle");
    handle.focus();
    await userEvent.keyboard("{ArrowDown}");

    // The permutation is persisted on \`order\` and the DOM follows it, so a
    // later re-render cannot revert the move.
    await waitFor(() => expect(s.getAttribute("order")).toBe("[1,0,2]"));
    await expect(labels(s)).toEqual(["Second", "First", "Third"]);
    await expect(reorder).not.toBeNull();
    await expect(reorder.from).toBe(0);
    await expect(reorder.to).toBe(1);
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    items: JSON.stringify(["A", "B"])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    await expect(labels(s)).toEqual(["A", "B"]);
    s.setAttribute("items", JSON.stringify(["X", "Y", "Z"]));
    await expect(labels(s)).toEqual(["X", "Y", "Z"]);
  }
}`,...u.parameters?.docs?.source}}}})))()}f();export{c as Default,l as KeyboardReorder,u as Reactivity,d as __namedExportsOrder,a as default};