import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-readout-D6DryoX_.js";import{t as i}from"./content-C43urRFs.js";import{t as a}from"./dashboard-Bhp8bJy5.js";var o,s,c,l;function u(){return(u=e((()=>{n(),i(),a(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/WidgetFrame`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Widget frame — the dashboard composition primitive (R33-01/R33-25). A
\`contour-panel\` is the frame: title, status, collapse, a toolbar slot, a
freshness strip and a body. The frame is presentation only; the page owns the
data and the actions. This story assembles the frame from the shipped blocks
so a consumer can copy the composition rather than reinvent the chrome.`}}}},c={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-panel`);t.setAttribute(`title`,`Network throughput`),t.setAttribute(`status`,`live`),t.setAttribute(`collapsible`,``);let n=document.createElement(`div`);n.className=`c-dash-toolbar__actions`;let r=document.createElement(`button`);r.type=`button`,r.className=`c-btn c-btn--sm`,r.textContent=`Refresh`,n.appendChild(r),t.appendChild(n);let i=document.createElement(`contour-dash-freshness`);i.setAttribute(`label`,`Updated`),i.setAttribute(`value`,`12s ago`),t.appendChild(i);let a=document.createElement(`contour-kpi`);return a.setAttribute(`label`,`Active routes`),a.setAttribute(`value`,`1,284`),a.setAttribute(`delta`,`+4.2%`),t.appendChild(a),e.appendChild(t),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-panel`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-panel/),await o(t.querySelector(`.c-panel__status--live`)).toBeTruthy(),await o(t.querySelector(`contour-dash-freshness`)).toHaveAttribute(`role`,`status`),await o(t.querySelector(`contour-kpi`)).toBeTruthy(),await o(e.textContent).toContain(`Network throughput`);let n=t.querySelector(`.c-dash-toolbar__actions .c-btn`);await o(n).toHaveTextContent(`Refresh`)}},l=[`Frame`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const panel = document.createElement("contour-panel");
    panel.setAttribute("title", "Network throughput");
    panel.setAttribute("status", "live");
    panel.setAttribute("collapsible", "");

    // Toolbar actions live in the panel's toolbar slot.
    const toolbar = document.createElement("div");
    toolbar.className = "c-dash-toolbar__actions";
    const refresh = document.createElement("button");
    refresh.type = "button";
    refresh.className = "c-btn c-btn--sm";
    refresh.textContent = "Refresh";
    toolbar.appendChild(refresh);
    panel.appendChild(toolbar);

    // Freshness strip under the title.
    const freshness = document.createElement("contour-dash-freshness");
    freshness.setAttribute("label", "Updated");
    freshness.setAttribute("value", "12s ago");
    panel.appendChild(freshness);

    // Body: a KPI readout.
    const kpi = document.createElement("contour-kpi");
    kpi.setAttribute("label", "Active routes");
    kpi.setAttribute("value", "1,284");
    kpi.setAttribute("delta", "+4.2%");
    panel.appendChild(kpi);

    wrap.appendChild(panel);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-panel");
    await expect(panel).toBeTruthy();
    await expect(panel).toHaveClass(/c-panel/);
    // Status variant is applied, not just the attribute.
    await expect(panel.querySelector(".c-panel__status--live")).toBeTruthy();
    // The frame carries a freshness live region and a KPI body.
    await expect(panel.querySelector("contour-dash-freshness")).toHaveAttribute("role", "status");
    await expect(panel.querySelector("contour-kpi")).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Network throughput");
    // The toolbar action is a real, labelled control.
    const refresh = panel.querySelector(".c-dash-toolbar__actions .c-btn");
    await expect(refresh).toHaveTextContent("Refresh");
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as Frame,l as __namedExportsOrder,s as default};