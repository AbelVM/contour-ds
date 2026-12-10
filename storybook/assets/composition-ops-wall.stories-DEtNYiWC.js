import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-Bzbfx5UR.js";import{t as i}from"./data-export-BFkTzbip.js";import{t as a}from"./dashboard-De8txSia.js";import{t as o}from"./misc-Dr_gwCMb.js";var s,c,l,u;function d(){return(d=e((()=>{n(),a(),r(),o(),i(),t(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Compositions/OpsWall`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-dash-shell`);t.id=`ow-shell`;let n=document.createElement(`contour-streaming-chart`);n.id=`ow-chart`,n.setAttribute(`line`,`M0 100 30 90 60 95 90 80 120 85`),n.setAttribute(`dot`,`120 85`);let r=document.createElement(`contour-activity-feed`);r.id=`ow-feed`;let i=document.createElement(`contour-dash-freshness`);i.id=`ow-freshness`;let a=document.createElement(`div`);a.className=`c-brownout`,a.id=`ow-brownout`,a.setAttribute(`data-level`,`0`);let o=document.createElement(`span`);o.className=`c-brownout__label`,o.textContent=`Level 0`,a.appendChild(o);let s=document.createElement(`input`);s.type=`range`,s.id=`ow-level`,s.min=`0`,s.max=`3`,s.value=`0`,s.setAttribute(`aria-label`,`Brownout level`),s.addEventListener(`input`,()=>{a.setAttribute(`data-level`,s.value),o.textContent=`Level `+s.value});let c=document.createElement(`contour-error-boundary`);c.id=`ow-boundary`,c.setAttribute(`fallback`,`Widget failed`);let l=document.createElement(`p`);l.textContent=`Widget content`,c.appendChild(l);let u=document.createElement(`button`);u.className=`c-button c-button--secondary`,u.id=`ow-wake`,u.type=`button`,u.setAttribute(`aria-pressed`,`false`),u.textContent=`Wake lock: off`;let d=!1;return u.addEventListener(`click`,async()=>{try{d?d=!1:(navigator.wakeLock&&navigator.wakeLock.request&&await navigator.wakeLock.request(`screen`),d=!0)}catch{d=!d}u.setAttribute(`aria-pressed`,String(d)),u.textContent=d?`Wake lock: on`:`Wake lock: off`}),t.append(n,r,i,a,s,c,u),e.append(t),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#ow-level`),n=e.querySelector(`#ow-brownout`),r=e.querySelector(`#ow-wake`),i=e.querySelector(`#ow-boundary`);await s(e.querySelector(`#ow-chart`)).toBeTruthy(),await s(e.querySelector(`#ow-feed`)).toBeTruthy(),await s(e.querySelector(`#ow-freshness`)).toBeTruthy(),await s(i).toBeTruthy(),t.value=`2`,t.dispatchEvent(new Event(`input`,{bubbles:!0})),await s(n).toHaveAttribute(`data-level`,`2`),navigator.wakeLock||Object.defineProperty(navigator,"wakeLock",{value:{request:async()=>({release:async()=>{}})},configurable:!0}),r.click();for(let e=0;e<40&&r.getAttribute(`aria-pressed`)!==`true`;e++)await new Promise(e=>setTimeout(e,25));await s(r).toHaveAttribute(`aria-pressed`,`true`),await s(r.textContent).toBe(`Wake lock: on`),r.click();for(let e=0;e<40&&r.getAttribute(`aria-pressed`)!==`false`;e++)await new Promise(e=>setTimeout(e,25));await s(r).toHaveAttribute(`aria-pressed`,`false`),await s(r.textContent).toBe(`Wake lock: off`),i.setAttribute(`error`,`boom`),await s(e.querySelector(`[data-fallback]`)).toBeTruthy()}},u=[`OpsWall`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const shell = document.createElement("contour-dash-shell");
    shell.id = "ow-shell";

    const chart = document.createElement("contour-streaming-chart");
    chart.id = "ow-chart";
    chart.setAttribute("line", "M0 100 30 90 60 95 90 80 120 85");
    chart.setAttribute("dot", "120 85");

    const feed = document.createElement("contour-activity-feed");
    feed.id = "ow-feed";

    const freshness = document.createElement("contour-dash-freshness");
    freshness.id = "ow-freshness";

    const brownout = document.createElement("div");
    brownout.className = "c-brownout";
    brownout.id = "ow-brownout";
    brownout.setAttribute("data-level", "0");
    const brownoutLabel = document.createElement("span");
    brownoutLabel.className = "c-brownout__label";
    brownoutLabel.textContent = "Level 0";
    brownout.appendChild(brownoutLabel);

    const levelControl = document.createElement("input");
    levelControl.type = "range";
    levelControl.id = "ow-level";
    levelControl.min = "0";
    levelControl.max = "3";
    levelControl.value = "0";
    levelControl.setAttribute("aria-label", "Brownout level");
    levelControl.addEventListener("input", () => {
      brownout.setAttribute("data-level", levelControl.value);
      brownoutLabel.textContent = "Level " + levelControl.value;
    });

    const boundary = document.createElement("contour-error-boundary");
    boundary.id = "ow-boundary";
    boundary.setAttribute("fallback", "Widget failed");
    const child = document.createElement("p");
    child.textContent = "Widget content";
    boundary.appendChild(child);

    const wakeBtn = document.createElement("button");
    wakeBtn.className = "c-button c-button--secondary";
    wakeBtn.id = "ow-wake";
    wakeBtn.type = "button";
    wakeBtn.setAttribute("aria-pressed", "false");
    wakeBtn.textContent = "Wake lock: off";
    let wakeActive = false;
    wakeBtn.addEventListener("click", async () => {
      try {
        if (!wakeActive) {
          if (navigator.wakeLock && navigator.wakeLock.request) {
            await navigator.wakeLock.request("screen");
          }
          wakeActive = true;
        } else {
          wakeActive = false;
        }
      } catch (e) {
        wakeActive = !wakeActive;
      }
      wakeBtn.setAttribute("aria-pressed", String(wakeActive));
      wakeBtn.textContent = wakeActive ? "Wake lock: on" : "Wake lock: off";
    });

    shell.append(chart, feed, freshness, brownout, levelControl, boundary, wakeBtn);
    wrap.append(shell);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const level = canvasElement.querySelector("#ow-level");
    const brownout = canvasElement.querySelector("#ow-brownout");
    const wake = canvasElement.querySelector("#ow-wake");
    const boundary = canvasElement.querySelector("#ow-boundary");

    await expect(canvasElement.querySelector("#ow-chart")).toBeTruthy();
    await expect(canvasElement.querySelector("#ow-feed")).toBeTruthy();
    await expect(canvasElement.querySelector("#ow-freshness")).toBeTruthy();
    await expect(boundary).toBeTruthy();

    level.value = "2";
    level.dispatchEvent(new Event("input", { bubbles: true }));
    await expect(brownout).toHaveAttribute("data-level", "2");

    if (!navigator.wakeLock) {
      Object.defineProperty(navigator, "wakeLock", { value: { request: async () => ({ release: async () => {} }) }, configurable: true });
    }
    wake.click();
    // The wake-lock handler awaits navigator.wakeLock.request() — poll briefly.
    for (let i = 0; i < 40 && wake.getAttribute("aria-pressed") !== "true"; i++) {
      await new Promise((r) => setTimeout(r, 25));
    }
    await expect(wake).toHaveAttribute("aria-pressed", "true");
    await expect(wake.textContent).toBe("Wake lock: on");
    wake.click();
    for (let i = 0; i < 40 && wake.getAttribute("aria-pressed") !== "false"; i++) {
      await new Promise((r) => setTimeout(r, 25));
    }
    await expect(wake).toHaveAttribute("aria-pressed", "false");
    await expect(wake.textContent).toBe("Wake lock: off");

    boundary.setAttribute("error", "boom");
    await expect(canvasElement.querySelector("[data-fallback]")).toBeTruthy();
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as OpsWall,u as __namedExportsOrder,c as default};