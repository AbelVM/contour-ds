import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./content-ClKglWt3.js";var n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Content/Panel`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},subtitle:{control:`text`},status:{control:`text`},flush:{control:`boolean`},collapsible:{control:`boolean`}}},i=(e={})=>{let t=document.createElement(`contour-panel`);e.title&&t.setAttribute(`title`,e.title),e.subtitle&&t.setAttribute(`subtitle`,e.subtitle),e.status&&t.setAttribute(`status`,e.status),e.flush&&t.setAttribute(`flush`,``),e.collapsible&&t.setAttribute(`collapsible`,``);let n=document.createElement(`p`);return n.textContent=`Panel content goes here.`,t.appendChild(n),t},a={args:{title:`Overview`,subtitle:`Key metrics`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-panel`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-panel/),await n(e.textContent).toContain(`Overview`)}},o={args:{title:`Live data`,status:`live`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-panel`);await n(t).toBeTruthy();let r=t.querySelector(`.c-panel__status--live`);await n(r).toBeTruthy()}},s={args:{title:`Edge-to-edge`,flush:!0},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-panel`);await n(t).toBeTruthy();let r=t.querySelector(`.c-panel__body--flush`);await n(r).toBeTruthy()}},c={args:{title:`Collapsible panel`,collapsible:!0},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-panel`);await n(t).toBeTruthy();let r=t.querySelector(`.c-panel__collapse`);await n(r).toBeTruthy(),await n(t).not.toHaveAttribute(`collapsed`),r.click(),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await n(t).toHaveAttribute(`collapsed`),await n(t).toHaveClass(/c-panel--collapsed/),await n(t.querySelector(`.c-panel__collapse`)).toHaveAttribute(`aria-expanded`,`false`)}},l=[`Default`,`WithStatus`,`Flush`,`Collapsible`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Overview",
    subtitle: "Key metrics"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-panel");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-panel/);
    await expect(canvasElement.textContent).toContain("Overview");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Live data",
    status: "live"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-panel");
    await expect(p).toBeTruthy();
    const status = p.querySelector(".c-panel__status--live");
    await expect(status).toBeTruthy();
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Edge-to-edge",
    flush: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-panel");
    await expect(p).toBeTruthy();
    const body = p.querySelector(".c-panel__body--flush");
    await expect(body).toBeTruthy();
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Collapsible panel",
    collapsible: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-panel");
    await expect(p).toBeTruthy();
    const btn = p.querySelector(".c-panel__collapse");
    await expect(btn).toBeTruthy();
    // Clicking the toggle must actually collapse: the panel gains the collapsed
    // attribute (rendered state) and the re-queried button flips aria-expanded.
    // A no-op toggle fails this.
    await expect(p).not.toHaveAttribute("collapsed");
    btn.click();
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    await expect(p).toHaveAttribute("collapsed");
    await expect(p).toHaveClass(/c-panel--collapsed/);
    await expect(p.querySelector(".c-panel__collapse")).toHaveAttribute("aria-expanded", "false");
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as Collapsible,a as Default,s as Flush,o as WithStatus,l as __namedExportsOrder,r as default};