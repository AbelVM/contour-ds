import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./map-ibB5IZZM.js";var n,r,i,a,o;function s(){return(s=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Compositions/LayerPanelMap`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},a={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-layer-panel`);t.setAttribute(`items`,JSON.stringify([{name:`Base map`,color:`#61758a`,count:1,visible:!0},{name:`Routes`,color:`#2f8f83`,count:86,visible:!1}]));let n=document.createElement(`p`);n.id=`comp-layer-status`,n.textContent=`idle`;let r=null;return e.addEventListener(`contour:layer-visibility`,e=>{r=e.detail,n.textContent=`${r.name}:${r.visible}`}),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-panel`);await n(t).toBeTruthy();let i=t.querySelectorAll(`.c-layer-panel__toggle`);await n(i.length).toBe(2),await n(i[0]).toHaveAttribute(`aria-pressed`,`true`),await n(i[1]).toHaveAttribute(`aria-pressed`,`false`),await r.click(i[1]),await n(i[1]).toHaveAttribute(`aria-pressed`,`true`),await n(e.querySelector(`#comp-layer-status`).textContent).toBe(`Routes:true`)}},o=[`LayerPanelEmitsVisibilityIntent`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    const panel = document.createElement("contour-layer-panel");
    panel.setAttribute("items", JSON.stringify([{
      name: "Base map",
      color: "#61758a",
      count: 1,
      visible: true
    }, {
      name: "Routes",
      color: "#2f8f83",
      count: 86,
      visible: false
    }]));
    const status = document.createElement("p");
    status.id = "comp-layer-status";
    status.textContent = "idle";
    let detail = null;
    wrap.addEventListener("contour:layer-visibility", event => {
      detail = event.detail;
      status.textContent = \`\${detail.name}:\${detail.visible}\`;
    });
    wrap.append(panel, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...a.parameters?.docs?.source}}}})))()}s();export{a as LayerPanelEmitsVisibilityIntent,o as __namedExportsOrder,i as default};