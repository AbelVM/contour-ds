import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-D4bD7nSH.js";import{t as i}from"./navigation-tree-B9DnXgzk.js";var a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),i(),t(),{expect:a,userEvent:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Data/Filter`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`},docs:{description:{component:"Filter pill + filter bar — the stable filter identity a map, chart and table\nshare. A pill carries `key`/`value` and a remove action; the bar lays pills\nout with a label, an optional divider, a text input and a mode toolbar. The\npage owns the filter model; the elements render it and emit intent."}}}},c={render:()=>{let e=document.createElement(`contour-filter-pill`);return e.setAttribute(`key`,`status`),e.setAttribute(`value`,`open`),e.setAttribute(`removable`,``),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-filter-pill`);await a(t).toHaveClass(/c-filter-pill/),await a(t.querySelector(`.c-filter-pill__key`)).toHaveTextContent(`status`),await a(t.querySelector(`.c-filter-pill__value`)).toHaveTextContent(`open`),await a(t.querySelector(`.c-filter-pill__remove`)).toBeTruthy()}},l={render:()=>{let e=document.createElement(`div`),t=document.createElement(`contour-filter-pill`);t.setAttribute(`key`,`region`),t.setAttribute(`value`,`North`),t.setAttribute(`removable`,``);let n=document.createElement(`p`);return n.id=`fp-out`,n.textContent=`idle`,e.addEventListener(`contour:remove`,e=>{n.textContent=`${e.detail.key}:${e.detail.value}`}),e.append(t,n),e},play:async({canvasElement:e})=>{let t=e.querySelector(`.c-filter-pill__remove`);await o.click(t),await a(e.querySelector(`#fp-out`)).toHaveTextContent(`region:North`),await a(e.querySelector(`contour-filter-pill`)).toBeNull()}},u={render:()=>{let e=document.createElement(`contour-filter-bar`);return e.setAttribute(`label`,`Filters`),e.setAttribute(`divider`,``),e.setAttribute(`input`,``),e.setAttribute(`placeholder`,`Search filters`),e.setAttribute(`modes`,JSON.stringify([`draw`,`erase`,`select`])),e.setAttribute(`mode`,`select`),e.setAttribute(`scope`,`viewport`),e.setAttribute(`items`,JSON.stringify([{key:`status`,value:`open`},{key:`region`,value:`North`}])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-filter-bar`);await a(t).toHaveClass(/c-filter-bar/),await a(t.querySelector(`.c-filter-bar__label`)).toHaveTextContent(`Filters`),await a(t.querySelector(`.c-filter-bar__input`)).toHaveAttribute(`placeholder`,`Search filters`),await a(t.querySelectorAll(`.c-filter-pill`).length).toBe(2);let n=t.querySelector(`.c-filter-bar__mode[aria-pressed="true"]`);await a(n).toHaveTextContent(`select`),await a(t.querySelectorAll(`.c-filter-bar__scope-btn`).length).toBe(2)}},d=[`Pill`,`PillRemoveEmitsIntent`,`Bar`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const pill = document.createElement("contour-filter-pill");
    pill.setAttribute("key", "status");
    pill.setAttribute("value", "open");
    pill.setAttribute("removable", "");
    return pill;
  },
  play: async ({ canvasElement }) => {
    const pill = canvasElement.querySelector("contour-filter-pill");
    await expect(pill).toHaveClass(/c-filter-pill/);
    await expect(pill.querySelector(".c-filter-pill__key")).toHaveTextContent("status");
    await expect(pill.querySelector(".c-filter-pill__value")).toHaveTextContent("open");
    await expect(pill.querySelector(".c-filter-pill__remove")).toBeTruthy();
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    const pill = document.createElement("contour-filter-pill");
    pill.setAttribute("key", "region");
    pill.setAttribute("value", "North");
    pill.setAttribute("removable", "");
    const out = document.createElement("p");
    out.id = "fp-out";
    out.textContent = "idle";
    wrap.addEventListener("contour:remove", (e) => {
      out.textContent = \`\${e.detail.key}:\${e.detail.value}\`;
    });
    wrap.append(pill, out);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector(".c-filter-pill__remove");
    await userEvent.click(btn);
    await expect(canvasElement.querySelector("#fp-out")).toHaveTextContent("region:North");
    // The pill removes itself after emitting.
    await expect(canvasElement.querySelector("contour-filter-pill")).toBeNull();
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const bar = document.createElement("contour-filter-bar");
    bar.setAttribute("label", "Filters");
    bar.setAttribute("divider", "");
    bar.setAttribute("input", "");
    bar.setAttribute("placeholder", "Search filters");
    bar.setAttribute("modes", JSON.stringify(["draw", "erase", "select"]));
    bar.setAttribute("mode", "select");
    bar.setAttribute("scope", "viewport");
    bar.setAttribute("items", JSON.stringify([
      { key: "status", value: "open" },
      { key: "region", value: "North" },
    ]));
    return bar;
  },
  play: async ({ canvasElement }) => {
    const bar = canvasElement.querySelector("contour-filter-bar");
    await expect(bar).toHaveClass(/c-filter-bar/);
    await expect(bar.querySelector(".c-filter-bar__label")).toHaveTextContent("Filters");
    await expect(bar.querySelector(".c-filter-bar__input")).toHaveAttribute("placeholder", "Search filters");
    // Two authored items become two pills.
    await expect(bar.querySelectorAll(".c-filter-pill").length).toBe(2);
    // The mode toolbar reflects the current mode.
    const pressed = bar.querySelector('.c-filter-bar__mode[aria-pressed="true"]');
    await expect(pressed).toHaveTextContent("select");
    // The scope toggle is present.
    await expect(bar.querySelectorAll(".c-filter-bar__scope-btn").length).toBe(2);
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{u as Bar,c as Pill,l as PillRemoveEmitsIntent,d as __namedExportsOrder,s as default};