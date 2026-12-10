import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./navigation-CfWbUDBK.js";import{n as i,r as a}from"./fixtures-eBgUsXs8.js";var o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),a(),t(),{expect:o,userEvent:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Navigation/Menu`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},l={args:{},render:(e={})=>{let t=document.createElement(`contour-menu`);return t.setAttribute(`items`,JSON.stringify([`New`,`Open`,`Save`])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-menu`);await o(t).toBeTruthy(),await o(t.querySelector(`.c-menu`)).toBeTruthy(),await o(e.textContent).toContain(`Save`)}},u={args:i(`contour-menu`),render:({items:e})=>{let t=document.createElement(`contour-menu`);return t.setAttribute(`items`,e),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-menu`),n=t.querySelectorAll(`[role='menuitem']`);await o(n).toHaveLength(3),n[0].focus(),await s.keyboard(`{ArrowDown}{End}`),await o(n[2]).toHaveFocus();let r=new Promise(e=>t.addEventListener(`contour:select`,t=>e(t.detail),{once:!0}));await s.keyboard(`{Enter}`),await o(await r).toEqual({index:2,label:`Remove`})}},d=[`Default`,`KeyboardNavigation`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {},
  render: (args = {}) => {
    const m = document.createElement("contour-menu");
    m.setAttribute("items", JSON.stringify(["New", "Open", "Save"]));
    return m;
  },
  play: async ({ canvasElement }) => {
    const m = canvasElement.querySelector("contour-menu");
    await expect(m).toBeTruthy();
    await expect(m.querySelector(".c-menu")).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Save");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: fixtureArgs("contour-menu"),
  render: ({ items }) => {
    const menu = document.createElement("contour-menu");
    menu.setAttribute("items", items);
    return menu;
  },
  play: async ({ canvasElement }) => {
    const menu = canvasElement.querySelector("contour-menu");
    const items = menu.querySelectorAll("[role='menuitem']");
    await expect(items).toHaveLength(3);
    items[0].focus();
    await userEvent.keyboard("{ArrowDown}{End}");
    await expect(items[2]).toHaveFocus();
    const selected = new Promise((resolve) => menu.addEventListener("contour:select", (event) => resolve(event.detail), { once: true }));
    await userEvent.keyboard("{Enter}");
    await expect(await selected).toEqual({ index: 2, label: "Remove" });
  },
}`,...u.parameters?.docs?.source}}}})))()}f();export{l as Default,u as KeyboardNavigation,d as __namedExportsOrder,c as default};