import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-BkoubkYV.js";import{i,r as a,t as o}from"./metadata-B4ORUbiB.js";var s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),r(),a(),t(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Feedback/Alert`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{...o(`c-alert`),title:{control:`text`},body:{control:`text`},variant:i(`c-alert`),icon:{control:`text`},action:{control:`text`},actions:{control:`text`},closable:{control:`boolean`}}},l=(e={})=>{let t=document.createElement(`contour-alert`);return e.variant?t.setAttribute(`variant`,e.variant):t.setAttribute(`variant`,`warning`),e.title&&t.setAttribute(`title`,e.title),e.body&&t.setAttribute(`body`,e.body),e.icon&&t.setAttribute(`icon`,e.icon),e.action&&t.setAttribute(`action`,e.action),e.actions&&t.setAttribute(`actions`,e.actions),e.closable&&t.setAttribute(`closable`,``),e.title||e.body||e.icon||(t.textContent=`Heads up: something happened.`),t},u={args:{variant:`warning`,title:`This is a title`,body:`This is the body of the alert.
`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await s(t).toBeTruthy(),await s(t).toHaveAttribute(`role`,`alert`),await s(t).toHaveAttribute(`aria-live`,`assertive`),await s(t).toHaveClass(/c-alert/),await s(t.querySelector(`.c-alert__title`)).toHaveTextContent(`This is a title`),await s(t.querySelector(`.c-alert__body`)).toHaveTextContent(`This is the body of the alert.`)}},d={args:{variant:`danger`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-alert/),await s(t).toHaveClass(/c-alert--danger/),await s(t).toHaveAttribute(`role`,`alert`)}},f={args:{title:`Swipe me away`,body:`Drag left or right to dismiss.`,closable:!0},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await s(t).toBeTruthy(),t.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:0,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointermove`,{clientX:120,pointerType:`touch`,bubbles:!0})),await s(t).toHaveClass(/is-swiping/),window.dispatchEvent(new PointerEvent(`pointerup`,{clientX:120,pointerType:`touch`,bubbles:!0})),await s(e.querySelector(`contour-alert`)).toBeNull()}},p={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-alert`);return t.setAttribute(`variant`,e.variant||`info`),t.setAttribute(`title`,e.title||`Route updated`),t.setAttribute(`body`,e.body||`The detour now runs via Harbour Road.`),e.closable&&t.setAttribute(`closable`,``),t};e.appendChild(t(`info`,n({variant:`info`}))),e.appendChild(t(`success`,n({variant:`success`,title:`Import complete`}))),e.appendChild(t(`warning`,n({variant:`warning`,title:`Stale tiles`}))),e.appendChild(t(`danger`,n({variant:`danger`,title:`Engine offline`}))),e.appendChild(t(`accent`,n({variant:`accent`,title:`New layer`}))),e.appendChild(t(`closable`,n({variant:`info`,closable:!0})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({variant:`info`,title:`تم تحديث المسار`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);return i.setAttribute(`data-density`,`compact`),i.appendChild(n({variant:`info`})),e.appendChild(t(`compact`,i)),e},play:async({canvasElement:e})=>{await s(e.querySelectorAll(`contour-alert`).length).toBe(8),await s(e.querySelector(`[data-state="danger"] contour-alert`)).toHaveAttribute(`variant`,`danger`),await s(e.querySelector(`[data-state="danger"] contour-alert`)).toHaveAttribute(`role`,`alert`),await s(e.querySelector(`[data-state="info"] contour-alert`)).toHaveAttribute(`role`,`status`),await s(e.querySelector(`[data-state="closable"] contour-alert`)).toHaveAttribute(`closable`,``),await s(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await s(e.querySelector(`[data-density="compact"]`)).toBeTruthy()}},m=[`Default`,`Danger`,`SwipeToDismiss`,`StateMatrix`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "warning",
    title: "This is a title",
    body: "This is the body of the alert.\\n",
  },
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    await expect(a).toHaveAttribute("role", "alert");
    await expect(a).toHaveAttribute("aria-live", "assertive");
    await expect(a).toHaveClass(/c-alert/);
    await expect(a.querySelector(".c-alert__title")).toHaveTextContent("This is a title");
    await expect(a.querySelector(".c-alert__body")).toHaveTextContent("This is the body of the alert.");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { variant: "danger" },
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    await expect(a).toHaveClass(/c-alert/);
    await expect(a).toHaveClass(/c-alert--danger/);
    await expect(a).toHaveAttribute("role", "alert");
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { title: "Swipe me away", body: "Drag left or right to dismiss.", closable: true },
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    // A horizontal drag past the threshold dismisses the alert.
    a.dispatchEvent(new PointerEvent("pointerdown", { clientX: 0, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 120, pointerType: "touch", bubbles: true }));
    await expect(a).toHaveClass(/is-swiping/);
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: 120, pointerType: "touch", bubbles: true }));
    await expect(canvasElement.querySelector("contour-alert")).toBeNull();
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const alert = (args = {}) => {
      const a = document.createElement("contour-alert");
      a.setAttribute("variant", args.variant || "info");
      a.setAttribute("title", args.title || "Route updated");
      a.setAttribute("body", args.body || "The detour now runs via Harbour Road.");
      if (args.closable) a.setAttribute("closable", "");
      return a;
    };

    grid.appendChild(cell("info", alert({ variant: "info" })));
    grid.appendChild(cell("success", alert({ variant: "success", title: "Import complete" })));
    grid.appendChild(cell("warning", alert({ variant: "warning", title: "Stale tiles" })));
    grid.appendChild(cell("danger", alert({ variant: "danger", title: "Engine offline" })));
    grid.appendChild(cell("accent", alert({ variant: "accent", title: "New layer" })));
    grid.appendChild(cell("closable", alert({ variant: "info", closable: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(alert({ variant: "info", title: "تم تحديث المسار" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(alert({ variant: "info" }));
    grid.appendChild(cell("compact", compact));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-alert").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="danger"] contour-alert')).toHaveAttribute("variant", "danger");
    await expect(canvasElement.querySelector('[data-state="danger"] contour-alert')).toHaveAttribute("role", "alert");
    await expect(canvasElement.querySelector('[data-state="info"] contour-alert')).toHaveAttribute("role", "status");
    await expect(canvasElement.querySelector('[data-state="closable"] contour-alert')).toHaveAttribute("closable", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{d as Danger,u as Default,p as StateMatrix,f as SwipeToDismiss,m as __namedExportsOrder,c as default};