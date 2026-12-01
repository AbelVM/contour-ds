import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./feedback-BeI14heZ.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Feedback/Toast`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{message:{control:`text`},variant:{control:`text`},duration:{control:`text`},action:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-toast`);return e.variant&&t.setAttribute(`variant`,e.variant),e.duration&&t.setAttribute(`duration`,e.duration),e.action&&t.setAttribute(`action`,e.action),t.textContent=e.message?e.message:`Saved successfully`,t},a={args:{message:`Saved successfully`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toast`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-toast/),await n(e.textContent).toContain(`Saved`)}},o={args:{message:`Saved successfully`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toast`);await n(t).toBeTruthy(),await n(t).not.toHaveClass(/c-toast--success/),t.setAttribute(`variant`,`success`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await n(t).toHaveClass(/c-toast--success/)}},s={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-xs)`;let t=document.createElement(`contour-toast-host`);t.setAttribute(`id`,`demo-toast-host`);let n=document.createElement(`button`);n.className=`c-button`,n.type=`button`,n.textContent=`Trigger async action`;let r=document.createElement(`p`);return r.id=`toast-async-status`,r.textContent=`idle`,n.addEventListener(`click`,async()=>{r.textContent=`loading`,await new Promise(e=>setTimeout(e,10)),t.show(`Saved successfully`,{variant:`success`,duration:1200}),r.textContent=`done`}),e.append(t,n,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toast-host`),r=e.querySelector(`button`),i=e.querySelector(`#toast-async-status`);await n(t).toBeTruthy(),await n(t).toHaveAttribute(`role`,`status`),await n(t).toHaveAttribute(`aria-live`,`polite`),await n(t).toHaveAttribute(`aria-atomic`,`true`),r.click(),await new Promise(e=>setTimeout(e,30)),await n(i.textContent).toBe(`done`),await n(t.querySelector(`.c-toast`)).toBeTruthy(),await n(t.textContent).toContain(`Saved successfully`)}},c={args:{message:`Changes deleted`,action:`Undo`,duration:`5000`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toast`);await n(t).toBeTruthy();let r=t.querySelector(`.c-toast__action`);await n(r).toBeTruthy(),await n(r.textContent).toBe(`Undo`)}},l={args:{message:`Swipe me away`,duration:`0`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toast`);await n(t).toBeTruthy(),t.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:0,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointermove`,{clientX:120,pointerType:`touch`,bubbles:!0})),await n(t).toHaveClass(/is-swiping/),window.dispatchEvent(new PointerEvent(`pointerup`,{clientX:120,pointerType:`touch`,bubbles:!0})),await n(t).toHaveAttribute(`hidden`,``)}},u=[`Default`,`Reactivity`,`ToastHostAsyncAction`,`WithAction`,`SwipeToDismiss`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    message: "Saved successfully"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-toast");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-toast/);
    await expect(canvasElement.textContent).toContain("Saved");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    message: "Saved successfully"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-toast");
    await expect(t).toBeTruthy();
    await expect(t).not.toHaveClass(/c-toast--success/);
    t.setAttribute("variant", "success");
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The variant class is rendered output; a no-op re-render never adds it.
    await expect(t).toHaveClass(/c-toast--success/);
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
      await new Promise(r => setTimeout(r, 10));
      host.show("Saved successfully", {
        variant: "success",
        duration: 1200
      });
      status.textContent = "done";
    });
    wrap.append(host, btn, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const host = canvasElement.querySelector("contour-toast-host");
    const btn = canvasElement.querySelector("button");
    const status = canvasElement.querySelector("#toast-async-status");
    await expect(host).toBeTruthy();
    await expect(host).toHaveAttribute("role", "status");
    await expect(host).toHaveAttribute("aria-live", "polite");
    await expect(host).toHaveAttribute("aria-atomic", "true");
    btn.click();
    await new Promise(r => setTimeout(r, 30));
    await expect(status.textContent).toBe("done");
    await expect(host.querySelector(".c-toast")).toBeTruthy();
    await expect(host.textContent).toContain("Saved successfully");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    message: "Changes deleted",
    action: "Undo",
    duration: "5000"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-toast");
    await expect(t).toBeTruthy();
    const action = t.querySelector(".c-toast__action");
    await expect(action).toBeTruthy();
    await expect(action.textContent).toBe("Undo");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    message: "Swipe me away",
    duration: "0"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-toast");
    await expect(t).toBeTruthy();
    // A horizontal drag past the threshold dismisses the toast.
    t.dispatchEvent(new PointerEvent("pointerdown", {
      clientX: 0,
      pointerType: "touch",
      bubbles: true
    }));
    window.dispatchEvent(new PointerEvent("pointermove", {
      clientX: 120,
      pointerType: "touch",
      bubbles: true
    }));
    await expect(t).toHaveClass(/is-swiping/);
    window.dispatchEvent(new PointerEvent("pointerup", {
      clientX: 120,
      pointerType: "touch",
      bubbles: true
    }));
    await expect(t).toHaveAttribute("hidden", "");
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{a as Default,o as Reactivity,l as SwipeToDismiss,s as ToastHostAsyncAction,c as WithAction,u as __namedExportsOrder,r as default};