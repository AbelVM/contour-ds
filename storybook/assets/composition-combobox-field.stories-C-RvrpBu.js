import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a;function o(){return(o=e((()=>{({expect:t,userEvent:n}=__STORYBOOK_MODULE_TEST__),r={title:`Contour/Compositions/ComboboxField`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},i={render:()=>{let e=document.createElement(`div`);return e.className=`c-field`,e.innerHTML=`
      <label class="c-label" for="comp-fruit">Fruit</label>
      <contour-combobox id="comp-fruit" label="Fruit" options='["Apple","Banana","Cherry"]' placeholder="Choose"></contour-combobox>
      <p class="c-field__error" id="comp-fruit-err">Select a fruit</p>
    `,e},play:async({canvasElement:e})=>{let r=e.querySelector(`contour-combobox`);await t(r).toBeTruthy();let i=r.querySelector(`.c-combobox__input`);await t(i).toBeTruthy(),await t(i).toHaveAttribute(`role`,`combobox`),await t(i).toHaveAttribute(`aria-label`,`Fruit`);let a=e.querySelector(`#comp-fruit-err`);await t(a.textContent).toContain(`Select a fruit`),await n.click(i);let o=Array.from(r.querySelectorAll(`.c-combobox__option`)).find(e=>e.textContent.includes(`Banana`));await n.click(o),await t(r).toHaveAttribute(`value`,`Banana`)}},a=[`ComboboxWithLabelAndError`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "c-field";
    wrap.innerHTML = \`
      <label class="c-label" for="comp-fruit">Fruit</label>
      <contour-combobox id="comp-fruit" label="Fruit" options='["Apple","Banana","Cherry"]' placeholder="Choose"></contour-combobox>
      <p class="c-field__error" id="comp-fruit-err">Select a fruit</p>
    \`;
    return wrap;
  },
  play: async ({
    canvasElement
  }) => {
    const combo = canvasElement.querySelector("contour-combobox");
    await expect(combo).toBeTruthy();
    const input = combo.querySelector(".c-combobox__input");
    await expect(input).toBeTruthy();
    // The field's own label is the control's accessible name, and the error
    // text is present for the author to wire as a description.
    await expect(input).toHaveAttribute("role", "combobox");
    await expect(input).toHaveAttribute("aria-label", "Fruit");
    const err = canvasElement.querySelector("#comp-fruit-err");
    await expect(err.textContent).toContain("Select a fruit");

    // The composition is a working field, not a picture of one: choosing an
    // option commits the value on the host.
    await userEvent.click(input);
    const banana = Array.from(combo.querySelectorAll(".c-combobox__option")).find(o => o.textContent.includes("Banana"));
    await userEvent.click(banana);
    await expect(combo).toHaveAttribute("value", "Banana");
  }
}`,...i.parameters?.docs?.source}}}})))()}o();export{i as ComboboxWithLabelAndError,a as __namedExportsOrder,r as default};