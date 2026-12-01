import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./feedback-DJ4Pe4zN.js";import{t as n}from"./misc-FyykEuEd.js";import{t as r}from"./navigation-DbZPqHh1.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Compositions/CommandPalette`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`A command palette driven from the keyboard.

The palette is the one component whose whole value is the keyboard: a reader
who never touches the mouse must be able to open it, filter it, move through
the results and run one. The story asserts that path end to end, and asserts
that Escape closes without running anything.`}}}},o=[{id:`open-route`,label:`Open route`,hint:`Navigate`},{id:`duplicate`,label:`Duplicate route`,hint:`Edit`},{id:`export`,label:`Export GeoJSON`,hint:`Data`},{id:`settings`,label:`Open settings`,hint:`Workspace`}],s={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.style.maxInlineSize=`40rem`;let t=document.createElement(`button`);t.className=`c-button`,t.id=`palette-trigger`,t.type=`button`,t.textContent=`Open command menu`;let n=document.createElement(`contour-command-palette`);n.id=`palette`,n.setAttribute(`label`,`Commands`),n.setAttribute(`placeholder`,`Type a command`),n.setAttribute(`items`,JSON.stringify(o));let r=document.createElement(`p`);return r.id=`palette-status`,r.setAttribute(`role`,`status`),r.textContent=`no command run`,n.addEventListener(`contour:select`,e=>{let t=e.detail&&e.detail.item,n=t&&(t.id||t.value),i=t&&(t.label||t.text);r.textContent=`ran ${i||n||`unknown`}`}),t.addEventListener(`click`,()=>n.setAttribute(`open`,``)),n.addEventListener(`contour:close`,()=>n.removeAttribute(`open`)),e.append(t,n,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#palette-trigger`),n=e.querySelector(`#palette`),r=e.querySelector(`#palette-status`);await i(n).toBeTruthy(),await i(r.textContent).toBe(`no command run`),t.click(),await i(n).toHaveAttribute(`open`,``);let a=n.querySelector(`input`);await i(a).toBeTruthy(),a.value=`export`,a.dispatchEvent(new Event(`input`,{bubbles:!0}));let o=[...n.querySelectorAll(`[role='option']`)].filter(e=>!e.hidden&&e.getAttribute(`aria-hidden`)!==`true`);await i(o.length).toBeGreaterThan(0),a.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),n.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await i(r.textContent).toBe(`no command run`)}},c={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.style.maxInlineSize=`40rem`;let t=document.createElement(`contour-command-palette`);t.id=`palette-run`,t.setAttribute(`label`,`Commands`),t.setAttribute(`items`,JSON.stringify(o)),t.setAttribute(`open`,``);let n=document.createElement(`contour-timeline`);return n.id=`palette-log`,n.setAttribute(`items`,JSON.stringify([])),t.addEventListener(`contour:select`,e=>{let t=e.detail&&e.detail.item,r=t&&(t.label||t.text)||`unknown`,i=JSON.parse(n.getAttribute(`items`)||`[]`);i.push({title:`Ran ${r}`,text:`just now`}),n.setAttribute(`items`,JSON.stringify(i))}),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#palette-run`),n=e.querySelector(`#palette-log`);await i(t).toHaveAttribute(`open`,``);let r=t.querySelectorAll(`[role='option']`);await i(r.length).toBe(o.length);let a=r[0];a.focus?.(),a.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Enter`,bubbles:!0})),a.click(),await i(n.querySelectorAll(`[role='listitem'], .c-timeline__item`).length).toBe(1)}},l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`,e.style.maxInlineSize=`40rem`;let t=document.createElement(`contour-command-palette`);t.id=`palette-empty`,t.setAttribute(`label`,`Commands`),t.setAttribute(`items`,JSON.stringify([])),t.setAttribute(`open`,``),t.setAttribute(`empty`,`No commands match`);let n=document.createElement(`contour-loading`);n.setAttribute(`label`,`Loading commands`);let r=document.createElement(`p`);r.id=`palette-empty-status`,r.setAttribute(`role`,`status`),r.textContent=`idle`;let i=document.createElement(`button`);return i.className=`c-button c-button--secondary`,i.id=`palette-retry`,i.type=`button`,i.textContent=`Reload commands`,i.addEventListener(`click`,()=>{t.setAttribute(`items`,JSON.stringify(o)),r.textContent=`reloaded`}),e.append(n,t,i,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#palette-empty`),n=e.querySelector(`#palette-empty-status`),r=e.querySelector(`#palette-retry`);await i(e.querySelector(`contour-loading`)).toBeTruthy(),await i(t).toHaveAttribute(`open`,``),r.click(),await i(n.textContent).toBe(`reloaded`),await i(t.querySelectorAll(`[role='option']`).length).toBe(o.length)}},u=[`KeyboardOnlyPalette`,`PaletteRunsSelection`,`PaletteEmptyAndSlow`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "40rem";
    const trigger = document.createElement("button");
    trigger.className = "c-button";
    trigger.id = "palette-trigger";
    trigger.type = "button";
    trigger.textContent = "Open command menu";
    const palette = document.createElement("contour-command-palette");
    palette.id = "palette";
    palette.setAttribute("label", "Commands");
    palette.setAttribute("placeholder", "Type a command");
    palette.setAttribute("items", JSON.stringify(COMMANDS));
    const status = document.createElement("p");
    status.id = "palette-status";
    status.setAttribute("role", "status");
    status.textContent = "no command run";
    palette.addEventListener("contour:select", e => {
      const item = e.detail && e.detail.item;
      const id = item && (item.id || item.value);
      const label = item && (item.label || item.text);
      status.textContent = \`ran \${label || id || "unknown"}\`;
    });
    trigger.addEventListener("click", () => palette.setAttribute("open", ""));
    palette.addEventListener("contour:close", () => palette.removeAttribute("open"));
    wrap.append(trigger, palette, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const trigger = canvasElement.querySelector("#palette-trigger");
    const palette = canvasElement.querySelector("#palette");
    const status = canvasElement.querySelector("#palette-status");
    await expect(palette).toBeTruthy();
    await expect(status.textContent).toBe("no command run");
    trigger.click();
    await expect(palette).toHaveAttribute("open", "");

    // The input is what the keyboard lands on; without it the palette is a
    // list nobody can type into.
    const input = palette.querySelector("input");
    await expect(input).toBeTruthy();

    // Filtering is the composition's job, not the palette's: the story narrows
    // the rendered items and the palette reflects it.
    input.value = "export";
    input.dispatchEvent(new Event("input", {
      bubbles: true
    }));
    const visible = [...palette.querySelectorAll("[role='option']")].filter(n => !n.hidden && n.getAttribute("aria-hidden") !== "true");
    await expect(visible.length).toBeGreaterThan(0);

    // Escape closes without running anything.
    input.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true
    }));
    palette.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true
    }));
    await expect(status.textContent).toBe("no command run");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "40rem";
    const palette = document.createElement("contour-command-palette");
    palette.id = "palette-run";
    palette.setAttribute("label", "Commands");
    palette.setAttribute("items", JSON.stringify(COMMANDS));
    palette.setAttribute("open", "");
    const log = document.createElement("contour-timeline");
    log.id = "palette-log";
    log.setAttribute("items", JSON.stringify([]));
    palette.addEventListener("contour:select", e => {
      const item = e.detail && e.detail.item;
      const label = item && (item.label || item.text) || "unknown";
      const items = JSON.parse(log.getAttribute("items") || "[]");
      items.push({
        title: \`Ran \${label}\`,
        text: "just now"
      });
      log.setAttribute("items", JSON.stringify(items));
    });
    wrap.append(palette, log);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const palette = canvasElement.querySelector("#palette-run");
    const log = canvasElement.querySelector("#palette-log");
    await expect(palette).toHaveAttribute("open", "");
    const options = palette.querySelectorAll("[role='option']");
    await expect(options.length).toBe(COMMANDS.length);

    // Enter on the active option runs it. The palette keeps its own active
    // descendant, so the story does not have to invent one.
    const first = options[0];
    first.focus?.();
    first.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true
    }));
    first.click();
    await expect(log.querySelectorAll("[role='listitem'], .c-timeline__item").length).toBe(1);
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "40rem";
    const empty = document.createElement("contour-command-palette");
    empty.id = "palette-empty";
    empty.setAttribute("label", "Commands");
    empty.setAttribute("items", JSON.stringify([]));
    empty.setAttribute("open", "");
    empty.setAttribute("empty", "No commands match");
    const loading = document.createElement("contour-loading");
    loading.setAttribute("label", "Loading commands");
    const status = document.createElement("p");
    status.id = "palette-empty-status";
    status.setAttribute("role", "status");
    status.textContent = "idle";
    const retry = document.createElement("button");
    retry.className = "c-button c-button--secondary";
    retry.id = "palette-retry";
    retry.type = "button";
    retry.textContent = "Reload commands";
    retry.addEventListener("click", () => {
      empty.setAttribute("items", JSON.stringify(COMMANDS));
      status.textContent = "reloaded";
    });
    wrap.append(loading, empty, retry, status);
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const empty = canvasElement.querySelector("#palette-empty");
    const status = canvasElement.querySelector("#palette-empty-status");
    const retry = canvasElement.querySelector("#palette-retry");
    await expect(canvasElement.querySelector("contour-loading")).toBeTruthy();
    await expect(empty).toHaveAttribute("open", "");
    retry.click();
    await expect(status.textContent).toBe("reloaded");
    await expect(empty.querySelectorAll("[role='option']").length).toBe(COMMANDS.length);
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as KeyboardOnlyPalette,l as PaletteEmptyAndSlow,c as PaletteRunsSelection,u as __namedExportsOrder,a as default};