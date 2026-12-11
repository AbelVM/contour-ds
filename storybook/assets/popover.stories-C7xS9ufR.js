import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-Bucz6YsQ.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-K02wjjKd.js";var l,u,d,f,p,m;function h(){return(h=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l,userEvent:u}=__STORYBOOK_MODULE_TEST__,d={title:`Contour/Overlays/Popover`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`}}},f={args:{},render:(e={})=>{let t=document.createElement(`contour-popover`),n=document.createElement(`button`);n.textContent=`Toggle`,t.appendChild(n);let r=document.createElement(`div`);return r.textContent=`Popover content`,t.appendChild(r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-popover`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-popover/)}},p={args:{title:`Details`},render:(e={})=>{let t=document.createElement(`div`),n=document.createElement(`button`);n.textContent=`Open popover`;let r=document.createElement(`contour-popover`);return r.id=`storybook-popover-trigger`,r.setAttribute(`title`,e.title||`Details`),n.setAttribute(`popovertarget`,r.id),t.append(n,r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`button`),n=e.querySelector(`contour-popover`);await l(n).toHaveClass(/c-popover/);let r=!1;n.addEventListener(`contour:close`,()=>{r=!0}),t.click(),await l(n.matches(`:popover-open`)).toBe(!0),await u.keyboard(`{Escape}`),await l(r).toBe(!0),await l(n.matches(`:popover-open`)).toBe(!1)}},m=[`Default`,`TriggerAndDismiss`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-popover");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-popover/);
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { title: "Details" },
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
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector("button");
    const popover = canvasElement.querySelector("contour-popover");
    await expect(popover).toHaveClass(/c-popover/);
    let closed = false;
    popover.addEventListener("contour:close", () => { closed = true; });
    trigger.click();
    await expect(popover.matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect(closed).toBe(true);
    await expect(popover.matches(":popover-open")).toBe(false);
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{f as Default,p as TriggerAndDismiss,m as __namedExportsOrder,d as default};