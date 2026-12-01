import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-Bd92JIxA.js";import{t as n}from"./ui-feedback-Brof7_P1.js";import{n as r,r as i,t as a}from"./ui-data-CHivzivS.js";import{t as o}from"./ui-inputs-BWxLK84_.js";var s,c,l,u,d,f;function p(){return(p=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Overlays/HoverCard`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`}}},l=(e={})=>{let t=document.createElement(`contour-hover-card`);e.title&&t.setAttribute(`title`,e.title);let n=document.createElement(`button`);n.textContent=`Hover`,t.appendChild(n);let r=document.createElement(`div`);return r.textContent=`Card content`,t.appendChild(r),t},u={args:{},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-hover-card`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-hover-card/),await s(e.textContent).toContain(`Hover`),await s(e.textContent).toContain(`Card content`)}},d={args:{title:`Preview`},render:(e={})=>{let t=document.createElement(`contour-hover-card`);t.setAttribute(`title`,e.title||`Preview`);let n=document.createElement(`a`);return n.textContent=`Link`,n.href=`#`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-hover-card`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-hover-card/),await s(e.textContent).toContain(`Link`)}},f=[`Default`,`WithTitle`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {},
  render: renderDefault,
  play: async ({
    canvasElement
  }) => {
    const h = canvasElement.querySelector("contour-hover-card");
    await expect(h).toBeTruthy();
    await expect(h).toHaveClass(/c-hover-card/);
    await expect(canvasElement.textContent).toContain("Hover");
    await expect(canvasElement.textContent).toContain("Card content");
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Preview"
  },
  render: (args = {}) => {
    const h = document.createElement("contour-hover-card");
    h.setAttribute("title", args.title || "Preview");
    const trigger = document.createElement("a");
    trigger.textContent = "Link";
    trigger.href = "#";
    h.appendChild(trigger);
    return h;
  },
  play: async ({
    canvasElement
  }) => {
    const h = canvasElement.querySelector("contour-hover-card");
    await expect(h).toBeTruthy();
    await expect(h).toHaveClass(/c-hover-card/);
    await expect(canvasElement.textContent).toContain("Link");
  }
}`,...d.parameters?.docs?.source}}}})))()}p();export{u as Default,d as WithTitle,f as __namedExportsOrder,c as default};