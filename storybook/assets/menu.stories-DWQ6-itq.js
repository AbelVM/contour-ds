import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./navigation-bg0sb3ou.js";import{n,r}from"./fixtures-eBgUsXs8.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{t(),r(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Navigation/Menu`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},s={args:{},render:(e={})=>{let t=document.createElement(`contour-menu`);return t.setAttribute(`items`,JSON.stringify([`New`,`Open`,`Save`])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-menu`);await i(t).toBeTruthy(),await i(t.querySelector(`.c-menu`)).toBeTruthy(),await i(e.textContent).toContain(`Save`)}},c={args:n(`contour-menu`),render:({items:e})=>{let t=document.createElement(`contour-menu`);return t.setAttribute(`items`,e),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-menu`),n=t.querySelectorAll(`[role='menuitem']`);await i(n).toHaveLength(3),n[0].focus(),await a.keyboard(`{ArrowDown}{End}`),await i(n[2]).toHaveFocus();let r=new Promise(e=>t.addEventListener(`contour:select`,t=>e(t.detail),{once:!0}));await a.keyboard(`{Enter}`),await i(await r).toEqual({index:2,label:`Remove`})}},l=[`Default`,`KeyboardNavigation`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {},
  render: (args = {}) => {
    const m = document.createElement("contour-menu");
    m.setAttribute("items", JSON.stringify(["New", "Open", "Save"]));
    return m;
  },
  play: async ({
    canvasElement
  }) => {
    const m = canvasElement.querySelector("contour-menu");
    await expect(m).toBeTruthy();
    await expect(m.querySelector(".c-menu")).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Save");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: fixtureArgs("contour-menu"),
  render: ({
    items
  }) => {
    const menu = document.createElement("contour-menu");
    menu.setAttribute("items", items);
    return menu;
  },
  play: async ({
    canvasElement
  }) => {
    const menu = canvasElement.querySelector("contour-menu");
    const items = menu.querySelectorAll("[role='menuitem']");
    await expect(items).toHaveLength(3);
    items[0].focus();
    await userEvent.keyboard("{ArrowDown}{End}");
    await expect(items[2]).toHaveFocus();
    const selected = new Promise(resolve => menu.addEventListener("contour:select", event => resolve(event.detail), {
      once: true
    }));
    await userEvent.keyboard("{Enter}");
    await expect(await selected).toEqual({
      index: 2,
      label: "Remove"
    });
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{s as Default,c as KeyboardNavigation,l as __namedExportsOrder,o as default};