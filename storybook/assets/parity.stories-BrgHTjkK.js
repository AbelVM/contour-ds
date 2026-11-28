import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./feedback-1pZt3h3Z.js";import{t as n}from"./shadow-CfTieq1i.js";var r,i,a,o,s;function c(){return(c=e((()=>{t(),n(),{expect:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Foundations/LightVsShadow`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`primitive`}}},a={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-dialog`);t.setAttribute(`title`,`light dom`);let n=document.createElement(`contour-shadow-dialog`),r=document.createElement(`span`);return r.setAttribute(`slot`,`title`),r.textContent=`shadow dom`,n.appendChild(r),e.appendChild(t),e.appendChild(n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`),n=e.querySelector(`contour-shadow-dialog`);await r(t).toBeTruthy(),await r(n).toBeTruthy(),await r(t.querySelector(`.c-dialog__title`)).toHaveTextContent(`light dom`),await r(t).toHaveAttribute(`aria-labelledby`,t.querySelector(`.c-dialog__title`).id),await r(n.shadowRoot).toBeTruthy(),await r(n.shadowRoot.querySelector(`dialog[part="dialog"]`)).toBeTruthy();let i=n.shadowRoot.querySelector(`slot[name="title"]`);await r(i).toBeTruthy(),await r(i.assignedElements()[0]).toHaveTextContent(`shadow dom`)}},o={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-dialog`);return t.setAttribute(`title`,`light dom`),e.appendChild(t),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`);await r(t.querySelector(`.c-dialog__title`)).toHaveTextContent(`light dom`),t.setAttribute(`title`,`updated`),await r(t.querySelector(`.c-dialog__title`)).toHaveTextContent(`updated`),await r(t).toHaveAttribute(`aria-labelledby`,t.querySelector(`.c-dialog__title`).id)}},s=[`Default`,`Reactivity`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}}})))()}c();export{a as Default,o as Reactivity,s as __namedExportsOrder,i as default};