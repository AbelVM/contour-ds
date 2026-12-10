import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-CTeVERyJ.js";import{t as i}from"./dashboard-De8txSia.js";import{t as a}from"./forms-DMaeSIZK.js";import{t as o}from"./layout-Dy_uF4nz.js";var s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),i(),o(),r(),a(),t(),{expect:s,userEvent:c}=__STORYBOOK_MODULE_TEST__,l={title:`Contour/Dashboard/SpatialNav`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},u={render:()=>{let e=document.createElement(`contour-dashboard-grid`);return e.setAttribute(`cols`,`2`),e.setAttribute(`gap`,`var(--space-sm)`),e.setAttribute(`data-spatial-nav`,``),e.style.width=`600px`,e.style.height=`400px`,[{title:`Widget 1`,color:`var(--color-surface-1)`},{title:`Widget 2`,color:`var(--color-surface-2)`},{title:`Widget 3`,color:`var(--color-surface-1)`},{title:`Widget 4`,color:`var(--color-surface-2)`}].forEach((t,n)=>{let r=document.createElement(`div`);r.className=`c-panel`,r.style.background=t.color,r.style.minHeight=`150px`,r.innerHTML=`
        <header class="c-panel__header">
          <h3 class="c-panel__title">${t.title}</h3>
        </header>
        <div class="c-panel__body">
          <button class="c-btn c-btn--primary" data-action="primary">Primary Action</button>
          <button class="c-btn c-btn--ghost" data-action="secondary">Secondary</button>
        </div>
      `,e.appendChild(r)}),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dashboard-grid`);await s(t).toBeTruthy(),await s(t.hasAttribute(`data-spatial-nav`)).toBe(!0);let n=t.querySelectorAll(`:scope > div.c-panel`);await s(n.length).toBe(4),n.forEach(e=>{s(e.hasAttribute(`tabindex`)).toBe(!0)}),s(n[0].getAttribute(`tabindex`)).toBe(`0`),s(n[1].getAttribute(`tabindex`)).toBe(`-1`),s(n[2].getAttribute(`tabindex`)).toBe(`-1`),s(n[3].getAttribute(`tabindex`)).toBe(`-1`)}},d={render:()=>{let e=document.createElement(`contour-dashboard-grid`);return e.setAttribute(`cols`,`2`),e.setAttribute(`gap`,`var(--space-sm)`),e.setAttribute(`data-spatial-nav`,``),e.style.width=`600px`,e.style.height=`400px`,[{title:`Widget 1`},{title:`Widget 2`},{title:`Widget 3`},{title:`Widget 4`}].forEach(t=>{let n=document.createElement(`div`);n.className=`c-panel`,n.style.minHeight=`150px`,n.innerHTML=`
        <header class="c-panel__header"><h3 class="c-panel__title">${t.title}</h3></header>
        <div class="c-panel__body"><button class="c-btn c-btn--primary">Action</button></div>
      `,e.appendChild(n)}),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dashboard-grid`).querySelectorAll(`:scope > div.c-panel`);t[0].focus(),await s(document.activeElement).toBe(t[0]),await c.keyboard(`{ArrowRight}`),await s(document.activeElement).toBe(t[1]),await c.keyboard(`{ArrowDown}`),await s(document.activeElement).toBe(t[3]),await c.keyboard(`{ArrowLeft}`),await s(document.activeElement).toBe(t[2]),await c.keyboard(`{ArrowUp}`),await s(document.activeElement).toBe(t[0])}},f={render:()=>{let e=document.createElement(`contour-dashboard-grid`);return e.setAttribute(`cols`,`2`),e.setAttribute(`gap`,`var(--space-sm)`),e.setAttribute(`data-spatial-nav`,``),e.style.width=`600px`,e.style.height=`400px`,[{title:`Widget 1`},{title:`Widget 2`}].forEach(t=>{let n=document.createElement(`div`);n.className=`c-panel`,n.style.minHeight=`150px`,n.innerHTML=`
        <header class="c-panel__header"><h3 class="c-panel__title">${t.title}</h3></header>
        <div class="c-panel__body"><button class="c-btn c-btn--primary" data-testid="primary-btn">Primary</button></div>
      `,e.appendChild(n)}),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dashboard-grid`).querySelectorAll(`:scope > div.c-panel`);t[0].focus(),await s(document.activeElement).toBe(t[0]),await c.keyboard(`{Enter}`);let n=t[0].querySelector(`[data-testid='primary-btn']`);await s(document.activeElement).toBe(n),await c.keyboard(`{Escape}`),await s(document.activeElement).toBe(t[0])}},p={render:()=>{let e=document.createElement(`contour-dashboard-grid`);e.setAttribute(`cols`,`2`),e.setAttribute(`gap`,`var(--space-sm)`),e.setAttribute(`data-spatial-nav`,``),e.style.width=`600px`,e.style.height=`400px`;let t=document.createElement(`div`);t.className=`c-panel`,t.style.minHeight=`150px`,t.innerHTML=`
      <header class="c-panel__header"><h3 class="c-panel__title">Widget 1</h3></header>
      <div class="c-panel__body"><input class="c-input" placeholder="Type here..."></div>
    `;let n=document.createElement(`div`);return n.className=`c-panel`,n.style.minHeight=`150px`,n.innerHTML=`
      <header class="c-panel__header"><h3 class="c-panel__title">Widget 2</h3></header>
      <div class="c-panel__body"><button class="c-btn c-btn--primary">Action</button></div>
    `,e.appendChild(t),e.appendChild(n),e},play:async({canvasElement:e,userEvent:t})=>{let n=e.querySelector(`contour-dashboard-grid`).querySelectorAll(`:scope > div.c-panel`)[0].querySelector(`input`);n.focus(),await s(document.activeElement).toBe(n),await t.keyboard(`{ArrowRight}`),await s(document.activeElement).toBe(n)}},m={render:()=>{let e=document.createElement(`contour-dashboard-grid`);return e.setAttribute(`cols`,`2`),e.setAttribute(`gap`,`var(--space-sm)`),e.style.width=`600px`,e.style.height=`400px`,[{title:`Widget 1`},{title:`Widget 2`}].forEach(t=>{let n=document.createElement(`div`);n.className=`c-panel`,n.style.minHeight=`150px`,n.innerHTML=`<header class="c-panel__header"><h3 class="c-panel__title">${t.title}</h3></header>`,e.appendChild(n)}),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dashboard-grid`);await s(t.hasAttribute(`data-spatial-nav`)).toBe(!1),t.querySelectorAll(`:scope > div.c-panel`).forEach(e=>{s(e.hasAttribute(`role`)).toBe(!1),s(e.hasAttribute(`tabindex`)).toBe(!1)})}},h=[`SpatialNavigation`,`ArrowNavigation`,`DiveAndEscape`,`TypingGuard`,`OptInDisabled`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("contour-dashboard-grid");
    grid.setAttribute("cols", "2");
    grid.setAttribute("gap", "var(--space-sm)");
    grid.setAttribute("data-spatial-nav", "");
    grid.style.width = "600px";
    grid.style.height = "400px";
    const panels = [
      { title: "Widget 1", color: "var(--color-surface-1)" },
      { title: "Widget 2", color: "var(--color-surface-2)" },
      { title: "Widget 3", color: "var(--color-surface-1)" },
      { title: "Widget 4", color: "var(--color-surface-2)" },
    ];
    panels.forEach((p, i) => {
      const panel = document.createElement("div");
      panel.className = "c-panel";
      panel.style.background = p.color;
      panel.style.minHeight = "150px";
      panel.innerHTML = \`
        <header class="c-panel__header">
          <h3 class="c-panel__title">\${p.title}</h3>
        </header>
        <div class="c-panel__body">
          <button class="c-btn c-btn--primary" data-action="primary">Primary Action</button>
          <button class="c-btn c-btn--ghost" data-action="secondary">Secondary</button>
        </div>
      \`;
      grid.appendChild(panel);
    });
    return grid;
  },
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector("contour-dashboard-grid");
    await expect(grid).toBeTruthy();
    await expect(grid.hasAttribute("data-spatial-nav")).toBe(true);
    const widgets = grid.querySelectorAll(":scope > div.c-panel");
    await expect(widgets.length).toBe(4);
    widgets.forEach((w) => {
      expect(w.hasAttribute("tabindex")).toBe(true);
    });
    expect(widgets[0].getAttribute("tabindex")).toBe("0");
    expect(widgets[1].getAttribute("tabindex")).toBe("-1");
    expect(widgets[2].getAttribute("tabindex")).toBe("-1");
    expect(widgets[3].getAttribute("tabindex")).toBe("-1");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("contour-dashboard-grid");
    grid.setAttribute("cols", "2");
    grid.setAttribute("gap", "var(--space-sm)");
    grid.setAttribute("data-spatial-nav", "");
    grid.style.width = "600px";
    grid.style.height = "400px";
    const panels = [
      { title: "Widget 1" },
      { title: "Widget 2" },
      { title: "Widget 3" },
      { title: "Widget 4" },
    ];
    panels.forEach((p) => {
      const panel = document.createElement("div");
      panel.className = "c-panel";
      panel.style.minHeight = "150px";
      panel.innerHTML = \`
        <header class="c-panel__header"><h3 class="c-panel__title">\${p.title}</h3></header>
        <div class="c-panel__body"><button class="c-btn c-btn--primary">Action</button></div>
      \`;
      grid.appendChild(panel);
    });
    return grid;
  },
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector("contour-dashboard-grid");
    const widgets = grid.querySelectorAll(":scope > div.c-panel");
    widgets[0].focus();
    await expect(document.activeElement).toBe(widgets[0]);
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(widgets[1]);
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(widgets[3]);
    await userEvent.keyboard("{ArrowLeft}");
    await expect(document.activeElement).toBe(widgets[2]);
    await userEvent.keyboard("{ArrowUp}");
    await expect(document.activeElement).toBe(widgets[0]);
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("contour-dashboard-grid");
    grid.setAttribute("cols", "2");
    grid.setAttribute("gap", "var(--space-sm)");
    grid.setAttribute("data-spatial-nav", "");
    grid.style.width = "600px";
    grid.style.height = "400px";
    const panels = [
      { title: "Widget 1" },
      { title: "Widget 2" },
    ];
    panels.forEach((p) => {
      const panel = document.createElement("div");
      panel.className = "c-panel";
      panel.style.minHeight = "150px";
      panel.innerHTML = \`
        <header class="c-panel__header"><h3 class="c-panel__title">\${p.title}</h3></header>
        <div class="c-panel__body"><button class="c-btn c-btn--primary" data-testid="primary-btn">Primary</button></div>
      \`;
      grid.appendChild(panel);
    });
    return grid;
  },
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector("contour-dashboard-grid");
    const widgets = grid.querySelectorAll(":scope > div.c-panel");
    widgets[0].focus();
    await expect(document.activeElement).toBe(widgets[0]);
    await userEvent.keyboard("{Enter}");
    const btn = widgets[0].querySelector("[data-testid='primary-btn']");
    await expect(document.activeElement).toBe(btn);
    await userEvent.keyboard("{Escape}");
    await expect(document.activeElement).toBe(widgets[0]);
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("contour-dashboard-grid");
    grid.setAttribute("cols", "2");
    grid.setAttribute("gap", "var(--space-sm)");
    grid.setAttribute("data-spatial-nav", "");
    grid.style.width = "600px";
    grid.style.height = "400px";
    const panel1 = document.createElement("div");
    panel1.className = "c-panel";
    panel1.style.minHeight = "150px";
    panel1.innerHTML = \`
      <header class="c-panel__header"><h3 class="c-panel__title">Widget 1</h3></header>
      <div class="c-panel__body"><input class="c-input" placeholder="Type here..."></div>
    \`;
    const panel2 = document.createElement("div");
    panel2.className = "c-panel";
    panel2.style.minHeight = "150px";
    panel2.innerHTML = \`
      <header class="c-panel__header"><h3 class="c-panel__title">Widget 2</h3></header>
      <div class="c-panel__body"><button class="c-btn c-btn--primary">Action</button></div>
    \`;
    grid.appendChild(panel1);
    grid.appendChild(panel2);
    return grid;
  },
  play: async ({ canvasElement, userEvent }) => {
    const grid = canvasElement.querySelector("contour-dashboard-grid");
    const widgets = grid.querySelectorAll(":scope > div.c-panel");
    const input = widgets[0].querySelector("input");
    input.focus();
    await expect(document.activeElement).toBe(input);
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(input);
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("contour-dashboard-grid");
    grid.setAttribute("cols", "2");
    grid.setAttribute("gap", "var(--space-sm)");
    grid.style.width = "600px";
    grid.style.height = "400px";
    const panels = [
      { title: "Widget 1" },
      { title: "Widget 2" },
    ];
    panels.forEach((p) => {
      const panel = document.createElement("div");
      panel.className = "c-panel";
      panel.style.minHeight = "150px";
      panel.innerHTML = \`<header class="c-panel__header"><h3 class="c-panel__title">\${p.title}</h3></header>\`;
      grid.appendChild(panel);
    });
    return grid;
  },
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector("contour-dashboard-grid");
    await expect(grid.hasAttribute("data-spatial-nav")).toBe(false);
    const widgets = grid.querySelectorAll(":scope > div.c-panel");
    widgets.forEach((w) => {
      expect(w.hasAttribute("role")).toBe(false);
      expect(w.hasAttribute("tabindex")).toBe(false);
    });
  },
}`,...m.parameters?.docs?.source}}}})))()}g();export{d as ArrowNavigation,f as DiveAndEscape,m as OptInDisabled,u as SpatialNavigation,p as TypingGuard,h as __namedExportsOrder,l as default};