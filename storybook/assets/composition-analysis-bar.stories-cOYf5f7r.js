import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-export-DHQETpmu.js";import{t as i}from"./dashboard-BUwzmrwj.js";import{t as a}from"./navigation-tree-DR7Dbv-B.js";var o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),a(),r(),i(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/AnalysisBar`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Analysis bar (R37-111) — Explorer Pro composition over contour-filter-bar,
contour-query-builder (toggle-revealed), contour-spatial-filter, a
contour-saved-view apply and a share button.

The bar is the analyst's command strip above the data explorer: removable
filter pills, a query builder kept hidden until toggled, a spatial filter
that commits map intent, saved-view apply, and share (current URL to the
clipboard, announced through the status readout). The view state itself is
consumer-owned; this composition owns the bar chrome and wires the readout.`}}}},c=[`region`,`status`,`volume`,`hour`],l=[{key:`region`,value:`North`,label:`Region · North`},{key:`status`,value:`Open`,label:`Status · Open`}],u=()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.style.maxInlineSize=`44rem`;let t=document.createElement(`contour-filter-bar`);t.setAttribute(`aria-label`,`Active filters`),t.setAttribute(`label`,`Active filters`),t.setAttribute(`clearable`,``),t.setAttribute(`items`,JSON.stringify(l));let n=document.createElement(`contour-spatial-filter`);n.setAttribute(`crs`,`EPSG:4326`),n.setAttribute(`count`,`0`);let r=document.createElement(`contour-query-builder`);r.setAttribute(`aria-label`,`Query builder`),r.setAttribute(`fields`,JSON.stringify(c)),r.setAttribute(`hidden`,``);let i=document.createElement(`button`);i.type=`button`,i.id=`analysis-toggle-builder`,i.className=`c-btn c-btn--sm c-btn--ghost`,i.textContent=`Show query builder`,i.addEventListener(`click`,()=>{r.hasAttribute(`hidden`)?(r.removeAttribute(`hidden`),i.textContent=`Hide query builder`):(r.setAttribute(`hidden`,``),i.textContent=`Show query builder`)});let a=document.createElement(`div`);a.style.display=`flex`,a.style.gap=`var(--space-2xs)`,a.style.alignItems=`center`,a.append(i,r);let o=document.createElement(`contour-saved-view`);o.setAttribute(`name`,`Morning commute`),o.setAttribute(`updated`,`2 hours ago`),o.setAttribute(`source`,`GPS trace`);let s=document.createElement(`button`);s.type=`button`,s.id=`analysis-share`,s.className=`c-btn c-btn--sm c-btn--ghost`,s.textContent=`Share`;let u=document.createElement(`div`);return u.id=`analysis-status`,u.setAttribute(`role`,`status`),u.style.fontSize=`var(--type-xs)`,u.style.color=`var(--color-text-subtle)`,u.textContent=`idle`,s.addEventListener(`click`,async()=>{u.textContent=`Copying…`;let e=location.href;if(typeof history.replaceState==`function`)try{history.replaceState(history.state,document.title,e)}catch{}try{await navigator.clipboard.writeText(e),u.textContent=`Link copied`}catch{u.textContent=`Copy failed`}}),o.addEventListener(`contour:apply`,e=>{o.setAttribute(`active`,``),u.textContent=`Applied “${e.detail&&e.detail.name}”`}),e.append(t,n,a,o,s,u),e},d={render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-filter-bar`),n=e.querySelector(`contour-spatial-filter`),r=e.querySelector(`contour-query-builder`),i=e.querySelector(`#analysis-toggle-builder`),a=e.querySelector(`contour-saved-view`),s=e.querySelector(`#analysis-share`),c=e.querySelector(`#analysis-status`);await o(t).toBeTruthy(),await o(t).toHaveAttribute(`aria-label`,`Active filters`),await o(n).toBeTruthy(),await o(r).toHaveAttribute(`hidden`),await o(r.hasAttribute(`hidden`)).toBe(!0),i.click(),await o(r.hasAttribute(`hidden`)).toBe(!1),await o(i.textContent).toBe(`Hide query builder`),i.click(),await o(r.hasAttribute(`hidden`)).toBe(!0),await o(i.textContent).toBe(`Show query builder`);let l=a.querySelector(`button[data-saved-view-apply]`);await o(l).toBeTruthy(),l.click(),await o(a).toHaveAttribute(`active`);let u=c.textContent;s.click(),await o(c.textContent).not.toBe(u)}},f=[`Bar`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render,
  play: async ({ canvasElement }) => {
    const filters = canvasElement.querySelector("contour-filter-bar");
    const spatial = canvasElement.querySelector("contour-spatial-filter");
    const builder = canvasElement.querySelector("contour-query-builder");
    const toggle = canvasElement.querySelector("#analysis-toggle-builder");
    const view = canvasElement.querySelector("contour-saved-view");
    const share = canvasElement.querySelector("#analysis-share");
    const status = canvasElement.querySelector("#analysis-status");

    await expect(filters).toBeTruthy();
    await expect(filters).toHaveAttribute("aria-label", "Active filters");
    await expect(spatial).toBeTruthy();
    await expect(builder).toHaveAttribute("hidden");

    // Builder toggle shows/hides the query builder.
    await expect(builder.hasAttribute("hidden")).toBe(true);
    toggle.click();
    await expect(builder.hasAttribute("hidden")).toBe(false);
    await expect(toggle.textContent).toBe("Hide query builder");
    toggle.click();
    await expect(builder.hasAttribute("hidden")).toBe(true);
    await expect(toggle.textContent).toBe("Show query builder");

    // Saved-view apply marks the view active.
    const apply = view.querySelector('button[data-saved-view-apply]');
    await expect(apply).toBeTruthy();
    apply.click();
    await expect(view).toHaveAttribute("active");

    // Share updates the status readout text (whatever the apply left it as).
    const beforeShare = status.textContent;
    share.click();
    await expect(status.textContent).not.toBe(beforeShare);
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{d as Bar,f as __namedExportsOrder,s as default};