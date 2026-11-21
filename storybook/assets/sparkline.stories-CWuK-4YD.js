import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{({expect:t}=__STORYBOOK_MODULE_TEST__),n={title:`Contour/Data/Sparkline`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{points:{control:`text`}}},r=JSON.stringify([1,3,2,5,4,6]),i=(e={})=>{let t=document.createElement(`contour-sparkline`);return t.setAttribute(`points`,e.points||r),e.label&&t.setAttribute(`aria-label`,e.label),t},a=e=>e.querySelector(`contour-sparkline .c-sparkline__line path`),o=e=>{let t=(e.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);return t.length>=2?[[t[0],t[1]],[t[2],t[3]]]:[]},s={args:{points:r},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-sparkline`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-sparkline/),await t(n).toHaveAttribute(`role`,`img`);let r=a(e);await t(r).toBeTruthy();let i=await r.getAttribute(`d`);await t(i.match(/L/g)?.length).toBe(5),await t(i).not.toContain(`NaN`)}},c={args:{points:JSON.stringify([1,2,3,4,5,6,7,8])},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-sparkline`);await t(n).toBeTruthy();let r=await a(e).getAttribute(`d`);await t(r.match(/L/g)?.length).toBe(7);let i=o(r).map(e=>e[1]);await t(i[i.length-1]).toBeLessThan(i[0])}},l={args:{points:JSON.stringify([8,7,6,5,4,3,2,1])},render:i,play:async({canvasElement:e})=>{let n=await a(e).getAttribute(`d`),r=o(n).map(e=>e[1]);await t(r[r.length-1]).toBeGreaterThan(r[0])}},u={args:{points:JSON.stringify([.5])},render:i,play:async({canvasElement:e})=>{let n=a(e);await t(n).toBeTruthy();let r=await n.getAttribute(`d`);await t(r).not.toContain(`NaN`),await t(r).toContain(`50`)}},d={args:{points:r,label:`Trips per minute`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-sparkline`),r=n.querySelector(`svg`),i=n.querySelector(`.c-sparkline__tooltip`);await t(i).toBeTruthy(),await t(i).toHaveAttribute(`hidden`,``);let a=await r.getBoundingClientRect();r.dispatchEvent(new MouseEvent(`mousemove`,{clientX:a.left+a.width/2,clientY:a.top+4,bubbles:!0})),await t(n.querySelector(`.c-sparkline__dot`)).not.toHaveAttribute(`hidden`),await t(i).not.toHaveAttribute(`hidden`)}},f={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`1rem`;let t=document.createElement(`contour-sparkline`);t.setAttribute(`points`,JSON.stringify([]));let n=document.createElement(`contour-sparkline`);return n.setAttribute(`points`,`{not json`),e.append(t,n),e},play:async({canvasElement:e})=>{let[n,r]=e.querySelectorAll(`contour-sparkline`);await t(n.querySelector(`svg`)).toBeNull(),await t(r.querySelector(`svg`)).toBeNull(),await t(n.textContent).not.toBe(``),await t(r.textContent).not.toBe(``)}},p=[`Default`,`Rising`,`Falling`,`SinglePointDoesNotDisappear`,`TooltipFollowsPointer`,`EmptyAndErrorStates`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    points: DATA
  },
  render,
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    points: JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-sparkline");
    await expect(s).toBeTruthy();
    const d = await pathOf(canvasElement).getAttribute("d");
    await expect(d.match(/L/g)?.length).toBe(7);
    // A rising series ends higher on the canvas than it starts: y falls as the
    // value rises, because the path is drawn in SVG coordinates.
    const ys = coords(d).map(p => p[1]);
    await expect(ys[ys.length - 1]).toBeLessThan(ys[0]);
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    points: JSON.stringify([8, 7, 6, 5, 4, 3, 2, 1])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = await pathOf(canvasElement).getAttribute("d");
    const ys = coords(d).map(p => p[1]);
    await expect(ys[ys.length - 1]).toBeGreaterThan(ys[0]);
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    points: JSON.stringify([0.5])
  },
  render,
  play: async ({
    canvasElement
  }) => {
    // \`i / (n - 1)\` is NaN for a one-point series, and a NaN \`d\` renders as no
    // path at all — the sparkline silently vanished. Pin it to the midpoint.
    const path = pathOf(canvasElement);
    await expect(path).toBeTruthy();
    const d = await path.getAttribute("d");
    await expect(d).not.toContain("NaN");
    await expect(d).toContain("50");
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    points: DATA,
    label: "Trips per minute"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-sparkline");
    const svg = s.querySelector("svg");
    const tip = s.querySelector(".c-sparkline__tooltip");
    await expect(tip).toBeTruthy();
    await expect(tip).toHaveAttribute("hidden", "");
    const box = await svg.getBoundingClientRect();
    svg.dispatchEvent(new MouseEvent("mousemove", {
      clientX: box.left + box.width / 2,
      clientY: box.top + 4,
      bubbles: true
    }));

    // The dot is hidden until the pointer is over the plot; the tooltip is the
    // only place the value at a position is readable.
    await expect(s.querySelector(".c-sparkline__dot")).not.toHaveAttribute("hidden");
    await expect(tip).not.toHaveAttribute("hidden");
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "1rem";
    const empty = document.createElement("contour-sparkline");
    empty.setAttribute("points", JSON.stringify([]));
    const broken = document.createElement("contour-sparkline");
    broken.setAttribute("points", "{not json");
    wrap.append(empty, broken);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const [empty, broken] = canvasElement.querySelectorAll("contour-sparkline");
    // Neither may leave a stale path behind: a sparkline that keeps the last
    // good series after its data turns bad is worse than one that says so.
    await expect(empty.querySelector("svg")).toBeNull();
    await expect(broken.querySelector("svg")).toBeNull();
    await expect(empty.textContent).not.toBe("");
    await expect(broken.textContent).not.toBe("");
  }
}`,...f.parameters?.docs?.source}}}})))()}m();export{s as Default,f as EmptyAndErrorStates,l as Falling,c as Rising,u as SinglePointDoesNotDisappear,d as TooltipFollowsPointer,p as __namedExportsOrder,n as default};