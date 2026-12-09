import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-bnu_rN_K.js";import{t as i}from"./ui-feedback-CRHzehNb.js";import{n as a,r as o,t as s}from"./ui-data-BUv7tW5_.js";import{t as c}from"./ui-inputs-DGbB_af7.js";var l,u,d,f,p,m;function h(){return(h=e((()=>{n(),r(),i(),o(),a(),c(),s(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Overlays/HoverCard`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`}}},d=(e={})=>{let t=document.createElement(`contour-hover-card`);e.title&&t.setAttribute(`title`,e.title);let n=document.createElement(`button`);n.textContent=`Hover`,t.appendChild(n);let r=document.createElement(`div`);return r.textContent=`Card content`,t.appendChild(r),t},f={args:{},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-hover-card`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-hover-card/),await l(e.textContent).toContain(`Hover`),await l(e.textContent).toContain(`Card content`)}},p={args:{title:`Preview`},render:(e={})=>{let t=document.createElement(`contour-hover-card`);t.setAttribute(`title`,e.title||`Preview`);let n=document.createElement(`a`);return n.textContent=`Link`,n.href=`#`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-hover-card`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-hover-card/),await l(e.textContent).toContain(`Link`)}},m=[`Default`,`WithTitle`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {},
  render: renderDefault,
  play: async ({ canvasElement }) => {
    const h = canvasElement.querySelector("contour-hover-card");
    await expect(h).toBeTruthy();
    await expect(h).toHaveClass(/c-hover-card/);
    await expect(canvasElement.textContent).toContain("Hover");
    await expect(canvasElement.textContent).toContain("Card content");
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { title: "Preview" },
  render: (args = {}) => {
    const h = document.createElement("contour-hover-card");
    h.setAttribute("title", args.title || "Preview");
    const trigger = document.createElement("a");
    trigger.textContent = "Link";
    trigger.href = "#";
    h.appendChild(trigger);
    return h;
  },
  play: async ({ canvasElement }) => {
    const h = canvasElement.querySelector("contour-hover-card");
    await expect(h).toBeTruthy();
    await expect(h).toHaveClass(/c-hover-card/);
    await expect(canvasElement.textContent).toContain("Link");
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{f as Default,p as WithTitle,m as __namedExportsOrder,u as default};