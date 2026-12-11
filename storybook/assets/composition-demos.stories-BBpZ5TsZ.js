import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-eXYSHOfW.js";import{t as i}from"./data-DuOBRM6P.js";import{t as a}from"./forms-D7YZj9uQ.js";import{t as o}from"./layout-BVnManNG.js";import{t as s}from"./map-Bruwtiwj.js";import{t as c}from"./navigation-B6OswtMX.js";var l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),i(),a(),r(),s(),c(),o(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Compositions/RealWorldDemos`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},d={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gridTemplateColumns=`260px 1fr`,e.style.gap=`1rem`,e.innerHTML=`
      <aside class="c-panel">
        <h3>Layers</h3>
        <contour-layer-panel items='[{"name":"3DEP elevation","visible":true},{"name":"Evac routes","visible":true},{"name":"Hazard zones","visible":false}]'></contour-layer-panel>
        <h3 style="margin-top:1rem">Filter</h3>
        <contour-input name="q" placeholder="Search Marin County"></contour-input>
      </aside>
      <main style="display:grid;gap:1rem">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.75rem">
          <contour-kpi label="Open routes" value="842"></contour-kpi>
          <contour-kpi label="Active alerts" value="3"></contour-kpi>
          <contour-kpi label="3DEP coverage" value="96%"></contour-kpi>
        </div>
        <contour-chart axis='{"label":"Evac traffic · Mill Valley","x":{"values":["08:00","08:05","08:10","08:15","08:20"]}}' series='[{"label":"Volume","type":"bar","values":[12,18,15,23,28]}]' note="Caltrans PeMS · 5-min bins"></contour-chart>
        <div class="c-table-wrap"><contour-table columns='["Route","Corridor","Volume","Status"]' rows='[["101","Mill Valley–Sausalito","842","Open"],["1","Stinson Beach","617","Review"],["37","Novato–Napa","233","Closed"]]'></contour-table></div>
        <div class="c-readout" data-precision="5">
          <div class="c-readout__row"><span class="c-readout__key">Cursor</span><span class="c-readout__value c-readout__value--coord">37.82720, -122.49970</span></div>
          <div class="c-readout__row"><span class="c-readout__key">Field</span><span class="c-readout__value">312 m · 3DEP</span></div>
          <div class="c-readout__row"><span class="c-readout__key">Provenance</span><span class="c-readout__value">USGS 3DEP · 2024-11-02</span></div>
        </div>
      </main>`,e},play:async({canvasElement:e})=>{await l(e.querySelector(`contour-layer-panel`)).toBeTruthy(),await l(e.querySelectorAll(`contour-kpi`).length).toBe(3),await l(e.querySelector(`contour-chart`)).toBeTruthy(),await l(e.querySelector(`contour-chart .c-chart__empty`)).toBeNull(),await l(e.querySelectorAll(`contour-chart .c-chart__bar`).length).toBe(5),await l(e.querySelector(`contour-table`)).toBeTruthy(),await l(e.querySelector(`.c-readout__value--coord`)).toHaveTextContent(`37.82720`),await l(e.textContent).toContain(`USGS 3DEP`),await l(e.textContent).toContain(`Mill Valley`)}},f={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gridTemplateColumns=`220px 1fr`,e.style.gap=`1rem`,e.innerHTML=`
      <aside class="c-panel">
        <contour-toc items='[{"label":"Overview","href":"#demo-overview"},{"label":"Usage","href":"#demo-usage"}]'></contour-toc>
      </aside>
      <article>
        <h2 id="demo-overview">Overview</h2>
        <p>Contour provides composable UI primitives for spatial and analytical interfaces.</p>
        <h2 id="demo-usage">Usage</h2>
        <pre class="c-code"><code>import "contour-ds/contour.min.css";</code></pre>
        <contour-alert title="Note" body="Use semantic HTML first, then enhance."></contour-alert>
      </article>`,e},play:async({canvasElement:e})=>{await l(e.querySelector(`contour-toc`)).toBeTruthy(),await l(e.querySelector(`contour-alert`)).toBeTruthy(),await l(e.textContent).toContain(`Overview`)}},p={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gap=`1.5rem`,e.innerHTML=`
      <section class="c-hero" style="padding:2rem;border:1px solid var(--color-border)">
        <h1>Contour DS</h1>
        <p>Token-driven design system for spatial interfaces.</p>
        <button class="c-button c-button--primary">Get started</button>
      </section>
      <section style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem">
        <article class="c-card"><h3>Landing</h3><p>Expressive storytelling.</p></article>
        <article class="c-card"><h3>Documentation</h3><p>Readable technical content.</p></article>
        <article class="c-card"><h3>Dashboards</h3><p>Dense analytical views.</p></article>
      </section>
      <contour-metrics items='[{"label":"Components","value":"231"},{"label":"Tokens","value":"306"}]'></contour-metrics>`,e},play:async({canvasElement:e})=>{await l(e.querySelector(`.c-hero`)).toBeTruthy(),await l(e.querySelectorAll(`.c-card`).length).toBe(3),await l(e.querySelector(`contour-metrics`)).toBeTruthy()}},m={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gridTemplateColumns=`280px 1fr 240px`,e.style.gap=`0.5rem`,e.style.height=`80vh`,e.innerHTML=`
      <aside class="c-panel" style="display:flex;flex-direction:column;gap:1rem">
        <h3>Data Layers</h3>
        <contour-layer-panel items='[{"name":"Base Map","visible":true},{"name":"Heatmap","visible":true},{"name":"Boundaries","visible":false}]'></contour-layer-panel>
        <h3>Time Range</h3>
        <contour-animation-controls min="0" max="11" step="1" value="0" markers='["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]' loop></contour-animation-controls>
        <h3>Filters</h3>
        <contour-filter-bar label="" items='[{"name":"metric","label":"Metric","type":"select","options":[{"value":"volume","label":"Volume"},{"value":"value","label":"Value"},{"value":"count","label":"Count"}]}' count="1"></contour-filter-bar>
      </aside>
      <main style="display:flex;flex-direction:column;gap:0.5rem">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h2>Regional Performance</h2>
          <contour-segmented items='[{"label":"Map"},{"label":"Chart"},{"label":"Table"}]' value="Chart"></contour-segmented>
        </div>
        <div style="flex:1;position:relative;border:1px solid var(--color-border);border-radius:var(--radius-lg);overflow:hidden">
          <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--color-text-muted);font-family:var(--font-mono);font-size:var(--type-sm)">
            MapLibre GL JS canvas would render here
          </div>
        </div>
      </main>
      <aside class="c-panel" style="display:flex;flex-direction:column;gap:1rem">
        <h3>Inspection</h3>
        <contour-feature-inspector title="Selected Feature" open data='{"name":"Route 66","type":"Highway","length":"3940 km","status":"Active"}'></contour-feature-inspector>
        <h3>Metrics</h3>
        <contour-kpi label="Total Length" value="3,940 km"></contour-kpi>
        <contour-kpi label="Active Segments" value="142"></contour-kpi>
        <contour-kpi label="Maintenance Alerts" value="3"></contour-kpi>
        <h3>Provenance</h3>
        <contour-provenance source="National Highway Authority" confidence="high" resolution="10m" coverage="98%" warning="Partial data for Alaska" methodology="Satellite imagery + ground survey"></contour-provenance>
      </aside>`,e},play:async({canvasElement:e})=>{await l(e.querySelector(`contour-layer-panel`)).toBeTruthy(),await l(e.querySelector(`contour-animation-controls`)).toBeTruthy(),await l(e.querySelector(`contour-filter-bar`)).toBeTruthy(),await l(e.querySelector(`contour-feature-inspector`)).toBeTruthy(),await l(e.querySelector(`contour-provenance`)).toBeTruthy()}},h={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gridTemplateColumns=`240px 1fr 200px`,e.style.gap=`1rem`,e.innerHTML=`
      <aside class="c-panel">
        <h3>Documentation</h3>
        <contour-docs-nav items='[{"title":"Getting Started","links":[{"label":"Introduction","href":"#intro"},{"label":"Installation","href":"#install"}]},{"title":"Components","links":[{"label":"Buttons","href":"#buttons"},{"label":"Forms","href":"#forms"}]}]'></contour-docs-nav>
      </aside>
      <article class="c-prose" style="max-width: 72ch;">
        <h2 id="intro">Introduction</h2>
        <p>Contour is a token-driven design system for spatial interfaces.</p>
        <h2 id="install">Installation</h2>
        <pre class="c-code"><code>npm install contour-ds</code></pre>
        <contour-code-tabs tabs='["npm","pnpm","yarn"]' persist>
          <div role="tabpanel" class="c-code-tabs__panel"><code>npm install contour-ds</code></div>
          <div role="tabpanel" class="c-code-tabs__panel"><code>pnpm add contour-ds</code></div>
          <div role="tabpanel" class="c-code-tabs__panel"><code>yarn add contour-ds</code></div>
        </contour-code-tabs>
        <h2 id="buttons">Buttons</h2>
        <p>Use native buttons with Contour classes.</p>
        <contour-callout type="tip" title="Tip" body="Prefer native <code><button></code> over custom elements for simple actions."></contour-callout>
      </article>
      <aside class="c-panel">
        <h3>On this page</h3>
        <contour-toc items='[{"label":"Introduction","href":"#intro"},{"label":"Installation","href":"#install"},{"label":"Buttons","href":"#buttons"}]'></contour-toc>
      </aside>`,e},play:async({canvasElement:e})=>{await l(e.querySelector(`contour-docs-nav`)).toBeTruthy(),await l(e.querySelector(`contour-code-tabs`)).toBeTruthy(),await l(e.querySelector(`contour-callout`)).toBeTruthy(),await l(e.querySelector(`contour-toc`)).toBeTruthy()}},g={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gridTemplateRows=`auto 1fr`,e.style.gap=`1rem`,e.innerHTML=`
      <header style="display:flex;justify-content:space-between;align-items:center">
        <h1>Scenario Comparison</h1>
        <div style="display:flex;gap:0.5rem">
          <contour-saved-view name="Baseline" active></contour-saved-view>
          <contour-saved-view name="Scenario A"></contour-saved-view>
          <contour-saved-view name="Scenario B"></contour-saved-view>
        </div>
      </header>
      <main style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
        <section>
          <h3>Scenario A — Optimistic</h3>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.5rem;margin-bottom:1rem">
            <contour-kpi label="Revenue" value="$2.4M" delta="+12%"></contour-kpi>
            <contour-kpi label="Users" value="45.2K" delta="+8%"></contour-kpi>
          </div>
          <contour-chart axis="Quarter" series='[{"label":"Optimistic","type":"bar","values":[520,580,620,680]}]'></contour-chart>
        </section>
        <section>
          <h3>Scenario B — Conservative</h3>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.5rem;margin-bottom:1rem">
            <contour-kpi label="Revenue" value="$1.9M" delta="-5%"></contour-kpi>
            <contour-kpi label="Users" value="38.1K" delta="-3%"></contour-kpi>
          </div>
          <contour-chart axis="Quarter" series='[{"label":"Conservative","type":"bar","values":[480,460,470,490]}]'></contour-chart>
        </section>
      </main>`,e},play:async({canvasElement:e})=>{await l(e.querySelectorAll(`contour-saved-view`).length).toBe(3),await l(e.querySelectorAll(`contour-kpi`).length).toBe(4),await l(e.querySelectorAll(`contour-chart`).length).toBe(2),await l(e.querySelectorAll(`contour-chart .c-chart__empty`).length).toBe(0),await l(e.querySelectorAll(`contour-chart .c-chart__bar`).length).toBe(8)}},_=[`SpatialDashboardDemo`,`DocumentationPageDemo`,`LandingPageDemo`,`AnalyticsWorkspaceDemo`,`DocumentationPortalDemo`,`ComparisonWorkspaceDemo`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => {
    const root = document.createElement("div");
    root.style.display = "grid";
    root.style.gridTemplateColumns = "260px 1fr";
    root.style.gap = "1rem";
    // R34-114: believable spatial fixtures — real regions, a route id, a
    // coordinate, a field value, a provenance line and an operator, not
    // "North/South" placeholders.
    root.innerHTML = \`
      <aside class="c-panel">
        <h3>Layers</h3>
        <contour-layer-panel items='[{"name":"3DEP elevation","visible":true},{"name":"Evac routes","visible":true},{"name":"Hazard zones","visible":false}]'></contour-layer-panel>
        <h3 style="margin-top:1rem">Filter</h3>
        <contour-input name="q" placeholder="Search Marin County"></contour-input>
      </aside>
      <main style="display:grid;gap:1rem">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.75rem">
          <contour-kpi label="Open routes" value="842"></contour-kpi>
          <contour-kpi label="Active alerts" value="3"></contour-kpi>
          <contour-kpi label="3DEP coverage" value="96%"></contour-kpi>
        </div>
        <contour-chart axis='{"label":"Evac traffic · Mill Valley","x":{"values":["08:00","08:05","08:10","08:15","08:20"]}}' series='[{"label":"Volume","type":"bar","values":[12,18,15,23,28]}]' note="Caltrans PeMS · 5-min bins"></contour-chart>
        <div class="c-table-wrap"><contour-table columns='["Route","Corridor","Volume","Status"]' rows='[["101","Mill Valley–Sausalito","842","Open"],["1","Stinson Beach","617","Review"],["37","Novato–Napa","233","Closed"]]'></contour-table></div>
        <div class="c-readout" data-precision="5">
          <div class="c-readout__row"><span class="c-readout__key">Cursor</span><span class="c-readout__value c-readout__value--coord">37.82720, -122.49970</span></div>
          <div class="c-readout__row"><span class="c-readout__key">Field</span><span class="c-readout__value">312 m · 3DEP</span></div>
          <div class="c-readout__row"><span class="c-readout__key">Provenance</span><span class="c-readout__value">USGS 3DEP · 2024-11-02</span></div>
        </div>
      </main>\`;
    return root;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-layer-panel")).toBeTruthy();
    await expect(canvasElement.querySelectorAll("contour-kpi").length).toBe(3);
    await expect(canvasElement.querySelector("contour-chart")).toBeTruthy();
    // \`data=\` is not an attribute ContourChart reads: a chart fed that way
    // renders the empty branch, so assert the marks exist.
    await expect(canvasElement.querySelector("contour-chart .c-chart__empty")).toBeNull();
    await expect(canvasElement.querySelectorAll("contour-chart .c-chart__bar").length).toBe(5);
    await expect(canvasElement.querySelector("contour-table")).toBeTruthy();
    // Believable fixtures: a coordinate, a field value and a provenance line.
    await expect(canvasElement.querySelector(".c-readout__value--coord")).toHaveTextContent("37.82720");
    await expect(canvasElement.textContent).toContain("USGS 3DEP");
    await expect(canvasElement.textContent).toContain("Mill Valley");
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => {
    const root = document.createElement("div");
    root.style.display = "grid";
    root.style.gridTemplateColumns = "220px 1fr";
    root.style.gap = "1rem";
    root.innerHTML = \`
      <aside class="c-panel">
        <contour-toc items='[{"label":"Overview","href":"#demo-overview"},{"label":"Usage","href":"#demo-usage"}]'></contour-toc>
      </aside>
      <article>
        <h2 id="demo-overview">Overview</h2>
        <p>Contour provides composable UI primitives for spatial and analytical interfaces.</p>
        <h2 id="demo-usage">Usage</h2>
        <pre class="c-code"><code>import "contour-ds/contour.min.css";</code></pre>
        <contour-alert title="Note" body="Use semantic HTML first, then enhance."></contour-alert>
      </article>\`;
    return root;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-toc")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-alert")).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Overview");
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => {
    const root = document.createElement("div");
    root.style.display = "grid";
    root.style.gap = "1.5rem";
    root.innerHTML = \`
      <section class="c-hero" style="padding:2rem;border:1px solid var(--color-border)">
        <h1>Contour DS</h1>
        <p>Token-driven design system for spatial interfaces.</p>
        <button class="c-button c-button--primary">Get started</button>
      </section>
      <section style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem">
        <article class="c-card"><h3>Landing</h3><p>Expressive storytelling.</p></article>
        <article class="c-card"><h3>Documentation</h3><p>Readable technical content.</p></article>
        <article class="c-card"><h3>Dashboards</h3><p>Dense analytical views.</p></article>
      </section>
      <contour-metrics items='[{"label":"Components","value":"231"},{"label":"Tokens","value":"306"}]'></contour-metrics>\`;
    return root;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(".c-hero")).toBeTruthy();
    await expect(canvasElement.querySelectorAll(".c-card").length).toBe(3);
    await expect(canvasElement.querySelector("contour-metrics")).toBeTruthy();
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => {
    const root = document.createElement("div");
    root.style.display = "grid";
    root.style.gridTemplateColumns = "280px 1fr 240px";
    root.style.gap = "0.5rem";
    root.style.height = "80vh";
    root.innerHTML = \`
      <aside class="c-panel" style="display:flex;flex-direction:column;gap:1rem">
        <h3>Data Layers</h3>
        <contour-layer-panel items='[{"name":"Base Map","visible":true},{"name":"Heatmap","visible":true},{"name":"Boundaries","visible":false}]'></contour-layer-panel>
        <h3>Time Range</h3>
        <contour-animation-controls min="0" max="11" step="1" value="0" markers='["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]' loop></contour-animation-controls>
        <h3>Filters</h3>
        <contour-filter-bar label="" items='[{"name":"metric","label":"Metric","type":"select","options":[{"value":"volume","label":"Volume"},{"value":"value","label":"Value"},{"value":"count","label":"Count"}]}' count="1"></contour-filter-bar>
      </aside>
      <main style="display:flex;flex-direction:column;gap:0.5rem">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h2>Regional Performance</h2>
          <contour-segmented items='[{"label":"Map"},{"label":"Chart"},{"label":"Table"}]' value="Chart"></contour-segmented>
        </div>
        <div style="flex:1;position:relative;border:1px solid var(--color-border);border-radius:var(--radius-lg);overflow:hidden">
          <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--color-text-muted);font-family:var(--font-mono);font-size:var(--type-sm)">
            MapLibre GL JS canvas would render here
          </div>
        </div>
      </main>
      <aside class="c-panel" style="display:flex;flex-direction:column;gap:1rem">
        <h3>Inspection</h3>
        <contour-feature-inspector title="Selected Feature" open data='{"name":"Route 66","type":"Highway","length":"3940 km","status":"Active"}'></contour-feature-inspector>
        <h3>Metrics</h3>
        <contour-kpi label="Total Length" value="3,940 km"></contour-kpi>
        <contour-kpi label="Active Segments" value="142"></contour-kpi>
        <contour-kpi label="Maintenance Alerts" value="3"></contour-kpi>
        <h3>Provenance</h3>
        <contour-provenance source="National Highway Authority" confidence="high" resolution="10m" coverage="98%" warning="Partial data for Alaska" methodology="Satellite imagery + ground survey"></contour-provenance>
      </aside>\`;
    return root;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-layer-panel")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-animation-controls")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-filter-bar")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-feature-inspector")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-provenance")).toBeTruthy();
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => {
    const root = document.createElement("div");
    root.style.display = "grid";
    root.style.gridTemplateColumns = "240px 1fr 200px";
    root.style.gap = "1rem";
    root.innerHTML = \`
      <aside class="c-panel">
        <h3>Documentation</h3>
        <contour-docs-nav items='[{"title":"Getting Started","links":[{"label":"Introduction","href":"#intro"},{"label":"Installation","href":"#install"}]},{"title":"Components","links":[{"label":"Buttons","href":"#buttons"},{"label":"Forms","href":"#forms"}]}]'></contour-docs-nav>
      </aside>
      <article class="c-prose" style="max-width: 72ch;">
        <h2 id="intro">Introduction</h2>
        <p>Contour is a token-driven design system for spatial interfaces.</p>
        <h2 id="install">Installation</h2>
        <pre class="c-code"><code>npm install contour-ds</code></pre>
        <contour-code-tabs tabs='["npm","pnpm","yarn"]' persist>
          <div role="tabpanel" class="c-code-tabs__panel"><code>npm install contour-ds</code></div>
          <div role="tabpanel" class="c-code-tabs__panel"><code>pnpm add contour-ds</code></div>
          <div role="tabpanel" class="c-code-tabs__panel"><code>yarn add contour-ds</code></div>
        </contour-code-tabs>
        <h2 id="buttons">Buttons</h2>
        <p>Use native buttons with Contour classes.</p>
        <contour-callout type="tip" title="Tip" body="Prefer native <code><button></code> over custom elements for simple actions."></contour-callout>
      </article>
      <aside class="c-panel">
        <h3>On this page</h3>
        <contour-toc items='[{"label":"Introduction","href":"#intro"},{"label":"Installation","href":"#install"},{"label":"Buttons","href":"#buttons"}]'></contour-toc>
      </aside>\`;
    return root;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-docs-nav")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-code-tabs")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-callout")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-toc")).toBeTruthy();
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => {
    const root = document.createElement("div");
    root.style.display = "grid";
    root.style.gridTemplateRows = "auto 1fr";
    root.style.gap = "1rem";
    root.innerHTML = \`
      <header style="display:flex;justify-content:space-between;align-items:center">
        <h1>Scenario Comparison</h1>
        <div style="display:flex;gap:0.5rem">
          <contour-saved-view name="Baseline" active></contour-saved-view>
          <contour-saved-view name="Scenario A"></contour-saved-view>
          <contour-saved-view name="Scenario B"></contour-saved-view>
        </div>
      </header>
      <main style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
        <section>
          <h3>Scenario A — Optimistic</h3>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.5rem;margin-bottom:1rem">
            <contour-kpi label="Revenue" value="$2.4M" delta="+12%"></contour-kpi>
            <contour-kpi label="Users" value="45.2K" delta="+8%"></contour-kpi>
          </div>
          <contour-chart axis="Quarter" series='[{"label":"Optimistic","type":"bar","values":[520,580,620,680]}]'></contour-chart>
        </section>
        <section>
          <h3>Scenario B — Conservative</h3>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.5rem;margin-bottom:1rem">
            <contour-kpi label="Revenue" value="$1.9M" delta="-5%"></contour-kpi>
            <contour-kpi label="Users" value="38.1K" delta="-3%"></contour-kpi>
          </div>
          <contour-chart axis="Quarter" series='[{"label":"Conservative","type":"bar","values":[480,460,470,490]}]'></contour-chart>
        </section>
      </main>\`;
    return root;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-saved-view").length).toBe(3);
    await expect(canvasElement.querySelectorAll("contour-kpi").length).toBe(4);
    await expect(canvasElement.querySelectorAll("contour-chart").length).toBe(2);
    await expect(canvasElement.querySelectorAll("contour-chart .c-chart__empty").length).toBe(0);
    await expect(canvasElement.querySelectorAll("contour-chart .c-chart__bar").length).toBe(8);
  },
}`,...g.parameters?.docs?.source}}}})))()}v();export{m as AnalyticsWorkspaceDemo,g as ComparisonWorkspaceDemo,f as DocumentationPageDemo,h as DocumentationPortalDemo,p as LandingPageDemo,d as SpatialDashboardDemo,_ as __namedExportsOrder,u as default};