import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import"./iframe-5sHOqC2d.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./interaction-DCzbQCCo.js";import{t as i}from"./feedback-CTeVERyJ.js";import{n as a,t as o}from"./contour.components-BOhyYN5g.js";import{t as s}from"./ui-atoms-B-fxotKi.js";import{t as c}from"./ui-feedback-CRSJN--Z.js";import{n as l,t as u}from"./ui-data-dtD8Cwzp.js";import{t as d}from"./ui-overlays-YzjMCz6k.js";import{t as f}from"./ui-inputs-CcJmt6AU.js";import{t as p}from"./data-Bzbfx5UR.js";import{t as m}from"./content-Dyyktf8Z.js";import{t as h}from"./dashboard-De8txSia.js";import{t as g}from"./docs-CpiIYpDX.js";import{t as _}from"./forms-DMaeSIZK.js";import{t as v}from"./layout-Dy_uF4nz.js";import{t as y}from"./map-CdUZ443c.js";import{t as b}from"./misc-Dr_gwCMb.js";import{t as x}from"./navigation-CfWbUDBK.js";import{t as S}from"./registration-CZinclkZ.js";import{t as C}from"./shadow-C-yHl7xQ.js";import{r as w,t as T}from"./fixtures-eBgUsXs8.js";var E,D,O,k;function A(){return(A=e((()=>{n(),a(),m(),h(),p(),g(),i(),_(),r(),v(),y(),b(),x(),S(),C(),s(),c(),l(),d(),f(),u(),w(),t(),{expect:E}=__STORYBOOK_MODULE_TEST__,D={title:`Contour/Catalog/Registered elements`,tags:[`autodocs`],parameters:{contour:{maturity:`composition`},a11y:{test:`todo`},issue:`SB-31`,a11yTodo:{owner:`Contour maintainers`,rootCause:`catalogue renders all registered elements without per-element a11y review`,mitigation:`promote mature elements to focused stories with dedicated a11y tests`,review:`2027-01-09`}}},O={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(14rem, 1fr))`,e.style.gap=`1rem`;let t=o.blocks.map(({name:e})=>`contour-`+e.slice(2)).filter(e=>customElements.get(e));for(let n of t){let t=document.createElement(`article`);t.style.display=`grid`,t.style.gap=`0.5rem`,t.style.padding=`1rem`,t.style.border=`1px solid var(--color-border)`;let r=document.createElement(`code`);r.textContent=n;let i=document.createElement(n);i.setAttribute(`aria-label`,n),T(i,n),t.append(r,i),e.appendChild(t)}return e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`article > :where(:not(code))`);await E(t.length).toBeGreaterThan(0);for(let e of t)await E(customElements.get(e.tagName.toLowerCase())).toBeTruthy()}},k=[`AllRegistered`],O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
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