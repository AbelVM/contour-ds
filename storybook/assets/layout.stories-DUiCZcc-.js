import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./layout-FHsVTfUN.js";var n,r,i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Layout/Primitives`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`primitive`}}},a=(e,t)=>{let n=document.createElement(e);return n.textContent=t||e,n},o={render:()=>a(`contour-box`,`Box`),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-box`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-box/);let r=getComputedStyle(t);await n(r.paddingTop).not.toBe(`0px`),await n(r.borderTopLeftRadius).not.toBe(`0px`)}},s={render:()=>a(`contour-cluster`,`Cluster`),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-cluster`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-cluster/);let r=getComputedStyle(t);await n(r.display).toBe(`flex`),await n(r.flexWrap).toBe(`wrap`)}},c={render:()=>a(`contour-container`,`Container`),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-container`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-container/);let r=getComputedStyle(t);await n(r.display).toBe(`flex`),await n(r.flexDirection).toBe(`column`)}},l={render:()=>a(`contour-row`,`Row`),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-row`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-row/);let r=getComputedStyle(t);await n(r.display).toBe(`flex`),await n(r.flexDirection).toBe(`row`)}},u={render:()=>a(`contour-scrim`,`Scrim`),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-scrim`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-scrim/),await n(getComputedStyle(t).position).toBe(`fixed`),await n(getComputedStyle(t).display).toBe(`none`),t.classList.add(`is-open`),await n(getComputedStyle(t).display).toBe(`block`)}},d={render:()=>a(`contour-stack`,`Stack`),play:async({canvasElement:e})=>{let t=e.querySelector(`contour-stack`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-stack/);let r=getComputedStyle(t);await n(r.display).toBe(`flex`),await n(r.flexDirection).toBe(`column`)}},f={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`240px 1fr`,e.style.gap=`1rem`,e.style.minHeight=`16rem`;let t=document.createElement(`contour-sidebar`);t.setAttribute(`title`,`Navigation`),t.setAttribute(`items`,JSON.stringify([{label:`Overview`,href:`#overview`},{label:`Layers`,href:`#layers`},{label:`Settings`,href:`#settings`}]));let n=document.createElement(`button`);n.className=`c-button c-button--secondary c-sidebar__toggle`,n.type=`button`,n.textContent=`Toggle sidebar`;let r=document.createElement(`main`);r.className=`c-panel`,r.innerHTML=`<h3>Workspace</h3><p id='sidebar-shell-status'>expanded</p>`;let i=document.createElement(`aside`);t.prepend(n),i.append(t),e.append(i,r);let a=()=>{let n=t.hasAttribute(`collapsed`);e.style.gridTemplateColumns=n?`4rem 1fr`:`240px 1fr`,r.querySelector(`#sidebar-shell-status`).textContent=n?`collapsed`:`expanded`};return t.addEventListener(`contour:toggle`,a),a(),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-sidebar`),i=e.querySelector(`.c-sidebar__toggle`),a=e.querySelector(`#sidebar-shell-status`);await n(t).toBeTruthy(),await n(t).toHaveAttribute(`role`,`navigation`),await n(a.textContent).toBe(`expanded`),await r.click(i),await n(t).toHaveAttribute(`collapsed`,``),await n(a.textContent).toBe(`collapsed`)}},p=[`Box`,`Cluster`,`Container`,`Row`,`Scrim`,`Stack`,`SidebarResponsiveShell`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => wrap("contour-box", "Box"),
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-box");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-box/);
    // The box is a padded, rounded surface — assert the composition, not the tag.
    const cs = getComputedStyle(el);
    await expect(cs.paddingTop).not.toBe("0px");
    await expect(cs.borderTopLeftRadius).not.toBe("0px");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => wrap("contour-cluster", "Cluster"),
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-cluster");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-cluster/);
    // A cluster is a wrapping flex row: it must wrap, not clip or stack.
    const cs = getComputedStyle(el);
    await expect(cs.display).toBe("flex");
    await expect(cs.flexWrap).toBe("wrap");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => wrap("contour-container", "Container"),
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-container");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-container/);
    // The container is a vertical flex stack.
    const cs = getComputedStyle(el);
    await expect(cs.display).toBe("flex");
    await expect(cs.flexDirection).toBe("column");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => wrap("contour-row", "Row"),
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-row");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-row/);
    // A row lays children out along the inline axis.
    const cs = getComputedStyle(el);
    await expect(cs.display).toBe("flex");
    await expect(cs.flexDirection).toBe("row");
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => wrap("contour-scrim", "Scrim"),
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-scrim");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-scrim/);
    // A scrim is a fixed overlay, hidden until opened.
    await expect(getComputedStyle(el).position).toBe("fixed");
    await expect(getComputedStyle(el).display).toBe("none");
    el.classList.add("is-open");
    await expect(getComputedStyle(el).display).toBe("block");
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => wrap("contour-stack", "Stack"),
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-stack");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-stack/);
    // A stack is a vertical flex column — the one primitive that is not a row.
    const cs = getComputedStyle(el);
    await expect(cs.display).toBe("flex");
    await expect(cs.flexDirection).toBe("column");
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => {
    const shell = document.createElement("div");
    shell.style.display = "grid";
    shell.style.gridTemplateColumns = "240px 1fr";
    shell.style.gap = "1rem";
    shell.style.minHeight = "16rem";
    const sidebar = document.createElement("contour-sidebar");
    sidebar.setAttribute("title", "Navigation");
    sidebar.setAttribute("items", JSON.stringify([{
      label: "Overview",
      href: "#overview"
    }, {
      label: "Layers",
      href: "#layers"
    }, {
      label: "Settings",
      href: "#settings"
    }]));
    const toggle = document.createElement("button");
    toggle.className = "c-button c-button--secondary c-sidebar__toggle";
    toggle.type = "button";
    toggle.textContent = "Toggle sidebar";
    const main = document.createElement("main");
    main.className = "c-panel";
    main.innerHTML = "<h3>Workspace</h3><p id='sidebar-shell-status'>expanded</p>";
    const aside = document.createElement("aside");
    // The toggle belongs inside the sidebar: \`contour-sidebar\` wires the
    // \`.c-sidebar__toggle\` it contains and emits \`contour:toggle\`. A button
    // placed beside the host would be a control nobody listens to.
    sidebar.prepend(toggle);
    aside.append(sidebar);
    shell.append(aside, main);
    const sync = () => {
      const collapsed = sidebar.hasAttribute("collapsed");
      shell.style.gridTemplateColumns = collapsed ? "4rem 1fr" : "240px 1fr";
      main.querySelector("#sidebar-shell-status").textContent = collapsed ? "collapsed" : "expanded";
    };
    sidebar.addEventListener("contour:toggle", sync);
    sync();
    return shell;
  },
  play: async ({
    canvasElement
  }) => {
    const sidebar = canvasElement.querySelector("contour-sidebar");
    const toggle = canvasElement.querySelector(".c-sidebar__toggle");
    const status = canvasElement.querySelector("#sidebar-shell-status");
    await expect(sidebar).toBeTruthy();
    await expect(sidebar).toHaveAttribute("role", "navigation");
    await expect(status.textContent).toBe("expanded");
    await userEvent.click(toggle);
    await expect(sidebar).toHaveAttribute("collapsed", "");
    await expect(status.textContent).toBe("collapsed");
  }
}`,...f.parameters?.docs?.source}}}})))()}m();export{o as Box,s as Cluster,c as Container,l as Row,u as Scrim,f as SidebarResponsiveShell,d as Stack,p as __namedExportsOrder,i as default};