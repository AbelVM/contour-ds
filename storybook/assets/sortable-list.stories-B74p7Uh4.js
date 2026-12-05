import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./interaction-DkGoEZGy.js";var i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),r(),t(),{expect:i,userEvent:a,waitFor:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Interaction/SortableList`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},c=(e={})=>{let t=document.createElement(`contour-sortable-list`);return e.items&&t.setAttribute(`items`,e.items),t},l=e=>Array.from(e.querySelectorAll(`.c-sortable-list__label`)).map(e=>e.textContent),u={args:{items:JSON.stringify([`First`,`Second`,`Third`])},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-sortable-list/),await i(l(t)).toEqual([`First`,`Second`,`Third`]);let n=t.querySelector(`.c-sortable-list__handle`);await i(n).toHaveAttribute(`role`,`button`),await i(n).toHaveAttribute(`aria-label`,`Reorder First`)}},d={args:{items:JSON.stringify([`First`,`Second`,`Third`])},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`),n=null;t.addEventListener(`contour:reorder`,e=>{n=e.detail}),t.querySelector(`.c-sortable-list__handle`).focus(),await a.keyboard(`{ArrowDown}`),await o(()=>i(t.getAttribute(`order`)).toBe(`[1,0,2]`)),await i(l(t)).toEqual([`Second`,`First`,`Third`]),await i(n).not.toBeNull(),await i(n.from).toBe(0),await i(n.to).toBe(1)}},f={args:{items:JSON.stringify([`A`,`B`])},render:c,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`);await i(l(t)).toEqual([`A`,`B`]),t.setAttribute(`items`,JSON.stringify([`X`,`Y`,`Z`])),await i(l(t)).toEqual([`X`,`Y`,`Z`])}},p={render:()=>{let e=document.createElement(`contour-sortable-list`);return e.setAttribute(`items`,JSON.stringify([`First`,`Second`])),e.setAttribute(`reveal`,JSON.stringify([`Archive`,`Delete`])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`),n=t.querySelector(`.c-sortable-list__item.has-reveal`);await i(n).toBeTruthy(),await i(n.querySelectorAll(`.c-sortable-list__reveal-btn`).length).toBe(2),n.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:200,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointermove`,{clientX:80,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointerup`,{clientX:80,pointerType:`touch`,bubbles:!0})),await i(n).toHaveClass(/is-open/);let r=[];t.addEventListener(`contour:row-action`,e=>r.push(e.detail.label)),n.querySelector(`.c-sortable-list__reveal-btn`).click(),i(r.length).toBe(1),await i(n).not.toHaveClass(/is-open/)}},m=[`Default`,`KeyboardReorder`,`Reactivity`,`SwipeToReveal`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { items: JSON.stringify(["First", "Second", "Third"]) },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-sortable-list/);
    await expect(labels(s)).toEqual(["First", "Second", "Third"]);
    // The handle is a named control, not a bare glyph.
    const handle = s.querySelector(".c-sortable-list__handle");
    await expect(handle).toHaveAttribute("role", "button");
    await expect(handle).toHaveAttribute("aria-label", "Reorder First");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { items: JSON.stringify(["First", "Second", "Third"]) },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    let reorder = null;
    s.addEventListener("contour:reorder", (event) => { reorder = event.detail; });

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
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { items: JSON.stringify(["A", "B"]) },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    await expect(labels(s)).toEqual(["A", "B"]);
    s.setAttribute("items", JSON.stringify(["X", "Y", "Z"]));
    await expect(labels(s)).toEqual(["X", "Y", "Z"]);
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => {
    const s = document.createElement("contour-sortable-list");
    s.setAttribute("items", JSON.stringify(["First", "Second"]));
    s.setAttribute("reveal", JSON.stringify(["Archive", "Delete"]));
    return s;
  },
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    const row = s.querySelector(".c-sortable-list__item.has-reveal");
    await expect(row).toBeTruthy();
    await expect(row.querySelectorAll(".c-sortable-list__reveal-btn").length).toBe(2);
    // A touch swipe left past the threshold opens the reveal layer.
    row.dispatchEvent(new PointerEvent("pointerdown", { clientX: 200, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 80, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: 80, pointerType: "touch", bubbles: true }));
    await expect(row).toHaveClass(/is-open/);
    // A reveal action emits its intent and closes the row.
    const seen = [];
    s.addEventListener("contour:row-action", (e) => seen.push(e.detail.label));
    row.querySelector(".c-sortable-list__reveal-btn").click();
    expect(seen.length).toBe(1);
    await expect(row).not.toHaveClass(/is-open/);
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{u as Default,d as KeyboardReorder,f as Reactivity,p as SwipeToReveal,m as __namedExportsOrder,s as default};