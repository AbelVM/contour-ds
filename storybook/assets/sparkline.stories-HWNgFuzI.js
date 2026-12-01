import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./data-CDRnN1Fg.js";var n,r,i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Data/Sparkline`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{points:{control:`text`}}},i=JSON.stringify([1,3,2,5,4,6]),a=(e={})=>{let t=document.createElement(`contour-sparkline`);return t.setAttribute(`points`,e.points||i),e.label&&t.setAttribute(`aria-label`,e.label),t},o=e=>e.querySelector(`contour-sparkline .c-sparkline__line path`),s=e=>{let t=(e.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);return t.length>=2?[[t[0],t[1]],[t[2],t[3]]]:[]},c={args:{points:i},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sparkline`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-sparkline/),await n(t).toHaveAttribute(`role`,`img`);let r=o(e);await n(r).toBeTruthy();let i=await r.getAttribute(`d`);await n(i.match(/L/g)?.length).toBe(5),await n(i).not.toContain(`NaN`)}},l={args:{points:JSON.stringify([1,2,3,4,5,6,7,8])},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sparkline`);await n(t).toBeTruthy();let r=await o(e).getAttribute(`d`);await n(r.match(/L/g)?.length).toBe(7);let i=s(r).map(e=>e[1]);await n(i[i.length-1]).toBeLessThan(i[0])}},u={args:{points:JSON.stringify([8,7,6,5,4,3,2,1])},render:a,play:async({canvasElement:e})=>{let t=await o(e).getAttribute(`d`),r=s(t).map(e=>e[1]);await n(r[r.length-1]).toBeGreaterThan(r[0])}},d={args:{points:JSON.stringify([.5])},render:a,play:async({canvasElement:e})=>{let t=o(e);await n(t).toBeTruthy();let r=await t.getAttribute(`d`);await n(r).not.toContain(`NaN`),await n(r).toContain(`50`)}},f={args:{points:i,label:`Trips per minute`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sparkline`),r=t.querySelector(`svg`),i=t.querySelector(`.c-sparkline__tooltip`);await n(i).toBeTruthy(),await n(i).toHaveAttribute(`hidden`,``);let a=await r.getBoundingClientRect();r.dispatchEvent(new MouseEvent(`mousemove`,{clientX:a.left+a.width/2,clientY:a.top+4,bubbles:!0})),await n(t.querySelector(`.c-sparkline__dot`)).not.toHaveAttribute(`hidden`),await n(i).not.toHaveAttribute(`hidden`)}},p={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-sparkline`);t.setAttribute(`points`,JSON.stringify([]));let n=document.createElement(`contour-sparkline`);return n.setAttribute(`points`,`{not json`),e.append(t,n),e},play:async({canvasElement:e})=>{let[t,r]=e.querySelectorAll(`contour-sparkline`);await n(t.querySelector(`svg`)).toBeNull(),await n(r.querySelector(`svg`)).toBeNull(),await n(t.textContent).not.toBe(``),await n(r.textContent).not.toBe(``)}},m=[`Default`,`Rising`,`Falling`,`SinglePointDoesNotDisappear`,`TooltipFollowsPointer`,`EmptyAndErrorStates`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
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
}`,...p.parameters?.docs?.source}}}})))()}h();export{c as Default,p as EmptyAndErrorStates,u as Falling,l as Rising,d as SinglePointDoesNotDisappear,f as TooltipFollowsPointer,m as __namedExportsOrder,r as default};