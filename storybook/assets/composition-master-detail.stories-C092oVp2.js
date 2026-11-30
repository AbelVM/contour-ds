import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./interaction-ChXQbAsL.js";import{t as n}from"./feedback-BDG1ooLr.js";import{t as r}from"./data-DQEMENIN.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{r(),t(),n(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Compositions/MasterDetail`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Master–detail: a list that selects, a pane that follows, and a drawer that
edits the selection.

The composition rule is that the detail pane always describes *something* —
including when the selection is empty — and that the drawer edits the row the
reader picked rather than whichever row happens to be first.`}}}},o=[{id:`north`,name:`North loop`,volume:842,status:`Open`},{id:`harbor`,name:`Harbor path`,volume:617,status:`Review`},{id:`east`,name:`East ridge`,volume:423,status:`Closed`}],s={render:()=>{let e=document.createElement(`div`);e.style.cssText=`display:grid;grid-template-columns:minmax(12rem,18rem) 1fr;gap:1rem;align-items:start`;let t=document.createElement(`contour-data-grid`);t.id=`md-list`,t.setAttribute(`columns`,JSON.stringify([`Route`,`Volume`,`Status`])),t.setAttribute(`rows`,JSON.stringify(o.map(e=>[e.name,e.volume,e.status]))),t.setAttribute(`selectable`,``);let n=document.createElement(`contour-panel`);n.id=`md-detail`,n.innerHTML=`<p id="md-detail-body">Pick a route.</p>`;let r=n.querySelector(`#md-detail-body`),i=e=>{r.textContent=e?`${e.name} — ${e.volume} trips, ${e.status.toLowerCase()}`:`Pick a route.`};return t.addEventListener(`contour:select`,e=>{let t=e.detail&&e.detail.row;i(Number.isInteger(t)&&o[t]||null)}),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#md-list`),n=e.querySelector(`#md-detail-body`);await i(t).toBeTruthy(),await i(n.textContent).toContain(`Pick a route`);let r=t.querySelector(`.c-data-grid__table tbody tr`);await i(r).toBeTruthy(),r.click(),await i(n.textContent).not.toContain(`Pick a route`)}},c={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`div`);t.id=`md-split`,t.className=`c-split-pane`;let n=document.createElement(`div`);n.id=`md-rows`,n.innerHTML=o.map((e,t)=>`<button class="c-row ${t===0?`is-active`:``}" type="button" data-id="${e.id}">${e.name}</button>`).join(``);let r=document.createElement(`div`);r.id=`md-pane`,r.innerHTML=`<h3 id="md-pane-title">North loop</h3>
      <p id="md-pane-body">842 trips, open.</p>
      <button class="c-button c-button--secondary" id="md-edit" type="button">Edit</button>`;let i=document.createElement(`contour-drawer`);i.id=`md-drawer`,i.setAttribute(`title`,`Edit route`),i.innerHTML=`<label class="c-label" for="md-name">Name</label>
      <input class="c-input" id="md-name" value="North loop" />`;let a=r.querySelector(`#md-pane-title`),s=r.querySelector(`#md-pane-body`),c=i.querySelector(`#md-name`),l=e=>{let t=o.find(t=>t.id===e);t&&([...n.querySelectorAll(`.c-row`)].forEach(t=>t.classList.toggle(`is-active`,t.dataset.id===e)),a.textContent=t.name,s.textContent=`${t.volume} trips, ${t.status.toLowerCase()}.`,c.value=t.name)};return n.addEventListener(`click`,e=>{let t=e.target.closest(`.c-row`);t&&l(t.dataset.id)}),r.querySelector(`#md-edit`).addEventListener(`click`,()=>i.setAttribute(`open`,``)),t.append(n,r),e.append(t,i),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#md-split`),n=e.querySelector(`#md-pane-title`),r=e.querySelector(`#md-drawer`),a=e.querySelectorAll(`#md-rows .c-row`);await i(t).toBeTruthy(),await i(a.length).toBe(o.length),await i(n.textContent).toBe(`North loop`),a[1].click(),await i(n.textContent).toBe(`Harbor path`),await i(a[1]).toHaveClass(/is-active/),await i(a[0]).not.toHaveClass(/is-active/),e.querySelector(`#md-edit`).click(),await i(r).toHaveAttribute(`open`,``),await i(e.querySelector(`#md-name`).value).toBe(`Harbor path`)}},l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-empty`);t.setAttribute(`title`,`No routes yet`),t.setAttribute(`body`,`Import a dataset to get started.`);let n=document.createElement(`contour-table`);n.setAttribute(`columns`,JSON.stringify([`Route`,`Volume`,`Status`])),n.setAttribute(`rows`,JSON.stringify([])),n.setAttribute(`empty`,`No routes match this filter`);let r=document.createElement(`p`);return r.id=`md-empty-status`,r.setAttribute(`role`,`status`),r.textContent=`0 routes`,e.append(t,n,r),e},play:async({canvasElement:e})=>{await i(e.querySelector(`contour-empty`)).toBeTruthy(),await i(e.querySelector(`contour-table`)).toBeTruthy(),await i(e.querySelector(`#md-empty-status`).textContent).toBe(`0 routes`)}},u=[`ListSelectsDetail`,`SplitPaneWithDrawer`,`MasterDetailEmptyState`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:grid;grid-template-columns:minmax(12rem,18rem) 1fr;gap:1rem;align-items:start";
    const list = document.createElement("contour-data-grid");
    list.id = "md-list";
    list.setAttribute("columns", JSON.stringify(["Route", "Volume", "Status"]));
    list.setAttribute("rows", JSON.stringify(ROUTES.map(r => [r.name, r.volume, r.status])));
    list.setAttribute("selectable", "");
    const detail = document.createElement("contour-panel");
    detail.id = "md-detail";
    detail.innerHTML = \`<p id="md-detail-body">Pick a route.</p>\`;
    const body = detail.querySelector("#md-detail-body");
    const show = route => {
      body.textContent = route ? \`\${route.name} — \${route.volume} trips, \${route.status.toLowerCase()}\` : "Pick a route.";
    };

    // ContourDataGrid emits \`contour:select\` with \`detail.row\` as the row
    // *index*, not the row object — there is no id on a rendered <tr>.
    list.addEventListener("contour:select", e => {
      const idx = e.detail && e.detail.row;
      show(Number.isInteger(idx) ? ROUTES[idx] || null : null);
    });
    wrap.append(list, detail);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const list = canvasElement.querySelector("#md-list");
    const body = canvasElement.querySelector("#md-detail-body");
    await expect(list).toBeTruthy();
    // The empty state has to be words, not a blank pane.
    await expect(body.textContent).toContain("Pick a route");

    // Rows are real <tr> elements inside a .c-data-grid__table; there is no
    // role="row" attribute to select on.
    const row = list.querySelector(".c-data-grid__table tbody tr");
    await expect(row).toBeTruthy();
    row.click();
    await expect(body.textContent).not.toContain("Pick a route");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    // \`c-split-pane\` is a CSS block with no custom element behind it, so this
    // is a plain div carrying the class. The composition is the two panes plus
    // the rule that keeps them in step.
    const split = document.createElement("div");
    split.id = "md-split";
    split.className = "c-split-pane";
    const list = document.createElement("div");
    list.id = "md-rows";
    list.innerHTML = ROUTES.map((r, i) => \`<button class="c-row \${i === 0 ? "is-active" : ""}" type="button" data-id="\${r.id}">\${r.name}</button>\`).join("");

    // A plain div, not a \`contour-panel\`: the panel's render moves authored
    // children into a \`.c-panel__body\`, so a heading queried before the element
    // is connected is not where it ends up. The detail pane is a layout slot
    // here, not a panel.
    const detail = document.createElement("div");
    detail.id = "md-pane";
    detail.innerHTML = \`<h3 id="md-pane-title">North loop</h3>
      <p id="md-pane-body">842 trips, open.</p>
      <button class="c-button c-button--secondary" id="md-edit" type="button">Edit</button>\`;
    const drawer = document.createElement("contour-drawer");
    drawer.id = "md-drawer";
    drawer.setAttribute("title", "Edit route");
    drawer.innerHTML = \`<label class="c-label" for="md-name">Name</label>
      <input class="c-input" id="md-name" value="North loop" />\`;
    const title = detail.querySelector("#md-pane-title");
    const body = detail.querySelector("#md-pane-body");
    const name = drawer.querySelector("#md-name");
    const select = id => {
      const route = ROUTES.find(r => r.id === id);
      if (!route) return;
      [...list.querySelectorAll(".c-row")].forEach(b => b.classList.toggle("is-active", b.dataset.id === id));
      title.textContent = route.name;
      body.textContent = \`\${route.volume} trips, \${route.status.toLowerCase()}.\`;
      name.value = route.name;
    };
    list.addEventListener("click", e => {
      const btn = e.target.closest(".c-row");
      if (btn) select(btn.dataset.id);
    });
    detail.querySelector("#md-edit").addEventListener("click", () => drawer.setAttribute("open", ""));
    split.append(list, detail);
    wrap.append(split, drawer);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const split = canvasElement.querySelector("#md-split");
    const title = canvasElement.querySelector("#md-pane-title");
    const drawer = canvasElement.querySelector("#md-drawer");
    const rows = canvasElement.querySelectorAll("#md-rows .c-row");
    await expect(split).toBeTruthy();
    await expect(rows.length).toBe(ROUTES.length);
    await expect(title.textContent).toBe("North loop");

    // Selecting the second row has to move the detail pane, not just the
    // highlight — the two are separate components and only the composition
    // keeps them in step.
    rows[1].click();
    await expect(title.textContent).toBe("Harbor path");
    await expect(rows[1]).toHaveClass(/is-active/);
    await expect(rows[0]).not.toHaveClass(/is-active/);

    // The drawer edits the current selection.
    canvasElement.querySelector("#md-edit").click();
    await expect(drawer).toHaveAttribute("open", "");
    await expect(canvasElement.querySelector("#md-name").value).toBe("Harbor path");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const empty = document.createElement("contour-empty");
    empty.setAttribute("title", "No routes yet");
    empty.setAttribute("body", "Import a dataset to get started.");
    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify(["Route", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify([]));
    table.setAttribute("empty", "No routes match this filter");
    const status = document.createElement("p");
    status.id = "md-empty-status";
    status.setAttribute("role", "status");
    status.textContent = "0 routes";
    wrap.append(empty, table, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    await expect(canvasElement.querySelector("contour-empty")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-table")).toBeTruthy();
    await expect(canvasElement.querySelector("#md-empty-status").textContent).toBe("0 routes");
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as ListSelectsDetail,l as MasterDetailEmptyState,c as SplitPaneWithDrawer,u as __namedExportsOrder,a as default};