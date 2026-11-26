import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import"./iframe-BJb82bN5.js";import{t}from"./interaction-DkoD36jG.js";import{t as n}from"./feedback-ByHxLVkR.js";import{n as r,t as i}from"./contour.components-u1xJ8MUt.js";import{t as a}from"./ui-DxNyrBFH.js";import{t as o}from"./data-BeCtURT1.js";import{t as s}from"./content--qd0aQLX.js";import{t as c}from"./dashboard-X8HmuVRe.js";import{t as l}from"./docs-eGfQ7YLd.js";import{t as u}from"./forms-BbnDEm3c.js";import{t as d}from"./layout-Dq0ev4kk.js";import{t as f}from"./map-DL19Xy3B.js";import{t as p}from"./misc-DQz4dT9k.js";import{t as m}from"./navigation-nYpH1BnB.js";import{t as h}from"./registration-B5sEbQ3B.js";import{t as g}from"./shadow-Bq5uZhpX.js";import{r as _,t as v}from"./fixtures-B2zQy-Gu.js";var y,b,x,S;function C(){return(C=e((()=>{r(),s(),c(),o(),l(),n(),u(),t(),d(),f(),p(),m(),h(),g(),a(),_(),{expect:y}=__STORYBOOK_MODULE_TEST__,b={title:`Contour/Catalog/Registered elements`,tags:[`autodocs`],parameters:{contour:{maturity:`composition`},a11y:{test:`todo`},issue:`SB-31`,a11yTodo:{owner:`Contour maintainers`,rootCause:`catalogue renders all registered elements without per-element a11y review`,mitigation:`promote mature elements to focused stories with dedicated a11y tests`,review:`2026-12-01`}}},x={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(14rem, 1fr))`,e.style.gap=`1rem`;let t=i.blocks.map(({name:e})=>`contour-`+e.slice(2)).filter(e=>customElements.get(e));for(let n of t){let t=document.createElement(`article`);t.style.display=`grid`,t.style.gap=`0.5rem`,t.style.padding=`1rem`,t.style.border=`1px solid var(--color-border)`;let r=document.createElement(`code`);r.textContent=n;let i=document.createElement(n);i.setAttribute(`aria-label`,n),v(i,n),t.append(r,i),e.appendChild(t)}return e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`article > :where(:not(code))`);await y(t.length).toBeGreaterThan(0);for(let e of t)await y(customElements.get(e.tagName.toLowerCase())).toBeTruthy()}},S=[`AllRegistered`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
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
}`,...x.parameters?.docs?.source}}}})))()}C();export{x as AllRegistered,S as __namedExportsOrder,b as default};