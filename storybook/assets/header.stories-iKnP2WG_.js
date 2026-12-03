import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import"./iframe-HSWGLbBV.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";var r,i,a,o,s,c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{n(),t(),{expect:r}=__STORYBOOK_MODULE_TEST__,i={Default:null,Narrow390:`390px`,Compact320:`320px`,Zoom200:`640px`,LongLocalizedLabels:`390px`},a=e=>{let t=document.createElement(`header`);return t.className=`c-header`,t.innerHTML=`
    <div class="container c-header__inner">
      <a class="c-brand" href="#top">
        <span class="c-mark"><svg aria-hidden="true"><use href="#i-mark"></use></svg></span>
        <span class="c-brand__name">${e.brand}</span>
      </a>
      <nav class="c-header__nav" aria-label="Sections">
        <a href="#features">${e.nav[0]}</a>
        <a href="#pricing">${e.nav[1]}</a>
        <a href="#faq">${e.nav[2]}</a>
      </nav>
      <div class="c-header__actions">
        <button class="c-btn c-btn--icon c-btn--secondary c-scheme-toggle" type="button" aria-label="Switch to dark theme">
          <span class="c-scheme-toggle__icons" aria-hidden="true">
            <svg class="c-scheme-toggle__sun"><use href="#i-sun"></use></svg>
            <svg class="c-scheme-toggle__moon"><use href="#i-moon"></use></svg>
          </span>
        </button>
        <button class="c-btn c-btn--outline" type="button">${e.cta}</button>
      </div>
    </div>`,t},o={brand:`Contour`,nav:[`Features`,`Pricing`,`FAQ`],cta:`Get started`},s={brand:`Contour Routing Intelligence`,nav:[`Funktionsübersicht`,`Preisgestaltung`,`Häufig gestellte Fragen`],cta:`Jetzt loslegen`},c=e=>{let t=document.createElement(`div`);return i[e]&&(t.style.inlineSize=i[e],t.style.maxInlineSize=`100%`,t.style.marginInline=`auto`,t.style.border=`1px dashed var(--color-border)`),t.appendChild(a(e===`LongLocalizedLabels`?s:o)),t},l=async(e,t)=>{let n=e.querySelector(`.c-header`);await r(n).toBeTruthy(),await r(n.querySelector(`.c-brand`)).toBeTruthy(),await r(n.querySelector(`.c-header__nav`)).toBeTruthy(),await r(n.querySelector(`.c-header__actions .c-btn--outline`)).toBeTruthy();let i=e.querySelector(`.c-header__inner`),a=i.scrollWidth-i.clientWidth;r(a,`${t}: header inner overflows horizontally by ${a}px`).toBeLessThanOrEqual(1)},u={title:`Contour/Page/Header`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},d={render:()=>c(`Default`),play:async({canvasElement:e})=>l(e,`Default`)},f={render:()=>c(`Narrow390`),play:async({canvasElement:e})=>l(e,`Narrow390`)},p={render:()=>c(`Compact320`),play:async({canvasElement:e})=>l(e,`Compact320`)},m={render:()=>c(`Zoom200`),play:async({canvasElement:e})=>l(e,`Zoom200`)},h={render:()=>c(`LongLocalizedLabels`),play:async({canvasElement:e})=>l(e,`LongLocalizedLabels`)},g=[`Default`,`Narrow390`,`Compact320`,`Zoom200`,`LongLocalizedLabels`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => mount("Default"),
  play: async ({ canvasElement }) => assertHeaderFits(canvasElement, "Default"),
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => mount("Narrow390"),
  play: async ({ canvasElement }) => assertHeaderFits(canvasElement, "Narrow390"),
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => mount("Compact320"),
  play: async ({ canvasElement }) => assertHeaderFits(canvasElement, "Compact320"),
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => mount("Zoom200"),
  play: async ({ canvasElement }) => assertHeaderFits(canvasElement, "Zoom200"),
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => mount("LongLocalizedLabels"),
  play: async ({ canvasElement }) => assertHeaderFits(canvasElement, "LongLocalizedLabels"),
}`,...h.parameters?.docs?.source}}}})))()}_();export{p as Compact320,d as Default,h as LongLocalizedLabels,f as Narrow390,m as Zoom200,g as __namedExportsOrder,u as default};