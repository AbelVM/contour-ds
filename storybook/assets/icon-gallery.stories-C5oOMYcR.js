import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-3eYqesMg.js";var i,a,o,s,c;function l(){return(l=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Foundations/Icon gallery`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o=`i-mark.i-arrow-right.i-chevron-down.i-chevron-left.i-check.i-x.i-plus.i-search.i-sun.i-moon.i-monitor.i-copy.i-external.i-link.i-info.i-alert.i-check-circle.i-layers.i-gauge.i-route.i-pin.i-download.i-sliders.i-grid.i-crosshair.i-terminal.i-pen.i-zoom.i-zap.i-file.i-hash.i-arrow-up.i-arrow-down.i-minus.i-refresh.i-filter.i-chevron-right.i-play.i-pause.i-folder.i-database.i-activity.i-clock.i-trending-up.i-battery.i-drag.i-chevrons-left.i-chevrons-right.i-upload.i-bell.i-menu.i-square.i-circle.i-triangle.i-lasso.i-footprints.i-bike.i-car.i-bus.i-maximize`.split(`.`),s={render:()=>{let e=document.createElement(`div`);e.style.cssText=`display:grid;grid-template-columns:repeat(auto-fill,minmax(4rem,1fr));gap:1rem`;for(let t of o){let n=document.createElement(`div`);n.style.cssText=`display:flex;flex-direction:column;align-items:center;gap:.25rem;font-size:var(--type-xs)`;let r=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);r.setAttribute(`viewBox`,`0 0 24 24`),r.setAttribute(`width`,`24`),r.setAttribute(`height`,`24`),r.setAttribute(`aria-hidden`,`true`);let i=document.createElementNS(`http://www.w3.org/2000/svg`,`use`);i.setAttribute(`href`,`#`+t),r.appendChild(i),n.appendChild(r);let a=document.createElement(`code`);a.textContent=t,n.appendChild(a),e.appendChild(n)}return e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`use`);await i(t.length).toBe(o.length);let n=new Set([...document.querySelectorAll(`symbol`)].map(e=>e.id));for(let e of t)await i(n.has(e.getAttribute(`href`).slice(1))).toBe(!0)}},c=[`Gallery`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
  play: async ({ canvasElement }) => {
    const uses = canvasElement.querySelectorAll("use");
    await expect(uses.length).toBe(ICONS.length);
    // Every glyph resolves: the preview inlines the sprite, so each <use>
    // must name a <symbol> that exists — a renamed icon fails here, not
    // as a silent blank cell.
    const spriteIds = new Set(
      [...document.querySelectorAll("symbol")].map((s) => s.id),
    );
    for (const use of uses) {
      await expect(spriteIds.has(use.getAttribute("href").slice(1))).toBe(true);
    }
  },
}`,...s.parameters?.docs?.source}}}})))()}l();export{s as Gallery,c as __namedExportsOrder,a as default};