import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./navigation-DKezpAkx.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Navigation/Pagination`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{current:{control:`number`},pages:{control:`number`}}},s={render:(e={})=>{let t=document.createElement(`contour-pagination`);return t.setAttribute(`pages`,String(e.pages??5)),t.setAttribute(`current`,String(e.current??3)),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pagination`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-pagination/),await i(t.querySelector(`[aria-current='page']`)).toHaveTextContent(`3`)}},c={render:(e={})=>{let t=document.createElement(`contour-pagination`);return e.pages?t.setAttribute(`pages`,String(e.pages)):t.setAttribute(`pages`,`3`),e.current?t.setAttribute(`current`,String(e.current)):t.setAttribute(`current`,`1`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pagination`),n=t.querySelector(`[data-action='next']`);await a.click(n),await i(t).toHaveAttribute(`page`,`2`),await i(t.querySelector(`[aria-current='page']`)).toHaveTextContent(`2`)}},l={render:c.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pagination`),n=t.querySelector(`[data-action='prev']`),r=t.querySelector(`[data-action='next']`);await a.click(n),await i(t).toHaveAttribute(`page`,`1`),await a.click(r),await a.click(r),await a.click(r),await i(t).toHaveAttribute(`page`,`3`),await i(t.querySelector(`[aria-current='page']`)).toHaveTextContent(`3`)}},u=[`Default`,`NextPage`,`DisabledEdges`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const p = document.createElement("contour-pagination");
    p.setAttribute("pages", String(args.pages ?? 5));
    p.setAttribute("current", String(args.current ?? 3));
    return p;
  },
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-pagination");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-pagination/);
    await expect(p.querySelector("[aria-current='page']")).toHaveTextContent("3");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const pagination = document.createElement("contour-pagination");
    if (args.pages) pagination.setAttribute("pages", String(args.pages)); else pagination.setAttribute("pages", "3");
    if (args.current) pagination.setAttribute("current", String(args.current)); else pagination.setAttribute("current", "1");
    return pagination;
  },
  play: async ({ canvasElement }) => {
    const pagination = canvasElement.querySelector("contour-pagination");
    const next = pagination.querySelector("[data-action='next']");
    await userEvent.click(next);
    await expect(pagination).toHaveAttribute("page", "2");
    await expect(pagination.querySelector("[aria-current='page']")).toHaveTextContent("2");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: NextPage.render,
  play: async ({ canvasElement }) => {
    const pagination = canvasElement.querySelector("contour-pagination");
    const previous = pagination.querySelector("[data-action='prev']");
    const next = pagination.querySelector("[data-action='next']");
    await userEvent.click(previous);
    await expect(pagination).toHaveAttribute("page", "1");
    await userEvent.click(next);
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(pagination).toHaveAttribute("page", "3");
    await expect(pagination.querySelector("[aria-current='page']")).toHaveTextContent("3");
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,l as DisabledEdges,c as NextPage,u as __namedExportsOrder,o as default};