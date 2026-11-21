import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{({expect:t,userEvent:n}=__STORYBOOK_MODULE_TEST__),r={title:`Contour/Overlays/Drawer`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},body:{control:`text`},size:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-drawer`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Settings`),e.size&&t.setAttribute(`size`,e.size),e.open&&t.setAttribute(`open`,``);let n=document.createElement(`p`);return n.textContent=e.body||`Drawer body`,t.appendChild(n),t},a={args:{title:`Settings`,body:`Drawer body`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-drawer`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-drawer/),await t(n).toHaveAttribute(`role`,`dialog`),await t(e.textContent).toContain(`Settings`);let r=n.querySelector(`.c-drawer__title`);await t(n).toHaveAttribute(`aria-labelledby`,r.id)}},o={args:{title:`Settings`,body:`Drawer body`,open:!0},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-drawer`);await t(n).toBeTruthy(),await t(n.classList.contains(`is-open`)).toBe(!0),await t(n).toHaveAttribute(`open`)}},s={args:{title:`Settings`,body:`Drawer body`,open:!0},render:i,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-drawer`),i=0;r.addEventListener(`contour:close`,()=>{i+=1});let a=r.querySelector(`.c-drawer__close`);await t(a).toBeTruthy(),await n.click(a),await t(r.hasAttribute(`open`)).toBe(!1),await t(r.classList.contains(`is-open`)).toBe(!1),await t(i).toBe(1)}},c={args:{title:`Settings`,body:`Drawer body`,open:!0},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-drawer`);await t(n.hasAttribute(`open`)).toBe(!0),n.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await t(n.hasAttribute(`open`)).toBe(!1)}},l=[`Default`,`Open`,`OpenCloseEvents`,`EscapeCloses`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Settings",
    body: "Drawer body"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = canvasElement.querySelector("contour-drawer");
    await expect(d).toBeTruthy();
    await expect(d).toHaveClass(/c-drawer/);
    await expect(d).toHaveAttribute("role", "dialog");
    await expect(canvasElement.textContent).toContain("Settings");
    // The title names the dialog through aria-labelledby, not a bare heading.
    const title = d.querySelector(".c-drawer__title");
    await expect(d).toHaveAttribute("aria-labelledby", title.id);
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Settings",
    body: "Drawer body",
    open: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = canvasElement.querySelector("contour-drawer");
    await expect(d).toBeTruthy();
    await expect(d.classList.contains("is-open")).toBe(true);
    await expect(d).toHaveAttribute("open");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Settings",
    body: "Drawer body",
    open: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = canvasElement.querySelector("contour-drawer");
    let closed = 0;
    d.addEventListener("contour:close", () => {
      closed += 1;
    });
    const close = d.querySelector(".c-drawer__close");
    await expect(close).toBeTruthy();
    await userEvent.click(close);
    await expect(d.hasAttribute("open")).toBe(false);
    await expect(d.classList.contains("is-open")).toBe(false);
    await expect(closed).toBe(1);
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Settings",
    body: "Drawer body",
    open: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = canvasElement.querySelector("contour-drawer");
    await expect(d.hasAttribute("open")).toBe(true);
    d.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true
    }));
    await expect(d.hasAttribute("open")).toBe(false);
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{a as Default,c as EscapeCloses,o as Open,s as OpenCloseEvents,l as __namedExportsOrder,r as default};