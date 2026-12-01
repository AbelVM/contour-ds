import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./interaction-DHJDhz6C.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n,waitFor:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Overlays/SideSheet`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{side:{control:`select`,options:[`start`,`end`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},mode:{control:`select`,options:[`push`,`overlay`]}}},a=(e={})=>{let t=document.createElement(`contour-side-sheet`);e.side&&t.setAttribute(`side`,e.side),e.size&&t.setAttribute(`size`,e.size),e.mode&&t.setAttribute(`mode`,e.mode),e.title&&t.setAttribute(`title`,e.title),e.open&&t.setAttribute(`open`,``);let n=document.createElement(`p`);return n.textContent=`Side sheet content`,t.appendChild(n),t},o={args:{side:`end`,size:`md`,mode:`overlay`,title:`Filters`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-side-sheet`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-side-sheet/),await n(t).toHaveAttribute(`role`,`dialog`),await n(t).toHaveClass(/c-side-sheet--end/),await n(t).toHaveClass(/c-side-sheet--md/),await n(t).toHaveAttribute(`aria-modal`,`true`)}},s={args:{side:`end`,title:`Filters`,open:!0},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-side-sheet`);await n(t).toHaveClass(/is-open/);let i=0;t.addEventListener(`contour:close`,()=>{i+=1}),t.close(),await r(()=>n(t.hasAttribute(`open`)).toBe(!1)),await n(t.classList.contains(`is-open`)).toBe(!1),await r(()=>n(i).toBe(1))}},c={args:{side:`end`,title:`Filters`,open:!0},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-side-sheet`);await n(t.hasAttribute(`open`)).toBe(!0),document.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await r(()=>n(t.hasAttribute(`open`)).toBe(!1))}},l={args:{side:`end`,size:`md`,mode:`overlay`,title:`Filters`,open:!0},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-side-sheet`);await n(t.hasAttribute(`open`)).toBe(!0),t.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:0,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointermove`,{clientX:120,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointerup`,{clientX:120,pointerType:`touch`,bubbles:!0})),await r(()=>n(t.hasAttribute(`open`)).toBe(!1))}},u=[`Default`,`OpenCloseEvents`,`EscapeCloses`,`SwipeToClose`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    side: "end",
    size: "md",
    mode: "overlay",
    title: "Filters"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-side-sheet/);
    await expect(s).toHaveAttribute("role", "dialog");
    await expect(s).toHaveClass(/c-side-sheet--end/);
    await expect(s).toHaveClass(/c-side-sheet--md/);
    // A modal sheet marks itself modal; a non-modal one must not.
    await expect(s).toHaveAttribute("aria-modal", "true");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    side: "end",
    title: "Filters",
    open: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s).toHaveClass(/is-open/);
    let closed = 0;
    s.addEventListener("contour:close", () => {
      closed += 1;
    });
    s.close();
    await waitFor(() => expect(s.hasAttribute("open")).toBe(false));
    await expect(s.classList.contains("is-open")).toBe(false);
    await waitFor(() => expect(closed).toBe(1));
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    side: "end",
    title: "Filters",
    open: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s.hasAttribute("open")).toBe(true);
    // The sheet listens on the document, so Escape works wherever focus is.
    document.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true
    }));
    await waitFor(() => expect(s.hasAttribute("open")).toBe(false));
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    side: "end",
    size: "md",
    mode: "overlay",
    title: "Filters",
    open: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s.hasAttribute("open")).toBe(true);
    // Swipe toward the anchored (end) edge past the threshold closes the sheet.
    s.dispatchEvent(new PointerEvent("pointerdown", {
      clientX: 0,
      pointerType: "touch",
      bubbles: true
    }));
    window.dispatchEvent(new PointerEvent("pointermove", {
      clientX: 120,
      pointerType: "touch",
      bubbles: true
    }));
    window.dispatchEvent(new PointerEvent("pointerup", {
      clientX: 120,
      pointerType: "touch",
      bubbles: true
    }));
    await waitFor(() => expect(s.hasAttribute("open")).toBe(false));
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{o as Default,c as EscapeCloses,s as OpenCloseEvents,l as SwipeToClose,u as __namedExportsOrder,i as default};