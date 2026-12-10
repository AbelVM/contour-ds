/* ============================================================================
   CONTOUR — style guide behaviour
   ----------------------------------------------------------------------------
   The guide's own chrome, kept out of the design system: `src/js/ds.js` must
   not know about a guide-only class.

   Everything here is progressive enhancement. With JavaScript off, a snippet
   disclosure is still a native <details>: it still opens, and it still shows
   the markup under a scrim. The script only adds what the platform cannot —
   one snippet at a time, clicking outside to close, and Escape to close.
   ========================================================================= */

(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------------------------------------------------------------------
     Back-to-top visibility (guide-only)
     ---------------------------------------------------------------------
     The floating back-to-top control is only useful once the page has
     scrolled away from the top. Default (no JS) it stays visible; with JS it
     carries data-visible="false" at the top and flips to "true" past a small
     threshold, so it fades in only when there is something to scroll back
     from. Passive listener + rAF coalescing keep it off the critical path. */
  const backToTop = $(".ds-back-to-top");
  if (backToTop) {
    const THRESHOLD = 400;
    let ticking = false;
    const sync = () => {
      ticking = false;
      backToTop.dataset.visible = String(window.scrollY > THRESHOLD);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------------
     Code-sample scrollers (guide-only, R36-050)
     ---------------------------------------------------------------------
     Every snippet <pre> scrolls horizontally at narrow widths. Make each
     one a named, keyboard-focusable scroll region so its content is
     reachable without a pointer. Guide chrome only — the snippet markup
     consumers copy is the specimen's, not this generated disclosure. */
  $$(".ds-code__pre").forEach((pre) => {
    if (!pre.hasAttribute("tabindex")) pre.setAttribute("tabindex", "0");
    if (!pre.hasAttribute("aria-label")) pre.setAttribute("aria-label", "Code sample");
  });

  /* ---------------------------------------------------------------------
     First-visit onboarding (guide-only)
     ---------------------------------------------------------------------
     A dismissable welcome banner that appears once per browser. Tracks
     three quickstart steps via localStorage so the banner shows progress
     and never re-appears after dismissal.

     Steps:
       1. Install  — visited #install
       2. Explore  — visited any component section (#actions, #forms, etc.)
       3. Playground — visited #playground

     The banner is hidden by default (CSS `display: none`); this script
     reveals it on first visit and hides it on dismiss. With JS off the
     guide is fully usable — the banner simply never appears. */
  const ONBOARD_KEY = "contour-onboard";
  const onboard = $("[data-onboard]");
  if (onboard) {
    let state = null;
    try { state = JSON.parse(localStorage.getItem(ONBOARD_KEY) || "null"); } catch (e) {}

    if (state?.dismissed) {
      // Already dismissed — leave hidden.
    } else {
      const steps = $$(".ds-onboard__step", onboard);
      const done = new Set(state?.done || []);

      const markStep = (id) => {
        if (done.has(id)) return;
        done.add(id);
        try { localStorage.setItem(ONBOARD_KEY, JSON.stringify({ done: [...done], dismissed: false })); } catch (e) {}
        updateSteps();
      };

      const updateSteps = () => {
        steps.forEach((step) => {
          const id = step.dataset.onboardStep;
          if (done.has(id)) {
            step.dataset.done = "true";
            step.removeAttribute("aria-current");
          } else {
            step.removeAttribute("data-done");
          }
        });
        // The first not-done step is the "current" one.
        const next = steps.find((s) => !done.has(s.dataset.onboardStep));
        steps.forEach((s) => s.removeAttribute("aria-current"));
        if (next) next.setAttribute("aria-current", "step");
      };

      const dismiss = () => {
        // R34-76: remember whether focus was inside the banner so it can be
        // recovered to the page after the banner is hidden (focus must not be
        // lost to <body> when the focused dismiss button disappears).
        const hadFocus = onboard.contains(document.activeElement);
        try { localStorage.setItem(ONBOARD_KEY, JSON.stringify({ done: [...done], dismissed: true })); } catch (e) {}
        onboard.classList.add("is-leaving");
        const onEnd = () => {
          onboard.dataset.visible = "false";
          onboard.classList.remove("is-leaving");
          onboard.removeEventListener("transitionend", onEnd);
          if (hadFocus) {
            const target =
              document.querySelector(".c-skip-link, a[href='#main']") ||
              document.querySelector("main");
            if (target) {
              if (target.tagName === "MAIN" && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
              try { target.focus(); } catch (e) {}
            }
          }
        };
        onboard.addEventListener("transitionend", onEnd);
        // Fallback if transition doesn't fire (reduced motion, etc.)
        setTimeout(onEnd, 400);
      };

      $("[data-onboard-dismiss]", onboard)?.addEventListener("click", dismiss);

      // Track section visits via the existing scroll-spy / hashchange.
      const trackVisit = () => {
        const hash = window.location.hash.slice(1);
        if (hash === "install") markStep("install");
        if (hash === "playground") markStep("playground");
        if (/^(actions|forms|status|surfaces|navigation|feedback|overlays|data|field|docs|landing)$/.test(hash)) markStep("explore");
      };
      window.addEventListener("hashchange", trackVisit);
      trackVisit(); // check on load (deep link)

      updateSteps();
      onboard.dataset.visible = "true";
      // R36-037: the shell prefix reveals the banner pre-paint with
      // data-instant (no transition, no layout shift). Remove the flag now
      // that the first paint is done so dismissal animates normally.
      if (onboard.dataset.instant) {
        requestAnimationFrame(() => onboard.removeAttribute("data-instant"));
      }
      // R34-79: announce the first-visit tips once, politely. The banner is a
      // visual affordance; a screen-reader user is told it exists without the
      // page shifting, taking focus, or modalizing the first-run experience.
      if (!state) {
        const live = document.createElement("p");
        live.className = "visually-hidden";
        live.setAttribute("aria-live", "polite");
        onboard.appendChild(live);
        requestAnimationFrame(() => {
          live.textContent = "Welcome. First-visit tips are shown below the header; dismiss them any time.";
        });
      }
    }
  }

  /* §23 reactivity demo. It sits before the disclosure guard below because the
     guard returns when a page has no snippets, and the demo is not a snippet.

     The render count is read off the element — `renderCount` is the base class's
     own tally — so this page never publishes a number the layer did not produce.
     And it waits for `contour:ready`: `guide.js` is a classic script that runs
     while the document is still being parsed, whereas the component layer is a
     module that upgrades afterwards, so wiring on load would find a
     `<contour-kpi>` that is still an unknown element with no `batch` to call. */
  const wcDemo = () => {
    const panel = $("[data-wc-demo]");
    if (!panel) return;
    const kpi = $("[data-wc-demo-kpi]", panel);
    const out = $("[data-wc-demo-count]", panel);
    const single = $("[data-wc-demo-single]", panel);
    const grouped = $("[data-wc-demo-batch]", panel);
    if (!kpi || !out || typeof kpi.batch !== "function") return;

    let step = 0;
    const write = () => {
      step += 1;
      kpi.setAttribute("value", String(128 + step));
      kpi.setAttribute("delta", `+${step}`);
      kpi.setAttribute("direction", step % 2 ? "down" : "up");
    };
    const show = () => { out.textContent = `render() has run ${kpi.renderCount} times`; };

    single?.addEventListener("click", () => { write(); show(); });
    grouped?.addEventListener("click", () => { kpi.batch(write); show(); });
    show();
  };

  if (window.customElements?.get("contour-kpi")) wcDemo();
  else window.addEventListener("contour:ready", wcDemo, { once: true });

  /* §23 lifecycle demo. Same rule as above: every number it shows is read off
     the element, so the page cannot publish a count the layer did not produce.
     The fourth row is the point of the panel — the close button is generated by
     the render that just ran, so a handler captured before it would be holding
     a detached node. It is wired by delegation on the host, which is why the
     click still lands. */
  const wcLifecycle = () => {
    const panel = $("[data-wc-lifecycle]");
    if (!panel) return;
    const alert = $("[data-wc-lc-alert]", panel);
    const writeBtn = $("[data-wc-lc-write]", panel);
    const resetBtn = $("[data-wc-lc-reset]", panel);
    const out = $("[data-wc-lc-out]", panel);
    const snap = $("[data-wc-lc-snap]", panel);
    const what = $("[data-wc-lc-what]", panel);
    const rendered = $("[data-wc-lc-render]", panel);
    const enhanced = $("[data-wc-lc-enhance]", panel);
    if (!alert || !writeBtn) return;

    // The alert removes itself on close, so the reset re-attaches the same node:
    // a detached element keeps its `renderCount`, and `connectedCallback` renders
    // it again, which is what makes the probe repeatable. It goes back beside the
    // button that replaced it — the button's parent, not the panel, because the
    // button sits inside a `.c-cluster`.
    const home = alert.parentNode;
    const anchor = writeBtn.parentNode;
    let n = 0;

    const reset = () => {
      n = 0;
      if (!alert.isConnected && home) anchor.insertBefore(alert, writeBtn);
      alert.setAttribute("title", "Lifecycle probe");
      alert.setAttribute("body", "Close me after the re-render");
      if (snap) snap.textContent = "—";
      if (what) what.textContent = "—";
      if (rendered) rendered.textContent = "—";
      if (enhanced) enhanced.textContent = "waiting for a close click";
      if (out) out.textContent = "";
    };

    writeBtn.addEventListener("click", () => {
      n += 1;
      const before = alert.renderCount;
      if (snap) snap.textContent = String(before);
      // One write. `attributeChangedCallback` runs the render synchronously, so
      // the count is already updated on the next line.
      alert.setAttribute("title", `Lifecycle probe ${n}`);
      if (what) what.textContent = `title → "Lifecycle probe ${n}"`;
      if (rendered) rendered.textContent = `${alert.renderCount} (was ${before})`;
      if (out) out.textContent = "now close the alert →";
    });

    alert.addEventListener("contour:close", () => {
      if (enhanced) enhanced.textContent = `close handled after ${alert.renderCount} render(s)`;
      if (out) out.textContent = "the rebuilt close button still had its handler";
    });

    resetBtn?.addEventListener("click", reset);
    reset();
  };

  if (window.customElements?.get("contour-alert")) wcLifecycle();
  else window.addEventListener("contour:ready", wcLifecycle, { once: true });

  const wcPlayground = () => {
    const panel = $("[data-wc-playground]");
    if (!panel) return;
    const alert = $("[data-wc-pg-alert]", panel);
    const variantSel = $("[data-wc-pg-variant]", panel);
    const kpi = $("[data-wc-pg-kpi]", panel);
    const range = $("[data-wc-pg-value]", panel);
    const valueText = $("[data-wc-pg-valuetext]", panel);
    if (variantSel && alert) {
      variantSel.addEventListener("change", () => {
        alert.setAttribute("variant", variantSel.value);
      });
    }
    if (range && kpi) {
      range.addEventListener("input", () => {
        kpi.setAttribute("value", range.value);
        if (valueText) valueText.textContent = range.value;
      });
    }
    const closeAlert = $("[data-wc-pg-close]", panel);
    const resetBtn = $("[data-wc-pg-reset]", panel);
    if (resetBtn && closeAlert) {
      resetBtn.addEventListener("click", () => {
        if (!document.body.contains(closeAlert)) {
          const newAlert = document.createElement("contour-alert");
          newAlert.setAttribute("data-wc-pg-close", "");
          newAlert.setAttribute("variant", "info");
          newAlert.setAttribute("title", "Closable");
          newAlert.setAttribute("body", "Click the × to dismiss");
          newAlert.setAttribute("closable", "");
          resetBtn.parentNode.insertBefore(newAlert, resetBtn);
        }
      });
    }
  };

  if (window.customElements?.get("contour-alert")) wcPlayground();
  else window.addEventListener("contour:ready", wcPlayground, { once: true });

  // R37-039: playground density scope + token export (CSS / DTCG JSON /
  // Tailwind @theme). Guide-only behaviour lives here, not in ds.js; the
  // knob inputs themselves are wired by ds.js's playground section, and this
  // listens to the same input events bubbling from them.
  const playgroundExport = () => {
    const panel = $("[data-playground]");
    if (!panel) return;
    const scope = $("[data-playground-scope]", panel);
    const out = $("[data-playground-export]", panel);
    if (!scope || !out) return;
    let format = "css";
    const state = () => {
      const radius = $('[data-playground-input="--radius-lg"]', panel);
      const hue = $('[data-playground-input="--brand-hue"]', panel);
      const scale = $('[data-playground-input="--radius-scale"]', panel);
      return {
        radiusLg: radius ? `${radius.value}px` : "14px",
        brandHue: hue ? hue.value : "182.5",
        radiusScale: scale ? String(Number(scale.value) / 100) : "1",
        density: scope.getAttribute("data-density") || "comfortable",
      };
    };
    const render = () => {
      const s = state();
      if (format === "json") {
        out.textContent = JSON.stringify({
          brand: { hue: { $value: Number(s.brandHue), $type: "number" } },
          radius: { lg: { $value: s.radiusLg, $type: "dimension" }, scale: { $value: Number(s.radiusScale), $type: "number" } },
          density: { $value: s.density, $type: "string" },
        }, null, 2);
      } else if (format === "tailwind") {
        out.textContent = `@theme {\n  --brand-hue: ${s.brandHue};\n  --radius-lg: ${s.radiusLg};\n  --radius-scale: ${s.radiusScale};\n}\n\n/* density scope: [data-density="${s.density}"] */`;
      } else {
        out.textContent = `:root {\n  --brand-hue: ${s.brandHue};\n  --radius-lg: ${s.radiusLg};\n  --radius-scale: ${s.radiusScale};\n}\n\n/* density scope: [data-density="${s.density}"] */`;
      }
    };
    panel.addEventListener("input", render);
    $$("[data-playground-format]", panel).forEach((btn) => {
      btn.addEventListener("click", () => {
        format = btn.dataset.playgroundFormat || "css";
        $$("[data-playground-format]", panel).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        render();
      });
    });
    $$("[data-playground-density] button", panel).forEach((btn) => {
      btn.addEventListener("click", () => {
        scope.setAttribute("data-density", btn.dataset.value || "comfortable");
        $$("[data-playground-density] button", panel).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        render();
      });
    });
    const copyBtn = $("[data-playground-copy]", panel);
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(out.textContent); } catch (e) { /* clipboard unavailable */ }
        const prev = copyBtn.textContent;
        copyBtn.textContent = "Copied";
        setTimeout(() => { copyBtn.textContent = prev; }, 1600);
      });
    }
    render();
  };
  playgroundExport();

  const wcFormDemo = () => {
    const panel = $("[data-wc-formdemo]");
    if (!panel) return;
    const form = $("[data-wc-formdemo-form]", panel);
    const out = $("[data-wc-formdemo-out]", panel);
    if (!form || !out) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const entries = [];
      for (const [k, v] of data.entries()) entries.push(`${k} = ${v}`);
      out.textContent = entries.length ? entries.join("\\n") : "(empty)";
    });
    form.addEventListener("reset", () => { out.textContent = ""; });
  };

  if (window.customElements?.get("contour-input")) wcFormDemo();
  else window.addEventListener("contour:ready", wcFormDemo, { once: true });

  const wcEventDemo = () => {
    const panel = $("[data-wc-eventdemo]");
    if (!panel) return;
    const out = $("[data-wc-eventdemo-out]", panel);
    if (!out) return;
    const log = (msg) => { out.textContent = msg; };
    panel.addEventListener("contour:select", (e) => {
      log(`contour:select — ${JSON.stringify(e.detail)}`);
    });
    panel.addEventListener("contour:page", (e) => {
      log(`contour:page — ${JSON.stringify(e.detail)}`);
    });
  };

  if (window.customElements?.get("contour-menu")) wcEventDemo();
  else window.addEventListener("contour:ready", wcEventDemo, { once: true });

  /* ---------------------------------------------------------------------
     Guide chrome: palette sources, component search, mobile nav
     --------------------------------------------------------------------- */

  // Component search (R28-16): the palette promises "Search components,
  // sections and actions". ds.js indexes the generic data-command-component
  // hook; the guide supplies the specimen knowledge — every specimen head
  // becomes a component entry, named by its head and hinted by its token, so
  // both "button" and ".c-btn" find it. The marker is added at runtime, so
  // the static snippets keep showing the consumer-facing markup alone.
  $$(".ds-spec").forEach((spec) => {
    const name = $(".ds-spec__name", spec)?.textContent.trim();
    if (!name || spec.hasAttribute("data-command-component")) return;
    spec.setAttribute("data-command-component", name);
    const token = $(".ds-spec__token", spec)?.textContent.trim();
    if (token) spec.setAttribute("data-command-hint", token);
    // Provenance (R34-63): name the section the specimen sits in, so a palette
    // result says where the component is documented before it is opened.
    const section = spec.closest("main section[id]");
    const ctx = section
      ? ($(".c-section-head__title", section)?.textContent || $("h2", section)?.textContent || "").replace(/[\u00b6#]/g, "").trim()
      : "";
    if (ctx) spec.setAttribute("data-command-context", ctx);
  });

  // A specimen's demo nav is not chrome (GC-07): inside main, a
  // data-command-nav list is a rendered example (the docs recipe), not a
  // navigation source — the real rail lives outside main. Strip the marker
  // so buildIndex never indexes the demo's links into Navigate.
  $$("main [data-command-nav]").forEach((n) => n.removeAttribute("data-command-nav"));

  // Mobile nav (GC-12): the native <details> stays open after a section link
  // is clicked, leaving the expanded header over the content until re-tapped.
  // Close it on link click; the anchor's own navigation is untouched.
  const mobileNav = $("details.ds-header__mobile-nav");
  mobileNav?.addEventListener("click", (event) => {
    if (event.target.closest("a[href^='#']")) mobileNav.open = false;
  });

  const disclosures = $$("details.ds-code");
  if (!disclosures.length) return;

  const openDisclosure = () => disclosures.find((details) => details.open);

  const close = (details) => {
    if (!details) return;
    details.open = false;
    details.querySelector("summary")?.focus();
  };

  /* One snippet at a time: two floating panels would overlap, and the scrim
     only works for a single focus. */
  disclosures.forEach((details) => {
    details.addEventListener("toggle", () => {
      if (!details.open) {
        if (!openDisclosure()) releaseModal();
        return;
      }
      disclosures.forEach((other) => {
        if (other !== details) other.open = false;
      });
      // WCAG 2.4.11 (Focus Not Obscured, Minimum) is Level AA and carries no
      // exception for author content that happens to be fixed or sticky: while
      // the scrim dims the whole page, every control still in the tab order is
      // a control the reader can focus and cannot see. `inert` is what removes a
      // subtree from the sequential focus ring, from hit-testing and from the
      // accessibility tree at once — a focus trap written by hand would do the
      // first of those three and forget the other two.
      modalise(details);
    });
  });

  let inerted = [];

  /* Modalise the page around `keep` without hiding it. An ancestor cannot be
     made inert, because inert reaches the whole subtree, so what gets inerted
     is the SIBLING of each ancestor — the rail beside the section, the header
     above it, the other sections — all the way out to the body. */
  function modalise(keep) {
    releaseModal();
    for (let el = keep; el && el !== document.body; el = el.parentElement) {
      for (const sib of el.parentElement.children) {
        if (sib === el || sib.inert) continue;
        sib.inert = true;
        inerted.push(sib);
      }
    }
  }

  function releaseModal() {
    inerted.forEach((el) => (el.inert = false));
    inerted = [];
  }

  /* Clicking outside the open example closes it, the way clicking outside a
     dialog does. The scrim is the section's own pseudo-element, so every
     click outside the example lands on the section. */
  document.addEventListener("click", (event) => {
    const current = openDisclosure();
    if (!current) return;
    // The command palette floats above the scrim in the top layer; using it
    // is not an "outside click" on the snippet. Closing here would also yank
    // focus out of the palette field and onto the snippet's summary.
    if (event.target.closest("[data-command-palette]")) return;
    const example = current.closest(".ds-example");
    if (example && example.contains(event.target)) return;
    close(current);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const current = openDisclosure();
    if (!current) return;
    // The command palette owns Escape while it is open.
    const palette = $("[data-command-palette]");
    if (palette && (palette.matches(":popover-open") || palette.classList.contains("is-open"))) {
      return;
    }
    close(current);
  });

  /* §14/§23 map demos — a real engine, not a mock.
     ----------------------------------------------------------------------------
     Every map specimen in the guide mounts a live MapLibre map on OpenFreeMap
     tiles, so the chrome the system ships around the canvas — the zoom
     controls, the attribution, the scale bar, the layer switches, the readout,
     the compass and the hover popup — is exercised against an engine that
     actually pans, zooms and renders, rather than against a grey box.

     Three rules keep this honest:

       * Progressive. With JavaScript off, with the CDN unreachable, or with no
         WebGL (headless CI), `window.maplibregl` is absent or `new Map()` throws
         — both are swallowed, each canvas keeps its text fallback, and the
         authored chrome still paints. Nothing on the page throws.
       * Lazy. Maps mount through an IntersectionObserver as their specimen nears
         the viewport, so a long page never holds nine WebGL contexts at once and
         off-screen sections stay cheap.
       * Scoped. Chrome is wired within the specimen that owns it, never across
         the page, so two maps on one page cannot cross-wire. */
  const initMaps = () => {
    const lib = window.maplibregl;
    if (!lib || typeof lib.Map !== "function") return;

    // MapLibre's own demo style: a whole-world basemap served by the engine's
    // own project, so the guide does not depend on a third-party tile host that
    // can be blocked per site. It is a low-zoom world style (country polygons,
    // no street detail), so every specimen opens at zoom 0.
    const STYLE = "https://demotiles.maplibre.org/style.json";
    const CENTER = [-3.70379, 40.416775]; // Madrid — the readout specimens' centre
    const mounted = new WeakSet();
    const deferred = new WeakSet();

    // A tiny routing graph, contour line and catchment around the centre, so a
    // layer switch toggles real geometry rather than a label. Coordinates are
    // [lon, lat] GeoJSON, the engine's own order.
    const DEMO = {
      routing: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[-3.72, 40.41], [-3.71, 40.418], [-3.70, 40.416], [-3.69, 40.425]] } },
      contour: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[-3.73, 40.42], [-3.71, 40.428], [-3.69, 40.42], [-3.67, 40.428]] } },
      catchment: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[-3.72, 40.41], [-3.70, 40.405], [-3.68, 40.415], [-3.70, 40.425], [-3.72, 40.41]]] } },
    };
    const DEMO_LAYERS = [
      { id: "demo-routing", type: "line", color: "var(--color-primary)", width: 3 },
      { id: "demo-contour", type: "line", color: "var(--color-accent)", width: 2 },
      { id: "demo-catchment", type: "fill", color: "var(--color-accent-soft)" },
    ];

    const addDemoLayers = (map) => {
      // MapLibre paint colors must be real colors, not CSS `var()` (and not
      // oklch/light-dark, which older MapLibre rejects). Resolve the token by
      // setting it as a probe element's `color` and reading the USED value —
      // getPropertyValue on a custom property returns the raw light-dark()
      // expression, but getComputedStyle(el).color resolves it to rgb.
      const probe = document.createElement("div");
      const resolve = (c) => {
        probe.style.color = c;
        document.body.appendChild(probe);
        const v = getComputedStyle(probe).color;
        probe.remove();
        return v;
      };
      DEMO_LAYERS.forEach((def) => {
        const src = def.id.replace("demo-", "");
        if (!map.getSource(def.id)) map.addSource(def.id, { type: "geojson", data: DEMO[src] });
        if (!map.getLayer(def.id)) {
          const color = resolve(def.color);
          const paint = def.type === "fill"
            ? { "fill-color": color, "fill-opacity": 0.25 }
            : { "line-color": color, "line-width": def.width };
          map.addLayer({ id: def.id, type: def.type, source: def.id, paint });
        }
      });
    };

    // Zoom buttons the specimen authors (aria-label "Zoom in"/"Zoom out", or the
    // +/− glyphs) drive the live engine.
    const wireZoom = (scope, map) => {
      scope.querySelectorAll(".c-map-slot__control").forEach((btn) => {
        if (btn.dataset.mapWired) return;
        btn.dataset.mapWired = "1";
        const label = (btn.getAttribute("aria-label") || btn.textContent || "").toLowerCase();
        const out = /out|minus|−|-/.test(label) && !/in\b/.test(label);
        btn.addEventListener("click", () => { try { out ? map.zoomOut() : map.zoomIn(); } catch (e) {} });
      });
    };

    // Layer switches / layer panels toggle a real demo layer. The toggle's index
    // maps onto the demo layer pool, so each authored row drives one layer.
    const wireLayers = (scope, map) => {
      const toggles = Array.from(scope.querySelectorAll(".c-layer-switch__toggle, .c-layer-panel__toggle"));
      toggles.forEach((btn, i) => {
        if (btn.dataset.mapWired) return;
        btn.dataset.mapWired = "1";
        const def = DEMO_LAYERS[i % DEMO_LAYERS.length];
        const apply = () => {
          if (!map.getLayer(def.id)) return;
          const on = btn.getAttribute("aria-pressed") !== "false";
          try { map.setLayoutProperty(def.id, "visibility", on ? "visible" : "none"); } catch (e) {}
        };
        btn.addEventListener("click", () => setTimeout(apply, 0));
        map.on("load", apply);
      });
    };

    // The readout carries the live centre and zoom.
    const wireReadout = (scope, map) => {
      const readout = scope.querySelector(".c-readout");
      if (!readout || readout.dataset.mapWired) return;
      readout.dataset.mapWired = "1";
      const coord = readout.querySelector(".c-readout__value--coord");
      const zoom = readout.querySelector(".c-readout__row:nth-child(2) .c-readout__value");
      const write = () => {
        const c = map.getCenter();
        if (coord) coord.textContent = `${c.lng.toFixed(6)}, ${c.lat.toFixed(6)}`;
        if (zoom) zoom.textContent = map.getZoom().toFixed(1);
      };
      map.on("move", write);
      write();
    };

    // The compass needle follows the map bearing.
    const wireCompass = (scope, map) => {
      const needle = scope.querySelector(".c-compass__needle");
      if (!needle || needle.dataset.mapWired) return;
      needle.dataset.mapWired = "1";
      const n = needle.querySelector(".c-compass__needle--n");
      const s = needle.querySelector(".c-compass__needle--s");
      map.on("rotate", () => {
        const deg = -map.getBearing();
        const pt = (a, d) => {
          const r = (d * Math.PI) / 180;
          return [20 + 16 * Math.sin(r), 20 - 16 * Math.cos(r)];
        };
        const [nx, ny] = pt(0, deg), [sx, sy] = pt(0, deg + 180);
        if (n) n.setAttribute("d", `M ${nx} ${ny} L 20 20 Z`);
        if (s) s.setAttribute("d", `M ${sx} ${sy} L 20 20 Z`);
      });
    };

    // A fixed coordinate readout, not a cursor-following popup: the popup
    // flickered as it chased the pointer. The readout writes to a stable
    // element in the specimen (`.c-map-coords`), so it never moves.
    const wirePopup = (map, scope) => {
      const out = scope.querySelector("[data-map-coords]");
      if (!out) return;
      map.on("mousemove", (e) => {
        out.textContent = `${e.lngLat.lng.toFixed(4)}, ${e.lngLat.lat.toFixed(4)}`;
      });
    };

    const mount = (el, host) => {
      if (mounted.has(el)) return;
      // Defer mounting until the container has a real size. Mounting into a
      // zero-size box (an off-screen, content-visibility-collapsed section)
      // leaves MapLibre with a 0x0 canvas that never recovers, so the basemap
      // stays blank even after the section scrolls into view.
      if (!el.clientWidth || !el.clientHeight) {
        if (deferred.has(el)) return;
        deferred.add(el);
        const ro = new ResizeObserver(() => {
          if (el.clientWidth && el.clientHeight) {
            ro.disconnect();
            deferred.delete(el);
            mount(el, host);
          }
        });
        try { ro.observe(el); } catch (e) { deferred.delete(el); }
        return;
      }
      mounted.add(el);
      const area = el.closest(".c-map-area, .c-map-slot") || el;
      // A contour-map-slot authored with `attribution` renders its own credit
      // when it upgrades (a module, after this classic script runs), so read the
      // attribute too — otherwise the engine's attribution is added and the two
      // double once the host renders.
      const slotHost = el.closest("contour-map-slot");
      const authoredAttribution = !!area.querySelector(".c-map-slot__attribution")
        || !!(slotHost && slotHost.hasAttribute("attribution"));
      const authoredControls = !!area.querySelector(".c-map-slot__controls");
      const authoredScale = !!area.querySelector(".c-map-slot__scale");
      // Capture the no-JS fallback (text) so it can be dropped only once the
      // engine is actually up. Clearing it before `new Map()` left a blank box
      // when WebGL was unavailable or the CDN unreachable — the recurring
      // "blank map" — instead of the authored text fallback.
      const fallback = host ? [] : Array.from(el.childNodes);
      let map;
      try {
        map = new lib.Map({
          container: el,
          style: STYLE,
          center: CENTER,
          zoom: 0,
          // The engine's own attribution/scale are only added when the specimen
          // does not already author them, so the credit line is never doubled.
          attributionControl: !authoredAttribution && (host ? !el.hasAttribute("attribution") : true),
          // No `preserveDrawingBuffer` here: MapLibre 6 hard-codes it to false
          // when it creates its GL context (checked in maplibre-gl-dev.mjs), so
          // passing the option is a no-op and cannot be what keeps a canvas
          // painted.
        });
      } catch (e) {
        mounted.delete(el); // no WebGL — leave the fallback, try nothing else
        return;
      }
      // Drop the no-JS fallback only once the style has rendered. Removing it at
      // construction meant a style request that never landed left an empty
      // canvas over an empty box — a silent blank specimen instead of the
      // authored text fallback the comment above promised.
      map.on("load", () => fallback.forEach((n) => n.remove()));
      if (host && typeof el.attachMap === "function") { try { el.attachMap(map); } catch (e) {} }
      if (!authoredControls) { try { map.addControl(new lib.NavigationControl({ showCompass: true }), "top-right"); } catch (e) {} }
      if (!authoredScale) { try { map.addControl(new lib.ScaleControl({ unit: "metric" }), "bottom-left"); } catch (e) {} }
      if (host && typeof el.attachChrome === "function") {
        // The seam wires the authored zoom / readout / compass itself.
        try { el.attachChrome(map); } catch (e) {}
      } else {
        wireZoom(area, map);
        wireReadout(area, map);
        wireCompass(area, map);
      }
      wireLayers(area, map);
      wirePopup(map, area);
      map.on("load", () => { try { addDemoLayers(map); } catch (e) {} });
    };

    const collect = () => {
      const t = [];
      $$("[data-map]").forEach((el) => { if (!mounted.has(el) && !deferred.has(el)) t.push({ el, host: false }); });
      $$("contour-map-area").forEach((el) => {
        if (el.querySelector("[data-map]")) return; // the [data-map] path owns it
        if (!mounted.has(el) && !deferred.has(el)) t.push({ el, host: true });
      });
      return t;
    };
    // Mount eagerly (a handful of maps is fine), then re-scan on scroll so a
    // map a lazily-hydrated section adds after load is still mounted — the
    // IntersectionObserver missed late-added [data-map] elements, leaving the
    // field-section map blank.
    const mountAll = () => collect().forEach((t) => mount(t.el, t.host));
    mountAll();
    let queued = false;
    const rescan = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; mountAll(); }); };
    window.addEventListener("scroll", rescan, { passive: true });
  };

  // guide.js is a classic script and runs while the document is still parsing;
  // the MapLibre module (v6, ESM) runs after parsing and sets window.maplibregl
  // before DOMContentLoaded. Start then, or on the module's ready event if the
  // order ever differs.
  const startMaps = () => {
    if (window.maplibregl) { initMaps(); return; }
    window.addEventListener("contour:maplibre-ready", initMaps, { once: true });
    // The engine arrives from cdn.jsdelivr.net as a module. A blocker, a CSP or
    // an offline CDN leaves every specimen on its authored text fallback with
    // nothing in the console explaining why, so say it once instead of going
    // quiet — "no request for the style" then has a named cause.
    setTimeout(() => {
      if (!window.maplibregl) {
        console.warn(
          "contour guide: MapLibre never loaded from cdn.jsdelivr.net, so the map specimens keep their text fallback. Open the module request in the Network panel (blocker, CSP, offline, or a proxy).",
        );
      }
    }, 8000);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startMaps, { once: true });
  } else {
    startMaps();
  }
})();
