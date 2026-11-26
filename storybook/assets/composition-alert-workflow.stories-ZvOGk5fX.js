import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./feedback-ByHxLVkR.js";import{t as n}from"./data-C14ePGNu.js";import{t as r}from"./navigation-DtsXtJ1N.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{t(),n(),r(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Compositions/AlertWorkflow`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Incident triage: the path an operator walks when something goes wrong.

Four components that are each documented alone — an alert, a toast host, a
notification centre and an activity timeline — wired into one sequence:
something fails, the operator acknowledges it, the acknowledgement is
confirmed, and the activity log records that it happened. The story asserts
the *order*, because a composition that shows the right parts in the wrong
sequence is the failure mode a single-component story cannot see.`}}}},o={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`1rem`;let t=document.createElement(`contour-toast-host`),n=document.createElement(`contour-alert`);n.id=`incident-alert`,n.setAttribute(`variant`,`danger`),n.setAttribute(`title`,`North loop sensor offline`),n.setAttribute(`body`,`No readings for 12 minutes.`),n.setAttribute(`action`,`Acknowledge`);let r=document.createElement(`contour-timeline`);r.id=`incident-timeline`,r.setAttribute(`items`,JSON.stringify([]));let i=document.createElement(`p`);i.id=`incident-ack`,i.setAttribute(`role`,`status`),i.textContent=`unacknowledged`;let a=e=>{let t=JSON.parse(r.getAttribute(`items`)||`[]`);t.push({title:e,text:`just now`,time:`now`}),r.setAttribute(`items`,JSON.stringify(t))};return n.addEventListener(`contour:empty-action`,e=>{let n=e.detail&&e.detail.state;if(!/ack/i.test(String(n||``)))return;i.textContent=`acknowledged`,a(`Acknowledged by operator`);let r=document.createElement(`contour-toast`);r.setAttribute(`variant`,`success`),r.setAttribute(`message`,`Incident acknowledged`),t.appendChild(r)}),e.append(t,n,r,i),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#incident-alert`),n=e.querySelector(`#incident-ack`),r=e.querySelector(`#incident-timeline`),a=e.querySelector(`contour-toast-host`);await i(t).toBeTruthy(),await i(n.textContent).toBe(`unacknowledged`),await i(a).toBeTruthy();let o=t.querySelector(`.c-alert__action`);await i(o).toBeTruthy(),o.click(),await i(n.textContent).toBe(`acknowledged`),await i(a.querySelector(`contour-toast`)).toBeTruthy(),await i(r.querySelectorAll(`[role='listitem'], .c-timeline__item`).length).toBe(1)}},s={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`1rem`;let t=document.createElement(`contour-notification-center`);t.id=`notification-centre`,t.setAttribute(`items`,JSON.stringify([{id:`n1`,title:`Sensor offline`,body:`North loop`,read:!1},{id:`n2`,title:`Route closed`,body:`Harbor path`,read:!1},{id:`n3`,title:`Report ready`,body:`Weekly volume`,read:!0}]));let n=document.createElement(`p`);n.id=`unread-count`,n.setAttribute(`role`,`status`),n.textContent=`2 unread`;let r=()=>{let e=[...t.querySelectorAll(`.c-notification-center__item`)].filter(e=>e.dataset.read!==`true`).length;n.textContent=`${e} unread`};return t.addEventListener(`contour:read`,r),t.addEventListener(`contour:dismiss`,r),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#notification-centre`),n=e.querySelector(`#unread-count`);await i(t).toBeTruthy(),await i(n.textContent).toBe(`2 unread`);let r=t.querySelector(`.c-notification-center__trigger`);await i(r).toBeTruthy(),await i(r).toHaveAttribute(`aria-expanded`,`false`),r.click(),await i(r).toHaveAttribute(`aria-expanded`,`true`),r.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await i(r).toHaveAttribute(`aria-expanded`,`false`)}},c={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`1rem`;let t=document.createElement(`contour-alert`);t.id=`escalation-alert`,t.setAttribute(`variant`,`warning`),t.setAttribute(`title`,`Retry limit approaching`),t.setAttribute(`body`,`3 of 5 attempts used.`);let n=document.createElement(`contour-meter`);n.id=`escalation-meter`,n.setAttribute(`value`,`60`),n.setAttribute(`label`,`Retry budget`);let r=document.createElement(`contour-timeline`);r.id=`escalation-log`,r.setAttribute(`items`,JSON.stringify([{title:`Attempt 1 failed`,text:`09:41`}]));let i=document.createElement(`button`);i.className=`c-button c-button--primary`,i.id=`escalation-retry`,i.type=`button`,i.textContent=`Retry now`;let a=3;return i.addEventListener(`click`,()=>{a+=1,n.setAttribute(`value`,String(Math.min(100,a*20)));let e=JSON.parse(r.getAttribute(`items`)||`[]`);e.push({title:`Attempt ${a} failed`,text:`now`}),r.setAttribute(`items`,JSON.stringify(e)),a>=5&&(t.setAttribute(`variant`,`danger`),t.setAttribute(`title`,`Escalated`),t.setAttribute(`body`,`Retry limit reached; a human is required.`),i.disabled=!0)}),e.append(t,n,i,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#escalation-alert`),n=e.querySelector(`#escalation-meter`),r=e.querySelector(`#escalation-retry`),a=e.querySelector(`#escalation-log`);await i(t).toHaveAttribute(`variant`,`warning`),await i(n).toHaveAttribute(`value`,`60`),r.click(),await i(n).toHaveAttribute(`value`,`80`),await i(a.querySelectorAll(`[role='listitem'], .c-timeline__item`).length).toBe(2),r.click(),await i(t).toHaveAttribute(`variant`,`danger`),await i(r).toBeDisabled()}},l=[`AcknowledgeAndToast`,`NotificationCentreTriages`,`EscalationWithRetry`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}}})))()}u();export{o as AcknowledgeAndToast,c as EscalationWithRetry,s as NotificationCentreTriages,l as __namedExportsOrder,a as default};