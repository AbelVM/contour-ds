import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import"./iframe-CDHyQO-I.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-DeZwpkSr.js";import{t as i}from"./interaction-DsC0g378.js";import{t as a}from"./feedback-DD6HOG_J.js";import{n as o,r as s}from"./metadata-C4a57OBd.js";import{t as c}from"./ui-overlays-Co6fA_mB.js";import{t as l}from"./ui-atoms-3eYqesMg.js";import{t as u}from"./ui-feedback-sxBWatVO.js";import{t as d}from"./ui-menus-D1MFbW-B.js";import{t as f}from"./ui-inputs-DZNuY429.js";import{t as p}from"./ui-data-BH5lApnL.js";import{t as m}from"./data-CbgSZDW9.js";import{t as h}from"./content-C5XzSw7s.js";import{t as g}from"./dashboard-BmSdiZdX.js";import{t as _}from"./docs-DTKbAq11.js";import{t as v}from"./forms-C4Ih4CFW.js";import{t as y}from"./layout-CQSZDeGS.js";import{t as b}from"./misc-UoCfTtFv.js";import{t as x}from"./navigation-uAZBWFCh.js";import{t as S}from"./registration-DZM0A-rA.js";import{t as C}from"./shadow-6bha9uoL.js";import{n as w,r as T,t as E}from"./fixtures-Ce8rkECM.js";function D(e){return{args:w(e),argTypes:o(e),render:t=>{let n=E(document.createElement(e),e);for(let[e,r]of Object.entries(t))r!==void 0&&n.setAttribute(e,String(r));return n},play:async({canvasElement:t})=>{let n=t.querySelector(e);await O(n).toBeTruthy(),await O(n.matches(`:defined`)).toBe(!0);let r=/(^|\s)c-/.test(n.className)||!!n.querySelector(`svg`);await O(r).toBe(!0),Object.keys(w(e)).length&&await O((n.textContent||``).trim()).not.toMatch(/no data|error|empty/i)}}}var O,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G,K;function q(){return(q=e((()=>{n(),h(),g(),m(),_(),a(),v(),i(),y(),r(),b(),x(),S(),C(),l(),u(),d(),c(),f(),p(),T(),s(),t(),{expect:O,userEvent:k}=__STORYBOOK_MODULE_TEST__,A={title:`Contour/Promoted`,tags:[`autodocs`],parameters:{a11y:{test:`todo`},issue:`SB-31`,a11yTodo:{owner:`Contour maintainers`,rootCause:`generated fixture spans an incomplete context`,mitigation:`promote mature elements to focused stories`,review:`2027-01-09`}}},j={render:()=>{let e=document.createElement(`contour-breadcrumb`);return e.setAttribute(`items`,JSON.stringify([{label:`Routes`,href:`#routes`},{label:`North loop`,href:`#north-loop`},{label:`Stops`}])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-breadcrumb`);await O(t).toHaveClass(/c-breadcrumb/),await O(t).toHaveAttribute(`role`,`navigation`);let n=t.querySelectorAll(`a`);await O(n.length).toBe(2),await O(t.querySelector(`[aria-current="page"]`)).toHaveTextContent(`Stops`);let r=new Promise(e=>{t.addEventListener(`contour:step-select`,t=>e(t.detail),{once:!0})});t.addEventListener(`click`,e=>e.preventDefault(),{capture:!0}),await k.click(n[0]);let i=await r;await O(i).toEqual({index:0,label:`Routes`,href:`#routes`})}},M={render:()=>{let e=document.createElement(`contour-split-button`);return e.setAttribute(`label`,`Export`),e.setAttribute(`menu`,JSON.stringify([`CSV`,`GeoJSON`])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-split-button`);await O(t).toHaveClass(/c-split-button/);let n=new Promise(e=>{t.addEventListener(`contour:activate`,t=>e(t.detail),{once:!0})});await k.click(t.querySelector(`.c-split-button__main`)),await O((await n).label).toBe(`Export`),await k.click(t.querySelector(`.c-split-button__toggle`));let r=t.querySelector(`.c-split-button__menu`);await O(r.hidden).toBe(!1);let i=new Promise(e=>{t.addEventListener(`contour:select`,t=>e(t.detail),{once:!0})});await k.click(r.querySelectorAll(`.c-menu__item`)[1]),await O(await i).toEqual({label:`GeoJSON`,index:1}),await O(r.hidden).toBe(!0)}},N={render:()=>{let e=document.createElement(`contour-dropdown`);return e.setAttribute(`label`,`Route actions`),e.setAttribute(`items`,JSON.stringify([`Open`,`Duplicate`,`Remove`])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-dropdown`);await O(t).toHaveClass(/c-dropdown/);let n=t.querySelector(`.c-dropdown__trigger`);await O(n).toHaveAttribute(`aria-haspopup`,`menu`),await O(n).toHaveAttribute(`aria-expanded`,`false`),await k.click(n),await O(n).toHaveAttribute(`aria-expanded`,`true`);let r=t.querySelector(`.c-dropdown__menu`);await O(r.hidden).toBe(!1);let i=new Promise(e=>{t.addEventListener(`contour:select`,t=>e(t.detail),{once:!0})});await k.click(r.querySelectorAll(`.c-menu__item`)[1]),await O(await i).toEqual({index:1,value:`Duplicate`}),await O(n).toHaveAttribute(`aria-expanded`,`false`)}},P={render:()=>{let e=document.createElement(`contour-fab`);return e.setAttribute(`label`,`Add route`),e.setAttribute(`icon`,`i-plus`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-fab`);await O(t).toHaveClass(/c-fab/),await O(t).toHaveAttribute(`aria-label`,`Add route`),await O(t.querySelector(`svg use`)).toBeTruthy();let n=0;t.addEventListener(`contour:activate`,()=>{n+=1}),await k.click(t),await O(n).toBe(1)}},F={render:()=>{let e=document.createElement(`contour-steps`);return e.setAttribute(`steps`,JSON.stringify([{title:`Plan`,body:`Choose a route.`},{title:`Review`,body:`Confirm the result.`}])),e.setAttribute(`current`,`0`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-steps`);await O(t).toHaveClass(/c-steps/);let n=t.querySelectorAll(`.c-steps__item`);await O(n.length).toBe(2),await O(n[0]).toHaveAttribute(`aria-current`,`step`);let r=new Promise(e=>{t.addEventListener(`contour:step-activate`,t=>e(t.detail),{once:!0})});await k.click(n[1]),await O(await r).toEqual({index:1,title:`Review`}),await O(n[1]).toHaveAttribute(`aria-current`,`step`)}},I={render:()=>{let e=document.createElement(`contour-swatch`);return e.setAttribute(`color`,`#2563eb`),e.setAttribute(`label`,`Primary blue`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-swatch`);await O(t).toHaveClass(/c-swatch/),await O(t).toHaveAttribute(`aria-label`,`Primary blue`),await O(t).toHaveAttribute(`aria-pressed`,`false`);let n=new Promise(e=>{t.addEventListener(`contour:select`,t=>e(t.detail),{once:!0})});await k.click(t),await O(await n).toEqual({value:`#2563eb`})}},L={render:()=>{let e=document.createElement(`contour-small-multiples`);return e.setAttribute(`label`,`Routes`),e.setAttribute(`multiples`,JSON.stringify([{label:`North loop`,points:[1,3,2,5]},{label:`Harbor path`,points:[4,2,3,1]}])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-small-multiples`);await O(t).toHaveClass(/c-small-multiples/);let n=t.querySelectorAll(`.c-small-multiples__cell`);await O(n.length).toBe(2);let r=new Promise(e=>{t.addEventListener(`contour:select`,t=>e(t.detail),{once:!0})});await k.click(n[1]);let i=await r;await O(i.index).toBe(1),await O(i.label).toBe(`Harbor path`)}},R={render:()=>{let e=document.createElement(`contour-selection-group`);e.setAttribute(`selected`,`north`);for(let[t,n]of[[`north`,`North loop`],[`harbor`,`Harbor path`]]){let r=document.createElement(`button`);r.type=`button`,r.setAttribute(`data-selection`,t),r.textContent=n,e.appendChild(r)}return e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-selection-group`);await O(t).toHaveClass(/c-selection-group/);let n=t.querySelectorAll(`[data-selection]`);await O(n[0]).toHaveAttribute(`data-selected`,`true`),await O(n[1]).toHaveAttribute(`data-selected`,`false`);let r=new Promise(e=>{t.addEventListener(`contour:selection`,t=>e(t.detail),{once:!0})});n[1].dispatchEvent(new CustomEvent(`contour:select`,{bubbles:!0,composed:!0,detail:{value:`harbor`}})),await O(await r).toEqual({value:`harbor`,mode:`single`}),await O(n[1]).toHaveAttribute(`data-selected`,`true`)}},z={...D(`contour-skeleton`),parameters:{contour:{maturity:`scaffold`}}},B={...D(`contour-spinner`),parameters:{contour:{maturity:`complete-widget`}}},V={...D(`contour-pager`),parameters:{contour:{maturity:`complete-widget`}}},H={...D(`contour-icon`),parameters:{contour:{maturity:`complete-widget`}}},U={...D(`contour-avatar`),parameters:{contour:{maturity:`complete-widget`}}},W={...D(`contour-dot`),parameters:{contour:{maturity:`complete-widget`}}},G={...D(`contour-kbd`),parameters:{contour:{maturity:`complete-widget`}}},K=[`Breadcrumb`,`SplitButton`,`Dropdown`,`Fab`,`Steps`,`Swatch`,`SmallMultiples`,`SelectionGroup`,`Skeleton`,`Spinner`,`Pager`,`Icon`,`Avatar`,`Dot`,`Kbd`],j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-breadcrumb");
    el.setAttribute("items", JSON.stringify([
      { label: "Routes", href: "#routes" },
      { label: "North loop", href: "#north-loop" },
      { label: "Stops" },
    ]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-breadcrumb");
    await expect(el).toHaveClass(/c-breadcrumb/);
    await expect(el).toHaveAttribute("role", "navigation");
    const links = el.querySelectorAll("a");
    await expect(links.length).toBe(2);
    await expect(el.querySelector('[aria-current="page"]')).toHaveTextContent("Stops");
    const stepped = new Promise((resolve) => {
      el.addEventListener("contour:step-select", (event) => resolve(event.detail), { once: true });
    });
    // A hash href would navigate the test iframe away; the host owns routing.
    el.addEventListener("click", (event) => event.preventDefault(), { capture: true });
    await userEvent.click(links[0]);
    const detail = await stepped;
    await expect(detail).toEqual({ index: 0, label: "Routes", href: "#routes" });
  },
}`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-split-button");
    el.setAttribute("label", "Export");
    el.setAttribute("menu", JSON.stringify(["CSV", "GeoJSON"]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-split-button");
    await expect(el).toHaveClass(/c-split-button/);
    const activated = new Promise((resolve) => {
      el.addEventListener("contour:activate", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(el.querySelector(".c-split-button__main"));
    await expect((await activated).label).toBe("Export");
    // The toggle opens the menu; choosing an item selects and closes it.
    await userEvent.click(el.querySelector(".c-split-button__toggle"));
    const menu = el.querySelector(".c-split-button__menu");
    await expect(menu.hidden).toBe(false);
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:select", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(menu.querySelectorAll(".c-menu__item")[1]);
    await expect(await selected).toEqual({ label: "GeoJSON", index: 1 });
    await expect(menu.hidden).toBe(true);
  },
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-dropdown");
    el.setAttribute("label", "Route actions");
    el.setAttribute("items", JSON.stringify(["Open", "Duplicate", "Remove"]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-dropdown");
    await expect(el).toHaveClass(/c-dropdown/);
    const trigger = el.querySelector(".c-dropdown__trigger");
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const menu = el.querySelector(".c-dropdown__menu");
    await expect(menu.hidden).toBe(false);
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:select", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(menu.querySelectorAll(".c-menu__item")[1]);
    await expect(await selected).toEqual({ index: 1, value: "Duplicate" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-fab");
    el.setAttribute("label", "Add route");
    el.setAttribute("icon", "i-plus");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-fab");
    await expect(el).toHaveClass(/c-fab/);
    await expect(el).toHaveAttribute("aria-label", "Add route");
    await expect(el.querySelector("svg use")).toBeTruthy();
    let activated = 0;
    el.addEventListener("contour:activate", () => { activated += 1; });
    await userEvent.click(el);
    await expect(activated).toBe(1);
  },
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-steps");
    el.setAttribute("steps", JSON.stringify([
      { title: "Plan", body: "Choose a route." },
      { title: "Review", body: "Confirm the result." },
    ]));
    el.setAttribute("current", "0");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-steps");
    await expect(el).toHaveClass(/c-steps/);
    const items = el.querySelectorAll(".c-steps__item");
    await expect(items.length).toBe(2);
    await expect(items[0]).toHaveAttribute("aria-current", "step");
    const activated = new Promise((resolve) => {
      el.addEventListener("contour:step-activate", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(items[1]);
    await expect(await activated).toEqual({ index: 1, title: "Review" });
    await expect(items[1]).toHaveAttribute("aria-current", "step");
  },
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-swatch");
    el.setAttribute("color", "#2563eb");
    el.setAttribute("label", "Primary blue");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-swatch");
    await expect(el).toHaveClass(/c-swatch/);
    await expect(el).toHaveAttribute("aria-label", "Primary blue");
    await expect(el).toHaveAttribute("aria-pressed", "false");
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:select", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(el);
    await expect(await selected).toEqual({ value: "#2563eb" });
  },
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-small-multiples");
    el.setAttribute("label", "Routes");
    el.setAttribute("multiples", JSON.stringify([
      { label: "North loop", points: [1, 3, 2, 5] },
      { label: "Harbor path", points: [4, 2, 3, 1] },
    ]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-small-multiples");
    await expect(el).toHaveClass(/c-small-multiples/);
    const cells = el.querySelectorAll(".c-small-multiples__cell");
    await expect(cells.length).toBe(2);
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:select", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(cells[1]);
    const detail = await selected;
    await expect(detail.index).toBe(1);
    await expect(detail.label).toBe("Harbor path");
  },
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-selection-group");
    el.setAttribute("selected", "north");
    for (const [key, label] of [["north", "North loop"], ["harbor", "Harbor path"]]) {
      const child = document.createElement("button");
      child.type = "button";
      child.setAttribute("data-selection", key);
      child.textContent = label;
      el.appendChild(child);
    }
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-selection-group");
    await expect(el).toHaveClass(/c-selection-group/);
    const children = el.querySelectorAll("[data-selection]");
    await expect(children[0]).toHaveAttribute("data-selected", "true");
    await expect(children[1]).toHaveAttribute("data-selected", "false");
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:selection", (event) => resolve(event.detail), { once: true });
    });
    children[1].dispatchEvent(new CustomEvent("contour:select", {
      bubbles: true, composed: true, detail: { value: "harbor" },
    }));
    await expect(await selected).toEqual({ value: "harbor", mode: "single" });
    await expect(children[1]).toHaveAttribute("data-selected", "true");
  },
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-skeleton"), parameters: { contour: { maturity: "scaffold" } } }`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-spinner"), parameters: { contour: { maturity: "complete-widget" } } }`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-pager"), parameters: { contour: { maturity: "complete-widget" } } }`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-icon"), parameters: { contour: { maturity: "complete-widget" } } }`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-avatar"), parameters: { contour: { maturity: "complete-widget" } } }`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-dot"), parameters: { contour: { maturity: "complete-widget" } } }`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{ ...makeStory("contour-kbd"), parameters: { contour: { maturity: "complete-widget" } } }`,...G.parameters?.docs?.source}}}})))()}q();export{U as Avatar,j as Breadcrumb,W as Dot,N as Dropdown,P as Fab,H as Icon,G as Kbd,V as Pager,R as SelectionGroup,z as Skeleton,L as SmallMultiples,B as Spinner,M as SplitButton,F as Steps,I as Swatch,K as __namedExportsOrder,A as default};