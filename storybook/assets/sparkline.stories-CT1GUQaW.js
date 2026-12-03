import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./data-C3C-nHeQ.js";var i,a,o,s,c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/Sparkline`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{points:{control:`text`}}},o=JSON.stringify([1,3,2,5,4,6]),s=(e={})=>{let t=document.createElement(`contour-sparkline`);return t.setAttribute(`points`,e.points||o),e.label&&t.setAttribute(`aria-label`,e.label),t},c=e=>e.querySelector(`contour-sparkline .c-sparkline__line path`),l=e=>{let t=(e.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);return t.length>=2?[[t[0],t[1]],[t[2],t[3]]]:[]},u={args:{points:o},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sparkline`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-sparkline/),await i(t).toHaveAttribute(`role`,`img`);let n=c(e);await i(n).toBeTruthy();let r=await n.getAttribute(`d`);await i(r.match(/L/g)?.length).toBe(5),await i(r).not.toContain(`NaN`)}},d={args:{points:JSON.stringify([1,2,3,4,5,6,7,8])},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sparkline`);await i(t).toBeTruthy();let n=await c(e).getAttribute(`d`);await i(n.match(/L/g)?.length).toBe(7);let r=l(n).map(e=>e[1]);await i(r[r.length-1]).toBeLessThan(r[0])}},f={args:{points:JSON.stringify([8,7,6,5,4,3,2,1])},render:s,play:async({canvasElement:e})=>{let t=await c(e).getAttribute(`d`),n=l(t).map(e=>e[1]);await i(n[n.length-1]).toBeGreaterThan(n[0])}},p={args:{points:JSON.stringify([.5])},render:s,play:async({canvasElement:e})=>{let t=c(e);await i(t).toBeTruthy();let n=await t.getAttribute(`d`);await i(n).not.toContain(`NaN`),await i(n).toContain(`50`)}},m={args:{points:o,label:`Trips per minute`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sparkline`),n=t.querySelector(`svg`),r=t.querySelector(`.c-sparkline__tooltip`);await i(r).toBeTruthy(),await i(r).toHaveAttribute(`hidden`,``);let a=await n.getBoundingClientRect();n.dispatchEvent(new MouseEvent(`mousemove`,{clientX:a.left+a.width/2,clientY:a.top+4,bubbles:!0})),await i(t.querySelector(`.c-sparkline__dot`)).not.toHaveAttribute(`hidden`),await i(r).not.toHaveAttribute(`hidden`)}},h={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-sparkline`);t.setAttribute(`points`,JSON.stringify([]));let n=document.createElement(`contour-sparkline`);return n.setAttribute(`points`,`{not json`),e.append(t,n),e},play:async({canvasElement:e})=>{let[t,n]=e.querySelectorAll(`contour-sparkline`);await i(t.querySelector(`svg`)).toBeNull(),await i(n.querySelector(`svg`)).toBeNull(),await i(t.textContent).not.toBe(``),await i(n.textContent).not.toBe(``)}},g=[`Default`,`Rising`,`Falling`,`SinglePointDoesNotDisappear`,`TooltipFollowsPointer`,`EmptyAndErrorStates`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { points: DATA },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sparkline");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-sparkline/);
    await expect(s).toHaveAttribute("role", "img");

    const path = pathOf(canvasElement);
    await expect(path).toBeTruthy();
    const d = await path.getAttribute("d");
    // Six points, so five segments after the initial moveto.
    await expect(d.match(/L/g)?.length).toBe(5);
    await expect(d).not.toContain("NaN");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { points: JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8]) },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sparkline");
    await expect(s).toBeTruthy();

    const d = await pathOf(canvasElement).getAttribute("d");
    await expect(d.match(/L/g)?.length).toBe(7);
    // A rising series ends higher on the canvas than it starts: y falls as the
    // value rises, because the path is drawn in SVG coordinates.
    const ys = coords(d).map((p) => p[1]);
    await expect(ys[ys.length - 1]).toBeLessThan(ys[0]);
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { points: JSON.stringify([8, 7, 6, 5, 4, 3, 2, 1]) },
  render,
  play: async ({ canvasElement }) => {
    const d = await pathOf(canvasElement).getAttribute("d");
    const ys = coords(d).map((p) => p[1]);
    await expect(ys[ys.length - 1]).toBeGreaterThan(ys[0]);
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { points: JSON.stringify([0.5]) },
  render,
  play: async ({ canvasElement }) => {
    // \`i / (n - 1)\` is NaN for a one-point series, and a NaN \`d\` renders as no
    // path at all — the sparkline silently vanished. Pin it to the midpoint.
    const path = pathOf(canvasElement);
    await expect(path).toBeTruthy();
    const d = await path.getAttribute("d");
    await expect(d).not.toContain("NaN");
    await expect(d).toContain("50");
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { points: DATA, label: "Trips per minute" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sparkline");
    const svg = s.querySelector("svg");
    const tip = s.querySelector(".c-sparkline__tooltip");

    await expect(tip).toBeTruthy();
    await expect(tip).toHaveAttribute("hidden", "");

    const box = await svg.getBoundingClientRect();
    svg.dispatchEvent(new MouseEvent("mousemove", {
      clientX: box.left + box.width / 2,
      clientY: box.top + 4,
      bubbles: true,
    }));

    // The dot is hidden until the pointer is over the plot; the tooltip is the
    // only place the value at a position is readable.
    await expect(s.querySelector(".c-sparkline__dot")).not.toHaveAttribute("hidden");
    await expect(tip).not.toHaveAttribute("hidden");
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const empty = document.createElement("contour-sparkline");
    empty.setAttribute("points", JSON.stringify([]));

    const broken = document.createElement("contour-sparkline");
    broken.setAttribute("points", "{not json");

    wrap.append(empty, broken);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const [empty, broken] = canvasElement.querySelectorAll("contour-sparkline");
    // Neither may leave a stale path behind: a sparkline that keeps the last
    // good series after its data turns bad is worse than one that says so.
    await expect(empty.querySelector("svg")).toBeNull();
    await expect(broken.querySelector("svg")).toBeNull();
    await expect(empty.textContent).not.toBe("");
    await expect(broken.textContent).not.toBe("");
  },
}`,...h.parameters?.docs?.source}}}})))()}_();export{u as Default,h as EmptyAndErrorStates,f as Falling,d as Rising,p as SinglePointDoesNotDisappear,m as TooltipFollowsPointer,g as __namedExportsOrder,a as default};