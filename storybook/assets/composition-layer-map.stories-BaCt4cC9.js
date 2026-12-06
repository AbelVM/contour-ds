import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-DeudhUCp.js";var i,a,o,s,c;function l(){return(l=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Compositions/LayerPanelMap`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},s={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-layer-panel`);t.setAttribute(`items`,JSON.stringify([{name:`Base map`,color:`#61758a`,count:1,visible:!0},{name:`Routes`,color:`#2f8f83`,count:86,visible:!1}]));let n=document.createElement(`p`);n.id=`comp-layer-status`,n.textContent=`idle`;let r=null;return e.addEventListener(`contour:layer-visibility`,e=>{r=e.detail,n.textContent=`${r.name}:${r.visible}`}),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-panel`);await i(t).toBeTruthy();let n=t.querySelectorAll(`.c-layer-panel__toggle`);await i(n.length).toBe(2),await i(n[0]).toHaveAttribute(`aria-pressed`,`true`),await i(n[1]).toHaveAttribute(`aria-pressed`,`false`),await a.click(n[1]),await i(n[1]).toHaveAttribute(`aria-pressed`,`true`),await i(e.querySelector(`#comp-layer-status`).textContent).toBe(`Routes:true`)}},c=[`LayerPanelEmitsVisibilityIntent`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    const panel = document.createElement("contour-layer-panel");
    panel.setAttribute("items", JSON.stringify([
      { name: "Base map", color: "#61758a", count: 1, visible: true },
      { name: "Routes", color: "#2f8f83", count: 86, visible: false },
    ]));
    const status = document.createElement("p");
    status.id = "comp-layer-status";
    status.textContent = "idle";
    let detail = null;
    wrap.addEventListener("contour:layer-visibility", (event) => {
      detail = event.detail;
      status.textContent = \`\${detail.name}:\${detail.visible}\`;
    });
    wrap.append(panel, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-layer-panel");
    await expect(panel).toBeTruthy();
    const toggles = panel.querySelectorAll(".c-layer-panel__toggle");
    await expect(toggles.length).toBe(2);
    // The authored visibility is reflected in the toggle state, not just drawn.
    await expect(toggles[0]).toHaveAttribute("aria-pressed", "true");
    await expect(toggles[1]).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(toggles[1]);
    // The panel reports the intent (name + new visibility) so a map host can
    // apply it; it does not mutate the map itself.
    await expect(toggles[1]).toHaveAttribute("aria-pressed", "true");
    await expect(canvasElement.querySelector("#comp-layer-status").textContent).toBe("Routes:true");
  },
}`,...s.parameters?.docs?.source}}}})))()}l();export{s as LayerPanelEmitsVisibilityIntent,c as __namedExportsOrder,o as default};