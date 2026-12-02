import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import"./iframe-BESijRND.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./interaction-CImNfz3Y.js";import{t as i}from"./feedback-CFH3HQpH.js";import{n as a,t as o}from"./contour.components-DrNSwXe5.js";import{t as s}from"./ui-atoms-B3e26goE.js";import{t as c}from"./ui-feedback-D1_W7SM-.js";import{n as l,r as u,t as d}from"./ui-data-BuAoW3VV.js";import{t as f}from"./ui-inputs-cmT5GzQR.js";import{t as p}from"./data-Cb1NeICN.js";import{t as m}from"./content-DcXq0Fc9.js";import{t as h}from"./dashboard-CGWdXsbJ.js";import{t as g}from"./docs-B48ULY4b.js";import{t as _}from"./forms-DSBzudEF.js";import{t as v}from"./layout-D2wzeTMR.js";import{t as y}from"./map-DWW67uWy.js";import{t as b}from"./misc-PciJbB9v.js";import{t as x}from"./navigation-LQupr7DW.js";import{t as S}from"./registration-Dv_QUeQw.js";import{t as C}from"./shadow-DsHN0e5A.js";import{r as w,t as T}from"./fixtures-eBgUsXs8.js";var E,D,O,k;function A(){return(A=e((()=>{n(),a(),m(),h(),p(),g(),i(),_(),r(),v(),y(),b(),x(),S(),C(),s(),c(),u(),l(),f(),d(),w(),t(),{expect:E}=__STORYBOOK_MODULE_TEST__,D={title:`Contour/Catalog/Registered elements`,tags:[`autodocs`],parameters:{contour:{maturity:`composition`},a11y:{test:`todo`},issue:`SB-31`,a11yTodo:{owner:`Contour maintainers`,rootCause:`catalogue renders all registered elements without per-element a11y review`,mitigation:`promote mature elements to focused stories with dedicated a11y tests`,review:`2026-12-01`}}},O={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(14rem, 1fr))`,e.style.gap=`1rem`;let t=o.blocks.map(({name:e})=>`contour-`+e.slice(2)).filter(e=>customElements.get(e));for(let n of t){let t=document.createElement(`article`);t.style.display=`grid`,t.style.gap=`0.5rem`,t.style.padding=`1rem`,t.style.border=`1px solid var(--color-border)`;let r=document.createElement(`code`);r.textContent=n;let i=document.createElement(n);i.setAttribute(`aria-label`,n),T(i,n),t.append(r,i),e.appendChild(t)}return e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`article > :where(:not(code))`);await E(t.length).toBeGreaterThan(0);for(let e of t)await E(customElements.get(e.tagName.toLowerCase())).toBeTruthy()}},k=[`AllRegistered`],O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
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