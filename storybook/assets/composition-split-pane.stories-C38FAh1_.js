import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./interaction-DkkcjTQZ.js";import{t as i}from"./feedback-CCaxkEPY.js";import{t as a}from"./layout-DTyRRLhr.js";var o,s,c,l;function u(){return(u=e((()=>{n(),a(),i(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/SplitPaneOverlays`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},c={render:()=>{let e=document.createElement(`div`);e.className=`c-split-view`,e.style.display=`grid`,e.style.gridTemplateColumns=`1fr auto 1fr`,e.style.gap=`var(--space-2xs)`;let t=document.createElement(`section`);t.innerHTML=`<h3>Inspector</h3><p>Region details</p>`;let n=document.createElement(`contour-resize-handle`);n.setAttribute(`aria-orientation`,`vertical`),n.setAttribute(`aria-valuenow`,`50`),n.setAttribute(`aria-label`,`Resize panes`);let r=document.createElement(`section`),i=document.createElement(`button`);i.className=`c-button`,i.textContent=`Open details`;let a=document.createElement(`contour-dialog`);return a.setAttribute(`title`,`Details`),a.innerHTML=`<p>Overlay inside split workspace.</p>`,i.addEventListener(`click`,()=>a.show()),r.append(i,a),e.append(t,n,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-resize-handle`);await o(t).toHaveAttribute(`role`,`separator`),await o(t).toHaveAttribute(`aria-valuenow`,`50`);let n=null;t.addEventListener(`contour:resize`,e=>{n=e.detail}),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowRight`,bubbles:!0})),await o(t).toHaveAttribute(`aria-valuenow`,`55`),await o(n).not.toBeNull(),await o(n.value).toBe(55);let r=e.querySelector(`.c-button`),i=e.querySelector(`contour-dialog`),a=0;i.addEventListener(`contour:close`,()=>{a+=1}),r.click(),await o(i).toHaveAttribute(`open`,``),i.querySelector(`.c-dialog__close`).click(),await o(i).not.toHaveAttribute(`open`),await o(a).toBe(1)}},l=[`SplitPaneWithDialog`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "c-split-view";
    wrap.style.display = "grid";
    wrap.style.gridTemplateColumns = "1fr auto 1fr";
    wrap.style.gap = "var(--space-2xs)";
    const left = document.createElement("section");
    left.innerHTML = "<h3>Inspector</h3><p>Region details</p>";
    // The real handle element, not a styled div: it owns the separator role,
    // the value and the keyboard contract.
    const handle = document.createElement("contour-resize-handle");
    handle.setAttribute("aria-orientation", "vertical");
    handle.setAttribute("aria-valuenow", "50");
    handle.setAttribute("aria-label", "Resize panes");
    const right = document.createElement("section");
    const btn = document.createElement("button");
    btn.className = "c-button";
    btn.textContent = "Open details";
    const dlg = document.createElement("contour-dialog");
    dlg.setAttribute("title", "Details");
    dlg.innerHTML = "<p>Overlay inside split workspace.</p>";
    btn.addEventListener("click", () => dlg.show());
    right.append(btn, dlg);
    wrap.append(left, handle, right);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const handle = canvasElement.querySelector("contour-resize-handle");
    await expect(handle).toHaveAttribute("role", "separator");
    await expect(handle).toHaveAttribute("aria-valuenow", "50");

    let resized = null;
    handle.addEventListener("contour:resize", (event) => { resized = event.detail; });
    // Dispatch on the handle directly: Storybook's test harness replaces the
    // focus accessor, so \`handle.focus()\` + a keyboard event would measure the
    // harness rather than the component.
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    // The keyboard path is the pointer path's alternative: it moves the value
    // and reports the same intent.
    await expect(handle).toHaveAttribute("aria-valuenow", "55");
    await expect(resized).not.toBeNull();
    await expect(resized.value).toBe(55);

    const btn = canvasElement.querySelector(".c-button");
    const dlg = canvasElement.querySelector("contour-dialog");
    let closed = 0;
    dlg.addEventListener("contour:close", () => { closed += 1; });
    btn.click();
    await expect(dlg).toHaveAttribute("open", "");
    dlg.querySelector(".c-dialog__close").click();
    await expect(dlg).not.toHaveAttribute("open");
    await expect(closed).toBe(1);
    // Focus return is asserted in the browser probe, not here: Storybook's
    // test harness replaces the focus accessor, so \`btn.focus()\` would land on
    // the dialog's close button and the assertion would measure the harness.
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as SplitPaneWithDialog,l as __namedExportsOrder,s as default};