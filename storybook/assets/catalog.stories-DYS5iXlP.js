import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,r as n}from"./iframe-9J1jd4c3.js";import{n as r,t as i}from"./runtime-BBPpYFU7.js";import{t as a}from"./interaction-CMLVsDZD.js";import{t as o}from"./feedback-D_AgIBLO.js";import{t as s}from"./ui-atoms-DsdiA4FP.js";import{t as c}from"./ui-feedback-BwEAqyIT.js";import{t as l}from"./ui-menus-Ce5HvycW.js";import{t as u}from"./ui-overlays-Dc9j9lrS.js";import{t as d}from"./ui-inputs-DKM9rBUi.js";import{t as f}from"./ui-data-BGgbN1k8.js";import{t as p}from"./data-DjEZTL1z.js";import{t as m}from"./content-C3qvzl_S.js";import{t as h}from"./dashboard-DCCyfh80.js";import{t as g}from"./docs-f3gJRowB.js";import{t as _}from"./forms-By4KL6iw.js";import{t as v}from"./layout-BRfpyZtW.js";import{t as y}from"./map-kzMmx5Jj.js";import{t as b}from"./misc-Da7z9oKT.js";import{t as x}from"./navigation-KMPh91hg.js";import{t as S}from"./registration-CLIDddfX.js";import{t as C}from"./shadow-C_-lrhDr.js";import{r as w,t as T}from"./fixtures-eBgUsXs8.js";var E,D,O,k;function A(){return(A=e((()=>{i(),n(),m(),h(),p(),g(),o(),_(),a(),v(),y(),b(),x(),S(),C(),s(),c(),l(),u(),d(),f(),w(),r(),{expect:E}=__STORYBOOK_MODULE_TEST__,D={title:`Contour/Catalog/Registered elements`,tags:[`autodocs`],parameters:{contour:{maturity:`composition`},a11y:{test:`todo`},issue:`SB-31`,a11yTodo:{owner:`Contour maintainers`,rootCause:`catalogue renders all registered elements without per-element a11y review`,mitigation:`promote mature elements to focused stories with dedicated a11y tests`,review:`2027-01-09`}}},O={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(14rem, 1fr))`,e.style.gap=`1rem`;let n=t.blocks.map(({name:e})=>`contour-`+e.slice(2)).filter(e=>customElements.get(e));for(let t of n){let n=document.createElement(`article`);n.style.display=`grid`,n.style.gap=`0.5rem`,n.style.padding=`1rem`,n.style.border=`1px solid var(--color-border)`;let r=document.createElement(`code`);r.textContent=t;let i=document.createElement(t);i.setAttribute(`aria-label`,t),T(i,t),n.append(r,i),e.appendChild(n)}return e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`article > :where(:not(code))`);await E(t.length).toBeGreaterThan(0);for(let e of t)await E(customElements.get(e.tagName.toLowerCase())).toBeTruthy()}},k=[`AllRegistered`],O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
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