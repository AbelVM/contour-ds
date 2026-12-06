import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./docs-CAbMGxRQ.js";import{t as i}from"./navigation-menu-CjSTFuNJ.js";var a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),i(),t(),{expect:a,within:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Docs/Navigation`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},c=JSON.stringify([{title:`Getting started`,links:[{label:`Introduction`,href:`#introduction`},{label:`Quickstart`,href:`#quickstart`,badge:`new`}]},{title:`Reference`,links:[{label:`route()`,href:`#route`},{label:`isoline()`,href:`#isoline`}]}]),l={render:()=>{let e=document.createElement(`contour-docs-nav`);return e.setAttribute(`items`,c),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-docs-nav`);await a(t).toBeTruthy(),await a(t).toHaveClass(/c-docs-nav/),await a(t).toHaveAttribute(`role`,`navigation`);let n=t.querySelectorAll(`.c-docs-nav__group`);await a(n.length).toBe(2);let r=t.querySelectorAll(`.c-docs-nav__link`);await a(r.length).toBe(4),await a(t.textContent).toContain(`Getting started`),await a(t.querySelector(`.c-docs-nav__badge`)).toHaveTextContent(`new`)}},u={render:()=>{let e=document.createElement(`contour-toc`);return e.setAttribute(`items`,JSON.stringify([{label:`Install`,href:`#install`},{label:`Your first route`,href:`#first-route`},{label:`Options`,href:`#options`}])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toc`);await a(t).toBeTruthy(),await a(t).toHaveClass(/c-toc/),await a(t).toHaveAttribute(`role`,`group`),await a(t.querySelector(`.c-toc__title`)).toHaveTextContent(`On this page`);let n=t.querySelectorAll(`.c-toc__link`);await a(n.length).toBe(3),await a(n[0]).toHaveAttribute(`href`,`#install`)}},d={render:()=>{let e=document.createElement(`contour-breadcrumb`);return e.setAttribute(`items`,JSON.stringify([`Routes`,`North loop`])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-breadcrumb`);await a(t).toBeTruthy(),await a(t).toHaveClass(/c-breadcrumb/),await a(t).toHaveAttribute(`role`,`navigation`);let n=t.querySelectorAll(`ol > li`);await a(n.length).toBe(2),await a(n[0]).toHaveTextContent(`Routes`),await a(n[1]).toHaveTextContent(`North loop`)}},f={render:()=>{let e=document.createElement(`contour-code-tabs`);return e.setAttribute(`tabs`,JSON.stringify([`JavaScript`,`CSS`])),e},play:async({canvasElement:e})=>{let t=o(e),n=e.querySelector(`contour-code-tabs`);await a(n).toBeTruthy(),await a(n).toHaveClass(/c-code-tabs/);let r=t.getAllByRole(`tab`);await a(r.length).toBe(2),await a(r[0]).toHaveAttribute(`aria-selected`,`true`),await a(r[1]).toHaveAttribute(`aria-selected`,`false`),r[1].click(),await new Promise(e=>setTimeout(e,50)),await a(r[1]).toHaveAttribute(`aria-selected`,`true`),await a(r[0]).toHaveAttribute(`aria-selected`,`false`)}},p=[`DocsNav`,`Toc`,`Breadcrumb`,`CodeTabs`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-docs-nav");
    el.setAttribute("items", DOCS_NAV_ITEMS);
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-docs-nav");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-docs-nav/);
    // The host names itself as a navigation landmark.
    await expect(el).toHaveAttribute("role", "navigation");
    // Two groups, four links, and the badge on Quickstart survive the render.
    const groups = el.querySelectorAll(".c-docs-nav__group");
    await expect(groups.length).toBe(2);
    const links = el.querySelectorAll(".c-docs-nav__link");
    await expect(links.length).toBe(4);
    await expect(el.textContent).toContain("Getting started");
    await expect(el.querySelector(".c-docs-nav__badge")).toHaveTextContent("new");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-toc");
    el.setAttribute("items", JSON.stringify([
      { label: "Install", href: "#install" },
      { label: "Your first route", href: "#first-route" },
      { label: "Options", href: "#options" },
    ]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-toc");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-toc/);
    await expect(el).toHaveAttribute("role", "group");
    await expect(el.querySelector(".c-toc__title")).toHaveTextContent("On this page");
    const links = el.querySelectorAll(".c-toc__link");
    await expect(links.length).toBe(3);
    await expect(links[0]).toHaveAttribute("href", "#install");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-breadcrumb");
    el.setAttribute("items", JSON.stringify(["Routes", "North loop"]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-breadcrumb");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-breadcrumb/);
    await expect(el).toHaveAttribute("role", "navigation");
    // One <li> per item, in order.
    const items = el.querySelectorAll("ol > li");
    await expect(items.length).toBe(2);
    await expect(items[0]).toHaveTextContent("Routes");
    await expect(items[1]).toHaveTextContent("North loop");
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-code-tabs");
    el.setAttribute("tabs", JSON.stringify(["JavaScript", "CSS"]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const el = canvasElement.querySelector("contour-code-tabs");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-code-tabs/);
    const tabs = canvas.getAllByRole("tab");
    await expect(tabs.length).toBe(2);
    // The first tab is selected on load.
    await expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    await expect(tabs[1]).toHaveAttribute("aria-selected", "false");
    // Selecting the second tab moves aria-selected and leaves the first behind —
    // a tablist is a single-selection widget, not a set of toggles. A native
    // click plus a short wait flushes the same-document view transition the
    // tab swap runs inside; userEvent's synthetic click does not.
    tabs[1].click();
    await new Promise((r) => setTimeout(r, 50));
    await expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    await expect(tabs[0]).toHaveAttribute("aria-selected", "false");
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{d as Breadcrumb,f as CodeTabs,l as DocsNav,u as Toc,p as __namedExportsOrder,s as default};