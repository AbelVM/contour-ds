import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{({expect:t,userEvent:n,waitFor:r}=__STORYBOOK_MODULE_TEST__),i={title:`Contour/Feedback/Accordion`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},exclusive:{control:`boolean`}}},a=(e,t)=>{let n=document.createElement(`details`);n.className=`c-disclosure`;let r=document.createElement(`summary`);r.className=`c-disclosure__summary`,r.textContent=e;let i=document.createElement(`div`);return i.className=`c-disclosure__body`,i.textContent=t,n.appendChild(r),n.appendChild(i),n},o=(e={})=>{let t=document.createElement(`contour-accordion`);return e.items&&t.setAttribute(`items`,e.items),e.exclusive&&t.setAttribute(`exclusive`,``),t.appendChild(a(`Section 1`,`Content here`)),t.appendChild(a(`Section 2`,`More content`)),t},s={render:o,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-accordion`);await t(n).toBeTruthy(),await t(n).toHaveAttribute(`role`,`region`),await t(n).toHaveAttribute(`aria-label`,`Accordion`);let r=n.querySelectorAll(`details.c-disclosure`);await t(r.length).toBe(2),await t(r[0].querySelector(`summary`)).toHaveTextContent(`Section 1`),await t(r[1].querySelector(`summary`)).toHaveTextContent(`Section 2`)}},c={render:(e={})=>o({...e,exclusive:!0}),play:async({canvasElement:e})=>{let[i,a]=e.querySelector(`contour-accordion`).querySelectorAll(`details.c-disclosure`);await n.click(i.querySelector(`summary`)),await r(()=>t(i.open).toBe(!0)),await n.click(a.querySelector(`summary`)),await r(()=>t(a.open).toBe(!0)),await r(()=>t(i.open).toBe(!1))}},l={render:o,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-accordion`),i=null;n.addEventListener(`contour:toggle`,e=>{i=e.detail});let a=n.querySelector(`details.c-disclosure`);a.open=!0,await r(()=>t(i).not.toBeNull()),await t(i.open).toBe(!0)}},u=[`Default`,`Exclusive`,`ToggleEvent`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,c as Exclusive,l as ToggleEvent,u as __namedExportsOrder,i as default};