import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./navigation-COThUyB_.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Navigation/Pagination`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{current:{control:`number`},pages:{control:`number`}}},a={render:(e={})=>{let t=document.createElement(`contour-pagination`);return t.setAttribute(`pages`,String(e.pages??5)),t.setAttribute(`current`,String(e.current??3)),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pagination`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-pagination/),await n(t.querySelector(`[aria-current='page']`)).toHaveTextContent(`3`)}},o={render:(e={})=>{let t=document.createElement(`contour-pagination`);return e.pages?t.setAttribute(`pages`,String(e.pages)):t.setAttribute(`pages`,`3`),e.current?t.setAttribute(`current`,String(e.current)):t.setAttribute(`current`,`1`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pagination`),i=t.querySelector(`[data-action='next']`);await r.click(i),await n(t).toHaveAttribute(`page`,`2`),await n(t.querySelector(`[aria-current='page']`)).toHaveTextContent(`2`)}},s={render:o.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pagination`),i=t.querySelector(`[data-action='prev']`),a=t.querySelector(`[data-action='next']`);await r.click(i),await n(t).toHaveAttribute(`page`,`1`),await r.click(a),await r.click(a),await r.click(a),await n(t).toHaveAttribute(`page`,`3`),await n(t.querySelector(`[aria-current='page']`)).toHaveTextContent(`3`)}},c=[`Default`,`NextPage`,`DisabledEdges`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const p = document.createElement("contour-pagination");
    p.setAttribute("pages", String(args.pages ?? 5));
    p.setAttribute("current", String(args.current ?? 3));
    return p;
  },
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-pagination");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-pagination/);
    await expect(p.querySelector("[aria-current='page']")).toHaveTextContent("3");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const pagination = document.createElement("contour-pagination");
    if (args.pages) pagination.setAttribute("pages", String(args.pages));else pagination.setAttribute("pages", "3");
    if (args.current) pagination.setAttribute("current", String(args.current));else pagination.setAttribute("current", "1");
    return pagination;
  },
  play: async ({
    canvasElement
  }) => {
    const pagination = canvasElement.querySelector("contour-pagination");
    const next = pagination.querySelector("[data-action='next']");
    await userEvent.click(next);
    await expect(pagination).toHaveAttribute("page", "2");
    await expect(pagination.querySelector("[aria-current='page']")).toHaveTextContent("2");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: NextPage.render,
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{a as Default,s as DisabledEdges,o as NextPage,c as __namedExportsOrder,i as default};