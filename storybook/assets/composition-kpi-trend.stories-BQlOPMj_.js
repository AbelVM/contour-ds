import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-DvXEt-00.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Compositions/KpiTrend`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:"KPI trend row: a row of KPIs each paired with a delta indicator and a\ncompanion sparkline.\n\nThe KPI uses `contour-kpi` with `delta`, `direction`, and `sparkline`\nattributes. The delta is never colour-alone — it renders an arrow glyph\n(shape) plus the signed value. The sparkline is a canvas-based inline\ntrend (aria-hidden) whose summary lives in the KPI's accessible name via\nthe `note` attribute or a separate live region."}}}},s=[{label:`Sessions`,value:`8,401`,delta:`+2.1%`,direction:`up`,note:`vs last week`,sparkline:[120,135,128,142,155,148,162]},{label:`Avg trip`,value:`14m`,delta:`-0.5%`,direction:`down`,note:`vs last week`,sparkline:[15,14,14,13,14,13,14]},{label:`Revenue`,value:`$42.3k`,delta:`+8%`,direction:`up`,note:`vs last week`,sparkline:[38,40,39,41,43,42,44]},{label:`Cancellations`,value:`12`,delta:`-15%`,direction:`down`,note:`vs last week`,sparkline:[18,16,17,14,13,12,11]}],c={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(4, 1fr)`,e.style.gap=`var(--space-sm)`,s.forEach(t=>{let n=document.createElement(`contour-kpi`);n.setAttribute(`label`,t.label),n.setAttribute(`value`,t.value),n.setAttribute(`delta`,t.delta),n.setAttribute(`direction`,t.direction),n.setAttribute(`note`,t.note),n.setAttribute(`sparkline`,JSON.stringify(t.sparkline)),n.setAttribute(`polarity`,t.direction===`up`?`good`:`bad`),e.appendChild(n)}),e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`contour-kpi`);await i(t.length).toBe(4);for(let e=0;e<t.length;e++){let n=t[e],r=s[e],a=n.querySelector(`.c-kpi__label`);await i(a).toBeTruthy(),await i(a.textContent).toBe(r.label);let o=n.querySelector(`.c-kpi__value`);await i(o).toBeTruthy(),await i(o.textContent).toContain(r.value),await i(o.getAttribute(`aria-live`)).toBe(`polite`);let c=n.querySelector(`.c-kpi__foot .c-delta`);await i(c).toBeTruthy(),await i(c.classList.contains(`c-delta--`+r.direction)).toBe(!0),await i(c.classList.contains(`c-delta--good`)||c.classList.contains(`c-delta--bad`)||c.classList.contains(`c-delta--neutral`)).toBe(!0);let l=c.querySelector(`svg`);await i(l).toBeTruthy();let u=l.querySelector(`use`);await i(u).toBeTruthy();let d=r.direction===`up`?`#i-arrow-up`:r.direction===`down`?`#i-arrow-down`:`#i-minus`;await i(u.getAttribute(`href`)).toBe(d),await i(c.textContent.trim()).toContain(r.delta);let f=n.querySelector(`.c-kpi__note`);await i(f).toBeTruthy(),await i(f.textContent).toBe(r.note);let p=n.querySelector(`.c-kpi__sparkline-canvas`);await i(p).toBeTruthy(),await i(p.getAttribute(`aria-hidden`)).toBe(`true`),await i(p.getAttribute(`part`)).toBe(`sparkline-canvas`)}}},l={render:()=>{let e=document.createElement(`div`);return e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(3, 1fr)`,e.style.gap=`var(--space-sm)`,[{label:`Errors`,value:`24`,delta:`+5%`,direction:`up`,note:`up is bad here`,sparkline:[20,22,21,23,24,25,24],deltaTone:`bad`},{label:`Uptime`,value:`99.9%`,delta:`-0.1%`,direction:`down`,note:`down is bad here`,sparkline:[99.9,99.8,99.9,99.8,99.7,99.8,99.9],deltaTone:`bad`},{label:`Latency`,value:`120ms`,delta:`+10ms`,direction:`up`,note:`up is bad here`,sparkline:[110,112,115,118,120,122,125],deltaTone:`bad`}].forEach(t=>{let n=document.createElement(`contour-kpi`);n.setAttribute(`label`,t.label),n.setAttribute(`value`,t.value),n.setAttribute(`delta`,t.delta),n.setAttribute(`direction`,t.direction),n.setAttribute(`note`,t.note),n.setAttribute(`sparkline`,JSON.stringify(t.sparkline)),n.setAttribute(`delta-tone`,t.deltaTone),e.appendChild(n)}),e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`contour-kpi`);await i(t.length).toBe(3);for(let e=0;e<t.length;e++){let n=t[e],r=[{label:`Errors`,value:`24`,delta:`+5%`,direction:`up`,deltaTone:`bad`},{label:`Uptime`,value:`99.9%`,delta:`-0.1%`,direction:`down`,deltaTone:`bad`},{label:`Latency`,value:`120ms`,delta:`+10ms`,direction:`up`,deltaTone:`bad`}][e],a=n.querySelector(`.c-kpi__foot .c-delta`);await i(a).toBeTruthy(),await i(a.classList.contains(`c-delta--bad`)).toBe(!0),await i(a.classList.contains(`c-delta--`+r.direction)).toBe(!0)}}},u={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`div`);t.style.display=`grid`,t.style.gridTemplateColumns=`repeat(3, 1fr)`,t.style.gap=`var(--space-sm)`;let n=[{label:`Active users`,value:`1,234`,delta:`+5%`,direction:`up`,note:`vs 1h ago`,sparkline:[1100,1150,1180,1200,1210,1220,1234]},{label:`Queue depth`,value:`42`,delta:`-3`,direction:`down`,note:`vs 1h ago`,sparkline:[50,48,45,44,43,42,41]},{label:`Error rate`,value:`0.2%`,delta:`+0.05%`,direction:`up`,note:`vs 1h ago`,sparkline:[.15,.16,.18,.19,.2,.21,.22]}].map(e=>{let n=document.createElement(`contour-kpi`);return n.setAttribute(`label`,e.label),n.setAttribute(`value`,e.value),n.setAttribute(`delta`,e.delta),n.setAttribute(`direction`,e.direction),n.setAttribute(`note`,e.note),n.setAttribute(`sparkline`,JSON.stringify(e.sparkline)),n.setAttribute(`polarity`,e.direction===`up`?`good`:`bad`),t.appendChild(n),n}),r=document.createElement(`button`);r.className=`c-btn c-btn--secondary`,r.type=`button`,r.textContent=`Refresh`,r.id=`kpi-refresh`;let i=document.createElement(`p`);return i.id=`kpi-status`,i.setAttribute(`role`,`status`),i.setAttribute(`aria-live`,`polite`),i.textContent=`Live`,r.addEventListener(`click`,()=>{let e=[{value:`1,245`,delta:`+6%`,direction:`up`},{value:`38`,delta:`-4`,direction:`down`},{value:`0.18%`,delta:`-0.02%`,direction:`down`}];n.forEach((t,n)=>{t.setAttribute(`value`,e[n].value),t.setAttribute(`delta`,e[n].delta),t.setAttribute(`direction`,e[n].direction)}),i.textContent=`Refreshed at `+new Date().toLocaleTimeString()}),e.append(t,r,i),e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`contour-kpi`),n=e.querySelector(`#kpi-refresh`),r=e.querySelector(`#kpi-status`);await i(t.length).toBe(3),await i(n).toBeTruthy(),await i(r.textContent).toBe(`Live`);let o=t[0],s=o.querySelector(`.c-kpi__foot .c-delta`);await i(s).toBeTruthy(),await i(s.classList.contains(`c-delta--up`)).toBe(!0),await i(s.classList.contains(`c-delta--good`)).toBe(!0),await i(s.textContent.trim()).toContain(`+5%`),await a.click(n),await i(r.textContent).toMatch(/Refreshed at/);let c=o.querySelector(`.c-kpi__foot .c-delta`);await i(c.textContent.trim()).toContain(`+6%`)}},d=[`KpiTrendRow`,`KpiTrendRowWithDeltaToneOverride`,`KpiTrendRowInteractive`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gridTemplateColumns = "repeat(4, 1fr)";
    wrap.style.gap = "var(--space-sm)";

    KPI_DATA.forEach((kpi) => {
      const el = document.createElement("contour-kpi");
      el.setAttribute("label", kpi.label);
      el.setAttribute("value", kpi.value);
      el.setAttribute("delta", kpi.delta);
      el.setAttribute("direction", kpi.direction);
      el.setAttribute("note", kpi.note);
      el.setAttribute("sparkline", JSON.stringify(kpi.sparkline));
      el.setAttribute("polarity", kpi.direction === "up" ? "good" : "bad");
      wrap.appendChild(el);
    });

    return wrap;
  },
  play: async ({ canvasElement }) => {
    const kpis = canvasElement.querySelectorAll("contour-kpi");
    await expect(kpis.length).toBe(4);

    for (let i = 0; i < kpis.length; i++) {
      const kpi = kpis[i];
      const data = KPI_DATA[i];

      // Label present
      const label = kpi.querySelector(".c-kpi__label");
      await expect(label).toBeTruthy();
      await expect(label.textContent).toBe(data.label);

      // Value present with aria-live
      const value = kpi.querySelector(".c-kpi__value");
      await expect(value).toBeTruthy();
      await expect(value.textContent).toContain(data.value);
      await expect(value.getAttribute("aria-live")).toBe("polite");

      // Delta present with arrow glyph (shape) + signed value — not colour alone
      const delta = kpi.querySelector(".c-kpi__foot .c-delta");
      await expect(delta).toBeTruthy();
      await expect(delta.classList.contains("c-delta--" + data.direction)).toBe(true);
      // Has polarity tone class (good/bad/neutral) — colour is redundant
      await expect(
        delta.classList.contains("c-delta--good") ||
        delta.classList.contains("c-delta--bad") ||
        delta.classList.contains("c-delta--neutral")
      ).toBe(true);
      // Arrow SVG present
      const arrowSvg = delta.querySelector("svg");
      await expect(arrowSvg).toBeTruthy();
      const use = arrowSvg.querySelector("use");
      await expect(use).toBeTruthy();
      const expectedIcon = data.direction === "up" ? "#i-arrow-up" : data.direction === "down" ? "#i-arrow-down" : "#i-minus";
      await expect(use.getAttribute("href")).toBe(expectedIcon);
      // Delta text includes signed value
      await expect(delta.textContent.trim()).toContain(data.delta);

      // Note present
      const note = kpi.querySelector(".c-kpi__note");
      await expect(note).toBeTruthy();
      await expect(note.textContent).toBe(data.note);

      // Sparkline canvas present (aria-hidden, decorative)
      const canvas = kpi.querySelector(".c-kpi__sparkline-canvas");
      await expect(canvas).toBeTruthy();
      await expect(canvas.getAttribute("aria-hidden")).toBe("true");
      await expect(canvas.getAttribute("part")).toBe("sparkline-canvas");
    }
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gridTemplateColumns = "repeat(3, 1fr)";
    wrap.style.gap = "var(--space-sm)";

    const overrideData = [
      { label: "Errors", value: "24", delta: "+5%", direction: "up", note: "up is bad here", sparkline: [20, 22, 21, 23, 24, 25, 24], deltaTone: "bad" },
      { label: "Uptime", value: "99.9%", delta: "-0.1%", direction: "down", note: "down is bad here", sparkline: [99.9, 99.8, 99.9, 99.8, 99.7, 99.8, 99.9], deltaTone: "bad" },
      { label: "Latency", value: "120ms", delta: "+10ms", direction: "up", note: "up is bad here", sparkline: [110, 112, 115, 118, 120, 122, 125], deltaTone: "bad" },
    ];

    overrideData.forEach((kpi) => {
      const el = document.createElement("contour-kpi");
      el.setAttribute("label", kpi.label);
      el.setAttribute("value", kpi.value);
      el.setAttribute("delta", kpi.delta);
      el.setAttribute("direction", kpi.direction);
      el.setAttribute("note", kpi.note);
      el.setAttribute("sparkline", JSON.stringify(kpi.sparkline));
      el.setAttribute("delta-tone", kpi.deltaTone); // explicit override
      wrap.appendChild(el);
    });

    return wrap;
  },
  play: async ({ canvasElement }) => {
    const kpis = canvasElement.querySelectorAll("contour-kpi");
    await expect(kpis.length).toBe(3);

    for (let i = 0; i < kpis.length; i++) {
      const kpi = kpis[i];
      const data = [
        { label: "Errors", value: "24", delta: "+5%", direction: "up", deltaTone: "bad" },
        { label: "Uptime", value: "99.9%", delta: "-0.1%", direction: "down", deltaTone: "bad" },
        { label: "Latency", value: "120ms", delta: "+10ms", direction: "up", deltaTone: "bad" },
      ][i];

      const delta = kpi.querySelector(".c-kpi__foot .c-delta");
      await expect(delta).toBeTruthy();
      // Explicit delta-tone=bad should win regardless of direction
      await expect(delta.classList.contains("c-delta--bad")).toBe(true);
      await expect(delta.classList.contains("c-delta--" + data.direction)).toBe(true);
    }
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const kpiRow = document.createElement("div");
    kpiRow.style.display = "grid";
    kpiRow.style.gridTemplateColumns = "repeat(3, 1fr)";
    kpiRow.style.gap = "var(--space-sm)";

    const kpis = [
      { label: "Active users", value: "1,234", delta: "+5%", direction: "up", note: "vs 1h ago", sparkline: [1100, 1150, 1180, 1200, 1210, 1220, 1234] },
      { label: "Queue depth", value: "42", delta: "-3", direction: "down", note: "vs 1h ago", sparkline: [50, 48, 45, 44, 43, 42, 41] },
      { label: "Error rate", value: "0.2%", delta: "+0.05%", direction: "up", note: "vs 1h ago", sparkline: [0.15, 0.16, 0.18, 0.19, 0.2, 0.21, 0.22] },
    ];

    const kpiElements = kpis.map((kpi) => {
      const el = document.createElement("contour-kpi");
      el.setAttribute("label", kpi.label);
      el.setAttribute("value", kpi.value);
      el.setAttribute("delta", kpi.delta);
      el.setAttribute("direction", kpi.direction);
      el.setAttribute("note", kpi.note);
      el.setAttribute("sparkline", JSON.stringify(kpi.sparkline));
      el.setAttribute("polarity", kpi.direction === "up" ? "good" : "bad");
      kpiRow.appendChild(el);
      return el;
    });

    const refreshBtn = document.createElement("button");
    refreshBtn.className = "c-btn c-btn--secondary";
    refreshBtn.type = "button";
    refreshBtn.textContent = "Refresh";
    refreshBtn.id = "kpi-refresh";

    const status = document.createElement("p");
    status.id = "kpi-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.textContent = "Live";

    refreshBtn.addEventListener("click", () => {
      // Simulate a data refresh by updating values
      const newValues = [
        { value: "1,245", delta: "+6%", direction: "up" },
        { value: "38", delta: "-4", direction: "down" },
        { value: "0.18%", delta: "-0.02%", direction: "down" },
      ];
      kpiElements.forEach((el, i) => {
        el.setAttribute("value", newValues[i].value);
        el.setAttribute("delta", newValues[i].delta);
        el.setAttribute("direction", newValues[i].direction);
      });
      status.textContent = "Refreshed at " + new Date().toLocaleTimeString();
    });

    wrap.append(kpiRow, refreshBtn, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const kpis = canvasElement.querySelectorAll("contour-kpi");
    const refreshBtn = canvasElement.querySelector("#kpi-refresh");
    const status = canvasElement.querySelector("#kpi-status");

    await expect(kpis.length).toBe(3);
    await expect(refreshBtn).toBeTruthy();
    await expect(status.textContent).toBe("Live");

    // Initial delta assertions
    const firstKpi = kpis[0];
    let delta = firstKpi.querySelector(".c-kpi__foot .c-delta");
    await expect(delta).toBeTruthy();
    await expect(delta.classList.contains("c-delta--up")).toBe(true);
    await expect(delta.classList.contains("c-delta--good")).toBe(true);
    await expect(delta.textContent.trim()).toContain("+5%");

    // Click refresh
    await userEvent.click(refreshBtn);

    await expect(status.textContent).toMatch(/Refreshed at/);

    // After refresh, deltas should update
    const refreshedDelta = firstKpi.querySelector(".c-kpi__foot .c-delta");
    await expect(refreshedDelta.textContent.trim()).toContain("+6%");
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{c as KpiTrendRow,u as KpiTrendRowInteractive,l as KpiTrendRowWithDeltaToneOverride,d as __namedExportsOrder,o as default};