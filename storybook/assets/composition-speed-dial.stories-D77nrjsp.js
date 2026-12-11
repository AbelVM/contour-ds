import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-overlays-BHYOKQI7.js";function i(){let e=document.createElement(`div`);e.className=`c-speed-dial`,e.dataset.open=`false`,e.style.setProperty(`--space-md`,`var(--space-md)`);let t=document.createElement(`button`);t.type=`button`,t.className=`c-fab c-fab--flow`,t.setAttribute(`aria-label`,`Open actions`),t.setAttribute(`aria-expanded`,`false`),t.setAttribute(`aria-controls`,`speed-dial-actions`),t.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><use href="${l.menu}" /></svg>`;let n=document.createElement(`div`);n.id=`speed-dial-actions`,n.className=`c-speed-dial__actions`,n.setAttribute(`role`,`menu`),n.setAttribute(`aria-orientation`,`vertical`),u.forEach((r,i)=>{let a=document.createElement(`button`);a.type=`button`,a.className=`c-speed-dial__action`,a.setAttribute(`role`,`menuitem`),a.setAttribute(`data-action`,r.id),a.style.setProperty(`--_delay`,`${i*60}ms`),a.innerHTML=`
      <svg aria-hidden="true" viewBox="0 0 24 24"><use href="${r.icon}" /></svg>
      <span>${r.label}</span>
    `,a.addEventListener(`click`,()=>{console.log(`[SpeedDial] Action: ${r.label}`),e.dataset.open=`false`,t.setAttribute(`aria-expanded`,`false`),t.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><use href="${l.menu}" /></svg>`,t.focus()}),n.appendChild(a)}),e.appendChild(n),e.appendChild(t);let r=!1,i=()=>{r=!0,e.dataset.open=`true`,t.setAttribute(`aria-expanded`,`true`),t.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><use href="${l.close}" /></svg>`;let i=n.querySelector(`.c-speed-dial__action`);i&&i.focus()},a=(n=!0)=>{r=!1,e.dataset.open=`false`,t.setAttribute(`aria-expanded`,`false`),t.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><use href="${l.menu}" /></svg>`,n&&t.focus()};return t.addEventListener(`click`,()=>{r?a():i()}),n.addEventListener(`keydown`,e=>{let t=Array.from(n.querySelectorAll(`.c-speed-dial__action`)),r=t.indexOf(document.activeElement);r!==-1&&(e.key===`ArrowDown`?(e.preventDefault(),t[(r+1)%t.length].focus()):e.key===`ArrowUp`?(e.preventDefault(),t[(r-1+t.length)%t.length].focus()):e.key===`Escape`?(e.preventDefault(),a()):e.key===`Home`?(e.preventDefault(),t[0].focus()):e.key===`End`&&(e.preventDefault(),t[t.length-1].focus()))}),document.addEventListener(`click`,t=>{r&&!e.contains(t.target)&&a()},!0),t.addEventListener(`keydown`,e=>{e.key===`Escape`&&r&&(e.preventDefault(),a())}),e}var a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:a,userEvent:o,waitFor:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Compositions/SpeedDial`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`FAB speed dial (R37-108) — a labelled action cluster that reveals from a
FAB toggle. Actions: Locate, Layers, Fullscreen (consumer-wired stubs).
Keyboard: Escape closes and returns focus to toggle; ArrowUp/Down cycles
focus among actions. Click outside closes.`}}}},l={locate:`#i-crosshair`,layers:`#i-layers`,fullscreen:`#i-maximize`,menu:`#i-menu`,close:`#i-x`},u=[{id:`locate`,label:`Locate`,icon:l.locate},{id:`layers`,label:`Layers`,icon:l.layers},{id:`fullscreen`,label:`Fullscreen`,icon:l.fullscreen}],d={render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`.c-speed-dial`),n=t.querySelector(`.c-fab`),r=t.querySelector(`.c-speed-dial__actions`),i=Array.from(r.querySelectorAll(`.c-speed-dial__action`));await a(t.dataset.open).toBe(`false`),await a(n.getAttribute(`aria-expanded`)).toBe(`false`),await a(r).toHaveStyle({opacity:`0`}),await o.click(n),await a(t.dataset.open).toBe(`true`),await a(n.getAttribute(`aria-expanded`)).toBe(`true`);for(let e=0;e<40&&getComputedStyle(r).opacity!==`1`;e++)await new Promise(e=>setTimeout(e,25));await a(r).toHaveStyle({opacity:`1`}),await a(document.activeElement).toBe(i[0]),await o.keyboard(`{ArrowDown}`),await a(document.activeElement).toBe(i[1]),await o.keyboard(`{ArrowDown}`),await a(document.activeElement).toBe(i[2]),await o.keyboard(`{ArrowDown}`),await a(document.activeElement).toBe(i[0]),await o.keyboard(`{ArrowUp}`),await a(document.activeElement).toBe(i[2]),await o.keyboard(`{Escape}`),await a(t.dataset.open).toBe(`false`),await a(n.getAttribute(`aria-expanded`)).toBe(`false`),await a(document.activeElement).toBe(n),await o.click(n),await a(t.dataset.open).toBe(`true`),await o.click(document.body),await s(()=>a(t.dataset.open).toBe(`false`)),await a(n.getAttribute(`aria-expanded`)).toBe(`false`),await a(document.activeElement).toBe(n)}},f=[`Default`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: createSpeedDial,
  play: async ({ canvasElement }) => {
    const wrap = canvasElement.querySelector(".c-speed-dial");
    const toggle = wrap.querySelector(".c-fab");
    const actions = wrap.querySelector(".c-speed-dial__actions");
    const actionButtons = Array.from(actions.querySelectorAll(".c-speed-dial__action"));

    // Initially closed
    await expect(wrap.dataset.open).toBe("false");
    await expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await expect(actions).toHaveStyle({ opacity: "0" });

    // Click toggle opens
    await userEvent.click(toggle);
    await expect(wrap.dataset.open).toBe("true");
    await expect(toggle.getAttribute("aria-expanded")).toBe("true");
    // Opacity transitions in — poll briefly for the computed value to land.
    for (let i = 0; i < 40 && getComputedStyle(actions).opacity !== "1"; i++) {
      await new Promise((r) => setTimeout(r, 25));
    }
    await expect(actions).toHaveStyle({ opacity: "1" });
    // First action focused
    await expect(document.activeElement).toBe(actionButtons[0]);

    // ArrowDown cycles focus
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(actionButtons[1]);

    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(actionButtons[2]);

    // ArrowDown wraps to first
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(actionButtons[0]);

    // ArrowUp cycles reverse
    await userEvent.keyboard("{ArrowUp}");
    await expect(document.activeElement).toBe(actionButtons[2]);

    // Escape closes and returns focus to toggle
    await userEvent.keyboard("{Escape}");
    await expect(wrap.dataset.open).toBe("false");
    await expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await expect(document.activeElement).toBe(toggle);

    // Reopen and test click outside
    await userEvent.click(toggle);
    await expect(wrap.dataset.open).toBe("true");

    // Click outside (on document body)
    await userEvent.click(document.body);
    await waitFor(() => expect(wrap.dataset.open).toBe("false"));
    await expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await expect(document.activeElement).toBe(toggle);
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{d as Default,f as __namedExportsOrder,c as default};