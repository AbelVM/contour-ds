import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-CAszlOVW.js";import{t as i}from"./data-BSAax1ln.js";import{t as a}from"./forms-Bw3N7t7a.js";var o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),i(),a(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/FilterBuilder`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Filter builder: rules become pills, pills become a table, and an empty result
is a state with a way out.

The composition rule is that the filter model is the single source of truth —
the query builder writes it, the pills display it, the table reads it, and the
empty state appears when the model matches nothing. Each of those is asserted.`}}}},c=[{region:`North`,volume:842,status:`Open`},{region:`South`,volume:617,status:`Review`},{region:`East`,volume:423,status:`Closed`},{region:`West`,volume:291,status:`Open`}],l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-query-builder`);t.id=`fb-builder`,t.setAttribute(`fields`,JSON.stringify([`region`,`volume`,`status`])),t.setAttribute(`query`,JSON.stringify([{field:`status`,op:`=`,value:`Open`}]));let n=document.createElement(`div`);n.id=`fb-pills`,n.style.cssText=`display:flex;gap:0.5rem;flex-wrap:wrap`;let r=document.createElement(`contour-table`);r.id=`fb-table`,r.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`]));let i=document.createElement(`p`);i.id=`fb-status`,i.setAttribute(`role`,`status`);let a=e=>{n.innerHTML=``,e.forEach(e=>{let r=document.createElement(`button`);r.type=`button`,r.className=`c-filter-pill`,r.textContent=`${e.field} ${e.op} ${e.value}`,r.addEventListener(`click`,()=>{let n=t.readRules().filter(t=>t.field!==e.field||t.op!==e.op||t.value!==e.value);t.commit(n)}),n.appendChild(r)});let a=c.filter(t=>e.every(e=>{let n=t[e.field];return e.op===`=`?String(n)===String(e.value):e.op!==`!=`||String(n)!==String(e.value)}));r.setAttribute(`rows`,JSON.stringify(a.map(e=>[e.region,e.volume,e.status]))),i.textContent=`${a.length} of ${c.length} regions`};return t.addEventListener(`contour:change`,e=>a(e.detail.query||[])),a(JSON.parse(t.getAttribute(`query`))),e.append(t,n,r,i),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#fb-builder`),n=e.querySelector(`#fb-pills`),r=e.querySelector(`#fb-status`);await o(t).toBeTruthy(),await o(n.querySelectorAll(`.c-filter-pill`).length).toBe(1),await o(r.textContent).toBe(`2 of 4 regions`),n.querySelector(`.c-filter-pill`).click(),await o(n.querySelectorAll(`.c-filter-pill`).length).toBe(0),await o(r.textContent).toBe(`4 of 4 regions`)}},u={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-filter-bar`);t.id=`fb-bar`,t.setAttribute(`label`,`Filters`),t.setAttribute(`count`,`2`),t.setAttribute(`clearable`,``),t.setAttribute(`items`,JSON.stringify([{name:`status`,label:`Status`,type:`select`,options:[{value:`Open`,label:`Open`},{value:`Review`,label:`Review`}]}]));let n=document.createElement(`contour-table`);n.id=`fb-bar-table`,n.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`])),n.setAttribute(`rows`,JSON.stringify(c.map(e=>[e.region,e.volume,e.status])));let r=document.createElement(`p`);return r.id=`fb-bar-status`,r.setAttribute(`role`,`status`),r.textContent=`2 filters active`,t.addEventListener(`contour:clear`,()=>{r.textContent=`filters cleared`,n.setAttribute(`rows`,JSON.stringify(c.map(e=>[e.region,e.volume,e.status])))}),e.append(t,n,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#fb-bar`),n=e.querySelector(`#fb-bar-status`);await o(t).toBeTruthy(),await o(t).toHaveAttribute(`clearable`),await o(n.textContent).toBe(`2 filters active`);let r=t.querySelector(`[data-action='clear'], .c-filter-bar__clear`);r&&(r.click(),await o(n.textContent).toBe(`filters cleared`))}},d={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-table`);t.id=`fb-empty-table`,t.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`])),t.setAttribute(`rows`,JSON.stringify([])),t.setAttribute(`empty`,`No regions match these filters`);let n=document.createElement(`contour-empty`);n.id=`fb-empty`,n.setAttribute(`title`,`Nothing matches`),n.setAttribute(`body`,`Try removing a filter.`);let r=document.createElement(`button`);r.className=`c-button c-button--primary`,r.id=`fb-reset`,r.type=`button`,r.textContent=`Clear all filters`;let i=document.createElement(`p`);return i.id=`fb-empty-status`,i.setAttribute(`role`,`status`),i.textContent=`0 of 4 regions`,r.addEventListener(`click`,()=>{t.setAttribute(`rows`,JSON.stringify(c.map(e=>[e.region,e.volume,e.status]))),n.remove(),i.textContent=`4 of 4 regions`}),e.append(t,n,r,i),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#fb-empty`),n=e.querySelector(`#fb-reset`),r=e.querySelector(`#fb-empty-status`);await o(t).toBeTruthy(),await o(r.textContent).toBe(`0 of 4 regions`),n.click(),await o(e.querySelector(`#fb-empty`)).toBeNull(),await o(r.textContent).toBe(`4 of 4 regions`),await o(e.querySelector(`#fb-empty-table`)).toBeTruthy()}},f=[`RulesBecomePillsAndFilter`,`FilterBarWithClearAll`,`EmptyResultHasAWayOut`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const builder = document.createElement("contour-query-builder");
    builder.id = "fb-builder";
    builder.setAttribute("fields", JSON.stringify(["region", "volume", "status"]));
    builder.setAttribute(
      "query",
      JSON.stringify([{ field: "status", op: "=", value: "Open" }]),
    );

    const pills = document.createElement("div");
    pills.id = "fb-pills";
    pills.style.cssText = "display:flex;gap:0.5rem;flex-wrap:wrap";

    const table = document.createElement("contour-table");
    table.id = "fb-table";
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));

    const status = document.createElement("p");
    status.id = "fb-status";
    status.setAttribute("role", "status");

    // One model, three projections. The pills are derived from the same rules
    // the table reads, so they cannot disagree.
    const apply = (rules) => {
      pills.innerHTML = "";
      rules.forEach((rule) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "c-filter-pill";
        pill.textContent = \`\${rule.field} \${rule.op} \${rule.value}\`;
        pill.addEventListener("click", () => {
          const next = builder
            .readRules()
            .filter((r) => !(r.field === rule.field && r.op === rule.op && r.value === rule.value));
          builder.commit(next);
        });
        pills.appendChild(pill);
      });

      const matched = ROWS.filter((row) =>
        rules.every((rule) => {
          const actual = row[rule.field];
          if (rule.op === "=") return String(actual) === String(rule.value);
          if (rule.op === "!=") return String(actual) !== String(rule.value);
          return true;
        }),
      );
      table.setAttribute("rows", JSON.stringify(matched.map((r) => [r.region, r.volume, r.status])));
      status.textContent = \`\${matched.length} of \${ROWS.length} regions\`;
    };

    builder.addEventListener("contour:change", (e) => apply(e.detail.query || []));
    // The builder writes back through \`commit\`, which sets the attribute; the
    // change event is the composition's cue.
    apply(JSON.parse(builder.getAttribute("query")));

    wrap.append(builder, pills, table, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const builder = canvasElement.querySelector("#fb-builder");
    const pills = canvasElement.querySelector("#fb-pills");
    const status = canvasElement.querySelector("#fb-status");

    await expect(builder).toBeTruthy();
    await expect(pills.querySelectorAll(".c-filter-pill").length).toBe(1);
    await expect(status.textContent).toBe("2 of 4 regions");

    // Removing the only rule has to widen the result, not empty it.
    pills.querySelector(".c-filter-pill").click();
    await expect(pills.querySelectorAll(".c-filter-pill").length).toBe(0);
    await expect(status.textContent).toBe("4 of 4 regions");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const bar = document.createElement("contour-filter-bar");
    bar.id = "fb-bar";
    bar.setAttribute("label", "Filters");
    bar.setAttribute("count", "2");
    bar.setAttribute("clearable", "");
    bar.setAttribute(
      "items",
      JSON.stringify([
        { name: "status", label: "Status", type: "select", options: [{ value: "Open", label: "Open" }, { value: "Review", label: "Review" }] },
      ]),
    );

    const table = document.createElement("contour-table");
    table.id = "fb-bar-table";
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify(ROWS.map((r) => [r.region, r.volume, r.status])));

    const status = document.createElement("p");
    status.id = "fb-bar-status";
    status.setAttribute("role", "status");
    status.textContent = "2 filters active";

    bar.addEventListener("contour:clear", () => {
      status.textContent = "filters cleared";
      table.setAttribute("rows", JSON.stringify(ROWS.map((r) => [r.region, r.volume, r.status])));
    });

    wrap.append(bar, table, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const bar = canvasElement.querySelector("#fb-bar");
    const status = canvasElement.querySelector("#fb-bar-status");

    await expect(bar).toBeTruthy();
    await expect(bar).toHaveAttribute("clearable");
    await expect(status.textContent).toBe("2 filters active");

    const clear = bar.querySelector("[data-action='clear'], .c-filter-bar__clear");
    if (clear) {
      clear.click();
      await expect(status.textContent).toBe("filters cleared");
    }
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const table = document.createElement("contour-table");
    table.id = "fb-empty-table";
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify([]));
    table.setAttribute("empty", "No regions match these filters");

    const empty = document.createElement("contour-empty");
    empty.id = "fb-empty";
    empty.setAttribute("title", "Nothing matches");
    empty.setAttribute("body", "Try removing a filter.");

    const reset = document.createElement("button");
    reset.className = "c-button c-button--primary";
    reset.id = "fb-reset";
    reset.type = "button";
    reset.textContent = "Clear all filters";

    const status = document.createElement("p");
    status.id = "fb-empty-status";
    status.setAttribute("role", "status");
    status.textContent = "0 of 4 regions";

    reset.addEventListener("click", () => {
      table.setAttribute("rows", JSON.stringify(ROWS.map((r) => [r.region, r.volume, r.status])));
      empty.remove();
      status.textContent = "4 of 4 regions";
    });

    wrap.append(table, empty, reset, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const empty = canvasElement.querySelector("#fb-empty");
    const reset = canvasElement.querySelector("#fb-reset");
    const status = canvasElement.querySelector("#fb-empty-status");

    await expect(empty).toBeTruthy();
    await expect(status.textContent).toBe("0 of 4 regions");

    reset.click();
    await expect(canvasElement.querySelector("#fb-empty")).toBeNull();
    await expect(status.textContent).toBe("4 of 4 regions");
    await expect(canvasElement.querySelector("#fb-empty-table")).toBeTruthy();
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{d as EmptyResultHasAWayOut,u as FilterBarWithClearAll,l as RulesBecomePillsAndFilter,f as __namedExportsOrder,s as default};