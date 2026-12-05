import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-Ug6hQVID.js";var i,a,o,s,c;function l(){return(l=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Compositions/ComboboxField`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},s={render:()=>{let e=document.createElement(`div`);return e.className=`c-field`,e.innerHTML=`
      <label class="c-label" for="comp-fruit">Fruit</label>
      <contour-combobox id="comp-fruit" label="Fruit" options='["Apple","Banana","Cherry"]' placeholder="Choose"></contour-combobox>
      <p class="c-field__error" id="comp-fruit-err">Select a fruit</p>
    `,e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-combobox`);await i(t).toBeTruthy();let n=t.querySelector(`.c-combobox__input`);await i(n).toBeTruthy(),await i(n).toHaveAttribute(`role`,`combobox`),await i(n).toHaveAttribute(`aria-label`,`Fruit`);let r=e.querySelector(`#comp-fruit-err`);await i(r.textContent).toContain(`Select a fruit`),await a.click(n);let o=Array.from(t.querySelectorAll(`.c-combobox__option`)).find(e=>e.textContent.includes(`Banana`));await a.click(o),await i(t).toHaveAttribute(`value`,`Banana`)}},c=[`ComboboxWithLabelAndError`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
  play: async ({ canvasElement }) => {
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
    const banana = Array.from(combo.querySelectorAll(".c-combobox__option"))
      .find((o) => o.textContent.includes("Banana"));
    await userEvent.click(banana);
    await expect(combo).toHaveAttribute("value", "Banana");
  },
}`,...s.parameters?.docs?.source}}}})))()}l();export{s as ComboboxWithLabelAndError,c as __namedExportsOrder,o as default};