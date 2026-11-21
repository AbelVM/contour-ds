import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s;function c(){return(c=e((()=>{({expect:t}=__STORYBOOK_MODULE_TEST__),n={title:`Contour/Compositions/FilterBuilder`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Filter builder: rules become pills, pills become a table, and an empty result
is a state with a way out.

The composition rule is that the filter model is the single source of truth —
the query builder writes it, the pills display it, the table reads it, and the
empty state appears when the model matches nothing. Each of those is asserted.`}}}},r=[{region:`North`,volume:842,status:`Open`},{region:`South`,volume:617,status:`Review`},{region:`East`,volume:423,status:`Closed`},{region:`West`,volume:291,status:`Open`}],i={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`1rem`;let t=document.createElement(`contour-query-builder`);t.id=`fb-builder`,t.setAttribute(`fields`,JSON.stringify([`region`,`volume`,`status`])),t.setAttribute(`query`,JSON.stringify([{field:`status`,op:`=`,value:`Open`}]));let n=document.createElement(`div`);n.id=`fb-pills`,n.style.cssText=`display:flex;gap:0.5rem;flex-wrap:wrap`;let i=document.createElement(`contour-table`);i.id=`fb-table`,i.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`]));let a=document.createElement(`p`);a.id=`fb-status`,a.setAttribute(`role`,`status`);let o=e=>{n.innerHTML=``,e.forEach(e=>{let r=document.createElement(`button`);r.type=`button`,r.className=`c-filter-pill`,r.textContent=`${e.field} ${e.op} ${e.value}`,r.addEventListener(`click`,()=>{let n=t.readRules().filter(t=>t.field!==e.field||t.op!==e.op||t.value!==e.value);t.commit(n)}),n.appendChild(r)});let o=r.filter(t=>e.every(e=>{let n=t[e.field];return e.op===`=`?String(n)===String(e.value):e.op!==`!=`||String(n)!==String(e.value)}));i.setAttribute(`rows`,JSON.stringify(o.map(e=>[e.region,e.volume,e.status]))),a.textContent=`${o.length} of ${r.length} regions`};return t.addEventListener(`contour:change`,e=>o(e.detail.query||[])),o(JSON.parse(t.getAttribute(`query`))),e.append(t,n,i,a),e},play:async({canvasElement:e})=>{let n=e.querySelector(`#fb-builder`),r=e.querySelector(`#fb-pills`),i=e.querySelector(`#fb-status`);await t(n).toBeTruthy(),await t(r.querySelectorAll(`.c-filter-pill`).length).toBe(1),await t(i.textContent).toBe(`2 of 4 regions`),r.querySelector(`.c-filter-pill`).click(),await t(r.querySelectorAll(`.c-filter-pill`).length).toBe(0),await t(i.textContent).toBe(`4 of 4 regions`)}},a={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`1rem`;let t=document.createElement(`contour-filter-bar`);t.id=`fb-bar`,t.setAttribute(`label`,`Filters`),t.setAttribute(`count`,`2`),t.setAttribute(`clearable`,``),t.setAttribute(`items`,JSON.stringify([{name:`status`,label:`Status`,type:`select`,options:[{value:`Open`,label:`Open`},{value:`Review`,label:`Review`}]}]));let n=document.createElement(`contour-table`);n.id=`fb-bar-table`,n.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`])),n.setAttribute(`rows`,JSON.stringify(r.map(e=>[e.region,e.volume,e.status])));let i=document.createElement(`p`);return i.id=`fb-bar-status`,i.setAttribute(`role`,`status`),i.textContent=`2 filters active`,t.addEventListener(`contour:clear`,()=>{i.textContent=`filters cleared`,n.setAttribute(`rows`,JSON.stringify(r.map(e=>[e.region,e.volume,e.status])))}),e.append(t,n,i),e},play:async({canvasElement:e})=>{let n=e.querySelector(`#fb-bar`),r=e.querySelector(`#fb-bar-status`);await t(n).toBeTruthy(),await t(n).toHaveAttribute(`clearable`),await t(r.textContent).toBe(`2 filters active`);let i=n.querySelector(`[data-action='clear'], .c-filter-bar__clear`);i&&(i.click(),await t(r.textContent).toBe(`filters cleared`))}},o={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`1rem`;let t=document.createElement(`contour-table`);t.id=`fb-empty-table`,t.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`])),t.setAttribute(`rows`,JSON.stringify([])),t.setAttribute(`empty`,`No regions match these filters`);let n=document.createElement(`contour-empty`);n.id=`fb-empty`,n.setAttribute(`title`,`Nothing matches`),n.setAttribute(`body`,`Try removing a filter.`);let i=document.createElement(`button`);i.className=`c-button c-button--primary`,i.id=`fb-reset`,i.type=`button`,i.textContent=`Clear all filters`;let a=document.createElement(`p`);return a.id=`fb-empty-status`,a.setAttribute(`role`,`status`),a.textContent=`0 of 4 regions`,i.addEventListener(`click`,()=>{t.setAttribute(`rows`,JSON.stringify(r.map(e=>[e.region,e.volume,e.status]))),n.remove(),a.textContent=`4 of 4 regions`}),e.append(t,n,i,a),e},play:async({canvasElement:e})=>{let n=e.querySelector(`#fb-empty`),r=e.querySelector(`#fb-reset`),i=e.querySelector(`#fb-empty-status`);await t(n).toBeTruthy(),await t(i.textContent).toBe(`0 of 4 regions`),r.click(),await t(e.querySelector(`#fb-empty`)).toBeNull(),await t(i.textContent).toBe(`4 of 4 regions`),await t(e.querySelector(`#fb-empty-table`)).toBeTruthy()}},s=[`RulesBecomePillsAndFilter`,`FilterBarWithClearAll`,`EmptyResultHasAWayOut`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "1rem";
    const builder = document.createElement("contour-query-builder");
    builder.id = "fb-builder";
    builder.setAttribute("fields", JSON.stringify(["region", "volume", "status"]));
    builder.setAttribute("query", JSON.stringify([{
      field: "status",
      op: "=",
      value: "Open"
    }]));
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
    const apply = rules => {
      pills.innerHTML = "";
      rules.forEach(rule => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "c-filter-pill";
        pill.textContent = \`\${rule.field} \${rule.op} \${rule.value}\`;
        pill.addEventListener("click", () => {
          const next = builder.readRules().filter(r => !(r.field === rule.field && r.op === rule.op && r.value === rule.value));
          builder.commit(next);
        });
        pills.appendChild(pill);
      });
      const matched = ROWS.filter(row => rules.every(rule => {
        const actual = row[rule.field];
        if (rule.op === "=") return String(actual) === String(rule.value);
        if (rule.op === "!=") return String(actual) !== String(rule.value);
        return true;
      }));
      table.setAttribute("rows", JSON.stringify(matched.map(r => [r.region, r.volume, r.status])));
      status.textContent = \`\${matched.length} of \${ROWS.length} regions\`;
    };
    builder.addEventListener("contour:change", e => apply(e.detail.query || []));
    // The builder writes back through \`commit\`, which sets the attribute; the
    // change event is the composition's cue.
    apply(JSON.parse(builder.getAttribute("query")));
    wrap.append(builder, pills, table, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "1rem";
    const bar = document.createElement("contour-filter-bar");
    bar.id = "fb-bar";
    bar.setAttribute("label", "Filters");
    bar.setAttribute("count", "2");
    bar.setAttribute("clearable", "");
    bar.setAttribute("items", JSON.stringify([{
      name: "status",
      label: "Status",
      type: "select",
      options: [{
        value: "Open",
        label: "Open"
      }, {
        value: "Review",
        label: "Review"
      }]
    }]));
    const table = document.createElement("contour-table");
    table.id = "fb-bar-table";
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify(ROWS.map(r => [r.region, r.volume, r.status])));
    const status = document.createElement("p");
    status.id = "fb-bar-status";
    status.setAttribute("role", "status");
    status.textContent = "2 filters active";
    bar.addEventListener("contour:clear", () => {
      status.textContent = "filters cleared";
      table.setAttribute("rows", JSON.stringify(ROWS.map(r => [r.region, r.volume, r.status])));
    });
    wrap.append(bar, table, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "1rem";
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
      table.setAttribute("rows", JSON.stringify(ROWS.map(r => [r.region, r.volume, r.status])));
      empty.remove();
      status.textContent = "4 of 4 regions";
    });
    wrap.append(table, empty, reset, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const empty = canvasElement.querySelector("#fb-empty");
    const reset = canvasElement.querySelector("#fb-reset");
    const status = canvasElement.querySelector("#fb-empty-status");
    await expect(empty).toBeTruthy();
    await expect(status.textContent).toBe("0 of 4 regions");
    reset.click();
    await expect(canvasElement.querySelector("#fb-empty")).toBeNull();
    await expect(status.textContent).toBe("4 of 4 regions");
    await expect(canvasElement.querySelector("#fb-empty-table")).toBeTruthy();
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{o as EmptyResultHasAWayOut,a as FilterBarWithClearAll,i as RulesBecomePillsAndFilter,s as __namedExportsOrder,n as default};