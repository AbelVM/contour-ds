import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./content-Dyyktf8Z.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Content/Card`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},variant:{control:`text`},heading:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-card`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Card title`),e.variant&&t.setAttribute(`variant`,e.variant),e.heading&&t.setAttribute(`heading`,e.heading);let n=document.createElement(`p`);return n.textContent=e.body||`Card body content.`,t.appendChild(n),t},s={args:{title:`Card title`,body:`Card body content.`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-card`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-card/),await i(t.querySelector(`.c-card__title`)).toHaveTextContent(`Card title`),await i(e.textContent).toContain(`Card body`)}},c={args:{title:`Raised`,variant:`raised`,body:`Raised surface.`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-card`);await i(t).toBeTruthy(),await i(t.classList.contains(`c-card--raised`)).toBe(!0)}},l={args:{title:`Sunken`,variant:`sunken`,body:`Sunken surface.`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-card`);await i(t).toBeTruthy(),await i(t.classList.contains(`c-card--sunken`)).toBe(!0)}},u={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-card`);t.setAttribute(`title`,e.title||`Card title`),e.variant&&t.setAttribute(`variant`,e.variant);let n=document.createElement(`p`);return n.textContent=e.body||`Card body content.`,t.appendChild(n),t};e.appendChild(t(`default`,n()));let r=n({variant:`raised`,title:`Raised`});e.appendChild(t(`raised`,r));let i=n({variant:`sunken`,title:`Sunken`});e.appendChild(t(`sunken`,i));let a=n({variant:`link`,title:`Open route`}),o=document.createElement(`a`);o.href=`#route-1`,o.textContent=`View route details`,a.appendChild(o),e.appendChild(t(`link`,a));let s=n({variant:`selectable`,title:`Selectable`}),c=document.createElement(`label`),l=document.createElement(`input`);l.type=`checkbox`,c.appendChild(l),c.appendChild(document.createTextNode(` Include this layer`)),s.appendChild(c),e.appendChild(t(`selectable`,s));let u=document.createElement(`div`);u.setAttribute(`dir`,`rtl`),u.appendChild(n({title:`بطاقة`})),e.appendChild(t(`rtl`,u));let d=document.createElement(`div`);return d.setAttribute(`data-density`,`compact`),d.appendChild(n({title:`Compact`})),e.appendChild(t(`compact`,d)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-card`).length).toBe(7),await i(e.querySelector(`[data-state="raised"] contour-card`)).toHaveClass(/c-card--raised/),await i(e.querySelector(`[data-state="sunken"] contour-card`)).toHaveClass(/c-card--sunken/),await i(e.querySelector(`[data-state="link"] contour-card`)).toHaveClass(/c-card--link/),await i(e.querySelector(`[data-state="link"] a`)).toHaveAttribute(`href`,`#route-1`),await i(e.querySelector(`[data-state="selectable"] input[type="checkbox"]`)).toBeTruthy(),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy()}},d=[`Default`,`Raised`,`Sunken`,`StateMatrix`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { title: "Card title", body: "Card body content." },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-card/);
    await expect(c.querySelector(".c-card__title")).toHaveTextContent("Card title");
    await expect(canvasElement.textContent).toContain("Card body");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { title: "Raised", variant: "raised", body: "Raised surface." },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c.classList.contains("c-card--raised")).toBe(true);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { title: "Sunken", variant: "sunken", body: "Sunken surface." },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c.classList.contains("c-card--sunken")).toBe(true);
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const card = (args = {}) => {
      const c = document.createElement("contour-card");
      c.setAttribute("title", args.title || "Card title");
      if (args.variant) c.setAttribute("variant", args.variant);
      const p = document.createElement("p");
      p.textContent = args.body || "Card body content.";
      c.appendChild(p);
      return c;
    };

    grid.appendChild(cell("default", card()));

    const raised = card({ variant: "raised", title: "Raised" });
    grid.appendChild(cell("raised", raised));

    const sunken = card({ variant: "sunken", title: "Sunken" });
    grid.appendChild(cell("sunken", sunken));

    const link = card({ variant: "link", title: "Open route" });
    const a = document.createElement("a");
    a.href = "#route-1";
    a.textContent = "View route details";
    link.appendChild(a);
    grid.appendChild(cell("link", link));

    const selectable = card({ variant: "selectable", title: "Selectable" });
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    label.appendChild(box);
    label.appendChild(document.createTextNode(" Include this layer"));
    selectable.appendChild(label);
    grid.appendChild(cell("selectable", selectable));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(card({ title: "بطاقة" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(card({ title: "Compact" }));
    grid.appendChild(cell("compact", compact));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-card").length).toBe(7);
    await expect(canvasElement.querySelector('[data-state="raised"] contour-card')).toHaveClass(/c-card--raised/);
    await expect(canvasElement.querySelector('[data-state="sunken"] contour-card')).toHaveClass(/c-card--sunken/);
    await expect(canvasElement.querySelector('[data-state="link"] contour-card')).toHaveClass(/c-card--link/);
    await expect(canvasElement.querySelector('[data-state="link"] a')).toHaveAttribute("href", "#route-1");
    await expect(canvasElement.querySelector('[data-state="selectable"] input[type="checkbox"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{s as Default,c as Raised,u as StateMatrix,l as Sunken,d as __namedExportsOrder,a as default};