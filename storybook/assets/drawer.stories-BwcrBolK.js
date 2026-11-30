import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./feedback-BDG1ooLr.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Overlays/Drawer`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},body:{control:`text`},size:{control:`text`}}},a=(e={})=>{let t=document.createElement(`contour-drawer`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Settings`),e.size&&t.setAttribute(`size`,e.size),e.open&&t.setAttribute(`open`,``);let n=document.createElement(`p`);return n.textContent=e.body||`Drawer body`,t.appendChild(n),t},o={args:{title:`Settings`,body:`Drawer body`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-drawer`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-drawer/),await n(t).toHaveAttribute(`role`,`dialog`),await n(e.textContent).toContain(`Settings`);let r=t.querySelector(`.c-drawer__title`);await n(t).toHaveAttribute(`aria-labelledby`,r.id)}},s={args:{title:`Settings`,body:`Drawer body`,open:!0},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-drawer`);await n(t).toBeTruthy(),await n(t.classList.contains(`is-open`)).toBe(!0),await n(t).toHaveAttribute(`open`)}},c={args:{title:`Settings`,body:`Drawer body`,open:!0},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-drawer`),i=0;t.addEventListener(`contour:close`,()=>{i+=1});let a=t.querySelector(`.c-drawer__close`);await n(a).toBeTruthy(),await r.click(a),await n(t.hasAttribute(`open`)).toBe(!1),await n(t.classList.contains(`is-open`)).toBe(!1),await n(i).toBe(1)}},l={args:{title:`Settings`,body:`Drawer body`,open:!0},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-drawer`);await n(t.hasAttribute(`open`)).toBe(!0),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await n(t.hasAttribute(`open`)).toBe(!1)}},u=[`Default`,`Open`,`OpenCloseEvents`,`EscapeCloses`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
    await expect(d).toBeTruthy();
    await expect(d.classList.contains("is-open")).toBe(true);
    await expect(d).toHaveAttribute("open");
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}}})))()}d();export{o as Default,l as EscapeCloses,s as Open,c as OpenCloseEvents,u as __namedExportsOrder,i as default};