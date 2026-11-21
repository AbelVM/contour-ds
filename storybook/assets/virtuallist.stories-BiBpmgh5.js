import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{({expect:t,userEvent:n,waitFor:r}=__STORYBOOK_MODULE_TEST__),i={title:`Contour/Data/VirtualList`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`},"item-height":{control:`text`},orientation:{control:`text`},sticky:{control:`boolean`}}},a=JSON.stringify(Array.from({length:200},(e,t)=>`Item ${t}`)),o=(e={})=>{let t=document.createElement(`contour-virtual-list`);return t.setAttribute(`items`,e.items||a),e[`item-height`]&&t.setAttribute(`item-height`,e[`item-height`]),e.orientation&&t.setAttribute(`orientation`,e.orientation),e.sticky&&t.setAttribute(`sticky`,``),t},s=e=>Array.from(e.querySelectorAll(`.c-virtual-list__item`)),c={args:{items:a,"item-height":`28`},render:o,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-virtual-list`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-virtual-list/),await t(n).toHaveAttribute(`role`,`list`);let r=n.querySelector(`.c-virtual-list__scroller`);await t(r).toBeTruthy(),await t(s(n).length).toBeGreaterThan(0),await t(s(n).length).toBeLessThan(200),await t(s(n)[0]).toHaveAttribute(`aria-setsize`,`200`),await t(s(n)[0]).toHaveAttribute(`aria-posinset`,`1`)}},l={args:{items:a,"item-height":`auto`},render:o,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-virtual-list`);await t(n).toBeTruthy();let i=n.querySelector(`.c-virtual-list__scroller`);await t(i).toBeTruthy(),await r(()=>t(s(n).length).toBeLessThan(200)),await t(s(n).length).toBeGreaterThan(0)}},u={args:{items:a,orientation:`horizontal`},render:o,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-virtual-list`);await t(n).toBeTruthy();let r=n.querySelector(`.c-virtual-list__scroller`),i=n.querySelector(`.c-virtual-list__inner`);await t(r.style.overflowX).toBe(`auto`),await t(r.style.overflowY).toBe(`hidden`),await t(i.style.display).toBe(`flex`)}},d={args:{items:a,"item-height":`28`},render:o,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-virtual-list`),i=s(r)[0];i.focus(),await t(document.activeElement).toBe(i),await n.keyboard(`{ArrowDown}`),await t(document.activeElement).toBe(s(r)[1]),await t(s(r)[1]).toHaveAttribute(`tabindex`,`0`),await t(s(r)[0]).toHaveAttribute(`tabindex`,`-1`)}},f=[`Windowing`,`MeasuredHeights`,`Horizontal`,`Keyboard`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}}})))()}p();export{u as Horizontal,d as Keyboard,l as MeasuredHeights,c as Windowing,f as __namedExportsOrder,i as default};