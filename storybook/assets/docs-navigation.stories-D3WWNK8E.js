import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./docs-B4IcRPH9.js";import{t as n}from"./navigation-menu-BIe2Msh3.js";var r,i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{t(),n(),{expect:r,within:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Docs/Navigation`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o=JSON.stringify([{title:`Getting started`,links:[{label:`Introduction`,href:`#introduction`},{label:`Quickstart`,href:`#quickstart`,badge:`new`}]},{title:`Reference`,links:[{label:`route()`,href:`#route`},{label:`isoline()`,href:`#isoline`}]}]),s={render:()=>{let e=document.createElement(`contour-docs-nav`);return e.setAttribute(`items`,o),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-docs-nav`);await r(t).toBeTruthy(),await r(t).toHaveClass(/c-docs-nav/),await r(t).toHaveAttribute(`role`,`navigation`);let n=t.querySelectorAll(`.c-docs-nav__group`);await r(n.length).toBe(2);let i=t.querySelectorAll(`.c-docs-nav__link`);await r(i.length).toBe(4),await r(t.textContent).toContain(`Getting started`),await r(t.querySelector(`.c-docs-nav__badge`)).toHaveTextContent(`new`)}},c={render:()=>{let e=document.createElement(`contour-toc`);return e.setAttribute(`items`,JSON.stringify([{label:`Install`,href:`#install`},{label:`Your first route`,href:`#first-route`},{label:`Options`,href:`#options`}])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-toc`);await r(t).toBeTruthy(),await r(t).toHaveClass(/c-toc/),await r(t).toHaveAttribute(`role`,`group`),await r(t.querySelector(`.c-toc__title`)).toHaveTextContent(`On this page`);let n=t.querySelectorAll(`.c-toc__link`);await r(n.length).toBe(3),await r(n[0]).toHaveAttribute(`href`,`#install`)}},l={render:()=>{let e=document.createElement(`contour-breadcrumb`);return e.setAttribute(`items`,JSON.stringify([`Routes`,`North loop`])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-breadcrumb`);await r(t).toBeTruthy(),await r(t).toHaveClass(/c-breadcrumb/),await r(t).toHaveAttribute(`role`,`navigation`);let n=t.querySelectorAll(`ol > li`);await r(n.length).toBe(2),await r(n[0]).toHaveTextContent(`Routes`),await r(n[1]).toHaveTextContent(`North loop`)}},u={render:()=>{let e=document.createElement(`contour-code-tabs`);return e.setAttribute(`tabs`,JSON.stringify([`JavaScript`,`CSS`])),e},play:async({canvasElement:e})=>{let t=i(e),n=e.querySelector(`contour-code-tabs`);await r(n).toBeTruthy(),await r(n).toHaveClass(/c-code-tabs/);let a=t.getAllByRole(`tab`);await r(a.length).toBe(2),await r(a[0]).toHaveAttribute(`aria-selected`,`true`),await r(a[1]).toHaveAttribute(`aria-selected`,`false`),a[1].click(),await new Promise(e=>setTimeout(e,50)),await r(a[1]).toHaveAttribute(`aria-selected`,`true`),await r(a[0]).toHaveAttribute(`aria-selected`,`false`)}},d=[`DocsNav`,`Toc`,`Breadcrumb`,`CodeTabs`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-docs-nav");
    el.setAttribute("items", DOCS_NAV_ITEMS);
    return el;
  },
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-toc");
    el.setAttribute("items", JSON.stringify([{
      label: "Install",
      href: "#install"
    }, {
      label: "Your first route",
      href: "#first-route"
    }, {
      label: "Options",
      href: "#options"
    }]));
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-toc");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-toc/);
    await expect(el).toHaveAttribute("role", "group");
    await expect(el.querySelector(".c-toc__title")).toHaveTextContent("On this page");
    const links = el.querySelectorAll(".c-toc__link");
    await expect(links.length).toBe(3);
    await expect(links[0]).toHaveAttribute("href", "#install");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-breadcrumb");
    el.setAttribute("items", JSON.stringify(["Routes", "North loop"]));
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-breadcrumb");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-breadcrumb/);
    await expect(el).toHaveAttribute("role", "navigation");
    // One <li> per item, in order.
    const items = el.querySelectorAll("ol > li");
    await expect(items.length).toBe(2);
    await expect(items[0]).toHaveTextContent("Routes");
    await expect(items[1]).toHaveTextContent("North loop");
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-code-tabs");
    el.setAttribute("tabs", JSON.stringify(["JavaScript", "CSS"]));
    return el;
  },
  play: async ({
    canvasElement
  }) => {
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
    await new Promise(r => setTimeout(r, 50));
    await expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    await expect(tabs[0]).toHaveAttribute("aria-selected", "false");
  }
}`,...u.parameters?.docs?.source}}}})))()}f();export{l as Breadcrumb,u as CodeTabs,s as DocsNav,c as Toc,d as __namedExportsOrder,a as default};