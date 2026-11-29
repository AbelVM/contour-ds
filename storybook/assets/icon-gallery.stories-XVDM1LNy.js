import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-DA4IhA55.js";var n,r,i,a,o;function s(){return(s=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Foundation/Icon gallery`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},i=`i-arrow-right.i-chevron-down.i-check.i-x.i-plus.i-search.i-sun.i-moon.i-monitor.i-copy.i-external.i-info.i-alert.i-check-circle.i-layers.i-gauge.i-route.i-pin.i-download.i-sliders.i-grid.i-crosshair.i-terminal.i-pen.i-zoom.i-zap.i-file.i-hash.i-refresh.i-filter.i-play.i-pause.i-folder.i-bell.i-menu.i-upload`.split(`.`),a={render:()=>{let e=document.createElement(`div`);e.style.cssText=`display:grid;grid-template-columns:repeat(auto-fill,minmax(4rem,1fr));gap:1rem`;for(let t of i){let n=document.createElement(`div`);n.style.cssText=`display:flex;flex-direction:column;align-items:center;gap:.25rem;font-size:var(--type-xs)`;let r=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);r.setAttribute(`viewBox`,`0 0 24 24`),r.setAttribute(`width`,`24`),r.setAttribute(`height`,`24`),r.setAttribute(`aria-hidden`,`true`);let i=document.createElementNS(`http://www.w3.org/2000/svg`,`use`);i.setAttribute(`href`,`#`+t),r.appendChild(i),n.appendChild(r);let a=document.createElement(`code`);a.textContent=t,n.appendChild(a),e.appendChild(n)}return e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`use`);await n(t.length).toBe(i.length)}},o=[`Gallery`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(4rem,1fr));gap:1rem";
    for (const id of ICONS) {
      const cell = document.createElement("div");
      cell.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:.25rem;font-size:var(--type-xs)";
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("width", "24");
      svg.setAttribute("height", "24");
      svg.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#" + id);
      svg.appendChild(use);
      cell.appendChild(svg);
      const label = document.createElement("code");
      label.textContent = id;
      cell.appendChild(label);
      grid.appendChild(cell);
    }
    return grid;
  },
  play: async ({
    canvasElement
  }) => {
    const uses = canvasElement.querySelectorAll("use");
    await expect(uses.length).toBe(ICONS.length);
  }
}`,...a.parameters?.docs?.source}}}})))()}s();export{a as Gallery,o as __namedExportsOrder,r as default};