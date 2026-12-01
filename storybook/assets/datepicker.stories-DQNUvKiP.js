import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-B95J5YYw.js";import{t as n}from"./ui-feedback-DzNO0p0n.js";import{n as r,r as i,t as a}from"./ui-data-CDwiqDZm.js";import{t as o}from"./ui-inputs-BnqgxqUh.js";var s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s,userEvent:c,waitFor:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Forms/DatePicker`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},value:{control:`text`},range:{control:`boolean`},"range-start":{control:`text`},"range-end":{control:`text`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`},time:{control:`boolean`},min:{control:`text`},max:{control:`text`},locale:{control:`text`}}},d=(e={})=>{let t=document.createElement(`contour-date-picker`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Start date`),e.value?t.setAttribute(`value`,e.value):t.setAttribute(`value`,`2026-06-15`),e.range&&t.setAttribute(`range`,``),e[`range-start`]&&t.setAttribute(`range-start`,e[`range-start`]),e[`range-end`]&&t.setAttribute(`range-end`,e[`range-end`]),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),e.time&&t.setAttribute(`time`,``),e.min&&t.setAttribute(`min`,e.min),e.max&&t.setAttribute(`max`,e.max),e.locale&&t.setAttribute(`locale`,e.locale),t},f={args:{label:`Start date`,value:`2026-06-15`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-date-picker`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-date-picker/);let n=t.querySelector(`.c-date-picker__calendar-toggle`),r=t.querySelector(`.c-date-picker__calendar`);await s(n).toHaveAttribute(`aria-expanded`,`false`),await s(r.hasAttribute(`hidden`)).toBe(!0),await c.click(n),await l(()=>s(r.hasAttribute(`hidden`)).toBe(!1)),await s(n).toHaveAttribute(`aria-expanded`,`true`),await s(r.querySelector(`[role="grid"]`)).toBeTruthy(),await s(r.querySelectorAll(`[role="gridcell"]`).length).toBeGreaterThan(0)}},p={args:{label:`Start date`,value:`2026-06-15`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-date-picker`),n=t.querySelector(`.c-date-picker__input`),r=t.querySelector(`.c-date-picker__calendar-toggle`),i=t.querySelector(`.c-date-picker__calendar`),a=null;t.addEventListener(`contour:change`,e=>{a=e.detail}),await c.click(r),await l(()=>s(i.hasAttribute(`hidden`)).toBe(!1));let o=i.querySelector(`.c-date-picker__calendar-day:not(.c-date-picker__calendar-day--empty)`);await c.click(o),await s(n.value).toMatch(/^\d{4}-\d{2}-\d{2}$/),await s(i.hasAttribute(`hidden`)).toBe(!0),await s(a).not.toBeNull(),await s(a.value).toBe(n.value)}},m={args:{label:`Range`,range:!0,"range-start":`2026-06-01`,"range-end":`2026-06-30`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-date-picker`),n=t.querySelectorAll(`.c-date-picker__input`);await s(n.length).toBe(2),await s(n[0].value).toBe(`2026-06-01`),await s(n[1].value).toBe(`2026-06-30`);let r=null;t.addEventListener(`contour:change`,e=>{r=e.detail}),n[1].value=`2026-07-15`,n[1].dispatchEvent(new Event(`change`,{bubbles:!0})),await s(r).not.toBeNull(),await s(r.start).toBe(`2026-06-01`),await s(r.end).toBe(`2026-07-15`)}},h=[`CalendarToggle`,`SelectDay`,`RangeMode`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Start date",
    value: "2026-06-15"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = canvasElement.querySelector("contour-date-picker");
    await expect(d).toBeTruthy();
    await expect(d).toHaveClass(/c-date-picker/);
    const toggle = d.querySelector(".c-date-picker__calendar-toggle");
    const cal = d.querySelector(".c-date-picker__calendar");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(cal.hasAttribute("hidden")).toBe(true);
    await userEvent.click(toggle);
    await waitFor(() => expect(cal.hasAttribute("hidden")).toBe(false));
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    // The grid is a real grid: rows of gridcells, not thirty loose buttons.
    await expect(cal.querySelector('[role="grid"]')).toBeTruthy();
    await expect(cal.querySelectorAll('[role="gridcell"]').length).toBeGreaterThan(0);
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Start date",
    value: "2026-06-15"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = canvasElement.querySelector("contour-date-picker");
    const input = d.querySelector(".c-date-picker__input");
    const toggle = d.querySelector(".c-date-picker__calendar-toggle");
    const cal = d.querySelector(".c-date-picker__calendar");
    let changed = null;
    d.addEventListener("contour:change", event => {
      changed = event.detail;
    });
    await userEvent.click(toggle);
    await waitFor(() => expect(cal.hasAttribute("hidden")).toBe(false));
    const day = cal.querySelector('.c-date-picker__calendar-day:not(.c-date-picker__calendar-day--empty)');
    await userEvent.click(day);

    // Picking a day writes the ISO date into the native input, closes the
    // calendar, and announces the change.
    await expect(input.value).toMatch(/^\\d{4}-\\d{2}-\\d{2}$/);
    await expect(cal.hasAttribute("hidden")).toBe(true);
    await expect(changed).not.toBeNull();
    await expect(changed.value).toBe(input.value);
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Range",
    range: true,
    "range-start": "2026-06-01",
    "range-end": "2026-06-30"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = canvasElement.querySelector("contour-date-picker");
    const inputs = d.querySelectorAll(".c-date-picker__input");
    await expect(inputs.length).toBe(2);
    await expect(inputs[0].value).toBe("2026-06-01");
    await expect(inputs[1].value).toBe("2026-06-30");
    let changed = null;
    d.addEventListener("contour:change", event => {
      changed = event.detail;
    });
    inputs[1].value = "2026-07-15";
    inputs[1].dispatchEvent(new Event("change", {
      bubbles: true
    }));

    // A range picker reports both ends, not just the field that changed.
    await expect(changed).not.toBeNull();
    await expect(changed.start).toBe("2026-06-01");
    await expect(changed.end).toBe("2026-07-15");
  }
}`,...m.parameters?.docs?.source}}}})))()}g();export{f as CalendarToggle,m as RangeMode,p as SelectDay,h as __namedExportsOrder,u as default};