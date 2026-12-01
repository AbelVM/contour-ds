import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-B95J5YYw.js";import{t as n}from"./ui-feedback-DzNO0p0n.js";import{n as r,r as i,t as a}from"./ui-data-CDwiqDZm.js";import{t as o}from"./ui-inputs-BnqgxqUh.js";var s,c,l,u,d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s,userEvent:c,waitFor:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Data/VirtualList`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},"item-height":{control:`text`},orientation:{control:`text`},sticky:{control:`boolean`}}},d=JSON.stringify(Array.from({length:200},(e,t)=>`Item ${t}`)),f=(e={})=>{let t=document.createElement(`contour-virtual-list`);return t.setAttribute(`items`,e.items||d),e[`item-height`]&&t.setAttribute(`item-height`,e[`item-height`]),e.orientation&&t.setAttribute(`orientation`,e.orientation),e.sticky&&t.setAttribute(`sticky`,``),t},p=e=>Array.from(e.querySelectorAll(`.c-virtual-list__item`)),m={args:{items:d,"item-height":`28`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-virtual-list/),await s(t).toHaveAttribute(`role`,`list`);let n=t.querySelector(`.c-virtual-list__scroller`);await s(n).toBeTruthy(),await s(p(t).length).toBeGreaterThan(0),await s(p(t).length).toBeLessThan(200),await s(p(t)[0]).toHaveAttribute(`aria-setsize`,`200`),await s(p(t)[0]).toHaveAttribute(`aria-posinset`,`1`)}},h={args:{items:d,"item-height":`auto`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`);await s(t).toBeTruthy();let n=t.querySelector(`.c-virtual-list__scroller`);await s(n).toBeTruthy(),await l(()=>s(p(t).length).toBeLessThan(200)),await s(p(t).length).toBeGreaterThan(0)}},g={args:{items:d,orientation:`horizontal`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`);await s(t).toBeTruthy();let n=t.querySelector(`.c-virtual-list__scroller`),r=t.querySelector(`.c-virtual-list__inner`);await s(n.style.overflowX).toBe(`auto`),await s(n.style.overflowY).toBe(`hidden`),await s(r.style.display).toBe(`flex`)}},_={args:{items:d,"item-height":`28`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`),n=p(t)[0];n.focus(),await s(document.activeElement).toBe(n),await c.keyboard(`{ArrowDown}`),await s(document.activeElement).toBe(p(t)[1]),await s(p(t)[1]).toHaveAttribute(`tabindex`,`0`),await s(p(t)[0]).toHaveAttribute(`tabindex`,`-1`)}},v=[`Windowing`,`MeasuredHeights`,`Horizontal`,`Keyboard`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    items: ITEMS,
    "item-height": "28"
  },
  render,
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    items: ITEMS,
    "item-height": "auto"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    await expect(v).toBeTruthy();
    const scroller = v.querySelector(".c-virtual-list__scroller");
    await expect(scroller).toBeTruthy();
    // Auto height measures a frame, then windows; it must settle below the
    // full set rather than keeping all 200 rows mounted.
    await waitFor(() => expect(rows(v).length).toBeLessThan(200));
    await expect(rows(v).length).toBeGreaterThan(0);
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    items: ITEMS,
    orientation: "horizontal"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    await expect(v).toBeTruthy();
    const scroller = v.querySelector(".c-virtual-list__scroller");
    const inner = v.querySelector(".c-virtual-list__inner");
    await expect(scroller.style.overflowX).toBe("auto");
    await expect(scroller.style.overflowY).toBe("hidden");
    await expect(inner.style.display).toBe("flex");
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    items: ITEMS,
    "item-height": "28"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    const first = rows(v)[0];
    first.focus();
    await expect(document.activeElement).toBe(first);
    await userEvent.keyboard("{ArrowDown}");
    // ArrowDown moves focus to the next row and moves the single tab stop.
    await expect(document.activeElement).toBe(rows(v)[1]);
    await expect(rows(v)[1]).toHaveAttribute("tabindex", "0");
    await expect(rows(v)[0]).toHaveAttribute("tabindex", "-1");
  }
}`,..._.parameters?.docs?.source}}}})))()}y();export{g as Horizontal,_ as Keyboard,h as MeasuredHeights,m as Windowing,v as __namedExportsOrder,u as default};