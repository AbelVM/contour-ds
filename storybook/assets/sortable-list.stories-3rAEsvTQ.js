import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{({expect:t,userEvent:n,waitFor:r}=__STORYBOOK_MODULE_TEST__),i={title:`Contour/Interaction/SortableList`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},a=(e={})=>{let t=document.createElement(`contour-sortable-list`);return e.items&&t.setAttribute(`items`,e.items),t},o=e=>Array.from(e.querySelectorAll(`.c-sortable-list__label`)).map(e=>e.textContent),s={args:{items:JSON.stringify([`First`,`Second`,`Third`])},render:a,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-sortable-list`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-sortable-list/),await t(o(n)).toEqual([`First`,`Second`,`Third`]);let r=n.querySelector(`.c-sortable-list__handle`);await t(r).toHaveAttribute(`role`,`button`),await t(r).toHaveAttribute(`aria-label`,`Reorder First`)}},c={args:{items:JSON.stringify([`First`,`Second`,`Third`])},render:a,play:async({canvasElement:e})=>{let i=e.querySelector(`contour-sortable-list`),a=null;i.addEventListener(`contour:reorder`,e=>{a=e.detail}),i.querySelector(`.c-sortable-list__handle`).focus(),await n.keyboard(`{ArrowDown}`),await r(()=>t(i.getAttribute(`order`)).toBe(`[1,0,2]`)),await t(o(i)).toEqual([`Second`,`First`,`Third`]),await t(a).not.toBeNull(),await t(a.from).toBe(0),await t(a.to).toBe(1)}},l={args:{items:JSON.stringify([`A`,`B`])},render:a,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-sortable-list`);await t(o(n)).toEqual([`A`,`B`]),n.setAttribute(`items`,JSON.stringify([`X`,`Y`,`Z`])),await t(o(n)).toEqual([`X`,`Y`,`Z`])}},u=[`Default`,`KeyboardReorder`,`Reactivity`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,c as KeyboardReorder,l as Reactivity,u as __namedExportsOrder,i as default};