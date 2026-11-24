import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./navigation-DPv0v70i.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Navigation/Pagination`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{current:{control:`number`},"page-size":{control:`number`}}},a={render:(e={})=>{let t=document.createElement(`contour-pagination`);return e.page?t.setAttribute(`page`,String(e.page)):t.setAttribute(`page`,`2`),e[`page-size`]?t.setAttribute(`page-size`,String(e[`page-size`])):t.setAttribute(`page-size`,`10`),e.total?t.setAttribute(`total`,String(e.total)):t.setAttribute(`total`,`50`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pagination`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-pagination/)}},o={render:(e={})=>{let t=document.createElement(`contour-pagination`);return e.pages?t.setAttribute(`pages`,String(e.pages)):t.setAttribute(`pages`,`3`),e.current?t.setAttribute(`current`,String(e.current)):t.setAttribute(`current`,`1`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pagination`),i=t.querySelector(`[data-action='next']`);await r.click(i),await n(t).toHaveAttribute(`page`,`2`),await n(t.querySelector(`[aria-current='page']`)).toHaveTextContent(`2`)}},s={render:o.render,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-pagination`),i=t.querySelector(`[data-action='prev']`),a=t.querySelector(`[data-action='next']`);await r.click(i),await n(t).toHaveAttribute(`page`,`1`),await r.click(a),await r.click(a),await r.click(a),await n(t).toHaveAttribute(`page`,`3`),await n(t.querySelector(`[aria-current='page']`)).toHaveTextContent(`3`)}},c=[`Default`,`NextPage`,`DisabledEdges`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const p = document.createElement("contour-pagination");
    if (args.page) p.setAttribute("page", String(args.page));else p.setAttribute("page", "2");
    if (args["page-size"]) p.setAttribute("page-size", String(args["page-size"]));else p.setAttribute("page-size", "10");
    if (args.total) p.setAttribute("total", String(args.total));else p.setAttribute("total", "50");
    return p;
  },
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-pagination");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-pagination/);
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