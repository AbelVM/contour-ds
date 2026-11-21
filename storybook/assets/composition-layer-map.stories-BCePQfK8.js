import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a;function o(){return(o=e((()=>{({expect:t,userEvent:n}=__STORYBOOK_MODULE_TEST__),r={title:`Contour/Compositions/LayerPanelMap`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},i={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-layer-panel`);t.setAttribute(`items`,JSON.stringify([{name:`Base map`,color:`#61758a`,count:1,visible:!0},{name:`Routes`,color:`#2f8f83`,count:86,visible:!1}]));let n=document.createElement(`p`);n.id=`comp-layer-status`,n.textContent=`idle`;let r=null;return e.addEventListener(`contour:layer-visibility`,e=>{r=e.detail,n.textContent=`${r.name}:${r.visible}`}),e.append(t,n),e},play:async({canvasElement:e})=>{let r=e.querySelector(`contour-layer-panel`);await t(r).toBeTruthy();let i=r.querySelectorAll(`.c-layer-panel__toggle`);await t(i.length).toBe(2),await t(i[0]).toHaveAttribute(`aria-pressed`,`true`),await t(i[1]).toHaveAttribute(`aria-pressed`,`false`),await n.click(i[1]),await t(i[1]).toHaveAttribute(`aria-pressed`,`true`),await t(e.querySelector(`#comp-layer-status`).textContent).toBe(`Routes:true`)}},a=[`LayerPanelEmitsVisibilityIntent`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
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
}`,...i.parameters?.docs?.source}}}})))()}o();export{i as LayerPanelEmitsVisibilityIntent,a as __namedExportsOrder,r as default};