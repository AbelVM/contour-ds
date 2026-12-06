import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-BD2j3ldM.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),t(),{expect:i,userEvent:a,waitFor:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Feedback/Accordion`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},exclusive:{control:`boolean`}}},c=(e,t)=>{let n=document.createElement(`details`);n.className=`c-disclosure`;let r=document.createElement(`summary`);r.className=`c-disclosure__summary`,r.textContent=e;let i=document.createElement(`div`);return i.className=`c-disclosure__body`,i.textContent=t,n.appendChild(r),n.appendChild(i),n},l=(e={})=>{let t=document.createElement(`contour-accordion`);return e.items&&t.setAttribute(`items`,e.items),e.exclusive&&t.setAttribute(`exclusive`,``),t.appendChild(c(`Section 1`,`Content here`)),t.appendChild(c(`Section 2`,`More content`)),t},u={render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-accordion`);await i(t).toBeTruthy(),await i(t).toHaveAttribute(`role`,`region`),await i(t).toHaveAttribute(`aria-label`,`Accordion`);let n=t.querySelectorAll(`details.c-disclosure`);await i(n.length).toBe(2),await i(n[0].querySelector(`summary`)).toHaveTextContent(`Section 1`),await i(n[1].querySelector(`summary`)).toHaveTextContent(`Section 2`)}},d={render:(e={})=>l({...e,exclusive:!0}),play:async({canvasElement:e})=>{let[t,n]=e.querySelector(`contour-accordion`).querySelectorAll(`details.c-disclosure`);await a.click(t.querySelector(`summary`)),await o(()=>i(t.open).toBe(!0)),await a.click(n.querySelector(`summary`)),await o(()=>i(n.open).toBe(!0)),await o(()=>i(t.open).toBe(!1))}},f={render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-accordion`),n=null;t.addEventListener(`contour:toggle`,e=>{n=e.detail});let r=t.querySelector(`details.c-disclosure`);r.open=!0,await o(()=>i(n).not.toBeNull()),await i(n.open).toBe(!0)}},p=[`Default`,`Exclusive`,`ToggleEvent`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-accordion");
    await expect(a).toBeTruthy();
    // The host is a named region, not an anonymous div: a screen reader needs
    // to know what the group of disclosures is.
    await expect(a).toHaveAttribute("role", "region");
    await expect(a).toHaveAttribute("aria-label", "Accordion");
    const items = a.querySelectorAll("details.c-disclosure");
    await expect(items.length).toBe(2);
    await expect(items[0].querySelector("summary")).toHaveTextContent("Section 1");
    await expect(items[1].querySelector("summary")).toHaveTextContent("Section 2");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => render({ ...args, exclusive: true }),
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-accordion");
    const [first, second] = a.querySelectorAll("details.c-disclosure");

    // Opening one disclosure must close the other. The \`toggle\` event is
    // queued by the platform, so each click is given time to settle before
    // the next one — otherwise the first toggle's exclusive pass closes the
    // second disclosure before its own toggle is processed.
    await userEvent.click(first.querySelector("summary"));
    await waitFor(() => expect(first.open).toBe(true));
    await userEvent.click(second.querySelector("summary"));
    await waitFor(() => expect(second.open).toBe(true));
    await waitFor(() => expect(first.open).toBe(false));
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-accordion");
    let detail = null;
    a.addEventListener("contour:toggle", (event) => { detail = event.detail; });

    const first = a.querySelector("details.c-disclosure");
    first.open = true;
    await waitFor(() => expect(detail).not.toBeNull());
    await expect(detail.open).toBe(true);
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{u as Default,d as Exclusive,f as ToggleEvent,p as __namedExportsOrder,s as default};