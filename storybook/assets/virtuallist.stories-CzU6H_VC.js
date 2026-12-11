import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-DPT9Kzqz.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-CXI6FJv4.js";var l,u,d,f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l,userEvent:u,waitFor:d}=__STORYBOOK_MODULE_TEST__,f={title:`Contour/Data/VirtualList`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},"item-height":{control:`text`},orientation:{control:`text`},sticky:{control:`boolean`}}},p=JSON.stringify(Array.from({length:200},(e,t)=>`Item ${t}`)),m=(e={})=>{let t=document.createElement(`contour-virtual-list`);return t.setAttribute(`items`,e.items||p),e[`item-height`]&&t.setAttribute(`item-height`,e[`item-height`]),e.orientation&&t.setAttribute(`orientation`,e.orientation),e.sticky&&t.setAttribute(`sticky`,``),t},h=e=>Array.from(e.querySelectorAll(`.c-virtual-list__item`)),g={args:{items:p,"item-height":`28`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-virtual-list/),await l(t).toHaveAttribute(`role`,`list`);let n=t.querySelector(`.c-virtual-list__scroller`);await l(n).toBeTruthy(),await l(h(t).length).toBeGreaterThan(0),await l(h(t).length).toBeLessThan(200),await l(h(t)[0]).toHaveAttribute(`aria-setsize`,`200`),await l(h(t)[0]).toHaveAttribute(`aria-posinset`,`1`)}},_={args:{items:p,"item-height":`auto`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`);await l(t).toBeTruthy();let n=t.querySelector(`.c-virtual-list__scroller`);await l(n).toBeTruthy(),await d(()=>l(h(t).length).toBeLessThan(200)),await l(h(t).length).toBeGreaterThan(0)}},v={args:{items:p,orientation:`horizontal`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`);await l(t).toBeTruthy();let n=t.querySelector(`.c-virtual-list__scroller`),r=t.querySelector(`.c-virtual-list__inner`);await l(n.style.overflowX).toBe(`auto`),await l(n.style.overflowY).toBe(`hidden`),await l(r.style.display).toBe(`flex`)}},y={args:{items:p,"item-height":`28`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`),n=h(t)[0];n.focus(),await l(document.activeElement).toBe(n),await u.keyboard(`{ArrowDown}`),await l(document.activeElement).toBe(h(t)[1]),await l(h(t)[1]).toHaveAttribute(`tabindex`,`0`),await l(h(t)[0]).toHaveAttribute(`tabindex`,`-1`)}},b=[`Windowing`,`MeasuredHeights`,`Horizontal`,`Keyboard`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: { items: ITEMS, "item-height": "28" },
  render,
  play: async ({ canvasElement }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    await expect(v).toBeTruthy();
    await expect(v).toHaveClass(/c-virtual-list/);
    await expect(v).toHaveAttribute("role", "list");
    const scroller = v.querySelector(".c-virtual-list__scroller");
    await expect(scroller).toBeTruthy();

    // A windowed list renders a slice, not all 200 rows.
    await expect(rows(v).length).toBeGreaterThan(0);
    await expect(rows(v).length).toBeLessThan(200);
    // Each row publishes its place in the whole set, so "item 3 of 1,000" is
    // not read as "item 3 of 12".
    await expect(rows(v)[0]).toHaveAttribute("aria-setsize", "200");
    await expect(rows(v)[0]).toHaveAttribute("aria-posinset", "1");
  },
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: { items: ITEMS, "item-height": "auto" },
  render,
  play: async ({ canvasElement }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    await expect(v).toBeTruthy();
    const scroller = v.querySelector(".c-virtual-list__scroller");
    await expect(scroller).toBeTruthy();
    // Auto height measures a frame, then windows; it must settle below the
    // full set rather than keeping all 200 rows mounted.
    await waitFor(() => expect(rows(v).length).toBeLessThan(200));
    await expect(rows(v).length).toBeGreaterThan(0);
  },
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: { items: ITEMS, orientation: "horizontal" },
  render,
  play: async ({ canvasElement }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    await expect(v).toBeTruthy();
    const scroller = v.querySelector(".c-virtual-list__scroller");
    const inner = v.querySelector(".c-virtual-list__inner");
    await expect(scroller.style.overflowX).toBe("auto");
    await expect(scroller.style.overflowY).toBe("hidden");
    await expect(inner.style.display).toBe("flex");
  },
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: { items: ITEMS, "item-height": "28" },
  render,
  play: async ({ canvasElement }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    const first = rows(v)[0];
    first.focus();
    await expect(document.activeElement).toBe(first);

    await userEvent.keyboard("{ArrowDown}");
    // ArrowDown moves focus to the next row and moves the single tab stop.
    await expect(document.activeElement).toBe(rows(v)[1]);
    await expect(rows(v)[1]).toHaveAttribute("tabindex", "0");
    await expect(rows(v)[0]).toHaveAttribute("tabindex", "-1");
  },
}`,...y.parameters?.docs?.source}}}})))()}x();export{v as Horizontal,y as Keyboard,_ as MeasuredHeights,g as Windowing,b as __namedExportsOrder,f as default};