import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-B95J5YYw.js";import{t as n}from"./ui-feedback-DzNO0p0n.js";import{n as r,r as i,t as a}from"./ui-data-CDwiqDZm.js";import{t as o}from"./ui-inputs-BnqgxqUh.js";var s,c,l,u,d,f;function p(){return(p=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s,userEvent:c}=__STORYBOOK_MODULE_TEST__,l={title:`Contour/Overlays/Popover`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`}}},u={args:{},render:(e={})=>{let t=document.createElement(`contour-popover`),n=document.createElement(`button`);n.textContent=`Toggle`,t.appendChild(n);let r=document.createElement(`div`);return r.textContent=`Popover content`,t.appendChild(r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-popover`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-popover/)}},d={args:{title:`Details`},render:(e={})=>{let t=document.createElement(`div`),n=document.createElement(`button`);n.textContent=`Open popover`;let r=document.createElement(`contour-popover`);return r.id=`storybook-popover-trigger`,r.setAttribute(`title`,e.title||`Details`),n.setAttribute(`popovertarget`,r.id),t.append(n,r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`button`),n=e.querySelector(`contour-popover`);await s(n).toHaveClass(/c-popover/);let r=!1;n.addEventListener(`contour:close`,()=>{r=!0}),t.click(),await s(n.matches(`:popover-open`)).toBe(!0),await c.keyboard(`{Escape}`),await s(r).toBe(!0),await s(n.matches(`:popover-open`)).toBe(!1)}},f=[`Default`,`TriggerAndDismiss`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}}})))()}p();export{u as Default,d as TriggerAndDismiss,f as __namedExportsOrder,l as default};