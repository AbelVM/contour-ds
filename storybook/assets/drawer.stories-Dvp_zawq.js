import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./feedback-q-5iq6H3.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Overlays/Drawer`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},body:{control:`text`},size:{control:`text`}}},s=(e={})=>{let t=document.createElement(`contour-drawer`);e.title?t.setAttribute(`title`,e.title):t.setAttribute(`title`,`Settings`),e.size&&t.setAttribute(`size`,e.size),e.open&&t.setAttribute(`open`,``);let n=document.createElement(`p`);return n.textContent=e.body||`Drawer body`,t.appendChild(n),t},c={args:{title:`Settings`,body:`Drawer body`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-drawer`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-drawer/),await i(t).toHaveAttribute(`role`,`dialog`),await i(e.textContent).toContain(`Settings`);let n=t.querySelector(`.c-drawer__title`);await i(t).toHaveAttribute(`aria-labelledby`,n.id)}},l={args:{title:`Settings`,body:`Drawer body`,open:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-drawer`);await i(t).toBeTruthy(),await i(t.classList.contains(`is-open`)).toBe(!0),await i(t).toHaveAttribute(`open`)}},u={args:{title:`Settings`,body:`Drawer body`,open:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-drawer`),n=0;t.addEventListener(`contour:close`,()=>{n+=1});let r=t.querySelector(`.c-drawer__close`);await i(r).toBeTruthy(),await a.click(r),await i(t.hasAttribute(`open`)).toBe(!1),await i(t.classList.contains(`is-open`)).toBe(!1),await i(n).toBe(1)}},d={args:{title:`Settings`,body:`Drawer body`,open:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-drawer`);await i(t.hasAttribute(`open`)).toBe(!0),t.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Escape`,bubbles:!0})),await i(t.hasAttribute(`open`)).toBe(!1)}},f=[`Default`,`Open`,`OpenCloseEvents`,`EscapeCloses`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { title: "Settings", body: "Drawer body" },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-drawer");
    await expect(d).toBeTruthy();
    await expect(d).toHaveClass(/c-drawer/);
    await expect(d).toHaveAttribute("role", "dialog");
    await expect(canvasElement.textContent).toContain("Settings");
    // The title names the dialog through aria-labelledby, not a bare heading.
    const title = d.querySelector(".c-drawer__title");
    await expect(d).toHaveAttribute("aria-labelledby", title.id);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { title: "Settings", body: "Drawer body", open: true },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-drawer");
    await expect(d).toBeTruthy();
    await expect(d.classList.contains("is-open")).toBe(true);
    await expect(d).toHaveAttribute("open");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { title: "Settings", body: "Drawer body", open: true },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-drawer");
    let closed = 0;
    d.addEventListener("contour:close", () => { closed += 1; });

    const close = d.querySelector(".c-drawer__close");
    await expect(close).toBeTruthy();
    await userEvent.click(close);

    await expect(d.hasAttribute("open")).toBe(false);
    await expect(d.classList.contains("is-open")).toBe(false);
    await expect(closed).toBe(1);
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { title: "Settings", body: "Drawer body", open: true },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-drawer");
    await expect(d.hasAttribute("open")).toBe(true);
    d.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await expect(d.hasAttribute("open")).toBe(false);
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{c as Default,d as EscapeCloses,l as Open,u as OpenCloseEvents,f as __namedExportsOrder,o as default};