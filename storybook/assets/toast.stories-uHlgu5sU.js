import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-CAszlOVW.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Feedback/Toast`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{message:{control:`text`},variant:{control:`text`},duration:{control:`text`},action:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-toast`);return e.variant&&t.setAttribute(`variant`,e.variant),e.duration&&t.setAttribute(`duration`,e.duration),e.action&&t.setAttribute(`action`,e.action),t.textContent=e.message?e.message:`Saved successfully`,t},s={args:{message:`Saved successfully`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toast`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-toast/),await i(e.textContent).toContain(`Saved`)}},c={args:{message:`Saved successfully`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toast`);await i(t).toBeTruthy(),await i(t).not.toHaveClass(/c-toast--success/),t.setAttribute(`variant`,`success`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await i(t).toHaveClass(/c-toast--success/)}},l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-xs)`;let t=document.createElement(`contour-toast-host`);t.setAttribute(`id`,`demo-toast-host`);let n=document.createElement(`button`);n.className=`c-button`,n.type=`button`,n.textContent=`Trigger async action`;let r=document.createElement(`p`);return r.id=`toast-async-status`,r.textContent=`idle`,n.addEventListener(`click`,async()=>{r.textContent=`loading`,await new Promise(e=>setTimeout(e,10)),t.show(`Saved successfully`,{variant:`success`,duration:1200}),r.textContent=`done`}),e.append(t,n,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toast-host`),n=e.querySelector(`button`),r=e.querySelector(`#toast-async-status`);await i(t).toBeTruthy(),await i(t).toHaveAttribute(`role`,`status`),await i(t).toHaveAttribute(`aria-live`,`polite`),await i(t).toHaveAttribute(`aria-atomic`,`true`),n.click(),await new Promise(e=>setTimeout(e,30)),await i(r.textContent).toBe(`done`),await i(t.querySelector(`.c-toast`)).toBeTruthy(),await i(t.textContent).toContain(`Saved successfully`)}},u={args:{message:`Changes deleted`,action:`Undo`,duration:`5000`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toast`);await i(t).toBeTruthy();let n=t.querySelector(`.c-toast__action`);await i(n).toBeTruthy(),await i(n.textContent).toBe(`Undo`)}},d={args:{message:`Swipe me away`,duration:`0`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toast`);await i(t).toBeTruthy(),t.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:0,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointermove`,{clientX:120,pointerType:`touch`,bubbles:!0})),await i(t).toHaveClass(/is-swiping/),window.dispatchEvent(new PointerEvent(`pointerup`,{clientX:120,pointerType:`touch`,bubbles:!0})),await i(t).toHaveAttribute(`hidden`,``)}},f=[`Default`,`Reactivity`,`ToastHostAsyncAction`,`WithAction`,`SwipeToDismiss`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { message: "Saved successfully" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-toast");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-toast/);
    await expect(canvasElement.textContent).toContain("Saved");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { message: "Saved successfully" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-toast");
    await expect(t).toBeTruthy();
    await expect(t).not.toHaveClass(/c-toast--success/);
    t.setAttribute("variant", "success");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The variant class is rendered output; a no-op re-render never adds it.
    await expect(t).toHaveClass(/c-toast--success/);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-xs)";
    const host = document.createElement("contour-toast-host");
    host.setAttribute("id", "demo-toast-host");
    const btn = document.createElement("button");
    btn.className = "c-button";
    btn.type = "button";
    btn.textContent = "Trigger async action";
    const status = document.createElement("p");
    status.id = "toast-async-status";
    status.textContent = "idle";
    btn.addEventListener("click", async () => {
      status.textContent = "loading";
      await new Promise((r) => setTimeout(r, 10));
      host.show("Saved successfully", { variant: "success", duration: 1200 });
      status.textContent = "done";
    });
    wrap.append(host, btn, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector("contour-toast-host");
    const btn = canvasElement.querySelector("button");
    const status = canvasElement.querySelector("#toast-async-status");
    await expect(host).toBeTruthy();
    await expect(host).toHaveAttribute("role", "status");
    await expect(host).toHaveAttribute("aria-live", "polite");
    await expect(host).toHaveAttribute("aria-atomic", "true");
    btn.click();
    await new Promise((r) => setTimeout(r, 30));
    await expect(status.textContent).toBe("done");
    await expect(host.querySelector(".c-toast")).toBeTruthy();
    await expect(host.textContent).toContain("Saved successfully");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { message: "Changes deleted", action: "Undo", duration: "5000" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-toast");
    await expect(t).toBeTruthy();
    const action = t.querySelector(".c-toast__action");
    await expect(action).toBeTruthy();
    await expect(action.textContent).toBe("Undo");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { message: "Swipe me away", duration: "0" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-toast");
    await expect(t).toBeTruthy();
    // A horizontal drag past the threshold dismisses the toast.
    t.dispatchEvent(new PointerEvent("pointerdown", { clientX: 0, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 120, pointerType: "touch", bubbles: true }));
    await expect(t).toHaveClass(/is-swiping/);
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: 120, pointerType: "touch", bubbles: true }));
    await expect(t).toHaveAttribute("hidden", "");
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{s as Default,c as Reactivity,d as SwipeToDismiss,l as ToastHostAsyncAction,u as WithAction,f as __namedExportsOrder,a as default};