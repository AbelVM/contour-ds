import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-B6pNRQv_.js";import{t as i}from"./shadow-DXMcIrtx.js";var a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),i(),t(),{expect:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Foundations/LightVsShadow`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`primitive`}}},s={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-dialog`);t.setAttribute(`title`,`light dom`);let n=document.createElement(`contour-shadow-dialog`),r=document.createElement(`span`);return r.setAttribute(`slot`,`title`),r.textContent=`shadow dom`,n.appendChild(r),e.appendChild(t),e.appendChild(n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`),n=e.querySelector(`contour-shadow-dialog`);await a(t).toBeTruthy(),await a(n).toBeTruthy(),await a(t.querySelector(`.c-dialog__title`)).toHaveTextContent(`light dom`),await a(t).toHaveAttribute(`aria-labelledby`,t.querySelector(`.c-dialog__title`).id),await a(n.shadowRoot).toBeTruthy(),await a(n.shadowRoot.querySelector(`dialog[part~="dialog"]`)).toBeTruthy();let r=n.shadowRoot.querySelector(`slot[name="title"]`);await a(r).toBeTruthy(),await a(r.assignedElements()[0]).toHaveTextContent(`shadow dom`)}},c={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-dialog`);return t.setAttribute(`title`,`light dom`),e.appendChild(t),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dialog`);await a(t.querySelector(`.c-dialog__title`)).toHaveTextContent(`light dom`),t.setAttribute(`title`,`updated`),await a(t.querySelector(`.c-dialog__title`)).toHaveTextContent(`updated`),await a(t).toHaveAttribute(`aria-labelledby`,t.querySelector(`.c-dialog__title`).id)}},l=[`Default`,`Reactivity`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
  play: async ({ canvasElement }) => {
    const light = canvasElement.querySelector("contour-dialog");
    const shadow = canvasElement.querySelector("contour-shadow-dialog");
    await expect(light).toBeTruthy();
    await expect(shadow).toBeTruthy();

    // Light layer: the title is a real heading in the light DOM.
    await expect(light.querySelector(".c-dialog__title")).toHaveTextContent("light dom");
    await expect(light).toHaveAttribute("aria-labelledby", light.querySelector(".c-dialog__title").id);

    // Shadow layer: the same title arrives through the named slot.
    await expect(shadow.shadowRoot).toBeTruthy();
    await expect(shadow.shadowRoot.querySelector('dialog[part~="dialog"]')).toBeTruthy();
    const slot = shadow.shadowRoot.querySelector('slot[name="title"]');
    await expect(slot).toBeTruthy();
    await expect(slot.assignedElements()[0]).toHaveTextContent("shadow dom");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    const light = document.createElement("contour-dialog");
    light.setAttribute("title", "light dom");
    wrap.appendChild(light);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const light = canvasElement.querySelector("contour-dialog");
    await expect(light.querySelector(".c-dialog__title")).toHaveTextContent("light dom");
    light.setAttribute("title", "updated");
    // The heading follows the attribute, and the accessible name follows it.
    await expect(light.querySelector(".c-dialog__title")).toHaveTextContent("updated");
    await expect(light).toHaveAttribute("aria-labelledby", light.querySelector(".c-dialog__title").id);
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{s as Default,c as Reactivity,l as __namedExportsOrder,o as default};