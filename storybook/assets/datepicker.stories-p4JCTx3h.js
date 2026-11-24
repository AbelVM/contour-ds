import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-DhPMBn01.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n,userEvent:r,waitFor:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Forms/DatePicker`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},value:{control:`text`},range:{control:`boolean`},"range-start":{control:`text`},"range-end":{control:`text`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`},time:{control:`boolean`},min:{control:`text`},max:{control:`text`},locale:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-date-picker`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Start date`),e.value?t.setAttribute(`value`,e.value):t.setAttribute(`value`,`2026-06-15`),e.range&&t.setAttribute(`range`,``),e[`range-start`]&&t.setAttribute(`range-start`,e[`range-start`]),e[`range-end`]&&t.setAttribute(`range-end`,e[`range-end`]),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),e.time&&t.setAttribute(`time`,``),e.min&&t.setAttribute(`min`,e.min),e.max&&t.setAttribute(`max`,e.max),e.locale&&t.setAttribute(`locale`,e.locale),t},s={args:{label:`Start date`,value:`2026-06-15`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-date-picker`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-date-picker/);let a=t.querySelector(`.c-date-picker__calendar-toggle`),o=t.querySelector(`.c-date-picker__calendar`);await n(a).toHaveAttribute(`aria-expanded`,`false`),await n(o.hasAttribute(`hidden`)).toBe(!0),await r.click(a),await i(()=>n(o.hasAttribute(`hidden`)).toBe(!1)),await n(a).toHaveAttribute(`aria-expanded`,`true`),await n(o.querySelector(`[role="grid"]`)).toBeTruthy(),await n(o.querySelectorAll(`[role="gridcell"]`).length).toBeGreaterThan(0)}},c={args:{label:`Start date`,value:`2026-06-15`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-date-picker`),a=t.querySelector(`.c-date-picker__input`),o=t.querySelector(`.c-date-picker__calendar-toggle`),s=t.querySelector(`.c-date-picker__calendar`),c=null;t.addEventListener(`contour:change`,e=>{c=e.detail}),await r.click(o),await i(()=>n(s.hasAttribute(`hidden`)).toBe(!1));let l=s.querySelector(`.c-date-picker__calendar-day:not(.c-date-picker__calendar-day--empty)`);await r.click(l),await n(a.value).toMatch(/^\d{4}-\d{2}-\d{2}$/),await n(s.hasAttribute(`hidden`)).toBe(!0),await n(c).not.toBeNull(),await n(c.value).toBe(a.value)}},l={args:{label:`Range`,range:!0,"range-start":`2026-06-01`,"range-end":`2026-06-30`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-date-picker`),r=t.querySelectorAll(`.c-date-picker__input`);await n(r.length).toBe(2),await n(r[0].value).toBe(`2026-06-01`),await n(r[1].value).toBe(`2026-06-30`);let i=null;t.addEventListener(`contour:change`,e=>{i=e.detail}),r[1].value=`2026-07-15`,r[1].dispatchEvent(new Event(`change`,{bubbles:!0})),await n(i).not.toBeNull(),await n(i.start).toBe(`2026-06-01`),await n(i.end).toBe(`2026-07-15`)}},u=[`CalendarToggle`,`SelectDay`,`RangeMode`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as CalendarToggle,l as RangeMode,c as SelectDay,u as __namedExportsOrder,a as default};