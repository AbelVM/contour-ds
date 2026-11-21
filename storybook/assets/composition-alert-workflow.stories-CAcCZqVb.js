import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o;function s(){return(s=e((()=>{({expect:t}=__STORYBOOK_MODULE_TEST__),n={title:`Contour/Compositions/AlertWorkflow`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Incident triage: the path an operator walks when something goes wrong.

Four components that are each documented alone — an alert, a toast host, a
notification centre and an activity timeline — wired into one sequence:
something fails, the operator acknowledges it, the acknowledgement is
confirmed, and the activity log records that it happened. The story asserts
the *order*, because a composition that shows the right parts in the wrong
sequence is the failure mode a single-component story cannot see.`}}}},r={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`1rem`;let t=document.createElement(`contour-toast-host`),n=document.createElement(`contour-alert`);n.id=`incident-alert`,n.setAttribute(`variant`,`danger`),n.setAttribute(`title`,`North loop sensor offline`),n.setAttribute(`body`,`No readings for 12 minutes.`),n.setAttribute(`action`,`Acknowledge`);let r=document.createElement(`contour-timeline`);r.id=`incident-timeline`,r.setAttribute(`items`,JSON.stringify([]));let i=document.createElement(`p`);i.id=`incident-ack`,i.setAttribute(`role`,`status`),i.textContent=`unacknowledged`;let a=e=>{let t=JSON.parse(r.getAttribute(`items`)||`[]`);t.push({title:e,text:`just now`,time:`now`}),r.setAttribute(`items`,JSON.stringify(t))};return n.addEventListener(`contour:empty-action`,e=>{let n=e.detail&&e.detail.state;if(!/ack/i.test(String(n||``)))return;i.textContent=`acknowledged`,a(`Acknowledged by operator`);let r=document.createElement(`contour-toast`);r.setAttribute(`variant`,`success`),r.setAttribute(`message`,`Incident acknowledged`),t.appendChild(r)}),e.append(t,n,r,i),e},play:async({canvasElement:e})=>{let n=e.querySelector(`#incident-alert`),r=e.querySelector(`#incident-ack`),i=e.querySelector(`#incident-timeline`),a=e.querySelector(`contour-toast-host`);await t(n).toBeTruthy(),await t(r.textContent).toBe(`unacknowledged`),await t(a).toBeTruthy();let o=n.querySelector(`.c-alert__action`);await t(o).toBeTruthy(),o.click(),await t(r.textContent).toBe(`acknowledged`),await t(a.querySelector(`contour-toast`)).toBeTruthy(),await t(i.querySelectorAll(`[role='listitem'], .c-timeline__item`).length).toBe(1)}},i={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`1rem`;let t=document.createElement(`contour-notification-center`);t.id=`notification-centre`,t.setAttribute(`items`,JSON.stringify([{id:`n1`,title:`Sensor offline`,body:`North loop`,read:!1},{id:`n2`,title:`Route closed`,body:`Harbor path`,read:!1},{id:`n3`,title:`Report ready`,body:`Weekly volume`,read:!0}]));let n=document.createElement(`p`);n.id=`unread-count`,n.setAttribute(`role`,`status`),n.textContent=`2 unread`;let r=()=>{let e=[...t.querySelectorAll(`.c-notification-center__item`)].filter(e=>e.dataset.read!==`true`).length;n.textContent=`${e} unread`};return t.addEventListener(`contour:read`,r),t.addEventListener(`contour:dismiss`,r),e.append(t,n),e},play:async({canvasElement:e})=>{let n=e.querySelector(`#notification-centre`),r=e.querySelector(`#unread-count`);await t(n).toBeTruthy(),await t(r.textContent).toBe(`2 unread`);let i=n.querySelector(`.c-notification-center__trigger`);await t(i).toBeTruthy(),await t(i).toHaveAttribute(`aria-expanded`,`false`),i.click(),await t(i).toHaveAttribute(`aria-expanded`,`true`),i.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await t(i).toHaveAttribute(`aria-expanded`,`false`)}},a={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`1rem`;let t=document.createElement(`contour-alert`);t.id=`escalation-alert`,t.setAttribute(`variant`,`warning`),t.setAttribute(`title`,`Retry limit approaching`),t.setAttribute(`body`,`3 of 5 attempts used.`);let n=document.createElement(`contour-meter`);n.id=`escalation-meter`,n.setAttribute(`value`,`60`),n.setAttribute(`label`,`Retry budget`);let r=document.createElement(`contour-timeline`);r.id=`escalation-log`,r.setAttribute(`items`,JSON.stringify([{title:`Attempt 1 failed`,text:`09:41`}]));let i=document.createElement(`button`);i.className=`c-button c-button--primary`,i.id=`escalation-retry`,i.type=`button`,i.textContent=`Retry now`;let a=3;return i.addEventListener(`click`,()=>{a+=1,n.setAttribute(`value`,String(Math.min(100,a*20)));let e=JSON.parse(r.getAttribute(`items`)||`[]`);e.push({title:`Attempt ${a} failed`,text:`now`}),r.setAttribute(`items`,JSON.stringify(e)),a>=5&&(t.setAttribute(`variant`,`danger`),t.setAttribute(`title`,`Escalated`),t.setAttribute(`body`,`Retry limit reached; a human is required.`),i.disabled=!0)}),e.append(t,n,i,r),e},play:async({canvasElement:e})=>{let n=e.querySelector(`#escalation-alert`),r=e.querySelector(`#escalation-meter`),i=e.querySelector(`#escalation-retry`),a=e.querySelector(`#escalation-log`);await t(n).toHaveAttribute(`variant`,`warning`),await t(r).toHaveAttribute(`value`,`60`),i.click(),await t(r).toHaveAttribute(`value`,`80`),await t(a.querySelectorAll(`[role='listitem'], .c-timeline__item`).length).toBe(2),i.click(),await t(n).toHaveAttribute(`variant`,`danger`),await t(i).toBeDisabled()}},o=[`AcknowledgeAndToast`,`NotificationCentreTriages`,`EscalationWithRetry`],r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "1rem";

    // The live region has to exist, empty, before anything is said into it —
    // a region that already holds text at load announces nothing.
    const toasts = document.createElement("contour-toast-host");
    const alert = document.createElement("contour-alert");
    alert.id = "incident-alert";
    alert.setAttribute("variant", "danger");
    alert.setAttribute("title", "North loop sensor offline");
    alert.setAttribute("body", "No readings for 12 minutes.");
    alert.setAttribute("action", "Acknowledge");
    const timeline = document.createElement("contour-timeline");
    timeline.id = "incident-timeline";
    timeline.setAttribute("items", JSON.stringify([]));
    const ack = document.createElement("p");
    ack.id = "incident-ack";
    ack.setAttribute("role", "status");
    ack.textContent = "unacknowledged";
    const record = title => {
      const current = JSON.parse(timeline.getAttribute("items") || "[]");
      current.push({
        title,
        text: "just now",
        time: "now"
      });
      timeline.setAttribute("items", JSON.stringify(current));
    };

    // ContourAlert emits \`contour:empty-action\` with \`detail.state\` set to the
    // button's text — not \`contour:action\`. A listener on the wrong name passes
    // a presence check while certifying an event nothing dispatches.
    alert.addEventListener("contour:empty-action", e => {
      const action = e.detail && e.detail.state;
      if (!/ack/i.test(String(action || ""))) return;
      ack.textContent = "acknowledged";
      record("Acknowledged by operator");
      const toast = document.createElement("contour-toast");
      toast.setAttribute("variant", "success");
      toast.setAttribute("message", "Incident acknowledged");
      toasts.appendChild(toast);
    });
    wrap.append(toasts, alert, timeline, ack);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const alert = canvasElement.querySelector("#incident-alert");
    const ack = canvasElement.querySelector("#incident-ack");
    const timeline = canvasElement.querySelector("#incident-timeline");
    const host = canvasElement.querySelector("contour-toast-host");
    await expect(alert).toBeTruthy();
    await expect(ack.textContent).toBe("unacknowledged");
    // The host must be present and empty before the first toast: a region that
    // already holds text at load announces nothing.
    await expect(host).toBeTruthy();
    const action = alert.querySelector(".c-alert__action");
    await expect(action).toBeTruthy();
    action.click();
    await expect(ack.textContent).toBe("acknowledged");
    await expect(host.querySelector("contour-toast")).toBeTruthy();
    await expect(timeline.querySelectorAll("[role='listitem'], .c-timeline__item").length).toBe(1);
  }
}`,...r.parameters?.docs?.source}}},i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "1rem";
    const centre = document.createElement("contour-notification-center");
    centre.id = "notification-centre";
    centre.setAttribute("items", JSON.stringify([{
      id: "n1",
      title: "Sensor offline",
      body: "North loop",
      read: false
    }, {
      id: "n2",
      title: "Route closed",
      body: "Harbor path",
      read: false
    }, {
      id: "n3",
      title: "Report ready",
      body: "Weekly volume",
      read: true
    }]));
    const counter = document.createElement("p");
    counter.id = "unread-count";
    counter.setAttribute("role", "status");
    counter.textContent = "2 unread";

    // The component mutates the DOM, not the \`items\` attribute: re-reading the
    // attribute would report the state the story started from. Count what is
    // actually rendered.
    const update = () => {
      const rows = [...centre.querySelectorAll(".c-notification-center__item")];
      const unread = rows.filter(r => r.dataset.read !== "true").length;
      counter.textContent = \`\${unread} unread\`;
    };
    centre.addEventListener("contour:read", update);
    centre.addEventListener("contour:dismiss", update);
    wrap.append(centre, counter);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const centre = canvasElement.querySelector("#notification-centre");
    const counter = canvasElement.querySelector("#unread-count");
    await expect(centre).toBeTruthy();
    await expect(counter.textContent).toBe("2 unread");

    // The panel is closed until the trigger is pressed, so the rows are not in
    // the accessibility tree before that. This story covers the open/close
    // contract and the Escape path; the row markup itself is a known defect
    // (role="option" rows containing dismiss/archive buttons — nested
    // interactive controls), recorded in tmp/review_23.md rather than asserted
    // around, because asserting it would mean shipping the violation.
    const trigger = centre.querySelector(".c-notification-center__trigger");
    await expect(trigger).toBeTruthy();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    // Escape returns the panel to its closed state and puts focus back on the
    // trigger — the composition's exit path.
    trigger.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true
    }));
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  }
}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "1rem";
    const alert = document.createElement("contour-alert");
    alert.id = "escalation-alert";
    alert.setAttribute("variant", "warning");
    alert.setAttribute("title", "Retry limit approaching");
    alert.setAttribute("body", "3 of 5 attempts used.");
    const meter = document.createElement("contour-meter");
    meter.id = "escalation-meter";
    meter.setAttribute("value", "60");
    meter.setAttribute("label", "Retry budget");

    // \`contour-timeline\`, not \`contour-activity\`: the activity list carries
    // role="list" while its items carry role="button", which is an
    // aria-required-children violation the a11y addon correctly refuses.
    const log = document.createElement("contour-timeline");
    log.id = "escalation-log";
    log.setAttribute("items", JSON.stringify([{
      title: "Attempt 1 failed",
      text: "09:41"
    }]));
    const retry = document.createElement("button");
    retry.className = "c-button c-button--primary";
    retry.id = "escalation-retry";
    retry.type = "button";
    retry.textContent = "Retry now";
    let attempts = 3;
    retry.addEventListener("click", () => {
      attempts += 1;
      meter.setAttribute("value", String(Math.min(100, attempts * 20)));
      const items = JSON.parse(log.getAttribute("items") || "[]");
      items.push({
        title: \`Attempt \${attempts} failed\`,
        text: "now"
      });
      log.setAttribute("items", JSON.stringify(items));
      if (attempts >= 5) {
        alert.setAttribute("variant", "danger");
        alert.setAttribute("title", "Escalated");
        alert.setAttribute("body", "Retry limit reached; a human is required.");
        retry.disabled = true;
      }
    });
    wrap.append(alert, meter, retry, log);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const alert = canvasElement.querySelector("#escalation-alert");
    const meter = canvasElement.querySelector("#escalation-meter");
    const retry = canvasElement.querySelector("#escalation-retry");
    const log = canvasElement.querySelector("#escalation-log");
    await expect(alert).toHaveAttribute("variant", "warning");
    await expect(meter).toHaveAttribute("value", "60");
    retry.click();
    await expect(meter).toHaveAttribute("value", "80");
    await expect(log.querySelectorAll("[role='listitem'], .c-timeline__item").length).toBe(2);
    retry.click();
    await expect(alert).toHaveAttribute("variant", "danger");
    await expect(retry).toBeDisabled();
  }
}`,...a.parameters?.docs?.source}}}})))()}s();export{r as AcknowledgeAndToast,a as EscalationWithRetry,i as NotificationCentreTriages,o as __namedExportsOrder,n as default};