import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-DxNyrBFH.js";var n,r,i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{t(),{expect:n,userEvent:r,waitFor:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/VirtualList`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},"item-height":{control:`text`},orientation:{control:`text`},sticky:{control:`boolean`}}},o=JSON.stringify(Array.from({length:200},(e,t)=>`Item ${t}`)),s=(e={})=>{let t=document.createElement(`contour-virtual-list`);return t.setAttribute(`items`,e.items||o),e[`item-height`]&&t.setAttribute(`item-height`,e[`item-height`]),e.orientation&&t.setAttribute(`orientation`,e.orientation),e.sticky&&t.setAttribute(`sticky`,``),t},c=e=>Array.from(e.querySelectorAll(`.c-virtual-list__item`)),l={args:{items:o,"item-height":`28`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-virtual-list/),await n(t).toHaveAttribute(`role`,`list`);let r=t.querySelector(`.c-virtual-list__scroller`);await n(r).toBeTruthy(),await n(c(t).length).toBeGreaterThan(0),await n(c(t).length).toBeLessThan(200),await n(c(t)[0]).toHaveAttribute(`aria-setsize`,`200`),await n(c(t)[0]).toHaveAttribute(`aria-posinset`,`1`)}},u={args:{items:o,"item-height":`auto`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`);await n(t).toBeTruthy();let r=t.querySelector(`.c-virtual-list__scroller`);await n(r).toBeTruthy(),await i(()=>n(c(t).length).toBeLessThan(200)),await n(c(t).length).toBeGreaterThan(0)}},d={args:{items:o,orientation:`horizontal`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`);await n(t).toBeTruthy();let r=t.querySelector(`.c-virtual-list__scroller`),i=t.querySelector(`.c-virtual-list__inner`);await n(r.style.overflowX).toBe(`auto`),await n(r.style.overflowY).toBe(`hidden`),await n(i.style.display).toBe(`flex`)}},f={args:{items:o,"item-height":`28`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-virtual-list`),i=c(t)[0];i.focus(),await n(document.activeElement).toBe(i),await r.keyboard(`{ArrowDown}`),await n(document.activeElement).toBe(c(t)[1]),await n(c(t)[1]).toHaveAttribute(`tabindex`,`0`),await n(c(t)[0]).toHaveAttribute(`tabindex`,`-1`)}},p=[`Windowing`,`MeasuredHeights`,`Horizontal`,`Keyboard`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...f.parameters?.docs?.source}}}})))()}m();export{d as Horizontal,f as Keyboard,u as MeasuredHeights,l as Windowing,p as __namedExportsOrder,a as default};