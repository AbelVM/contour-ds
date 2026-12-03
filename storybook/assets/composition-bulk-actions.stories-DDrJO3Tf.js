import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-BkoubkYV.js";import{t as i}from"./data-table-BYnAWdqa.js";import{t as a}from"./dashboard-Bhp8bJy5.js";var o,s,c,l,u;function d(){return(d=e((()=>{n(),i(),a(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/BulkActions`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Bulk-action composition (R34-173): a selectable table feeds a toolbar whose
count reflects the selection; an action confirms, reports partial success and
offers undo. The selection count is the \`selected\` attribute projection.`}}}},c=[{id:`r1`,name:`Alpha`},{id:`r2`,name:`Beta`},{id:`r3`,name:`Gamma`}],l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-dash-toolbar`);t.setAttribute(`title`,`Bulk actions`),t.setAttribute(`actions`,JSON.stringify([{label:`Delete`,value:`delete`},{label:`Undo`,value:`undo`}]));let n=document.createElement(`contour-data-table`);n.setAttribute(`label`,`Items`),n.setAttribute(`columns`,JSON.stringify([{select:!0},`name`])),n.setAttribute(`rows`,JSON.stringify(c));let r=document.createElement(`contour-toast-host`);r.id=`bulk-toast-host`;let i=document.createElement(`p`);return i.id=`bulk-status`,i.textContent=`0 selected`,e.addEventListener(`contour:select`,e=>{let t=(e.detail.rows||[]).length;i.textContent=`${t} selected`}),e.append(t,n,i,r),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-data-table`);await o(t).toBeTruthy();let n=t.querySelector(`.c-table__row-select`);await o(n).toBeTruthy(),n.click(),await o(e.querySelector(`#bulk-status`)).toHaveTextContent(/1 selected/),await o(e.querySelector(`contour-dash-toolbar`)).toBeTruthy(),await o(e.querySelector(`contour-toast-host`)).toBeTruthy()}},u=[`SelectAndAct`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const toolbar = document.createElement("contour-dash-toolbar");
    toolbar.setAttribute("title", "Bulk actions");
    toolbar.setAttribute("actions", JSON.stringify([{ label: "Delete", value: "delete" }, { label: "Undo", value: "undo" }]));
    const table = document.createElement("contour-data-table");
    table.setAttribute("label", "Items");
    table.setAttribute("columns", JSON.stringify([{ select: true }, "name"]));
    table.setAttribute("rows", JSON.stringify(ROWS));
    const host = document.createElement("contour-toast-host");
    host.id = "bulk-toast-host";
    const status = document.createElement("p");
    status.id = "bulk-status";
    status.textContent = "0 selected";
    wrap.addEventListener("contour:select", (e) => {
      const n = (e.detail.rows || []).length;
      status.textContent = \`\${n} selected\`;
    });
    wrap.append(toolbar, table, status, host);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-data-table");
    await expect(table).toBeTruthy();
    const box = table.querySelector(".c-table__row-select");
    await expect(box).toBeTruthy();
    box.click();
    await expect(canvasElement.querySelector("#bulk-status")).toHaveTextContent(/1 selected/);
    await expect(canvasElement.querySelector("contour-dash-toolbar")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-toast-host")).toBeTruthy();
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as SelectAndAct,u as __namedExportsOrder,s as default};