import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./feedback-BeI14heZ.js";var n,r,i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{t(),{expect:n,userEvent:r,waitFor:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Feedback/Accordion`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},exclusive:{control:`boolean`}}},o=(e,t)=>{let n=document.createElement(`details`);n.className=`c-disclosure`;let r=document.createElement(`summary`);r.className=`c-disclosure__summary`,r.textContent=e;let i=document.createElement(`div`);return i.className=`c-disclosure__body`,i.textContent=t,n.appendChild(r),n.appendChild(i),n},s=(e={})=>{let t=document.createElement(`contour-accordion`);return e.items&&t.setAttribute(`items`,e.items),e.exclusive&&t.setAttribute(`exclusive`,``),t.appendChild(o(`Section 1`,`Content here`)),t.appendChild(o(`Section 2`,`More content`)),t},c={render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-accordion`);await n(t).toBeTruthy(),await n(t).toHaveAttribute(`role`,`region`),await n(t).toHaveAttribute(`aria-label`,`Accordion`);let r=t.querySelectorAll(`details.c-disclosure`);await n(r.length).toBe(2),await n(r[0].querySelector(`summary`)).toHaveTextContent(`Section 1`),await n(r[1].querySelector(`summary`)).toHaveTextContent(`Section 2`)}},l={render:(e={})=>s({...e,exclusive:!0}),play:async({canvasElement:e})=>{let[t,a]=e.querySelector(`contour-accordion`).querySelectorAll(`details.c-disclosure`);await r.click(t.querySelector(`summary`)),await i(()=>n(t.open).toBe(!0)),await r.click(a.querySelector(`summary`)),await i(()=>n(a.open).toBe(!0)),await i(()=>n(t.open).toBe(!1))}},u={render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-accordion`),r=null;t.addEventListener(`contour:toggle`,e=>{r=e.detail});let a=t.querySelector(`details.c-disclosure`);a.open=!0,await i(()=>n(r).not.toBeNull()),await n(r.open).toBe(!0)}},d=[`Default`,`Exclusive`,`ToggleEvent`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => render({
    ...args,
    exclusive: true
  }),
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({
    canvasElement
  }) => {
    const a = canvasElement.querySelector("contour-accordion");
    let detail = null;
    a.addEventListener("contour:toggle", event => {
      detail = event.detail;
    });
    const first = a.querySelector("details.c-disclosure");
    first.open = true;
    await waitFor(() => expect(detail).not.toBeNull());
    await expect(detail.open).toBe(true);
  }
}`,...u.parameters?.docs?.source}}}})))()}f();export{c as Default,l as Exclusive,u as ToggleEvent,d as __namedExportsOrder,a as default};