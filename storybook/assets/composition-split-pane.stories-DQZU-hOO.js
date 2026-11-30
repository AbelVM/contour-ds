import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./interaction-DG_hEM2C.js";import{t as n}from"./feedback-DgYoU-5D.js";import{t as r}from"./layout-FHsVTfUN.js";var i,a,o,s;function c(){return(c=e((()=>{r(),n(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Compositions/SplitPaneOverlays`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},o={render:()=>{let e=document.createElement(`div`);e.className=`c-split-view`,e.style.display=`grid`,e.style.gridTemplateColumns=`1fr auto 1fr`,e.style.gap=`var(--space-2xs)`;let t=document.createElement(`section`);t.innerHTML=`<h3>Inspector</h3><p>Region details</p>`;let n=document.createElement(`contour-resize-handle`);n.setAttribute(`aria-orientation`,`vertical`),n.setAttribute(`aria-valuenow`,`50`),n.setAttribute(`aria-label`,`Resize panes`);let r=document.createElement(`section`),i=document.createElement(`button`);i.className=`c-button`,i.textContent=`Open details`;let a=document.createElement(`contour-dialog`);return a.setAttribute(`title`,`Details`),a.innerHTML=`<p>Overlay inside split workspace.</p>`,i.addEventListener(`click`,()=>a.show()),r.append(i,a),e.append(t,n,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-resize-handle`);await i(t).toHaveAttribute(`role`,`separator`),await i(t).toHaveAttribute(`aria-valuenow`,`50`);let n=null;t.addEventListener(`contour:resize`,e=>{n=e.detail}),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`ArrowRight`,bubbles:!0})),await i(t).toHaveAttribute(`aria-valuenow`,`55`),await i(n).not.toBeNull(),await i(n.value).toBe(55);let r=e.querySelector(`.c-button`),a=e.querySelector(`contour-dialog`),o=0;a.addEventListener(`contour:close`,()=>{o+=1}),r.click(),await i(a).toHaveAttribute(`open`,``),a.querySelector(`.c-dialog__close`).click(),await i(a).not.toHaveAttribute(`open`),await i(o).toBe(1)}},s=[`SplitPaneWithDialog`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
  play: async ({
    canvasElement
  }) => {
    const handle = canvasElement.querySelector("contour-resize-handle");
    await expect(handle).toHaveAttribute("role", "separator");
    await expect(handle).toHaveAttribute("aria-valuenow", "50");
    let resized = null;
    handle.addEventListener("contour:resize", event => {
      resized = event.detail;
    });
    // Dispatch on the handle directly: Storybook's test harness replaces the
    // focus accessor, so \`handle.focus()\` + a keyboard event would measure the
    // harness rather than the component.
    handle.dispatchEvent(new KeyboardEvent("keydown", {
      key: "ArrowRight",
      bubbles: true
    }));
    // The keyboard path is the pointer path's alternative: it moves the value
    // and reports the same intent.
    await expect(handle).toHaveAttribute("aria-valuenow", "55");
    await expect(resized).not.toBeNull();
    await expect(resized.value).toBe(55);
    const btn = canvasElement.querySelector(".c-button");
    const dlg = canvasElement.querySelector("contour-dialog");
    let closed = 0;
    dlg.addEventListener("contour:close", () => {
      closed += 1;
    });
    btn.click();
    await expect(dlg).toHaveAttribute("open", "");
    dlg.querySelector(".c-dialog__close").click();
    await expect(dlg).not.toHaveAttribute("open");
    await expect(closed).toBe(1);
    // Focus return is asserted in the browser probe, not here: Storybook's
    // test harness replaces the focus accessor, so \`btn.focus()\` would land on
    // the dialog's close button and the assertion would measure the harness.
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{o as SplitPaneWithDialog,s as __namedExportsOrder,a as default};