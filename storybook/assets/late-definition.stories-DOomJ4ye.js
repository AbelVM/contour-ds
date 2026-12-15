const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./interaction-DsC0g378.js","./rolldown-runtime-Dxh6kD9_.js","./core-DR2zGMVj.js","./behaviours-CIUCuRGX.js","./core-url-BTmddv6K.js"])))=>i.map(i=>d[i]);
import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{n as r,t as i}from"./preload-helper-DT1md7C8.js";var a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:a,userEvent:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Foundations/LateDefinition`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`primitive`}}},c={render:()=>{let e=document.createElement(`button`);return e.className=`c-btn`,e.setAttribute(`type`,`button`),e.textContent=`Native fallback`,e},play:async({canvasElement:e})=>{let t=e.querySelector(`button`);await a(t).toBeTruthy(),await a(t).toHaveTextContent(`Native fallback`),await a(t).toHaveAttribute(`type`,`button`)}},l={render:()=>{let e=document.createElement(`contour-btn`);return e.setAttribute(`label`,`Upgraded`),e},play:async({canvasElement:e})=>{await i(()=>import(`./interaction-DsC0g378.js`).then(e=>(e.t(),e.n)),__vite__mapDeps([0,1,2,3,4]),import.meta.url);let t=e.querySelector(`contour-btn`);await a(t).toBeTruthy(),await a(t).toHaveAttribute(`role`,`button`),await a(t).toHaveTextContent(`Upgraded`);let n=0;t.addEventListener(`contour:activate`,()=>{n+=1}),t.focus(),await o.keyboard(`{Enter}`),await a(n).toBe(1)}},u=[`NativeFallback`,`LateUpgrade`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const btn = document.createElement("button");
    btn.className = "c-btn";
    btn.setAttribute("type", "button");
    btn.textContent = "Native fallback";
    return btn;
  },
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector("button");
    await expect(btn).toBeTruthy();
    await expect(btn).toHaveTextContent("Native fallback");
    // The fallback is a real, operable control before any component loads.
    await expect(btn).toHaveAttribute("type", "button");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-btn");
    el.setAttribute("label", "Upgraded");
    return el;
  },
  play: async ({ canvasElement }) => {
    // The element is defined after the fact; the upgrade must not require a
    // reload or a re-parent.
    await import("../dist/wc/interaction.mjs");
    const el = canvasElement.querySelector("contour-btn");
    await expect(el).toBeTruthy();
    await expect(el).toHaveAttribute("role", "button");
    await expect(el).toHaveTextContent("Upgraded");

    let activated = 0;
    el.addEventListener("contour:activate", () => { activated += 1; });
    el.focus();
    await userEvent.keyboard("{Enter}");
    await expect(activated).toBe(1);
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as LateUpgrade,c as NativeFallback,u as __namedExportsOrder,s as default};