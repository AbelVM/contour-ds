import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./interaction-BzVRUUcP.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i,waitFor:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Overlays/SideSheet`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{side:{control:`select`,options:[`start`,`end`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},mode:{control:`select`,options:[`push`,`overlay`]}}},s=(e={})=>{let t=document.createElement(`contour-side-sheet`);e.side&&t.setAttribute(`side`,e.side),e.size&&t.setAttribute(`size`,e.size),e.mode&&t.setAttribute(`mode`,e.mode),e.title&&t.setAttribute(`title`,e.title),e.open&&t.setAttribute(`open`,``);let n=document.createElement(`p`);return n.textContent=`Side sheet content`,t.appendChild(n),t},c={args:{side:`end`,size:`md`,mode:`overlay`,title:`Filters`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-side-sheet`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-side-sheet/),await i(t).toHaveAttribute(`role`,`dialog`),await i(t).toHaveClass(/c-side-sheet--end/),await i(t).toHaveClass(/c-side-sheet--md/),await i(t).toHaveAttribute(`aria-modal`,`true`)}},l={args:{side:`end`,title:`Filters`,open:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-side-sheet`);await i(t).toHaveClass(/is-open/);let n=0;t.addEventListener(`contour:close`,()=>{n+=1}),t.close(),await a(()=>i(t.hasAttribute(`open`)).toBe(!1)),await i(t.classList.contains(`is-open`)).toBe(!1),await a(()=>i(n).toBe(1))}},u={args:{side:`end`,title:`Filters`,open:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-side-sheet`);await i(t.hasAttribute(`open`)).toBe(!0),document.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await a(()=>i(t.hasAttribute(`open`)).toBe(!1))}},d={args:{side:`end`,size:`md`,mode:`overlay`,title:`Filters`,open:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-side-sheet`);await i(t.hasAttribute(`open`)).toBe(!0);let n=t.getBoundingClientRect(),r=n.right-4,o=n.right+120;t.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:r,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointermove`,{clientX:o,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointerup`,{clientX:o,pointerType:`touch`,bubbles:!0})),await a(()=>i(t.hasAttribute(`open`)).toBe(!1))}},f=[`Default`,`OpenCloseEvents`,`EscapeCloses`,`SwipeToClose`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { side: "end", size: "md", mode: "overlay", title: "Filters" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-side-sheet/);
    await expect(s).toHaveAttribute("role", "dialog");
    await expect(s).toHaveClass(/c-side-sheet--end/);
    await expect(s).toHaveClass(/c-side-sheet--md/);
    // A modal sheet marks itself modal; a non-modal one must not.
    await expect(s).toHaveAttribute("aria-modal", "true");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { side: "end", title: "Filters", open: true },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s).toHaveClass(/is-open/);
    let closed = 0;
    s.addEventListener("contour:close", () => { closed += 1; });

    s.close();
    await waitFor(() => expect(s.hasAttribute("open")).toBe(false));
    await expect(s.classList.contains("is-open")).toBe(false);
    await waitFor(() => expect(closed).toBe(1));
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { side: "end", title: "Filters", open: true },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s.hasAttribute("open")).toBe(true);
    // The sheet listens on the document, so Escape works wherever focus is.
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await waitFor(() => expect(s.hasAttribute("open")).toBe(false));
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { side: "end", size: "md", mode: "overlay", title: "Filters", open: true },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s.hasAttribute("open")).toBe(true);
    // R34-96: a swipe only starts inside the edge zone of the anchored edge
    // (24px), so the drag must begin at the sheet's physical end edge — not at
    // clientX 0, which is the far side of the viewport.
    const r = s.getBoundingClientRect();
    const startX = r.right - 4;
    const endX = r.right + 120;
    s.dispatchEvent(new PointerEvent("pointerdown", { clientX: startX, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: endX, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: endX, pointerType: "touch", bubbles: true }));
    await waitFor(() => expect(s.hasAttribute("open")).toBe(false));
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{c as Default,u as EscapeCloses,l as OpenCloseEvents,d as SwipeToClose,f as __namedExportsOrder,o as default};