import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-Ou2NbJbB.js";var n,r,i,a,o,s;function c(){return(c=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Overlays/Popover`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`}}},a={args:{},render:(e={})=>{let t=document.createElement(`contour-popover`),n=document.createElement(`button`);n.textContent=`Toggle`,t.appendChild(n);let r=document.createElement(`div`);return r.textContent=`Popover content`,t.appendChild(r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-popover`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-popover/)}},o={args:{title:`Details`},render:(e={})=>{let t=document.createElement(`div`),n=document.createElement(`button`);n.textContent=`Open popover`;let r=document.createElement(`contour-popover`);return r.id=`storybook-popover-trigger`,r.setAttribute(`title`,e.title||`Details`),n.setAttribute(`popovertarget`,r.id),t.append(n,r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`button`),i=e.querySelector(`contour-popover`);await n(i).toHaveClass(/c-popover/);let a=!1;i.addEventListener(`contour:close`,()=>{a=!0}),t.click(),await n(i.matches(`:popover-open`)).toBe(!0),await r.keyboard(`{Escape}`),await n(a).toBe(!0),await n(i.matches(`:popover-open`)).toBe(!1)}},s=[`Default`,`TriggerAndDismiss`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {},
  render: (args = {}) => {
    const p = document.createElement("contour-popover");
    const btn = document.createElement("button");
    btn.textContent = "Toggle";
    p.appendChild(btn);
    const content = document.createElement("div");
    content.textContent = "Popover content";
    p.appendChild(content);
    return p;
  },
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-popover");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-popover/);
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Details"
  },
  render: (args = {}) => {
    const wrap = document.createElement("div");
    const trigger = document.createElement("button");
    trigger.textContent = "Open popover";
    const popover = document.createElement("contour-popover");
    popover.id = "storybook-popover-trigger";
    popover.setAttribute("title", args.title || "Details");
    trigger.setAttribute("popovertarget", popover.id);
    wrap.append(trigger, popover);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const trigger = canvasElement.querySelector("button");
    const popover = canvasElement.querySelector("contour-popover");
    await expect(popover).toHaveClass(/c-popover/);
    let closed = false;
    popover.addEventListener("contour:close", () => {
      closed = true;
    });
    trigger.click();
    await expect(popover.matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect(closed).toBe(true);
    await expect(popover.matches(":popover-open")).toBe(false);
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{a as Default,o as TriggerAndDismiss,s as __namedExportsOrder,i as default};