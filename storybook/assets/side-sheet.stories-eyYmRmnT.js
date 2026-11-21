import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c;function l(){return(l=e((()=>{({expect:t,waitFor:n}=__STORYBOOK_MODULE_TEST__),r={title:`Contour/Overlays/SideSheet`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{side:{control:`select`,options:[`start`,`end`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},mode:{control:`select`,options:[`push`,`overlay`]}}},i=(e={})=>{let t=document.createElement(`contour-side-sheet`);e.side&&t.setAttribute(`side`,e.side),e.size&&t.setAttribute(`size`,e.size),e.mode&&t.setAttribute(`mode`,e.mode),e.title&&t.setAttribute(`title`,e.title),e.open&&t.setAttribute(`open`,``);let n=document.createElement(`p`);return n.textContent=`Side sheet content`,t.appendChild(n),t},a={args:{side:`end`,size:`md`,mode:`overlay`,title:`Filters`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-side-sheet`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-side-sheet/),await t(n).toHaveAttribute(`role`,`dialog`),await t(n).toHaveClass(/c-side-sheet--end/),await t(n).toHaveClass(/c-side-sheet--md/),await t(n).toHaveAttribute(`aria-modal`,`true`)}},o={args:{side:`end`,title:`Filters`,open:!0},render:i,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-side-sheet`);await t(r).toHaveClass(/is-open/);let i=0;r.addEventListener(`contour:close`,()=>{i+=1}),r.close(),await n(()=>t(r.hasAttribute(`open`)).toBe(!1)),await t(r.classList.contains(`is-open`)).toBe(!1),await n(()=>t(i).toBe(1))}},s={args:{side:`end`,title:`Filters`,open:!0},render:i,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-side-sheet`);await t(r.hasAttribute(`open`)).toBe(!0),document.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await n(()=>t(r.hasAttribute(`open`)).toBe(!1))}},c=[`Default`,`OpenCloseEvents`,`EscapeCloses`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
    await expect(s.hasAttribute("open")).toBe(true);
    // The sheet listens on the document, so Escape works wherever focus is.
    document.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true
    }));
    await waitFor(() => expect(s.hasAttribute("open")).toBe(false));
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{a as Default,s as EscapeCloses,o as OpenCloseEvents,c as __namedExportsOrder,r as default};