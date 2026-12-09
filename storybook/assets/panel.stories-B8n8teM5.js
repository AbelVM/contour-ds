import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./content-Cc3YFZpp.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Content/Panel`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},subtitle:{control:`text`},status:{control:`text`},flush:{control:`boolean`},collapsible:{control:`boolean`}}},o=(e={})=>{let t=document.createElement(`contour-panel`);e.title&&t.setAttribute(`title`,e.title),e.subtitle&&t.setAttribute(`subtitle`,e.subtitle),e.status&&t.setAttribute(`status`,e.status),e.flush&&t.setAttribute(`flush`,``),e.collapsible&&t.setAttribute(`collapsible`,``);let n=document.createElement(`p`);return n.textContent=`Panel content goes here.`,t.appendChild(n),t},s={args:{title:`Overview`,subtitle:`Key metrics`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-panel`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-panel/),await i(e.textContent).toContain(`Overview`)}},c={args:{title:`Live data`,status:`live`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-panel`);await i(t).toBeTruthy();let n=t.querySelector(`.c-panel__status--live`);await i(n).toBeTruthy()}},l={args:{title:`Edge-to-edge`,flush:!0},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-panel`);await i(t).toBeTruthy();let n=t.querySelector(`.c-panel__body--flush`);await i(n).toBeTruthy()}},u={args:{title:`Collapsible panel`,collapsible:!0},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-panel`);await i(t).toBeTruthy();let n=t.querySelector(`.c-panel__collapse`);await i(n).toBeTruthy(),await i(t).not.toHaveAttribute(`collapsed`),n.click(),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await i(t).toHaveAttribute(`collapsed`),await i(t).toHaveClass(/c-panel--collapsed/),await i(t.querySelector(`.c-panel__collapse`)).toHaveAttribute(`aria-expanded`,`false`)}},d=[`Default`,`WithStatus`,`Flush`,`Collapsible`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { title: "Overview", subtitle: "Key metrics" },
  render,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-panel");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-panel/);
    await expect(canvasElement.textContent).toContain("Overview");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { title: "Live data", status: "live" },
  render,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-panel");
    await expect(p).toBeTruthy();
    const status = p.querySelector(".c-panel__status--live");
    await expect(status).toBeTruthy();
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { title: "Edge-to-edge", flush: true },
  render,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-panel");
    await expect(p).toBeTruthy();
    const body = p.querySelector(".c-panel__body--flush");
    await expect(body).toBeTruthy();
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { title: "Collapsible panel", collapsible: true },
  render,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-panel");
    await expect(p).toBeTruthy();
    const btn = p.querySelector(".c-panel__collapse");
    await expect(btn).toBeTruthy();
    // Clicking the toggle must actually collapse: the panel gains the collapsed
    // attribute (rendered state) and the re-queried button flips aria-expanded.
    // A no-op toggle fails this.
    await expect(p).not.toHaveAttribute("collapsed");
    btn.click();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await expect(p).toHaveAttribute("collapsed");
    await expect(p).toHaveClass(/c-panel--collapsed/);
    await expect(p.querySelector(".c-panel__collapse")).toHaveAttribute("aria-expanded", "false");
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{u as Collapsible,s as Default,l as Flush,c as WithStatus,d as __namedExportsOrder,a as default};