import "../dist/wc/map.mjs";

export default {
  title: "Contour/Map/TimeLayers",
  tags: ["autodocs"],
};

const render = () => {
  const p = document.createElement("contour-layer-panel");
  p.innerHTML = `
    <div class="c-layer-panel__item" data-time-from="2020-01-01T00:00:00Z" data-time-to="2020-12-31T23:59:59Z"><span class="c-layer-panel__name">Morning</span><button class="c-layer-panel__toggle" aria-pressed="true"></button></div>
  `;
  // Use items attr instead for simpler
  p.setAttribute("items", JSON.stringify([
    { name: "Always", visible: true },
    { name: "Morning", visible: true, "time-from": "2020-01-01T06:00:00Z", "time-to": "2020-01-01T12:00:00Z" },
    { name: "Evening", visible: true, "time-from": "2020-01-01T18:00:00Z", "time-to": "2020-01-01T23:00:00Z" },
  ]));
  const s = document.createElement("contour-time-slider");
  s.setAttribute("value", "2020-01-01T08:00:00Z");
  const wrap = document.createElement("div");
  wrap.appendChild(p);
  wrap.appendChild(s);
  return wrap;
};

export const Default = { render };
