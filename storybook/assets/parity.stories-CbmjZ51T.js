import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a;function o(){return(o=e((()=>{({expect:t}=__STORYBOOK_MODULE_TEST__),n={title:`Contour/Foundations/LightVsShadow`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`primitive`}}},r={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-dialog`);t.setAttribute(`title`,`light dom`);let n=document.createElement(`contour-shadow-dialog`),r=document.createElement(`span`);return r.setAttribute(`slot`,`title`),r.textContent=`shadow dom`,n.appendChild(r),e.appendChild(t),e.appendChild(n),e},play:async({canvasElement:e})=>{let n=e.querySelector(`contour-dialog`),r=e.querySelector(`contour-shadow-dialog`);await t(n).toBeTruthy(),await t(r).toBeTruthy(),await t(n.querySelector(`.c-dialog__title`)).toHaveTextContent(`light dom`),await t(n).toHaveAttribute(`aria-labelledby`,n.querySelector(`.c-dialog__title`).id),await t(r.shadowRoot).toBeTruthy(),await t(r.shadowRoot.querySelector(`dialog[part="dialog"]`)).toBeTruthy();let i=r.shadowRoot.querySelector(`slot[name="title"]`);await t(i).toBeTruthy(),await t(i.assignedElements()[0]).toHaveTextContent(`shadow dom`)}},i={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-dialog`);return t.setAttribute(`title`,`light dom`),e.appendChild(t),e},play:async({canvasElement:e})=>{let n=e.querySelector(`contour-dialog`);await t(n.querySelector(`.c-dialog__title`)).toHaveTextContent(`light dom`),n.setAttribute(`title`,`updated`),await t(n.querySelector(`.c-dialog__title`)).toHaveTextContent(`updated`),await t(n).toHaveAttribute(`aria-labelledby`,n.querySelector(`.c-dialog__title`).id)}},a=[`Default`,`Reactivity`],r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    const light = document.createElement("contour-dialog");
    light.setAttribute("title", "light dom");
    const shadow = document.createElement("contour-shadow-dialog");
    // The shadow twin takes its title through a slot, not an attribute; the
    // light twin renders the attribute into a heading. Both must name the
    // dialog, which is the parity this story pins.
    const shadowTitle = document.createElement("span");
    shadowTitle.setAttribute("slot", "title");
    shadowTitle.textContent = "shadow dom";
    shadow.appendChild(shadowTitle);
    wrap.appendChild(light);
    wrap.appendChild(shadow);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const light = canvasElement.querySelector("contour-dialog");
    const shadow = canvasElement.querySelector("contour-shadow-dialog");
    await expect(light).toBeTruthy();
    await expect(shadow).toBeTruthy();

    // Light layer: the title is a real heading in the light DOM.
    await expect(light.querySelector(".c-dialog__title")).toHaveTextContent("light dom");
    await expect(light).toHaveAttribute("aria-labelledby", light.querySelector(".c-dialog__title").id);

    // Shadow layer: the same title arrives through the named slot.
    await expect(shadow.shadowRoot).toBeTruthy();
    await expect(shadow.shadowRoot.querySelector('dialog[part="dialog"]')).toBeTruthy();
    const slot = shadow.shadowRoot.querySelector('slot[name="title"]');
    await expect(slot).toBeTruthy();
    await expect(slot.assignedElements()[0]).toHaveTextContent("shadow dom");
  }
}`,...r.parameters?.docs?.source}}},i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    const light = document.createElement("contour-dialog");
    light.setAttribute("title", "light dom");
    wrap.appendChild(light);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const light = canvasElement.querySelector("contour-dialog");
    await expect(light.querySelector(".c-dialog__title")).toHaveTextContent("light dom");
    light.setAttribute("title", "updated");
    // The heading follows the attribute, and the accessible name follows it.
    await expect(light.querySelector(".c-dialog__title")).toHaveTextContent("updated");
    await expect(light).toHaveAttribute("aria-labelledby", light.querySelector(".c-dialog__title").id);
  }
}`,...i.parameters?.docs?.source}}}})))()}o();export{r as Default,i as Reactivity,a as __namedExportsOrder,n as default};