import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-Bruwtiwj.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Map/GestureHints`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Gesture hint overlay (R37-107) — first-visit coaching for map gestures.
Lists pinch-to-zoom, drag-to-pan, rotate hints with a dismiss button.
Dismiss hides the overlay and persists a flag in localStorage (guarded).
Icons are decorative (aria-hidden) with visible text labels.`}}}},o=[{icon:`i-drag`,text:`Drag to pan`},{icon:`i-zoom`,text:`Pinch to zoom`},{icon:`i-refresh`,text:`Two-finger rotate`}],s={render:()=>{let e=document.createElement(`contour-map-area`);e.setAttribute(`aria-label`,`Map with gesture hints`),e.style.position=`relative`,e.style.inlineSize=`100%`,e.style.blockSize=`30rem`;let t=document.createElement(`div`);t.className=`c-gesture-hints`,t.setAttribute(`role`,`region`),t.setAttribute(`aria-label`,`Map gestures`);let n=document.createElement(`ul`);n.className=`c-gesture-hints__list`;for(let e of o){let t=document.createElement(`li`);t.className=`c-gesture-hints__item`;let r=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);r.setAttribute(`class`,`c-gesture-hints__icon`),r.setAttribute(`aria-hidden`,`true`);let i=document.createElementNS(`http://www.w3.org/2000/svg`,`use`);i.setAttribute(`href`,`#${e.icon}`),r.appendChild(i);let a=document.createElement(`span`);a.textContent=e.text,t.append(r,a),n.appendChild(t)}let r=document.createElement(`button`);r.type=`button`,r.className=`c-gesture-hints__dismiss`,r.textContent=`Got it`,r.addEventListener(`click`,()=>{t.hidden=!0;try{localStorage.setItem(`gesture-hints-dismissed`,`1`)}catch{}}),t.append(n,r),e.appendChild(t);try{localStorage.getItem(`gesture-hints-dismissed`)===`1`&&(t.hidden=!0)}catch{}return e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-area`);await i(t).toBeTruthy();let n=t.querySelector(`.c-gesture-hints`);await i(n).toBeTruthy(),await i(n.hidden).toBe(!1);let r=n.querySelectorAll(`.c-gesture-hints__item`);await i(r.length).toBeGreaterThanOrEqual(3);for(let e of r){let t=e.querySelector(`.c-gesture-hints__icon`);await i(t).toHaveAttribute(`aria-hidden`,`true`);let n=e.textContent.trim();await i(n.length).toBeGreaterThan(0)}let a=n.querySelector(`.c-gesture-hints__dismiss`);await i(a).toBeTruthy(),a.click(),await i(n.hidden).toBe(!0);let o=null;try{o=localStorage.getItem(`gesture-hints-dismissed`)}catch{}await i(o).toBe(`1`)}},c={render:()=>{try{localStorage.setItem(`gesture-hints-dismissed`,`1`)}catch{}let e=document.createElement(`contour-map-area`);e.setAttribute(`aria-label`,`Map with dismissed gesture hints`),e.style.position=`relative`,e.style.inlineSize=`100%`,e.style.blockSize=`30rem`;let t=document.createElement(`div`);t.className=`c-gesture-hints`,t.setAttribute(`role`,`region`),t.setAttribute(`aria-label`,`Map gestures`);let n=document.createElement(`ul`);n.className=`c-gesture-hints__list`;for(let e of o){let t=document.createElement(`li`);t.className=`c-gesture-hints__item`;let r=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);r.setAttribute(`class`,`c-gesture-hints__icon`),r.setAttribute(`aria-hidden`,`true`);let i=document.createElementNS(`http://www.w3.org/2000/svg`,`use`);i.setAttribute(`href`,`#${e.icon}`),r.appendChild(i);let a=document.createElement(`span`);a.textContent=e.text,t.append(r,a),n.appendChild(t)}let r=document.createElement(`button`);r.type=`button`,r.className=`c-gesture-hints__dismiss`,r.textContent=`Got it`,r.addEventListener(`click`,()=>{t.hidden=!0;try{localStorage.setItem(`gesture-hints-dismissed`,`1`)}catch{}}),t.append(n,r),e.appendChild(t);try{localStorage.getItem(`gesture-hints-dismissed`)===`1`&&(t.hidden=!0)}catch{}return e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-area`);await i(t).toBeTruthy();let n=t.querySelector(`.c-gesture-hints`);await i(n).toBeTruthy(),await i(n.hidden).toBe(!0);try{localStorage.removeItem(`gesture-hints-dismissed`)}catch{}}},l=[`Default`,`DismissedOnLoad`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const map = document.createElement("contour-map-area");
    map.setAttribute("aria-label", "Map with gesture hints");
    map.style.position = "relative";
    map.style.inlineSize = "100%";
    map.style.blockSize = "30rem";

    const hints = document.createElement("div");
    hints.className = "c-gesture-hints";
    hints.setAttribute("role", "region");
    hints.setAttribute("aria-label", "Map gestures");

    const list = document.createElement("ul");
    list.className = "c-gesture-hints__list";

    for (const h of HINTS) {
      const item = document.createElement("li");
      item.className = "c-gesture-hints__item";
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("class", "c-gesture-hints__icon");
      icon.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", \`#\${h.icon}\`);
      icon.appendChild(use);
      const span = document.createElement("span");
      span.textContent = h.text;
      item.append(icon, span);
      list.appendChild(item);
    }

    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.className = "c-gesture-hints__dismiss";
    dismiss.textContent = "Got it";
    dismiss.addEventListener("click", () => {
      hints.hidden = true;
      try { localStorage.setItem("gesture-hints-dismissed", "1"); } catch {}
    });

    hints.append(list, dismiss);
    map.appendChild(hints);

    // Restore dismissed state on load (guarded)
    try {
      if (localStorage.getItem("gesture-hints-dismissed") === "1") {
        hints.hidden = true;
      }
    } catch {}

    return map;
  },
  play: async ({ canvasElement }) => {
    const map = canvasElement.querySelector("contour-map-area");
    await expect(map).toBeTruthy();

    const hints = map.querySelector(".c-gesture-hints");
    await expect(hints).toBeTruthy();
    await expect(hints.hidden).toBe(false);

    // At least 3 hint items with text alternatives
    const items = hints.querySelectorAll(".c-gesture-hints__item");
    await expect(items.length).toBeGreaterThanOrEqual(3);
    for (const item of items) {
      const icon = item.querySelector(".c-gesture-hints__icon");
      await expect(icon).toHaveAttribute("aria-hidden", "true");
      const text = item.textContent.trim();
      await expect(text.length).toBeGreaterThan(0);
    }

    // Dismiss button exists and works
    const dismiss = hints.querySelector(".c-gesture-hints__dismiss");
    await expect(dismiss).toBeTruthy();
    dismiss.click();
    await expect(hints.hidden).toBe(true);

    // localStorage flag is set (guarded)
    let flag = null;
    try { flag = localStorage.getItem("gesture-hints-dismissed"); } catch {}
    await expect(flag).toBe("1");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    // Pre-set the dismissed flag
    try { localStorage.setItem("gesture-hints-dismissed", "1"); } catch {}

    const map = document.createElement("contour-map-area");
    map.setAttribute("aria-label", "Map with dismissed gesture hints");
    map.style.position = "relative";
    map.style.inlineSize = "100%";
    map.style.blockSize = "30rem";

    const hints = document.createElement("div");
    hints.className = "c-gesture-hints";
    hints.setAttribute("role", "region");
    hints.setAttribute("aria-label", "Map gestures");

    const list = document.createElement("ul");
    list.className = "c-gesture-hints__list";

    for (const h of HINTS) {
      const item = document.createElement("li");
      item.className = "c-gesture-hints__item";
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("class", "c-gesture-hints__icon");
      icon.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", \`#\${h.icon}\`);
      icon.appendChild(use);
      const span = document.createElement("span");
      span.textContent = h.text;
      item.append(icon, span);
      list.appendChild(item);
    }

    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.className = "c-gesture-hints__dismiss";
    dismiss.textContent = "Got it";
    dismiss.addEventListener("click", () => {
      hints.hidden = true;
      try { localStorage.setItem("gesture-hints-dismissed", "1"); } catch {}
    });

    hints.append(list, dismiss);
    map.appendChild(hints);

    // Restore dismissed state on load (guarded)
    try {
      if (localStorage.getItem("gesture-hints-dismissed") === "1") {
        hints.hidden = true;
      }
    } catch {}

    return map;
  },
  play: async ({ canvasElement }) => {
    const map = canvasElement.querySelector("contour-map-area");
    await expect(map).toBeTruthy();

    const hints = map.querySelector(".c-gesture-hints");
    await expect(hints).toBeTruthy();
    // Should be hidden on load due to persisted flag
    await expect(hints.hidden).toBe(true);

    // Clean up for other stories
    try { localStorage.removeItem("gesture-hints-dismissed"); } catch {}
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{s as Default,c as DismissedOnLoad,l as __namedExportsOrder,a as default};