import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-BF3dIDHO.js";function i(){let e=0,t=new Set,n=()=>{for(let n of t)n(e>0,e<c.length-1)};return{get state(){return c[e]},canUndo:()=>e>0,canRedo:()=>e<c.length-1,undo:()=>{e>0&&(e--,n())},redo:()=>{e<c.length-1&&(e++,n())},subscribe:e=>(t.add(e),()=>t.delete(e)),_goTo:t=>{e=Math.max(0,Math.min(t,c.length-1)),n()}}}function a(){return new Promise((e,t)=>{if(window.Contour&&window.Contour.__loaded)return e();let n=document.createElement(`script`);n.src=`../src/js/ds.js`,n.onload=e,n.onerror=t,document.head.appendChild(n)})}var o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/UndoChrome`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Undo/Redo chrome composition (R37-075).

Contour owns the chrome only: buttons + keyboard shortcuts + disabled states
bound to a host-provided history object. The engine (stack, filters, etc.)
lives in the consumer (@libreship/core). This story fakes that engine with
a tiny in-memory stack of filter states.`}}}},c=[{name:`All`,filter:{}},{name:`Active`,filter:{status:`active`}},{name:`Pending`,filter:{status:`pending`}},{name:`Archived`,filter:{status:`archived`}}],l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.style.maxInlineSize=`40rem`,a();let t=i(),n=document.createElement(`div`);n.style.display=`flex`,n.style.gap=`var(--space-sm)`,n.style.alignItems=`center`,n.style.flexWrap=`wrap`;let r=document.createElement(`button`);r.className=`c-btn c-btn--ghost`,r.type=`button`,r.setAttribute(`data-undo`,``),r.innerHTML=`<svg aria-hidden="true"><use href="#i-chevron-left"/></svg> Undo`;let o=document.createElement(`button`);o.className=`c-btn c-btn--ghost`,o.type=`button`,o.setAttribute(`data-redo`,``),o.innerHTML=`<svg aria-hidden="true"><use href="#i-chevron-right"/></svg> Redo`,n.append(r,o);let s=document.createElement(`input`);s.type=`text`,s.placeholder=`Type here — Ctrl+Z must not trigger undo`,s.style.width=`100%`,s.style.maxInlineSize=`30rem`;let l=document.createElement(`div`);if(l.id=`undo-readout`,l.setAttribute(`role`,`status`),l.style.fontFamily=`var(--font-mono)`,l.style.fontSize=`var(--text-sm)`,l.style.color=`var(--color-text-muted)`,l.textContent=`State: ${t.state.name} (index 0)`,t.subscribe((e,n)=>{l.textContent=`State: ${t.state.name} (index ${c.indexOf(t.state)})`,r.disabled=!e,r.setAttribute(`aria-disabled`,String(!e)),o.disabled=!n,o.setAttribute(`aria-disabled`,String(!n))}),window.ContourUndoChrome)window.ContourUndoChrome.bind(t);else{let e=setInterval(()=>{window.ContourUndoChrome&&(window.ContourUndoChrome.bind(t),clearInterval(e))},50)}return r.__history=t,e.append(n,s,l),e},play:async({canvasElement:e})=>{await a();let t=e.querySelector(`[data-undo]`);window.ContourUndoChrome&&t&&t.__history&&window.ContourUndoChrome.bind(t.__history);let n=e.querySelector(`[data-undo]`),r=e.querySelector(`[data-redo]`),i=e.querySelector(`input`),s=e.querySelector(`#undo-readout`);await o(n).toBeTruthy(),await o(r).toBeTruthy(),await o(i).toBeTruthy(),await o(s).toBeTruthy(),await o(n.disabled).toBe(!0),await o(n.getAttribute(`aria-disabled`)).toBe(`true`),await o(r.disabled).toBe(!1),await o(r.getAttribute(`aria-disabled`)).toBe(`false`),await o(s.textContent).toContain(`State: All (index 0)`),r.click(),await o(s.textContent).toContain(`State: Active (index 1)`),await o(n.disabled).toBe(!1),r.click(),await o(s.textContent).toContain(`State: Pending (index 2)`),r.click(),await o(s.textContent).toContain(`State: Archived (index 3)`),await o(r.disabled).toBe(!0),await o(r.getAttribute(`aria-disabled`)).toBe(`true`),n.click(),await o(s.textContent).toContain(`State: Pending (index 2)`),await o(r.disabled).toBe(!1),n.click(),await o(s.textContent).toContain(`State: Active (index 1)`),n.click(),await o(s.textContent).toContain(`State: All (index 0)`),await o(n.disabled).toBe(!0),r.click(),await o(s.textContent).toContain(`State: Active (index 1)`),i.focus(),document.body.focus(),n.focus();let c=new KeyboardEvent(`keydown`,{key:`z`,ctrlKey:!0,metaKey:!1,bubbles:!0,cancelable:!0});document.dispatchEvent(c),await o(s.textContent).toContain(`State: All (index 0)`);let l=new KeyboardEvent(`keydown`,{key:`Z`,ctrlKey:!0,shiftKey:!0,metaKey:!1,bubbles:!0,cancelable:!0});document.dispatchEvent(l),await o(s.textContent).toContain(`State: Active (index 1)`);let u=new KeyboardEvent(`keydown`,{key:`y`,ctrlKey:!0,metaKey:!1,bubbles:!0,cancelable:!0});document.dispatchEvent(u),await o(s.textContent).toContain(`State: Pending (index 2)`),i.focus(),i.value=`typing`;let d=new KeyboardEvent(`keydown`,{key:`z`,ctrlKey:!0,metaKey:!1,bubbles:!0,cancelable:!0});i.dispatchEvent(d),await o(s.textContent).toContain(`State: Pending (index 2)`);let f=document.createElement(`div`);f.contentEditable=`true`,f.textContent=`edit me`,e.appendChild(f),f.focus();let p=new KeyboardEvent(`keydown`,{key:`z`,ctrlKey:!0,metaKey:!1,bubbles:!0,cancelable:!0});f.dispatchEvent(p),await o(s.textContent).toContain(`State: Pending (index 2)`),f.remove()}},u={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`,a();let t=i(),n=i();n._goTo(2);let r=document.createElement(`div`);r.style.display=`flex`,r.style.gap=`var(--space-sm)`;let o=document.createElement(`button`);o.className=`c-btn c-btn--ghost`,o.type=`button`,o.setAttribute(`data-undo`,``),o.innerHTML=`<svg aria-hidden="true"><use href="#i-chevron-left"/></svg> Undo`;let s=document.createElement(`button`);s.className=`c-btn c-btn--ghost`,s.type=`button`,s.setAttribute(`data-redo`,``),s.innerHTML=`<svg aria-hidden="true"><use href="#i-chevron-right"/></svg> Redo`,r.append(o,s);let l=document.createElement(`div`);l.id=`rebind-readout`,l.setAttribute(`role`,`status`),l.style.fontFamily=`var(--font-mono)`,l.style.fontSize=`var(--text-sm)`,l.style.color=`var(--color-text-muted)`;let u=e=>{l.textContent=`State: ${e.state.name} (index ${c.indexOf(e.state)})`},d=t;t.subscribe((e,n)=>{d===t&&(u(t),o.disabled=!e,s.disabled=!n)}),n.subscribe((e,t)=>{d===n&&(u(n),o.disabled=!e,s.disabled=!t)}),u(t);let f=document.createElement(`button`);return f.className=`c-btn c-btn--secondary`,f.type=`button`,f.textContent=`Rebind to history2 (starts at Pending)`,f.addEventListener(`click`,()=>{d=n,window.ContourUndoChrome&&window.ContourUndoChrome.bind(n)}),o.__history1=t,e.append(r,l,f),e},play:async({canvasElement:e})=>{await a();let t=e.querySelector(`[data-undo]`);window.ContourUndoChrome&&t&&t.__history1&&window.ContourUndoChrome.bind(t.__history1);let n=e.querySelector(`[data-undo]`),r=e.querySelector(`[data-redo]`),i=e.querySelector(`#rebind-readout`),s=e.querySelector(`button.c-btn--secondary`);await o(n).toBeTruthy(),await o(r).toBeTruthy(),await o(i).toBeTruthy(),await o(s).toBeTruthy(),await o(i.textContent).toContain(`State: All (index 0)`),await o(n.disabled).toBe(!0),await o(r.disabled).toBe(!1),r.click(),r.click(),await o(i.textContent).toContain(`State: Pending (index 2)`),s.click(),await o(i.textContent).toContain(`State: Pending (index 2)`),n.click(),await o(i.textContent).toContain(`State: Active (index 1)`),document.body.focus();let c=new KeyboardEvent(`keydown`,{key:`z`,ctrlKey:!0,bubbles:!0,cancelable:!0});document.dispatchEvent(c),await o(i.textContent).toContain(`State: All (index 0)`),await o(r.disabled).toBe(!1)}},d=[`UndoRedoButtonsAndKeyboard`,`ContourUndoChromeRebind`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "40rem";

    // Load ds.js behaviour (undo/redo chrome + isTyping guard)
    loadDsJs();

    const history = createFakeHistory();

    const toolbar = document.createElement("div");
    toolbar.style.display = "flex";
    toolbar.style.gap = "var(--space-sm)";
    toolbar.style.alignItems = "center";
    toolbar.style.flexWrap = "wrap";

    const undoBtn = document.createElement("button");
    undoBtn.className = "c-btn c-btn--ghost";
    undoBtn.type = "button";
    undoBtn.setAttribute("data-undo", "");
    undoBtn.innerHTML = \`<svg aria-hidden="true"><use href="#i-chevron-left"/></svg> Undo\`;

    const redoBtn = document.createElement("button");
    redoBtn.className = "c-btn c-btn--ghost";
    redoBtn.type = "button";
    redoBtn.setAttribute("data-redo", "");
    redoBtn.innerHTML = \`<svg aria-hidden="true"><use href="#i-chevron-right"/></svg> Redo\`;

    toolbar.append(undoBtn, redoBtn);

    // Editable field for the guard test
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Type here — Ctrl+Z must not trigger undo";
    input.style.width = "100%";
    input.style.maxInlineSize = "30rem";

    // Readout showing current state
    const readout = document.createElement("div");
    readout.id = "undo-readout";
    readout.setAttribute("role", "status");
    readout.style.fontFamily = "var(--font-mono)";
    readout.style.fontSize = "var(--text-sm)";
    readout.style.color = "var(--color-text-muted)";
    readout.textContent = \`State: \${history.state.name} (index 0)\`;

    // Subscribe to update readout and button states
    history.subscribe((canUndo, canRedo) => {
      readout.textContent = \`State: \${history.state.name} (index \${FILTER_STATES.indexOf(history.state)})\`;
      undoBtn.disabled = !canUndo;
      undoBtn.setAttribute("aria-disabled", String(!canUndo));
      redoBtn.disabled = !canRedo;
      redoBtn.setAttribute("aria-disabled", String(!canRedo));
    });

    // Buttons are wired exclusively by ContourUndoChrome.bind (below) —
    // direct listeners here would double-advance the history per click.

    // Expose to ContourUndoChrome so keyboard shortcuts work
    if (window.ContourUndoChrome) {
      window.ContourUndoChrome.bind(history);
    } else {
      // If ds.js hasn't loaded yet, wait for it
      const check = setInterval(() => {
        if (window.ContourUndoChrome) {
          window.ContourUndoChrome.bind(history);
          clearInterval(check);
        }
      }, 50);
    }

    undoBtn.__history = history;
    wrap.append(toolbar, input, readout);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await loadDsJs();
    // Bind after ds.js loads so disabled state syncs before assertions
    // (render's interval bind races play; bind is idempotent).
    const earlyBtn = canvasElement.querySelector("[data-undo]");
    if (window.ContourUndoChrome && earlyBtn && earlyBtn.__history) window.ContourUndoChrome.bind(earlyBtn.__history);
    const undoBtn = canvasElement.querySelector("[data-undo]");
    const redoBtn = canvasElement.querySelector("[data-redo]");
    const input = canvasElement.querySelector("input");
    const readout = canvasElement.querySelector("#undo-readout");

    await expect(undoBtn).toBeTruthy();
    await expect(redoBtn).toBeTruthy();
    await expect(input).toBeTruthy();
    await expect(readout).toBeTruthy();

    // Initial state: at index 0, undo disabled, redo enabled
    await expect(undoBtn.disabled).toBe(true);
    await expect(undoBtn.getAttribute("aria-disabled")).toBe("true");
    await expect(redoBtn.disabled).toBe(false);
    await expect(redoBtn.getAttribute("aria-disabled")).toBe("false");
    await expect(readout.textContent).toContain("State: All (index 0)");

    // Click redo three times to advance
    redoBtn.click();
    await expect(readout.textContent).toContain("State: Active (index 1)");
    await expect(undoBtn.disabled).toBe(false);

    redoBtn.click();
    await expect(readout.textContent).toContain("State: Pending (index 2)");

    redoBtn.click();
    await expect(readout.textContent).toContain("State: Archived (index 3)");
    await expect(redoBtn.disabled).toBe(true);
    await expect(redoBtn.getAttribute("aria-disabled")).toBe("true");

    // Click undo → state reverts + redo enabled
    undoBtn.click();
    await expect(readout.textContent).toContain("State: Pending (index 2)");
    await expect(redoBtn.disabled).toBe(false);

    undoBtn.click();
    await expect(readout.textContent).toContain("State: Active (index 1)");

    undoBtn.click();
    await expect(readout.textContent).toContain("State: All (index 0)");
    await expect(undoBtn.disabled).toBe(true);

    // Ctrl+Z dispatch → undo fires (from index 1)
    redoBtn.click(); // back to index 1
    await expect(readout.textContent).toContain("State: Active (index 1)");

    input.focus(); // ensure focus is somewhere
    document.body.focus(); // blur input so isTyping returns false
    undoBtn.focus(); // focus a button (not typing)

    const ctrlZ = new KeyboardEvent("keydown", {
      key: "z",
      ctrlKey: true,
      metaKey: false,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(ctrlZ);
    await expect(readout.textContent).toContain("State: All (index 0)");

    // Ctrl+Shift+Z dispatch → redo fires
    const ctrlShiftZ = new KeyboardEvent("keydown", {
      key: "Z",
      ctrlKey: true,
      shiftKey: true,
      metaKey: false,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(ctrlShiftZ);
    await expect(readout.textContent).toContain("State: Active (index 1)");

    // Ctrl+Y dispatch → redo fires (alternative)
    const ctrlY = new KeyboardEvent("keydown", {
      key: "y",
      ctrlKey: true,
      metaKey: false,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(ctrlY);
    await expect(readout.textContent).toContain("State: Pending (index 2)");

    // Editable-field guard: dispatch keydown on input → no undo call
    input.focus();
    input.value = "typing";
    const ctrlZOnInput = new KeyboardEvent("keydown", {
      key: "z",
      ctrlKey: true,
      metaKey: false,
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(ctrlZOnInput);
    // State should NOT change (still at index 2)
    await expect(readout.textContent).toContain("State: Pending (index 2)");

    // Also test contentEditable guard
    const editable = document.createElement("div");
    editable.contentEditable = "true";
    editable.textContent = "edit me";
    canvasElement.appendChild(editable);
    editable.focus();
    const ctrlZOnEditable = new KeyboardEvent("keydown", {
      key: "z",
      ctrlKey: true,
      metaKey: false,
      bubbles: true,
      cancelable: true,
    });
    editable.dispatchEvent(ctrlZOnEditable);
    await expect(readout.textContent).toContain("State: Pending (index 2)");
    editable.remove();
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    loadDsJs();

    const history1 = createFakeHistory();
    const history2 = createFakeHistory();
    history2._goTo(2); // start at index 2 (Pending)

    const toolbar = document.createElement("div");
    toolbar.style.display = "flex";
    toolbar.style.gap = "var(--space-sm)";

    const undoBtn = document.createElement("button");
    undoBtn.className = "c-btn c-btn--ghost";
    undoBtn.type = "button";
    undoBtn.setAttribute("data-undo", "");
    undoBtn.innerHTML = \`<svg aria-hidden="true"><use href="#i-chevron-left"/></svg> Undo\`;

    const redoBtn = document.createElement("button");
    redoBtn.className = "c-btn c-btn--ghost";
    redoBtn.type = "button";
    redoBtn.setAttribute("data-redo", "");
    redoBtn.innerHTML = \`<svg aria-hidden="true"><use href="#i-chevron-right"/></svg> Redo\`;

    toolbar.append(undoBtn, redoBtn);

    const readout = document.createElement("div");
    readout.id = "rebind-readout";
    readout.setAttribute("role", "status");
    readout.style.fontFamily = "var(--font-mono)";
    readout.style.fontSize = "var(--text-sm)";
    readout.style.color = "var(--color-text-muted)";

    const syncReadout = (h) => {
      readout.textContent = \`State: \${h.state.name} (index \${FILTER_STATES.indexOf(h.state)})\`;
    };

    let currentHistory = history1;
    history1.subscribe((canUndo, canRedo) => {
      if (currentHistory === history1) {
        syncReadout(history1);
        undoBtn.disabled = !canUndo;
        redoBtn.disabled = !canRedo;
      }
    });
    history2.subscribe((canUndo, canRedo) => {
      if (currentHistory === history2) {
        syncReadout(history2);
        undoBtn.disabled = !canUndo;
        redoBtn.disabled = !canRedo;
      }
    });
    syncReadout(history1);

    const rebindBtn = document.createElement("button");
    rebindBtn.className = "c-btn c-btn--secondary";
    rebindBtn.type = "button";
    rebindBtn.textContent = "Rebind to history2 (starts at Pending)";
    rebindBtn.addEventListener("click", () => {
      currentHistory = history2;
      if (window.ContourUndoChrome) {
        window.ContourUndoChrome.bind(history2);
      }
    });

    undoBtn.__history1 = history1;
    wrap.append(toolbar, readout, rebindBtn);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await loadDsJs();
    const earlyBtn = canvasElement.querySelector("[data-undo]");
    if (window.ContourUndoChrome && earlyBtn && earlyBtn.__history1) window.ContourUndoChrome.bind(earlyBtn.__history1);
    const undoBtn = canvasElement.querySelector("[data-undo]");
    const redoBtn = canvasElement.querySelector("[data-redo]");
    const readout = canvasElement.querySelector("#rebind-readout");
    const rebindBtn = canvasElement.querySelector("button.c-btn--secondary");

    await expect(undoBtn).toBeTruthy();
    await expect(redoBtn).toBeTruthy();
    await expect(readout).toBeTruthy();
    await expect(rebindBtn).toBeTruthy();

    // Initial: history1 at index 0
    await expect(readout.textContent).toContain("State: All (index 0)");
    await expect(undoBtn.disabled).toBe(true);
    await expect(redoBtn.disabled).toBe(false);

    // Click redo twice on history1
    redoBtn.click();
    redoBtn.click();
    await expect(readout.textContent).toContain("State: Pending (index 2)");

    // Rebind to history2 (already at index 2)
    rebindBtn.click();
    await expect(readout.textContent).toContain("State: Pending (index 2)");

    // Undo on history2 should work independently
    undoBtn.click();
    await expect(readout.textContent).toContain("State: Active (index 1)");

    // Keyboard shortcuts should now target history2
    document.body.focus();
    const ctrlZ = new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true });
    document.dispatchEvent(ctrlZ);
    await expect(readout.textContent).toContain("State: All (index 0)");

    // history1 should be untouched (still at index 2)
    // (we can't directly observe it here, but the fact that redo is enabled
    // on history2 after two undos confirms independent state)
    await expect(redoBtn.disabled).toBe(false);
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{u as ContourUndoChromeRebind,l as UndoRedoButtonsAndKeyboard,d as __namedExportsOrder,s as default};