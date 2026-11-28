const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./interaction-IXtDOVRm.js","./rolldown-runtime-Dxh6kD9_.js","./core-xIgx_Kpf.js","./behaviours-Djbh66j9.js"])))=>i.map(i=>d[i]);
import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./preload-helper-DT1md7C8.js";var r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:r,userEvent:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Foundations/LateDefinition`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`primitive`}}},o={render:()=>{let e=document.createElement(`button`);return e.className=`c-btn`,e.setAttribute(`type`,`button`),e.textContent=`Native fallback`,e},play:async({canvasElement:e})=>{let t=e.querySelector(`button`);await r(t).toBeTruthy(),await r(t).toHaveTextContent(`Native fallback`),await r(t).toHaveAttribute(`type`,`button`)}},s={render:()=>{let e=document.createElement(`contour-btn`);return e.setAttribute(`label`,`Upgraded`),e},play:async({canvasElement:e})=>{await n(()=>import(`./interaction-IXtDOVRm.js`).then(e=>(e.t(),e.n)),__vite__mapDeps([0,1,2,3]),import.meta.url);let t=e.querySelector(`contour-btn`);await r(t).toBeTruthy(),await r(t).toHaveAttribute(`role`,`button`),await r(t).toHaveTextContent(`Upgraded`);let a=0;t.addEventListener(`contour:activate`,()=>{a+=1}),t.focus(),await i.keyboard(`{Enter}`),await r(a).toBe(1)}},c=[`NativeFallback`,`LateUpgrade`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => {
    const btn = document.createElement("button");
    btn.className = "c-btn";
    btn.setAttribute("type", "button");
    btn.textContent = "Native fallback";
    return btn;
  },
  play: async ({
    canvasElement
  }) => {
    const btn = canvasElement.querySelector("button");
    await expect(btn).toBeTruthy();
    await expect(btn).toHaveTextContent("Native fallback");
    // The fallback is a real, operable control before any component loads.
    await expect(btn).toHaveAttribute("type", "button");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-btn");
    el.setAttribute("label", "Upgraded");
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    // The element is defined after the fact; the upgrade must not require a
    // reload or a re-parent.
    await import("../dist/wc/interaction.mjs");
    const el = canvasElement.querySelector("contour-btn");
    await expect(el).toBeTruthy();
    await expect(el).toHaveAttribute("role", "button");
    await expect(el).toHaveTextContent("Upgraded");
    let activated = 0;
    el.addEventListener("contour:activate", () => {
      activated += 1;
    });
    el.focus();
    await userEvent.keyboard("{Enter}");
    await expect(activated).toBe(1);
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{s as LateUpgrade,o as NativeFallback,c as __namedExportsOrder,a as default};