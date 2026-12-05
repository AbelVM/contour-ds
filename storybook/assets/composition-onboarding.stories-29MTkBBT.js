import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-Dqvl6AO1.js";import{t as i}from"./forms-BS0EpAv5.js";import{t as a}from"./navigation-BBRsPAMx.js";var o,s,c,l,u;function d(){return(d=e((()=>{n(),i(),a(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/Onboarding`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`First-run setup: a wizard whose steps are gated by the step before them.

A stepper on its own shows progress; it does not enforce it. The composition
is the rule that a step cannot be left until its fields validate, and that
the Back button does not undo work already done. Both are asserted.`}}}},c={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.style.maxInlineSize=`34rem`;let t=document.createElement(`contour-stepper`);t.id=`wiz-stepper`,t.setAttribute(`steps`,JSON.stringify([{title:`Account`},{title:`Workspace`},{title:`Review`}]));let n=document.createElement(`div`);n.id=`wiz-panels`,n.innerHTML=`
      <section class="c-panel" data-step="0">
        <label class="c-label" for="wiz-name">Full name</label>
        <input class="c-input" id="wiz-name" autocomplete="name" />
        <p class="c-field__error" id="wiz-name-err" hidden>Tell us your name.</p>
      </section>
      <section class="c-panel" data-step="1" hidden>
        <label class="c-label" for="wiz-workspace">Workspace name</label>
        <input class="c-input" id="wiz-workspace" />
        <p class="c-field__error" id="wiz-workspace-err" hidden>A workspace needs a name.</p>
      </section>
      <section class="c-panel" data-step="2" hidden>
        <p id="wiz-summary">Nothing to review yet.</p>
      </section>
    `;let r=document.createElement(`p`);r.id=`wiz-status`,r.setAttribute(`role`,`status`),r.textContent=`Step 1 of 3`;let i=document.createElement(`button`);i.className=`c-button c-button--secondary`,i.id=`wiz-back`,i.type=`button`,i.textContent=`Back`,i.disabled=!0;let a=document.createElement(`button`);a.className=`c-button c-button--primary`,a.id=`wiz-next`,a.type=`button`,a.textContent=`Continue`;let o=document.createElement(`div`);o.style.cssText=`display:flex;gap:0.5rem`,o.append(i,a);let s={step:0,name:``,workspace:``},c=[`Account`,`Workspace`,`Review`],l=e=>{if(s.step=e,[...n.querySelectorAll(`[data-step]`)].forEach(t=>{t.hidden=Number(t.dataset.step)!==e}),i.disabled=e===0,a.textContent=e===2?`Finish`:`Continue`,r.textContent=`Step ${e+1} of 3 — ${c[e]}`,e===2){let e=n.querySelector(`#wiz-summary`);e.textContent=`${s.name} · ${s.workspace}`}},u=e=>{let t=n.querySelector(`#wiz-name`),r=n.querySelector(`#wiz-name-err`),i=n.querySelector(`#wiz-workspace`),a=n.querySelector(`#wiz-workspace-err`);if(e===0){s.name=t.value.trim();let e=s.name.length>0;return r.hidden=e,t.setAttribute(`aria-invalid`,String(!e)),e}if(e===1){s.workspace=i.value.trim();let e=s.workspace.length>0;return a.hidden=e,i.setAttribute(`aria-invalid`,String(!e)),e}return!0};return a.addEventListener(`click`,()=>{u(s.step)&&(s.step===2?(r.textContent=`Setup complete`,a.disabled=!0):l(s.step+1))}),i.addEventListener(`click`,()=>{s.step>0&&l(s.step-1)}),e.append(t,n,o,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#wiz-next`),n=e.querySelector(`#wiz-back`),r=e.querySelector(`#wiz-status`),i=e.querySelector(`#wiz-name`),a=e.querySelector(`#wiz-name-err`),s=e.querySelector(`#wiz-workspace`);await o(e.querySelector(`contour-stepper`)).toBeTruthy(),await o(n).toBeDisabled(),await o(r.textContent).toContain(`Step 1 of 3`),t.click(),await o(r.textContent).toContain(`Step 1 of 3`),await o(a.hidden).toBe(!1),await o(i).toHaveAttribute(`aria-invalid`,`true`),i.value=`Ada Lovelace`,t.click(),await o(r.textContent).toContain(`Step 2 of 3`),await o(n).toBeEnabled(),n.click(),await o(r.textContent).toContain(`Step 1 of 3`),await o(i.value).toBe(`Ada Lovelace`),t.click(),await o(r.textContent).toContain(`Step 2 of 3`),s.value=`Analytical Engines`,t.click(),await o(r.textContent).toContain(`Step 3 of 3`),await o(e.querySelector(`#wiz-summary`).textContent).toContain(`Ada Lovelace`)}},l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.style.maxInlineSize=`30rem`;let t=document.createElement(`contour-progress`);t.id=`wiz-progress`,t.setAttribute(`value`,`0`),t.setAttribute(`label`,`Setup progress`);let n=document.createElement(`contour-meter`);n.id=`wiz-meter`,n.setAttribute(`value`,`0`),n.setAttribute(`label`,`Steps completed`);let r=document.createElement(`p`);r.id=`wiz-progress-status`,r.setAttribute(`role`,`status`),r.textContent=`0 of 3 complete`;let i=[`Install the package`,`Import the stylesheet`,`Register an element`],a=0,o=()=>{a=Math.min(i.length,a+1),t.setAttribute(`value`,String(Math.round(a/i.length*100))),n.setAttribute(`value`,String(a)),r.textContent=`${a} of ${i.length} complete`},s=document.createElement(`button`);return s.className=`c-button c-button--primary`,s.id=`wiz-advance`,s.type=`button`,s.textContent=`Complete a step`,s.addEventListener(`click`,()=>{o(),a===i.length&&(s.disabled=!0)}),e.append(t,n,s,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#wiz-progress`),n=e.querySelector(`#wiz-meter`),r=e.querySelector(`#wiz-progress-status`),i=e.querySelector(`#wiz-advance`);await o(t).toHaveAttribute(`value`,`0`),await o(r.textContent).toBe(`0 of 3 complete`),i.click(),await o(t).toHaveAttribute(`value`,`33`),await o(n).toHaveAttribute(`value`,`1`),await o(r.textContent).toBe(`1 of 3 complete`),i.click(),i.click(),await o(t).toHaveAttribute(`value`,`100`),await o(r.textContent).toBe(`3 of 3 complete`),await o(i).toBeDisabled()}},u=[`GatedWizard`,`WizardWithProgressPersistence`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "34rem";

    const stepper = document.createElement("contour-stepper");
    stepper.id = "wiz-stepper";
    stepper.setAttribute("steps", JSON.stringify([{ title: "Account" }, { title: "Workspace" }, { title: "Review" }]));

    // Three panels, one per step. Only the active one is shown.
    const panels = document.createElement("div");
    panels.id = "wiz-panels";
    panels.innerHTML = \`
      <section class="c-panel" data-step="0">
        <label class="c-label" for="wiz-name">Full name</label>
        <input class="c-input" id="wiz-name" autocomplete="name" />
        <p class="c-field__error" id="wiz-name-err" hidden>Tell us your name.</p>
      </section>
      <section class="c-panel" data-step="1" hidden>
        <label class="c-label" for="wiz-workspace">Workspace name</label>
        <input class="c-input" id="wiz-workspace" />
        <p class="c-field__error" id="wiz-workspace-err" hidden>A workspace needs a name.</p>
      </section>
      <section class="c-panel" data-step="2" hidden>
        <p id="wiz-summary">Nothing to review yet.</p>
      </section>
    \`;

    const status = document.createElement("p");
    status.id = "wiz-status";
    status.setAttribute("role", "status");
    status.textContent = "Step 1 of 3";

    const back = document.createElement("button");
    back.className = "c-button c-button--secondary";
    back.id = "wiz-back";
    back.type = "button";
    back.textContent = "Back";
    back.disabled = true;

    const next = document.createElement("button");
    next.className = "c-button c-button--primary";
    next.id = "wiz-next";
    next.type = "button";
    next.textContent = "Continue";

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;gap:0.5rem";
    actions.append(back, next);

    const state = { step: 0, name: "", workspace: "" };
    const names = ["Account", "Workspace", "Review"];

    const show = (step) => {
      state.step = step;
      [...panels.querySelectorAll("[data-step]")].forEach((p) => {
        p.hidden = Number(p.dataset.step) !== step;
      });
      back.disabled = step === 0;
      next.textContent = step === 2 ? "Finish" : "Continue";
      status.textContent = \`Step \${step + 1} of 3 — \${names[step]}\`;
      if (step === 2) {
        const summary = panels.querySelector("#wiz-summary");
        summary.textContent = \`\${state.name} · \${state.workspace}\`;
      }
    };

    const validate = (step) => {
      const name = panels.querySelector("#wiz-name");
      const nameErr = panels.querySelector("#wiz-name-err");
      const ws = panels.querySelector("#wiz-workspace");
      const wsErr = panels.querySelector("#wiz-workspace-err");
      if (step === 0) {
        state.name = name.value.trim();
        const ok = state.name.length > 0;
        nameErr.hidden = ok;
        name.setAttribute("aria-invalid", String(!ok));
        return ok;
      }
      if (step === 1) {
        state.workspace = ws.value.trim();
        const ok = state.workspace.length > 0;
        wsErr.hidden = ok;
        ws.setAttribute("aria-invalid", String(!ok));
        return ok;
      }
      return true;
    };

    next.addEventListener("click", () => {
      if (!validate(state.step)) return;
      if (state.step === 2) {
        status.textContent = "Setup complete";
        next.disabled = true;
        return;
      }
      show(state.step + 1);
    });
    back.addEventListener("click", () => {
      if (state.step > 0) show(state.step - 1);
    });

    wrap.append(stepper, panels, actions, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const next = canvasElement.querySelector("#wiz-next");
    const back = canvasElement.querySelector("#wiz-back");
    const status = canvasElement.querySelector("#wiz-status");
    const name = canvasElement.querySelector("#wiz-name");
    const nameErr = canvasElement.querySelector("#wiz-name-err");
    const ws = canvasElement.querySelector("#wiz-workspace");

    await expect(canvasElement.querySelector("contour-stepper")).toBeTruthy();
    await expect(back).toBeDisabled();
    await expect(status.textContent).toContain("Step 1 of 3");

    // Continue with an empty name must not advance: the gate is the point.
    next.click();
    await expect(status.textContent).toContain("Step 1 of 3");
    await expect(nameErr.hidden).toBe(false);
    await expect(name).toHaveAttribute("aria-invalid", "true");

    name.value = "Ada Lovelace";
    next.click();
    await expect(status.textContent).toContain("Step 2 of 3");
    await expect(back).toBeEnabled();

    // Back must not lose the first answer.
    back.click();
    await expect(status.textContent).toContain("Step 1 of 3");
    await expect(name.value).toBe("Ada Lovelace");

    next.click();
    await expect(status.textContent).toContain("Step 2 of 3");
    ws.value = "Analytical Engines";
    next.click();
    await expect(status.textContent).toContain("Step 3 of 3");
    await expect(canvasElement.querySelector("#wiz-summary").textContent).toContain("Ada Lovelace");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "30rem";

    const progress = document.createElement("contour-progress");
    progress.id = "wiz-progress";
    progress.setAttribute("value", "0");
    progress.setAttribute("label", "Setup progress");

    const meter = document.createElement("contour-meter");
    meter.id = "wiz-meter";
    meter.setAttribute("value", "0");
    meter.setAttribute("label", "Steps completed");

    const status = document.createElement("p");
    status.id = "wiz-progress-status";
    status.setAttribute("role", "status");
    status.textContent = "0 of 3 complete";

    const steps = ["Install the package", "Import the stylesheet", "Register an element"];
    let done = 0;

    const advance = () => {
      done = Math.min(steps.length, done + 1);
      progress.setAttribute("value", String(Math.round((done / steps.length) * 100)));
      meter.setAttribute("value", String(done));
      status.textContent = \`\${done} of \${steps.length} complete\`;
    };

    const button = document.createElement("button");
    button.className = "c-button c-button--primary";
    button.id = "wiz-advance";
    button.type = "button";
    button.textContent = "Complete a step";
    button.addEventListener("click", () => {
      advance();
      if (done === steps.length) button.disabled = true;
    });

    wrap.append(progress, meter, button, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const progress = canvasElement.querySelector("#wiz-progress");
    const meter = canvasElement.querySelector("#wiz-meter");
    const status = canvasElement.querySelector("#wiz-progress-status");
    const button = canvasElement.querySelector("#wiz-advance");

    await expect(progress).toHaveAttribute("value", "0");
    await expect(status.textContent).toBe("0 of 3 complete");

    button.click();
    await expect(progress).toHaveAttribute("value", "33");
    await expect(meter).toHaveAttribute("value", "1");
    await expect(status.textContent).toBe("1 of 3 complete");

    button.click();
    button.click();
    await expect(progress).toHaveAttribute("value", "100");
    await expect(status.textContent).toBe("3 of 3 complete");
    await expect(button).toBeDisabled();
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{c as GatedWizard,l as WizardWithProgressPersistence,u as __namedExportsOrder,s as default};