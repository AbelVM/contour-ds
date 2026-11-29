import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import"./iframe-CyRqbzv-.js";import{t}from"./interaction-BWMS_Z74.js";import{t as n}from"./feedback-CIADfA-Y.js";import{n as r,t as i}from"./contour.components-D9OASNIj.js";import{t as a}from"./ui-atoms-DA4IhA55.js";import{t as o}from"./ui-feedback-1Lw7Onmi.js";import{i as s,n as c,r as l,t as u}from"./ui-data-CC59Hy54.js";import{t as d}from"./data-EVCI54f_.js";import{t as f}from"./content-CKvBTKuv.js";import{t as p}from"./dashboard-03DqSTlw.js";import{t as m}from"./docs-aWTY03zN.js";import{t as h}from"./forms-DIfEpWB5.js";import{t as g}from"./layout-Bb2Jaip_.js";import{t as _}from"./map-4220zuUQ.js";import{t as v}from"./misc-tmEA9NCW.js";import{t as y}from"./navigation-COThUyB_.js";import{t as b}from"./registration-Dk_X-H02.js";import{t as x}from"./shadow-CNJhxcHu.js";import{r as S,t as C}from"./fixtures-eBgUsXs8.js";var w,T,E,D;function O(){return(O=e((()=>{r(),f(),p(),d(),m(),n(),h(),t(),g(),_(),v(),y(),b(),x(),a(),o(),s(),l(),c(),u(),S(),{expect:w}=__STORYBOOK_MODULE_TEST__,T={title:`Contour/Catalog/Registered elements`,tags:[`autodocs`],parameters:{contour:{maturity:`composition`},a11y:{test:`todo`},issue:`SB-31`,a11yTodo:{owner:`Contour maintainers`,rootCause:`catalogue renders all registered elements without per-element a11y review`,mitigation:`promote mature elements to focused stories with dedicated a11y tests`,review:`2026-12-01`}}},E={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(14rem, 1fr))`,e.style.gap=`1rem`;let t=i.blocks.map(({name:e})=>`contour-`+e.slice(2)).filter(e=>customElements.get(e));for(let n of t){let t=document.createElement(`article`);t.style.display=`grid`,t.style.gap=`0.5rem`,t.style.padding=`1rem`,t.style.border=`1px solid var(--color-border)`;let r=document.createElement(`code`);r.textContent=n;let i=document.createElement(n);i.setAttribute(`aria-label`,n),C(i,n),t.append(r,i),e.appendChild(t)}return e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`article > :where(:not(code))`);await w(t.length).toBeGreaterThan(0);for(let e of t)await w(customElements.get(e.tagName.toLowerCase())).toBeTruthy()}},D=[`AllRegistered`],E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  render: () => {
    const root = document.createElement("div");
    root.style.display = "grid";
    root.style.gridTemplateColumns = "repeat(auto-fit, minmax(14rem, 1fr))";
    root.style.gap = "1rem";
    const tags = inventory.blocks.map(({
      name
    }) => "contour-" + name.slice(2)).filter(tag => customElements.get(tag));
    for (const tag of tags) {
      const card = document.createElement("article");
      card.style.display = "grid";
      card.style.gap = "0.5rem";
      card.style.padding = "1rem";
      card.style.border = "1px solid var(--color-border)";
      const label = document.createElement("code");
      label.textContent = tag;
      const element = document.createElement(tag);
      element.setAttribute("aria-label", tag);
      applyFixture(element, tag);
      card.append(label, element);
      root.appendChild(card);
    }
    return root;
  },
  play: async ({
    canvasElement
  }) => {
    const elements = canvasElement.querySelectorAll("article > :where(:not(code))");
    await expect(elements.length).toBeGreaterThan(0);
    for (const element of elements) {
      await expect(customElements.get(element.tagName.toLowerCase())).toBeTruthy();
    }
  }
}`,...E.parameters?.docs?.source}}}})))()}O();export{E as AllRegistered,D as __namedExportsOrder,T as default};