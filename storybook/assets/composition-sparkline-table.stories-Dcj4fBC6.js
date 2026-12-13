import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-BCn6enqL.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),t(),{expect:i,waitFor:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Compositions/SparklineTable`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:'Sparkline-in-table: a data table where one column renders a sparkline per row.\n\nThe sparkline is decorative SVG; its wrapper carries an `aria-label` summary\n(e.g. "Trend up, 12% over 7 days") so screen readers get the trend without\nreading the glyph. The table uses `contour-table`; the sparkline cells are\nenhanced after render by injecting `contour-sparkline` elements.'}}}},s=[{region:`North`,volume:842,trend:[12,15,14,18,22,20,24],delta:`+12%`},{region:`South`,volume:617,trend:[8,9,7,10,11,12,11],delta:`+5%`},{region:`East`,volume:423,trend:[20,18,19,17,16,15,14],delta:`-8%`},{region:`West`,volume:291,trend:[5,6,5,7,8,9,10],delta:`+15%`},{region:`Central`,volume:156,trend:[3,3,4,3,2,3,2],delta:`-2%`}],c=(e,t)=>{if(!e.length)return`No trend data`;let n=e[0],r=e[e.length-1],i=r>n?`up`:r<n?`down`:`flat`,a=n?Math.round((r-n)/n*100):0;return`Trend ${i}, ${Math.abs(a)}% over ${e.length} days (${t})`},l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-table`);t.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Trend`,`Change`])),t.setAttribute(`rows`,JSON.stringify(s.map(e=>[e.region,e.volume.toLocaleString(),``,e.delta]))),t.id=`sparkline-table`;let n=document.createElement(`p`);n.id=`sparkline-status`,n.setAttribute(`role`,`status`),n.textContent=`Showing ${s.length} regions`,e.append(t,n);let r=()=>{let e=t.querySelector(`tbody`);e&&e.querySelectorAll(`tr[data-row-index]`).forEach((e,t)=>{let n=s[t],r=e.querySelectorAll(`td`)[2];if(!r||r.querySelector(`contour-sparkline`))return;r.innerHTML=``;let i=document.createElement(`contour-sparkline`);i.setAttribute(`points`,JSON.stringify(n.trend)),i.setAttribute(`aria-label`,c(n.trend,n.delta)),i.style.inlineSize=`8rem`,i.style.blockSize=`2rem`,r.appendChild(i)})};setTimeout(r,0);let i=()=>requestAnimationFrame(()=>requestAnimationFrame(r));return t.addEventListener(`contour:sort`,i),t.addEventListener(`contour:page`,i),t.addEventListener(`contour:filter-change`,i),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`),n=e.querySelector(`#sparkline-status`);await i(t).toBeTruthy(),await i(n.textContent).toContain(`5 regions`),await new Promise(e=>setTimeout(e,100));let r=e.querySelectorAll(`contour-table tbody tr td:nth-child(3)`);await i(r.length).toBe(5);for(let e of r){let t=e.querySelector(`contour-sparkline`);await i(t).toBeTruthy();let n=t?.querySelector(`svg`);await i(n).toBeTruthy();let r=t?.getAttribute(`aria-label`);await i(r).toBeTruthy(),await i(r).toMatch(/Trend (up|down|flat)/)}let a=e.querySelectorAll(`contour-table tbody tr[data-row-index]`);await i(a.length).toBe(5),await i(a[0].querySelector(`td`).textContent).toContain(`North`),await i(a[0].querySelectorAll(`td`)[1].textContent).toContain(`842`)}},u={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-table`);t.setAttribute(`columns`,JSON.stringify([{label:`Region`,sort:!0},{label:`Volume`,sort:!0,type:`number`},{label:`Trend`},{label:`Change`}])),t.setAttribute(`rows`,JSON.stringify(s.map(e=>[e.region,e.volume,``,e.delta]))),t.id=`sparkline-table-sort`;let n=document.createElement(`p`);n.id=`sparkline-sort-status`,n.setAttribute(`role`,`status`),n.textContent=`Showing ${s.length} regions`,e.append(t,n);let r=()=>{let e=t.querySelector(`tbody`);e&&e.querySelectorAll(`tr[data-row-index]`).forEach(e=>{let t=e.querySelector(`td`)?.textContent,n=s.find(e=>e.region===t);if(!n)return;let r=e.querySelectorAll(`td`)[2];if(!r||r.querySelector(`contour-sparkline`))return;r.innerHTML=``;let i=document.createElement(`contour-sparkline`);i.setAttribute(`points`,JSON.stringify(n.trend)),i.setAttribute(`aria-label`,c(n.trend,n.delta)),i.style.inlineSize=`8rem`,i.style.blockSize=`2rem`,r.appendChild(i)})};setTimeout(r,0);let i=()=>requestAnimationFrame(()=>requestAnimationFrame(r));return t.addEventListener(`contour:sort`,i),t.addEventListener(`contour:page`,i),t.addEventListener(`contour:filter-change`,i),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`);await i(t).toBeTruthy(),await new Promise(e=>setTimeout(e,100));let n=e.querySelectorAll(`contour-table tbody tr td:nth-child(3)`);await i(n.length).toBe(5);for(let e of n){let t=e.querySelector(`contour-sparkline`);await i(t).toBeTruthy();let n=t?.querySelector(`svg`);await i(n).toBeTruthy()}let r=e.querySelector(`contour-table th:nth-child(2)`);await i(r).toBeTruthy(),r.click(),await new Promise(e=>setTimeout(e,100)),r.click(),await new Promise(e=>setTimeout(e,100)),await a(()=>{let t=e.querySelectorAll(`contour-table tbody tr td:nth-child(3)`);i(t.length).toBe(5);for(let e of t)i(e.querySelector(`contour-sparkline`)).toBeTruthy(),i(e.querySelector(`contour-sparkline svg`)).toBeTruthy()});let o=e.querySelectorAll(`contour-table tbody tr td:nth-child(3)`);for(let e of o){let t=e.querySelector(`contour-sparkline`)?.getAttribute(`aria-label`);await i(t).toBeTruthy()}let s=e.querySelector(`contour-table tbody tr[data-row-index]`);await i(s?.querySelector(`td`).textContent).toContain(`North`)}},d=[`SparklineInTable`,`SparklineInTableWithSort`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Trend", "Change"]));
    table.setAttribute("rows", JSON.stringify(
      REGIONS.map((r) => [r.region, r.volume.toLocaleString(), "", r.delta])
    ));
    table.id = "sparkline-table";

    const status = document.createElement("p");
    status.id = "sparkline-status";
    status.setAttribute("role", "status");
    status.textContent = \`Showing \${REGIONS.length} regions\`;

    wrap.append(table, status);

    // Enhance the Trend column (index 2) with sparklines after render.
    const enhanceTrendCells = () => {
      const tbody = table.querySelector("tbody");
      if (!tbody) return;
      const rows = tbody.querySelectorAll("tr[data-row-index]");
      rows.forEach((tr, i) => {
        const region = REGIONS[i];
        const cells = tr.querySelectorAll("td");
        const trendCell = cells[2]; // Trend column
        if (!trendCell || trendCell.querySelector("contour-sparkline")) return;
        trendCell.innerHTML = "";
        const spark = document.createElement("contour-sparkline");
        spark.setAttribute("points", JSON.stringify(region.trend));
        spark.setAttribute("aria-label", trendLabel(region.trend, region.delta));
        spark.style.inlineSize = "8rem";
        spark.style.blockSize = "2rem";
        trendCell.appendChild(spark);
      });
    };

    // Initial enhance after first paint
    setTimeout(enhanceTrendCells, 0);
    // Re-enhance after re-render (sort, page, filter): the table dispatches
    // contour:sort BEFORE its async re-render, so enhance on double-rAF to
    // run against the new rows, not the outgoing ones.
    const scheduleEnhance = () => requestAnimationFrame(() => requestAnimationFrame(enhanceTrendCells));
    table.addEventListener("contour:sort", scheduleEnhance);
    table.addEventListener("contour:page", scheduleEnhance);
    table.addEventListener("contour:filter-change", scheduleEnhance);

    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    const status = canvasElement.querySelector("#sparkline-status");

    await expect(table).toBeTruthy();
    await expect(status.textContent).toContain("5 regions");

    // Wait for sparklines to render
    await new Promise((r) => setTimeout(r, 100));

    // Assert sparklines render (SVG present in Trend column)
    const trendCells = canvasElement.querySelectorAll("contour-table tbody tr td:nth-child(3)");
    await expect(trendCells.length).toBe(5);

    for (const cell of trendCells) {
      const sparkline = cell.querySelector("contour-sparkline");
      await expect(sparkline).toBeTruthy();
      const svg = sparkline?.querySelector("svg");
      await expect(svg).toBeTruthy();
      const ariaLabel = sparkline?.getAttribute("aria-label");
      await expect(ariaLabel).toBeTruthy();
      await expect(ariaLabel).toMatch(/Trend (up|down|flat)/);
    }

    // Table has correct rows
    const rows = canvasElement.querySelectorAll("contour-table tbody tr[data-row-index]");
    await expect(rows.length).toBe(5);

    // First row: North, 842
    await expect(rows[0].querySelector("td").textContent).toContain("North");
    await expect(rows[0].querySelectorAll("td")[1].textContent).toContain("842");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify([
      { label: "Region", sort: true },
      { label: "Volume", sort: true, type: "number" },
      { label: "Trend" },
      { label: "Change" },
    ]));
    table.setAttribute("rows", JSON.stringify(
      REGIONS.map((r) => [r.region, r.volume, "", r.delta])
    ));
    table.id = "sparkline-table-sort";

    const status = document.createElement("p");
    status.id = "sparkline-sort-status";
    status.setAttribute("role", "status");
    status.textContent = \`Showing \${REGIONS.length} regions\`;

    wrap.append(table, status);

    const enhanceTrendCells = () => {
      const tbody = table.querySelector("tbody");
      if (!tbody) return;
      const rows = tbody.querySelectorAll("tr[data-row-index]");
      rows.forEach((tr) => {
        const regionName = tr.querySelector("td")?.textContent;
        const region = REGIONS.find((r) => r.region === regionName);
        if (!region) return;
        const cells = tr.querySelectorAll("td");
        const trendCell = cells[2];
        if (!trendCell || trendCell.querySelector("contour-sparkline")) return;
        trendCell.innerHTML = "";
        const spark = document.createElement("contour-sparkline");
        spark.setAttribute("points", JSON.stringify(region.trend));
        spark.setAttribute("aria-label", trendLabel(region.trend, region.delta));
        spark.style.inlineSize = "8rem";
        spark.style.blockSize = "2rem";
        trendCell.appendChild(spark);
      });
    };

    setTimeout(enhanceTrendCells, 0);
    const scheduleEnhance = () => requestAnimationFrame(() => requestAnimationFrame(enhanceTrendCells));
    table.addEventListener("contour:sort", scheduleEnhance);
    table.addEventListener("contour:page", scheduleEnhance);
    table.addEventListener("contour:filter-change", scheduleEnhance);

    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");

    await expect(table).toBeTruthy();

    await new Promise((r) => setTimeout(r, 100));

    // Sparklines present initially
    const trendCells = canvasElement.querySelectorAll("contour-table tbody tr td:nth-child(3)");
    await expect(trendCells.length).toBe(5);
    for (const cell of trendCells) {
      const sparkline = cell.querySelector("contour-sparkline");
      await expect(sparkline).toBeTruthy();
      const svg = sparkline?.querySelector("svg");
      await expect(svg).toBeTruthy();
    }

    // Sort by Volume: first click ascending (Central first), second
    // descending (North first) — the table's three-state sort cycle.
    const volumeHeader = canvasElement.querySelector("contour-table th:nth-child(2)");
    await expect(volumeHeader).toBeTruthy();
    volumeHeader.click();
    await new Promise((r) => setTimeout(r, 100));
    volumeHeader.click();

    await new Promise((r) => setTimeout(r, 100));

    // Sparklines should still be present and correct after sort. The table
    // re-renders async (microtask + double-rAF enhance), so poll until every
    // trend cell has its sparkline instead of sleeping a fixed 100ms — WebKit
    // under load lands the re-render after the sleep.
    await waitFor(() => {
      const cells = canvasElement.querySelectorAll("contour-table tbody tr td:nth-child(3)");
      expect(cells.length).toBe(5);
      for (const cell of cells) {
        expect(cell.querySelector("contour-sparkline")).toBeTruthy();
        expect(cell.querySelector("contour-sparkline svg")).toBeTruthy();
      }
    });
    const sortedTrendCells = canvasElement.querySelectorAll("contour-table tbody tr td:nth-child(3)");
    for (const cell of sortedTrendCells) {
      const sparkline = cell.querySelector("contour-sparkline");
      const ariaLabel = sparkline?.getAttribute("aria-label");
      await expect(ariaLabel).toBeTruthy();
    }

    // First row should now be North (highest volume 842)
    const firstRow = canvasElement.querySelector("contour-table tbody tr[data-row-index]");
    await expect(firstRow?.querySelector("td").textContent).toContain("North");
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{l as SparklineInTable,u as SparklineInTableWithSort,d as __namedExportsOrder,o as default};