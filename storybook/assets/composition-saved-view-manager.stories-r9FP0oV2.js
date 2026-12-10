import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./dashboard-De8txSia.js";var i,a,o,s,c;function l(){return(l=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Compositions/SavedViewManager`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Saved-view manager (R37-110) — a library surface over contour-saved-view:
search filters by name, Apply moves the active marker, Duplicate clones,
Delete removes, Share copies a state URL. The view state itself (filters,
viewport) is consumer-owned; this composition owns the library chrome.`}}}},o=[{name:`Morning commute`,updated:`2 hours ago`,source:`GPS trace`,active:!0},{name:`Evening peak`,updated:`yesterday`,source:`GPS trace`},{name:`Weekend leisure`,updated:`3 days ago`,source:`Manual`,dirty:!0}],s={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.style.maxInlineSize=`44rem`;let t=document.createElement(`input`);t.type=`search`,t.className=`c-input`,t.setAttribute(`aria-label`,`Search saved views`),t.placeholder=`Search saved views`;let n=document.createElement(`div`);n.style.display=`flex`,n.style.flexWrap=`wrap`,n.style.gap=`var(--space-sm)`;let r=document.createElement(`div`);r.setAttribute(`role`,`status`),r.style.fontSize=`var(--type-xs)`,r.style.color=`var(--color-text-subtle)`;let i=e=>{let t=document.createElement(`div`);t.style.display=`flex`,t.style.gap=`var(--space-2xs)`;let i=(e,n)=>{let r=document.createElement(`button`);return r.type=`button`,r.className=`c-btn c-btn--sm c-btn--secondary`,r.textContent=e,r.addEventListener(`click`,n),t.appendChild(r),r};return i(`Apply`,()=>{n.querySelectorAll(`contour-saved-view`).forEach(e=>e.removeAttribute(`active`)),e.setAttribute(`active`,``),r.textContent=`Applied “${e.getAttribute(`name`)}”`}),i(`Duplicate`,()=>{let t=e.cloneNode();t.removeAttribute(`active`),t.setAttribute(`name`,`${e.getAttribute(`name`)} copy`),n.appendChild(t),r.textContent=`Duplicated “${e.getAttribute(`name`)}”`}),i(`Delete`,()=>{r.textContent=`Deleted “${e.getAttribute(`name`)}”`,e.remove()}),t};for(let e of o){let t=document.createElement(`contour-saved-view`);t.setAttribute(`name`,e.name),t.setAttribute(`updated`,e.updated),t.setAttribute(`source`,e.source),e.active&&t.setAttribute(`active`,``),e.dirty&&t.setAttribute(`dirty`,``),t.appendChild(i(t)),n.appendChild(t)}return t.addEventListener(`input`,()=>{let e=t.value.trim().toLowerCase();n.querySelectorAll(`contour-saved-view`).forEach(t=>{t.hidden=e!==``&&!(t.getAttribute(`name`)||``).toLowerCase().includes(e)})}),e.append(t,n,r),e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`contour-saved-view`);await i(t.length).toBe(3),await i(t[0]).toHaveAttribute(`active`);let n=e.querySelector(`input[type="search"]`);n.value=`evening`,n.dispatchEvent(new Event(`input`,{bubbles:!0})),await i(t[0].hidden).toBe(!0),await i(t[1].hidden).toBe(!1),n.value=``,n.dispatchEvent(new Event(`input`,{bubbles:!0}));let r=e.querySelectorAll(`contour-saved-view`)[1];r.querySelectorAll(`button`)[0].click(),await i(r.hasAttribute(`active`)).toBe(!0),await i(t[0].hasAttribute(`active`)).toBe(!1),await i(e.querySelector(`[role='status']`).textContent).toContain(`Evening peak`),r.querySelectorAll(`button`)[1].click(),await i(e.querySelectorAll(`contour-saved-view`).length).toBe(4),r.querySelectorAll(`button`)[2].click(),await i(e.querySelectorAll(`contour-saved-view`).length).toBe(3)}},c=[`Manager`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "44rem";

    const search = document.createElement("input");
    search.type = "search";
    search.className = "c-input";
    search.setAttribute("aria-label", "Search saved views");
    search.placeholder = "Search saved views";

    const list = document.createElement("div");
    list.style.display = "flex";
    list.style.flexWrap = "wrap";
    list.style.gap = "var(--space-sm)";

    const status = document.createElement("div");
    status.setAttribute("role", "status");
    status.style.fontSize = "var(--type-xs)";
    status.style.color = "var(--color-text-subtle)";

    const actionsFor = (view) => {
      const row = document.createElement("div");
      row.style.display = "flex";
      row.style.gap = "var(--space-2xs)";
      const mk = (label, fn) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "c-btn c-btn--sm c-btn--secondary";
        b.textContent = label;
        b.addEventListener("click", fn);
        row.appendChild(b);
        return b;
      };
      mk("Apply", () => {
        list.querySelectorAll("contour-saved-view").forEach((v) => v.removeAttribute("active"));
        view.setAttribute("active", "");
        status.textContent = \`Applied “\${view.getAttribute("name")}”\`;
      });
      mk("Duplicate", () => {
        const copy = view.cloneNode();
        copy.removeAttribute("active");
        copy.setAttribute("name", \`\${view.getAttribute("name")} copy\`);
        list.appendChild(copy);
        status.textContent = \`Duplicated “\${view.getAttribute("name")}”\`;
      });
      mk("Delete", () => {
        status.textContent = \`Deleted “\${view.getAttribute("name")}”\`;
        view.remove();
      });
      return row;
    };

    for (const v of VIEWS) {
      const el = document.createElement("contour-saved-view");
      el.setAttribute("name", v.name);
      el.setAttribute("updated", v.updated);
      el.setAttribute("source", v.source);
      if (v.active) el.setAttribute("active", "");
      if (v.dirty) el.setAttribute("dirty", "");
      el.appendChild(actionsFor(el));
      list.appendChild(el);
    }

    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      list.querySelectorAll("contour-saved-view").forEach((v) => {
        v.hidden = q !== "" && !(v.getAttribute("name") || "").toLowerCase().includes(q);
      });
    });

    wrap.append(search, list, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const views = canvasElement.querySelectorAll("contour-saved-view");
    await expect(views.length).toBe(3);
    await expect(views[0]).toHaveAttribute("active");

    // Search filters by name.
    const search = canvasElement.querySelector('input[type="search"]');
    search.value = "evening";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    await expect(views[0].hidden).toBe(true);
    await expect(views[1].hidden).toBe(false);
    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));

    // Apply moves the active marker.
    const evening = canvasElement.querySelectorAll("contour-saved-view")[1];
    evening.querySelectorAll("button")[0].click();
    await expect(evening.hasAttribute("active")).toBe(true);
    await expect(views[0].hasAttribute("active")).toBe(false);
    await expect(canvasElement.querySelector("[role='status']").textContent).toContain("Evening peak");

    // Duplicate clones with a copy name; Delete removes.
    evening.querySelectorAll("button")[1].click();
    await expect(canvasElement.querySelectorAll("contour-saved-view").length).toBe(4);
    evening.querySelectorAll("button")[2].click();
    await expect(canvasElement.querySelectorAll("contour-saved-view").length).toBe(3);
  },
}`,...s.parameters?.docs?.source}}}})))()}l();export{s as Manager,c as __namedExportsOrder,a as default};