import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./interaction-D26ztE2Y.js";var n,r,i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{t(),{expect:n,userEvent:r,waitFor:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Interaction/SortableList`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-sortable-list`);return e.items&&t.setAttribute(`items`,e.items),t},s=e=>Array.from(e.querySelectorAll(`.c-sortable-list__label`)).map(e=>e.textContent),c={args:{items:JSON.stringify([`First`,`Second`,`Third`])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-sortable-list/),await n(s(t)).toEqual([`First`,`Second`,`Third`]);let r=t.querySelector(`.c-sortable-list__handle`);await n(r).toHaveAttribute(`role`,`button`),await n(r).toHaveAttribute(`aria-label`,`Reorder First`)}},l={args:{items:JSON.stringify([`First`,`Second`,`Third`])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`),a=null;t.addEventListener(`contour:reorder`,e=>{a=e.detail}),t.querySelector(`.c-sortable-list__handle`).focus(),await r.keyboard(`{ArrowDown}`),await i(()=>n(t.getAttribute(`order`)).toBe(`[1,0,2]`)),await n(s(t)).toEqual([`Second`,`First`,`Third`]),await n(a).not.toBeNull(),await n(a.from).toBe(0),await n(a.to).toBe(1)}},u={args:{items:JSON.stringify([`A`,`B`])},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`);await n(s(t)).toEqual([`A`,`B`]),t.setAttribute(`items`,JSON.stringify([`X`,`Y`,`Z`])),await n(s(t)).toEqual([`X`,`Y`,`Z`])}},d={render:()=>{let e=document.createElement(`contour-sortable-list`);return e.setAttribute(`items`,JSON.stringify([`First`,`Second`])),e.setAttribute(`reveal`,JSON.stringify([`Archive`,`Delete`])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sortable-list`),r=t.querySelector(`.c-sortable-list__item.has-reveal`);await n(r).toBeTruthy(),await n(r.querySelectorAll(`.c-sortable-list__reveal-btn`).length).toBe(2),r.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:200,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointermove`,{clientX:80,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointerup`,{clientX:80,pointerType:`touch`,bubbles:!0})),await n(r).toHaveClass(/is-open/);let i=[];t.addEventListener(`contour:row-action`,e=>i.push(e.detail.label)),r.querySelector(`.c-sortable-list__reveal-btn`).click(),n(i.length).toBe(1),await n(r).not.toHaveClass(/is-open/)}},f=[`Default`,`KeyboardReorder`,`Reactivity`,`SwipeToReveal`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => {
    const s = document.createElement("contour-sortable-list");
    s.setAttribute("items", JSON.stringify(["First", "Second"]));
    s.setAttribute("reveal", JSON.stringify(["Archive", "Delete"]));
    return s;
  },
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    const row = s.querySelector(".c-sortable-list__item.has-reveal");
    await expect(row).toBeTruthy();
    await expect(row.querySelectorAll(".c-sortable-list__reveal-btn").length).toBe(2);
    // A touch swipe left past the threshold opens the reveal layer.
    row.dispatchEvent(new PointerEvent("pointerdown", {
      clientX: 200,
      pointerType: "touch",
      bubbles: true
    }));
    window.dispatchEvent(new PointerEvent("pointermove", {
      clientX: 80,
      pointerType: "touch",
      bubbles: true
    }));
    window.dispatchEvent(new PointerEvent("pointerup", {
      clientX: 80,
      pointerType: "touch",
      bubbles: true
    }));
    await expect(row).toHaveClass(/is-open/);
    // A reveal action emits its intent and closes the row.
    const seen = [];
    s.addEventListener("contour:row-action", e => seen.push(e.detail.label));
    row.querySelector(".c-sortable-list__reveal-btn").click();
    expect(seen.length).toBe(1);
    await expect(row).not.toHaveClass(/is-open/);
  }
}`,...d.parameters?.docs?.source}}}})))()}p();export{c as Default,l as KeyboardReorder,u as Reactivity,d as SwipeToReveal,f as __namedExportsOrder,a as default};