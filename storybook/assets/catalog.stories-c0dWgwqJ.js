import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,r as n}from"./iframe-BshQtyrv.js";import{n as r,t as i}from"./runtime-BBPpYFU7.js";import{t as a}from"./interaction-D-KfEYki.js";import{t as o}from"./feedback-eXYSHOfW.js";import{t as s}from"./ui-atoms-Bucz6YsQ.js";import{t as c}from"./ui-feedback-CNrblm3G.js";import{t as l}from"./ui-menus-CwdCEkow.js";import{t as u}from"./ui-overlays-BHYOKQI7.js";import{t as d}from"./ui-inputs-B0f2AETk.js";import{t as f}from"./ui-data-K02wjjKd.js";import{t as p}from"./data-DvXEt-00.js";import{t as m}from"./content-Cho8I7G0.js";import{t as h}from"./dashboard-BUwzmrwj.js";import{t as g}from"./docs-CVR0zc5q.js";import{t as _}from"./forms-C7LBbiR2.js";import{t as v}from"./layout-BVnManNG.js";import{t as y}from"./map-BE4A5aC5.js";import{t as b}from"./misc-WlHkAjeV.js";import{t as x}from"./navigation-B0EYIGNi.js";import{t as S}from"./registration-frBNrntc.js";import{t as C}from"./shadow-B-9EkaR_.js";import{r as w,t as T}from"./fixtures-eBgUsXs8.js";var E,D,O,k;function A(){return(A=e((()=>{i(),n(),m(),h(),p(),g(),o(),_(),a(),v(),y(),b(),x(),S(),C(),s(),c(),l(),u(),d(),f(),w(),r(),{expect:E}=__STORYBOOK_MODULE_TEST__,D={title:`Contour/Catalog/Registered elements`,tags:[`autodocs`],parameters:{contour:{maturity:`composition`},a11y:{test:`todo`},issue:`SB-31`,a11yTodo:{owner:`Contour maintainers`,rootCause:`catalogue renders all registered elements without per-element a11y review`,mitigation:`promote mature elements to focused stories with dedicated a11y tests`,review:`2027-01-09`}}},O={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(14rem, 1fr))`,e.style.gap=`1rem`;let n=t.blocks.map(({name:e})=>`contour-`+e.slice(2)).filter(e=>customElements.get(e));for(let t of n){let n=document.createElement(`article`);n.style.display=`grid`,n.style.gap=`0.5rem`,n.style.padding=`1rem`,n.style.border=`1px solid var(--color-border)`;let r=document.createElement(`code`);r.textContent=t;let i=document.createElement(t);i.setAttribute(`aria-label`,t),T(i,t),n.append(r,i),e.appendChild(n)}return e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`article > :where(:not(code))`);await E(t.length).toBeGreaterThan(0);for(let e of t)await E(customElements.get(e.tagName.toLowerCase())).toBeTruthy()}},k=[`AllRegistered`],O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  render: () => {
    const root = document.createElement("div");
    root.style.display = "grid";
    root.style.gridTemplateColumns = "repeat(auto-fit, minmax(14rem, 1fr))";
    root.style.gap = "1rem";

    const tags = inventory.blocks
      .map(({ name }) => "contour-" + name.slice(2))
      .filter((tag) => customElements.get(tag));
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
  play: async ({ canvasElement }) => {
    const elements = canvasElement.querySelectorAll("article > :where(:not(code))");
    await expect(elements.length).toBeGreaterThan(0);
    for (const element of elements) {
      await expect(customElements.get(element.tagName.toLowerCase())).toBeTruthy();
    }
  },
}`,...O.parameters?.docs?.source}}}})))()}A();export{O as AllRegistered,k as __namedExportsOrder,D as default};