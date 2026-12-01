import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./feedback-DJ4Pe4zN.js";import{t as n}from"./data-B0cyOaLg.js";var r,i,a,o,s,c;function l(){return(l=e((()=>{n(),t(),{expect:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Compositions/LiveMonitor`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Live monitor: a streaming series, the numbers derived from it, and a control
that stops it.

WCAG 2.2.2 is the reason the pause control is in this story rather than an
afterthought: any motion that starts automatically and lasts more than five
seconds must have a way to stop it. A monitor that only proves the chart
streams would certify the half that is not the requirement.`}}}},a={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-status-light`);t.id=`lm-status`,t.setAttribute(`label`,`Live`),t.setAttribute(`variant`,`live`);let n=document.createElement(`contour-kpi`);n.id=`lm-kpi`,n.setAttribute(`label`,`Trips / min`),n.setAttribute(`value`,`0`);let r=document.createElement(`contour-streaming-chart`);r.id=`lm-chart`,r.setAttribute(`line`,`M0 100 30 90 60 95 90 80 120 85`),r.setAttribute(`dot`,`120 85`);let i=document.createElement(`button`);i.className=`c-button c-button--secondary`,i.id=`lm-toggle`,i.type=`button`,i.setAttribute(`aria-pressed`,`false`),i.textContent=`Pause`;let a=document.createElement(`p`);a.id=`lm-readout`,a.setAttribute(`role`,`status`),a.textContent=`streaming`;let o=!1,s=e=>{o=e,i.setAttribute(`aria-pressed`,String(!o)),i.textContent=o?`Pause`:`Resume`,a.textContent=o?`streaming`:`paused`,t.setAttribute(`variant`,o?`live`:`paused`)};i.addEventListener(`click`,()=>s(!o));let c=0,l=setInterval(()=>{o&&(c+=1,n.setAttribute(`value`,String(120+c)))},1e3);return window.addEventListener(`pagehide`,()=>clearInterval(l),{once:!0}),s(!0),e.append(t,n,r,i,a),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#lm-toggle`),n=e.querySelector(`#lm-readout`),i=e.querySelector(`#lm-kpi`),a=e.querySelector(`#lm-status`);await r(e.querySelector(`#lm-chart`)).toBeTruthy(),await r(t).toHaveAttribute(`aria-pressed`,`false`),await r(n.textContent).toBe(`streaming`),t.click(),await r(t).toHaveAttribute(`aria-pressed`,`true`),await r(t.textContent).toBe(`Resume`),await r(n.textContent).toBe(`paused`),await r(a).toHaveAttribute(`variant`,`paused`),t.click(),await r(n.textContent).toBe(`streaming`),await r(i).toHaveAttribute(`label`,`Trips / min`)}},o={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-streaming-chart`);t.id=`lm-threshold-chart`,t.setAttribute(`line`,`M0 120 40 110 80 90 120 60 160 40`),t.setAttribute(`dot`,`160 40`);let n=document.createElement(`contour-meter`);n.id=`lm-meter`,n.setAttribute(`value`,`42`),n.setAttribute(`label`,`Queue depth`);let r=document.createElement(`contour-alert`);r.id=`lm-alert`,r.setAttribute(`variant`,`warning`),r.setAttribute(`title`,`Queue depth above target`),r.setAttribute(`body`,`Consider scaling the consumer pool.`);let i=document.createElement(`button`);i.className=`c-button c-button--secondary`,i.id=`lm-ack`,i.type=`button`,i.textContent=`Acknowledge`;let a=document.createElement(`p`);return a.id=`lm-threshold-status`,a.setAttribute(`role`,`status`),a.textContent=`above target`,i.addEventListener(`click`,()=>{r.remove(),a.textContent=`acknowledged`}),e.append(t,n,r,i,a),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#lm-alert`),n=e.querySelector(`#lm-ack`),i=e.querySelector(`#lm-threshold-status`),a=e.querySelector(`#lm-meter`);await r(e.querySelector(`#lm-threshold-chart`)).toBeTruthy(),await r(t).toHaveAttribute(`variant`,`warning`),await r(a).toHaveAttribute(`value`,`42`),n.click(),await r(e.querySelector(`#lm-alert`)).toBeNull(),await r(i.textContent).toBe(`acknowledged`)}},s={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-loading`);t.setAttribute(`label`,`Connecting to the stream`);let n=document.createElement(`contour-streaming-chart`);n.id=`lm-empty-chart`,n.setAttribute(`empty`,`Waiting for the first sample`);let r=document.createElement(`contour-alert`);r.id=`lm-failed`,r.setAttribute(`variant`,`danger`),r.setAttribute(`title`,`Stream disconnected`),r.setAttribute(`body`,`The socket closed unexpectedly.`);let i=document.createElement(`button`);i.className=`c-button c-button--primary`,i.id=`lm-retry`,i.type=`button`,i.textContent=`Reconnect`;let a=document.createElement(`p`);return a.id=`lm-empty-status`,a.setAttribute(`role`,`status`),a.textContent=`disconnected`,i.addEventListener(`click`,()=>{r.remove(),n.setAttribute(`line`,`M0 100 30 90 60 95`),n.setAttribute(`dot`,`60 95`),a.textContent=`connected`}),e.append(t,n,r,i,a),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#lm-empty-chart`),n=e.querySelector(`#lm-retry`),i=e.querySelector(`#lm-empty-status`);await r(e.querySelector(`contour-loading`)).toBeTruthy(),await r(e.querySelector(`#lm-failed`)).toBeTruthy(),await r(i.textContent).toBe(`disconnected`),n.click(),await r(e.querySelector(`#lm-failed`)).toBeNull(),await r(i.textContent).toBe(`connected`),await r(t).toHaveAttribute(`line`)}},c=[`StreamingWithPause`,`MonitorWithThresholdAlert`,`MonitorEmptyAndError`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const status = document.createElement("contour-status-light");
    status.id = "lm-status";
    status.setAttribute("label", "Live");
    status.setAttribute("variant", "live");
    const kpi = document.createElement("contour-kpi");
    kpi.id = "lm-kpi";
    kpi.setAttribute("label", "Trips / min");
    kpi.setAttribute("value", "0");
    const chart = document.createElement("contour-streaming-chart");
    chart.id = "lm-chart";
    chart.setAttribute("line", "M0 100 30 90 60 95 90 80 120 85");
    chart.setAttribute("dot", "120 85");
    const toggle = document.createElement("button");
    toggle.className = "c-button c-button--secondary";
    toggle.id = "lm-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-pressed", "false");
    toggle.textContent = "Pause";
    const readout = document.createElement("p");
    readout.id = "lm-readout";
    readout.setAttribute("role", "status");
    readout.textContent = "streaming";
    let running = false;
    const setRunning = next => {
      running = next;
      toggle.setAttribute("aria-pressed", String(!running));
      toggle.textContent = running ? "Pause" : "Resume";
      readout.textContent = running ? "streaming" : "paused";
      status.setAttribute("variant", running ? "live" : "paused");
    };
    toggle.addEventListener("click", () => setRunning(!running));

    // The stream is a timer the composition owns, so the story can stop it.
    // A component that started its own interval would keep running after the
    // reader pressed Pause.
    let ticks = 0;
    const timer = setInterval(() => {
      if (!running) return;
      ticks += 1;
      kpi.setAttribute("value", String(120 + ticks));
    }, 1000);
    window.addEventListener("pagehide", () => clearInterval(timer), {
      once: true
    });
    setRunning(true);
    wrap.append(status, kpi, chart, toggle, readout);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const toggle = canvasElement.querySelector("#lm-toggle");
    const readout = canvasElement.querySelector("#lm-readout");
    const kpi = canvasElement.querySelector("#lm-kpi");
    const status = canvasElement.querySelector("#lm-status");
    await expect(canvasElement.querySelector("#lm-chart")).toBeTruthy();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(readout.textContent).toBe("streaming");

    // Pausing has to be observable in three places: the button, the live
    // region and the status light. A control that only flips its own label is
    // not a pause.
    toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle.textContent).toBe("Resume");
    await expect(readout.textContent).toBe("paused");
    await expect(status).toHaveAttribute("variant", "paused");
    toggle.click();
    await expect(readout.textContent).toBe("streaming");
    await expect(kpi).toHaveAttribute("label", "Trips / min");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const chart = document.createElement("contour-streaming-chart");
    chart.id = "lm-threshold-chart";
    chart.setAttribute("line", "M0 120 40 110 80 90 120 60 160 40");
    chart.setAttribute("dot", "160 40");
    const meter = document.createElement("contour-meter");
    meter.id = "lm-meter";
    meter.setAttribute("value", "42");
    meter.setAttribute("label", "Queue depth");
    const alert = document.createElement("contour-alert");
    alert.id = "lm-alert";
    alert.setAttribute("variant", "warning");
    alert.setAttribute("title", "Queue depth above target");
    alert.setAttribute("body", "Consider scaling the consumer pool.");
    const ack = document.createElement("button");
    ack.className = "c-button c-button--secondary";
    ack.id = "lm-ack";
    ack.type = "button";
    ack.textContent = "Acknowledge";
    const status = document.createElement("p");
    status.id = "lm-threshold-status";
    status.setAttribute("role", "status");
    status.textContent = "above target";
    ack.addEventListener("click", () => {
      alert.remove();
      status.textContent = "acknowledged";
    });
    wrap.append(chart, meter, alert, ack, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const alert = canvasElement.querySelector("#lm-alert");
    const ack = canvasElement.querySelector("#lm-ack");
    const status = canvasElement.querySelector("#lm-threshold-status");
    const meter = canvasElement.querySelector("#lm-meter");
    await expect(canvasElement.querySelector("#lm-threshold-chart")).toBeTruthy();
    await expect(alert).toHaveAttribute("variant", "warning");
    await expect(meter).toHaveAttribute("value", "42");
    ack.click();
    await expect(canvasElement.querySelector("#lm-alert")).toBeNull();
    await expect(status.textContent).toBe("acknowledged");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const loading = document.createElement("contour-loading");
    loading.setAttribute("label", "Connecting to the stream");
    const chart = document.createElement("contour-streaming-chart");
    chart.id = "lm-empty-chart";
    chart.setAttribute("empty", "Waiting for the first sample");
    const failed = document.createElement("contour-alert");
    failed.id = "lm-failed";
    failed.setAttribute("variant", "danger");
    failed.setAttribute("title", "Stream disconnected");
    failed.setAttribute("body", "The socket closed unexpectedly.");
    const retry = document.createElement("button");
    retry.className = "c-button c-button--primary";
    retry.id = "lm-retry";
    retry.type = "button";
    retry.textContent = "Reconnect";
    const status = document.createElement("p");
    status.id = "lm-empty-status";
    status.setAttribute("role", "status");
    status.textContent = "disconnected";
    retry.addEventListener("click", () => {
      failed.remove();
      chart.setAttribute("line", "M0 100 30 90 60 95");
      chart.setAttribute("dot", "60 95");
      status.textContent = "connected";
    });
    wrap.append(loading, chart, failed, retry, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const chart = canvasElement.querySelector("#lm-empty-chart");
    const retry = canvasElement.querySelector("#lm-retry");
    const status = canvasElement.querySelector("#lm-empty-status");
    await expect(canvasElement.querySelector("contour-loading")).toBeTruthy();
    await expect(canvasElement.querySelector("#lm-failed")).toBeTruthy();
    await expect(status.textContent).toBe("disconnected");
    retry.click();
    await expect(canvasElement.querySelector("#lm-failed")).toBeNull();
    await expect(status.textContent).toBe("connected");
    await expect(chart).toHaveAttribute("line");
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{s as MonitorEmptyAndError,o as MonitorWithThresholdAlert,a as StreamingWithPause,c as __namedExportsOrder,i as default};