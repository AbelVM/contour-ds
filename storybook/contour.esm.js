/* ============================================================================
   CONTOUR — behaviour
   ----------------------------------------------------------------------------
   Everything here is progressive enhancement. The page is fully usable with
   JavaScript disabled: tabs fall back to their default panel, disclosures use
   native <details>, and the theme follows the OS.
   ========================================================================= */

(() => {
  "use strict";

  // Idempotent loading: a second <script> tag must not double-bind.
  if (window.Contour && window.Contour.__loaded) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from((root || document).querySelectorAll(sel));

  /* R34-127: two-step destructive confirmation. A `.c-btn--danger[data-confirm]`
     requires a second click within a short window — the first arms it (label →
     "Confirm?"), the second performs the action. Safe default, explicit action,
     no modal, and an armed control restores itself if the reader waits. */
  (() => {
    let armed = null;
    let timer = null;
    const disarm = (btn) => {
      if (btn && btn.dataset.prevLabel !== undefined) btn.textContent = btn.dataset.prevLabel;
      if (btn) delete btn.dataset.armed;
      armed = null;
      clearTimeout(timer);
    };
    document.addEventListener(
      "click",
      (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-btn--danger[data-confirm]") : null;
        if (!btn) return;
        if (armed === btn) { disarm(btn); return; } // second click: proceed
        armed = btn;
        btn.dataset.prevLabel = btn.textContent;
        btn.dataset.armed = "";
        btn.textContent = btn.getAttribute("data-confirm") || "Confirm?";
        clearTimeout(timer);
        timer = setTimeout(() => disarm(btn), 3000);
        e.preventDefault();
        e.stopPropagation();
      },
      true,
    );
  })();

  /* True when the event target is a place where the reader is typing, so a
     single-key shortcut must not steal the character. */
  const isTyping = (el) =>
    !!el &&
    (el.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Anchor landing correction.
     ----------------------------------------------------------------------------
     A same-page anchor scrolls to where the target sits *now*. On a long page
     with `content-visibility: auto` subtrees (specimens, cards, tables) — and
     while web components, maps and fonts are still upgrading — the page keeps
     growing, so the target slides away from the offset the browser is animating
     toward and the browser never retargets mid-flight. The jump lands short, and
     only a second click, measured against the now-settled layout, gets closer.
     This pins the target to the root's `scroll-padding-block-start` offset for a
     short window, re-correcting every frame while late layout keeps moving it.
     Generic: it names no component, only the target element and the root's own
     `scroll-padding-block-start`. */
  let anchorGen = 0;
  const anchorOffset = () => {
    const v = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    return Number.isFinite(v) ? v : 0;
  };
  const correctAnchor = (el, gen) => {
    // Pin, don't snap: the page keeps growing for a moment after the scroll
    // (web-component upgrades, map mounts, font swap, content-visibility
    // hydration), so a single correction is undone by the next reflow. Hold the
    // target at the offset for a short window instead. Starting immediately also
    // overrides the root's `scroll-behavior: smooth` on the first frame — a
    // smooth scroll over a long page drifts too far for one correction to catch.
    const root = document.documentElement;
    const prevAnchor = root.style.overflowAnchor;
    root.style.overflowAnchor = "none"; // stop anchoring undoing each correction
    const until = performance.now() + 2500;
    let first = true;
    const tick = () => {
      if (gen !== anchorGen) {
        root.style.overflowAnchor = prevAnchor;
        return;
      }
      const delta = el.getBoundingClientRect().top - anchorOffset();
      // After the first correction, a large delta means the reader has scrolled
      // well away from the target — pinning would yank them back, the bug not
      // the fix. The first tick always corrects: that is the landing itself.
      if (!first && Math.abs(delta) > window.innerHeight * 3) {
        root.style.overflowAnchor = prevAnchor;
        return;
      }
      first = false;
      if (Math.abs(delta) > 2) {
        // "instant", not "auto": the root sets `scroll-behavior: smooth`, and
        // "auto" would re-run the very animation that landed short.
        window.scrollTo({ top: window.scrollY + delta, behavior: "instant" });
      }
      if (performance.now() < until) setTimeout(tick, 16);
      else root.style.overflowAnchor = prevAnchor;
    };
    tick();
  };
  const settleAnchor = (el) => {
    if (!el) return;
    correctAnchor(el, ++anchorGen);
  };

  /* Jump to an element and keep the address bar in step, without stacking up
     history entries for a single jump. Hoisted to top level so the public
     API (window.Contour.scrollTo) can reach it. */
  const goTo = (el) => {
    if (!el) return;
    if (el.id && location.hash !== "#" + el.id) {
      history.replaceState(null, "", "#" + el.id);
    }
    el.scrollIntoView({
      behavior: reducedMotion.matches ? "auto" : "smooth",
      block: "start",
    });
    settleAnchor(el);
  };

  /* Native same-page anchors (the guide's side rail, any consumer's in-page
     links) scroll by the browser's default action, not through goTo. Let that
     happen, then correct the landing the same way. Capture phase so the target
     is known before the default scroll starts; never preventDefault. */
  document.addEventListener(
    "click",
    (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const a = event.target.closest && event.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (target) settleAnchor(target);
    },
    true,
  );

  /* ---------------------------------------------------------------------
    1. Colour scheme
     The <meta name="color-scheme"> element is the single source of truth.
     CSS maps it onto `color-scheme`, so the cascade stays authoritative and
     the page still follows the OS when no override has been stored.
     --------------------------------------------------------------------- */
  const schemeMeta = () => $('meta[name="color-scheme"]');
  const storedScheme = () => {
    try {
      return localStorage.getItem("contour-scheme") ?? "light dark";
    } catch {
      return "light dark";
    }
  };

  // R37-022: same-document View Transition for theme/density swaps (the tabs
  // behaviour in wc/behaviours.mjs uses the same guard shape). Reduced-motion
  // and unsupported engines swap discretely; a failed transition falls back.
  const withViewTransition = (swap) => {
    const can = typeof document.startViewTransition === "function"
      && !(typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (!can) { swap(); return; }
    try {
      const vt = document.startViewTransition(swap);
      if (vt && vt.ready) vt.ready.catch(() => {});
      if (vt && vt.finished) vt.finished.catch(() => {});
    } catch { swap(); }
  };

  const applyScheme = (value) => {
    withViewTransition(() => renderScheme(value));
    try {
      if (value === "light dark") localStorage.removeItem("contour-scheme");
      else localStorage.setItem("contour-scheme", value);
    } catch {
      /* storage unavailable — the page still renders correctly */
    }
    syncSchemeControls(value);
    announceTheme(value);
  };

  // R34-74: apply the concrete theme to the document without touching storage,
  // so a cross-tab change and the initial paint share one render path and one
  // canonical `contour:theme-change` announcement. Canvas/chart consumers
  // listen for the event to re-read CSS-derived colours instead of waiting for
  // a resize or attribute change.
  const renderScheme = (value) => {
    document.documentElement.classList.add("is-theme-switching");
    const meta = schemeMeta();
    if (meta) meta.setAttribute("content", value);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.remove("is-theme-switching");
      });
    });
  };

  const announceTheme = (value) => {
    const resolved = value === "light dark" ? resolvedScheme() : value;
    window.dispatchEvent(
      new CustomEvent("contour:theme-change", {
        detail: { theme: resolved, source: value === "light dark" ? "system" : "manual", value },
      }),
    );
  };

  const resolvedScheme = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  function syncSchemeControls(value) {
    const resolved = resolvedScheme();
    // The button shows the scheme you will move TO, not the one you are in.
    const rendered = value === "light dark" ? resolved : value;
    const target = rendered === "dark" ? "light" : "dark";

    $$("[data-scheme-toggle]").forEach((btn) => {
      btn.dataset.schemeNext = target;
      btn.setAttribute(
        "aria-label",
        target === "dark" ? "Switch to dark theme" : "Switch to light theme",
      );
      btn.setAttribute(
        "title",
        value === "light dark"
          ? `Following the system (${resolved}). Activate to switch to ${target}.`
          : `Manual: ${value}. Activate to switch to ${target}.`,
      );
    });

    $$("[data-scheme-option]").forEach((el) => {
      const active = el.dataset.schemeOption === value;
      if (el.type === "radio") {
        el.checked = active;
      } else {
        el.setAttribute("aria-checked", String(active));
        el.tabIndex = active ? 0 : -1;
      }
    });
  }

  /* Header button: two states. It shows the currently rendered scheme and
     switches to the opposite of what is on screen. */
  $$("[data-scheme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = storedScheme();
      const rendered = current === "light dark" ? resolvedScheme() : current;
      const target = rendered === "dark" ? "light" : "dark";
      const system = resolvedScheme();
      applyScheme(target === system ? "light dark" : target);
    });
  });

  /* Scheme controls use native radios wherever the choice is exclusive, so
     arrow-key navigation and the checked state come from the platform. */
  $$("[data-scheme-option]").forEach((el) => {
    if (el.type === "radio") {
      el.addEventListener("change", () => applyScheme(el.dataset.schemeOption));
      return;
    }
    el.addEventListener("click", () => applyScheme(el.dataset.schemeOption));
    el.addEventListener("keydown", (event) => {
      const options = $$("[data-scheme-option]").filter((o) => o.type !== "radio");
      const index = options.indexOf(el);
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        options[(index + 1) % options.length].focus();
        options[(index + 1) % options.length].click();
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        const prev = options[(index - 1 + options.length) % options.length];
        prev.focus();
        prev.click();
      }
    });
  });

  window.addEventListener("storage", (event) => {
    // R34-73: a cross-tab change must re-apply the theme, not only relabel the
    // controls. `event.key` is null when storage is cleared and "contour-scheme"
    // when the override is set or removed (removeItem fires with newValue null),
    // so both the set and the removal restore the system choice in every tab.
    if (event.key === null || event.key === "contour-scheme") {
      const value = storedScheme();
      renderScheme(value);
      syncSchemeControls(value);
      announceTheme(value);
    }
    // R37-123: density cross-tab sync (keys owned by section 16 below).
    if (event.key === null || (event.key && event.key.startsWith("contour-density"))) {
      const scopeSel = !event.key ? "html" : event.key.slice("contour-density".length).replace(/^:/, "") || "html";
      const g = densityGroups.find((d) => d.scopeSel === scopeSel);
      if (g) {
        const stored = storedDensity(scopeSel);
        if (stored) applyDensity(g.scope, scopeSel, stored, false);
        else g.scope.removeAttribute("data-density");
        g.options.forEach((o) => o.setAttribute("aria-pressed", String(o.dataset.value === (stored || "comfortable"))));
      }
    }
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    syncSchemeControls(storedScheme());
  });

  syncSchemeControls(storedScheme());

  /* ---------------------------------------------------------------------
    2. Tabs
     --------------------------------------------------------------------- */
  $$("[data-tabs]").forEach((group) => {
    const list = $("[role='tablist']", group);
    const tabs = $$("[role='tab']", list);
    if (!tabs.length) return;

    const activate = (tab, focus = true) => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab, false));
      tab.addEventListener("keydown", (event) => {
        const map = {
          ArrowRight: index + 1,
          ArrowLeft: index - 1,
          Home: 0,
          End: tabs.length - 1,
        };
        if (!(event.key in map)) return;
        event.preventDefault();
        const next = tabs[(map[event.key] + tabs.length) % tabs.length];
        activate(next);
      });
    });
    // Initialise: honor author-marked selection or default to first tab.
    const initialTab = tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
    if (initialTab) activate(initialTab, false);
  });

  /* ---------------------------------------------------------------------
    3. Segmented controls (button variant, aria-pressed based)
     --------------------------------------------------------------------- */
  $$("[data-segmented]").forEach((group) => {
    const options = $$("button", group);
    options.forEach((option) => {
      option.addEventListener("click", () => {
        options.forEach((o) => o.setAttribute("aria-pressed", String(o === option)));
        group.dispatchEvent(
          new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: option.dataset.value } }),
        );
      });
    });
  });

  /* ---------------------------------------------------------------------
    4. Range sliders — paint the filled portion
     --------------------------------------------------------------------- */
  const paintRange = (input) => {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const value = Number(input.value);
    const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
    input.style.setProperty("--fill", `${pct}%`);

    const output = document.getElementById(input.getAttribute("aria-describedby") || "");
    if (output) output.textContent = input.dataset.format ? formatValue(input, value) : value;
  };

  const formatValue = (input, value) => {
    const format = input.dataset.format || "";
    if (format === "deg") return `${value}°`;
    if (format === "ms") return `${value} ms`;
    if (format === "km") return `${value.toFixed(1)} km`;
    if (format === "pct") return `${value}%`;
    return String(value);
  };

  $$('input[type="range"].c-range').forEach((input) => {
    paintRange(input);
    input.addEventListener("input", () => {
      paintRange(input);
      input.dispatchEvent(new CustomEvent("contour:input", { bubbles: true, detail: { value: Number(input.value) } }));
    });
  });

  /* ---------------------------------------------------------------------
    4b. Time slider — play/pause toggle
     --------------------------------------------------------------------- */
  $$('.c-time-slider__play').forEach((btn) => {
    btn.addEventListener('click', () => {
      const playing = btn.getAttribute('data-state') === 'play';
      btn.setAttribute('data-state', playing ? 'pause' : 'play');
      btn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      const use = btn.querySelector('use');
      if (use) use.setAttribute('href', playing ? '#i-pause' : '#i-play');
    });
  });
  $$('.c-time-slider__loop').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
    });
  });

  /* ---------------------------------------------------------------------
    4c. Comparison — draggable before/after divider
     --------------------------------------------------------------------- */
  $$('.c-comparison__divider').forEach((divider) => {
    const container = divider.closest('.c-comparison');
    if (!container) return;
    const setPos = (clientX) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width) return;
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      container.style.setProperty('--comparison-pos', pct + '%');
    };
    divider.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      divider.setPointerCapture(e.pointerId);
      setPos(e.clientX);
    });
    divider.addEventListener('pointermove', (e) => {
      if (divider.hasPointerCapture(e.pointerId)) setPos(e.clientX);
    });
    const release = (e) => {
      if (divider.hasPointerCapture(e.pointerId)) divider.releasePointerCapture(e.pointerId);
    };
    divider.addEventListener('pointerup', release);
    divider.addEventListener('pointercancel', release);
  });

  /* ---------------------------------------------------------------------
    4d. Brush — draggable range selection
     --------------------------------------------------------------------- */
  $$('.c-brush').forEach((brush) => {
    const handles = brush.querySelectorAll('.c-brush__handle');
    const selection = brush.querySelector('.c-brush__selection');
    if (handles.length < 2 || !selection) return;
    const range = brush.parentElement.querySelector('.c-brush__range');
    const setPos = (handle, pct) => {
      pct = Math.max(0, Math.min(100, pct));
      handle.style.insetInlineStart = pct + '%';
      const a = parseFloat(handles[0].style.insetInlineStart) || 0;
      const b = parseFloat(handles[1].style.insetInlineStart) || 100;
      const lo = Math.min(a, b), hi = Math.max(a, b);
      selection.style.insetInlineStart = lo + '%';
      selection.style.inlineSize = (hi - lo) + '%';
      if (range) range.textContent = `${Math.round(lo)} – ${Math.round(hi)} · ${Math.round(hi - lo)}% of the range`;
    };
    handles.forEach((handle) => {
      handle.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        handle.setPointerCapture(e.pointerId);
      });
      handle.addEventListener('pointermove', (e) => {
        if (!handle.hasPointerCapture(e.pointerId)) return;
        const rect = brush.getBoundingClientRect();
        if (!rect.width) return;
        setPos(handle, ((e.clientX - rect.left) / rect.width) * 100);
      });
      const release = (e) => {
        if (handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
      };
      handle.addEventListener('pointerup', release);
      handle.addEventListener('pointercancel', release);
    });
  });

  /* ---------------------------------------------------------------------
    5. Section spy — highlights the current section in every section menu
    (the desktop rail AND the mobile <details> dropdown) from one scroll
    state, so the two never disagree about where the reader is (R34-84).
     --------------------------------------------------------------------- */
  const spyLinks = $$("[data-spy] a");
  if (spyLinks.length) {
    const sections = [
      ...new Set(
        spyLinks
          .map((link) => document.getElementById(link.getAttribute("href")?.slice(1)))
          .filter(Boolean),
      ),
    ];

    const setActive = (id) => {
      spyLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${id}`;
        link.setAttribute("aria-current", active ? "true" : "false");
      });
    };

    // The first entry is active until the observer takes over.
    if (sections[0]) setActive(sections[0].id);

    if ("IntersectionObserver" in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]) setActive(visible[0].target.id);
        },
        { rootMargin: "-20% 0px -70% 0px" },
      );
      sections.forEach((section) => spy.observe(section));
    }
  }

  /* ---------------------------------------------------------------------
    6. Copy to clipboard — the icon becomes a check, so the result is
       visible without reading a toast.
     --------------------------------------------------------------------- */
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* Clipboard API unavailable (insecure context, file://, etc.).
         Fall back to a temporary textarea + execCommand, which works in
         more contexts even though it is deprecated. */
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-9999px";
        ta.style.opacity = "0";
        document.body.append(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch {
        return false;
      }
    }
  };

  document.addEventListener("click", async (event) => {
    const trigger = event.target.closest("[data-copy]");
    if (!trigger) return;

    // A copy button inside a <summary> must not toggle the disclosure.
    if (trigger.closest("summary")) event.preventDefault();

    const selector = trigger.dataset.copy;
    const source = selector ? $(selector) : trigger.previousElementSibling;
    // A numbered code block splits its source into .c-code__line rows, each
    // carrying an aria-hidden .c-code__line-number ruler. textContent would copy
    // the ruler too ("1npm install …2pnpm add …"), so the claim "the copy action
    // writes the code alone" was false (R26-26). Copy the code alone: one line
    // per row, ruler removed. This is scoped to .c-code__line-number — it does
    // NOT strip aria-hidden content generally, and blocks without .c-code__line
    // rows keep the plain textContent path unchanged.
    let text = "";
    if (source) {
      const lines = source.querySelectorAll(".c-code__line");
      if (lines.length) {
        text = Array.from(lines)
          .map((line) => {
            const clone = line.cloneNode(true);
            clone.querySelectorAll(".c-code__line-number").forEach((n) => n.remove());
            return clone.textContent;
          })
          .join("\n")
          .trim();
      } else {
        text = source.textContent?.trim() ?? "";
      }
    }
    if (!text) return;

    const ok = await copyText(text);
    const icon = trigger.querySelector("use");
    const originalHref = icon?.getAttribute("href");
    const originalLabel = trigger.getAttribute("aria-label") || trigger.title;

    if (ok && icon) icon.setAttribute("href", "#i-check");
    trigger.setAttribute("aria-label", ok ? "Copied" : "Copy failed");
    trigger.dataset.copied = String(ok);

    const timer = setTimeout(() => {
      if (!trigger.isConnected) return;
      if (icon && originalHref) icon.setAttribute("href", originalHref);
      trigger.setAttribute("aria-label", originalLabel);
      delete trigger.dataset.copied;
    }, 1600);
  });

  /* ---------------------------------------------------------------------
    7. Toast
     --------------------------------------------------------------------- */
  let toastHost = $("#toast-host");
  // The region is created at load and reused, never created around its own
  // message. A live region that is inserted already containing text is the one
  // case assistive tech is documented not to announce: it watches for changes
  // inside a region that already exists, so a toast that builds itself with its
  // message inside arrives as markup, not as news. (C-28, WCAG 4.1.3.)
  //
  // The attributes are set on WHICHEVER host is used, not only on one this
  // function made. A page may ship its own `<div id="toast-host">` — the guide
  // does — and an early `return` on that existing node would skip the fix in
  // exactly the one place it can be seen working, leaving a change that edits
  // bytes and alters nothing.
  const ensureToastHost = () => {
    if (!toastHost || !document.contains(toastHost)) {
      toastHost = document.createElement("div");
      toastHost.id = "toast-host";
      toastHost.className = "c-toast-host";
      document.body.append(toastHost);
    }
    if (!toastHost.getAttribute("role")) toastHost.setAttribute("role", "status");
    if (!toastHost.hasAttribute("aria-live")) toastHost.setAttribute("aria-live", "polite");
    return toastHost;
  };
  ensureToastHost();
  const showToast = (message, variant = "success") => {
    const host = ensureToastHost();
    if (!host) return;
    const toast = document.createElement("div");
    toast.className = `c-toast c-toast--${variant}`;
    // No role here: the host is the region. A `role="status"` on the toast as
    // well nests one live region inside another, which is how a single message
    // gets announced twice.
    toast.innerHTML = `<span class="c-dot c-dot--${variant === "danger" ? "danger" : "success"}"></span><span></span>`;
    toast.querySelector("span:last-child").textContent = message;
    host.append(toast);

    requestAnimationFrame(() => {
      if (reducedMotion.matches) return;
      toast.animate(
        [
          { opacity: 0, transform: "translateY(0.75rem) scale(0.98)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 240, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
    });

    setTimeout(() => {
      if (reducedMotion.matches) {
        toast.remove();
        return;
      }
      toast.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }).onfinish = () =>
        toast.remove();
    }, 3200);
  };

  $$("[data-toast]").forEach((btn) =>
    btn.addEventListener("click", () => showToast(btn.dataset.toast, btn.dataset.toastVariant)),
  );

  /* ---------------------------------------------------------------------
    8. Counters
     --------------------------------------------------------------------- */
  const counters = $$("[data-count]");
  if (counters.length) {
    const run = (el) => {
      const target = Number(el.dataset.count);
      const decimals = Number(el.dataset.countDecimals || 0);
      const suffix = el.dataset.countSuffix || "";
      if (reducedMotion.matches) {
        el.textContent = target.toFixed(decimals) + suffix;
        return;
      }
      const duration = 1100;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            run(entry.target);
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.4 },
      );
      counters.forEach((el) => obs.observe(el));
    } else {
      counters.forEach(run);
    }
  }

  /* ---------------------------------------------------------------------
    9. Playground — live token overrides
     --------------------------------------------------------------------- */
  const playground = $("[data-playground]");
  if (playground) {
    const scope = $("[data-playground-scope]", playground) || document.documentElement;
    const outputs = $$("[data-playground-out]", playground);

    const write = (key, value) => {
      scope.style.setProperty(key, value);
      outputs.forEach((out) => {
        if (out.dataset.playgroundOut === key) out.textContent = value;
      });
    };

    $$("[data-playground-input]", playground).forEach((input) => {
      const key = input.dataset.playgroundInput;
      const unit = input.dataset.playgroundUnit || "";
      const divisor = Number(input.dataset.playgroundDivisor || 1);

      const handler = () => {
        const raw = Number(input.value);
        write(key, divisor === 1 ? `${raw}${unit}` : `${raw / divisor}`);
      };

      input.addEventListener("input", handler);
      handler();
    });

    const reset = $("[data-playground-reset]", playground);
    reset?.addEventListener("click", () => {
      $$("[data-playground-input]", playground).forEach((input) => {
        input.value = input.defaultValue;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    });
  }

  /* ---------------------------------------------------------------------
   10. Mobile navigation
     --------------------------------------------------------------------- */
  const navToggle = $("[data-nav-toggle]");
  const nav = $("#primary-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
  }

  /* ---------------------------------------------------------------------
   11. Dialog — progressive enhancement over <dialog>
     --------------------------------------------------------------------- */
  $$("[data-dialog-open]").forEach((btn) => {
    const dialog = document.getElementById(btn.dataset.dialogOpen);
    btn.addEventListener("click", () => dialog?.showModal());
  });

  $$("[data-dialog-close]").forEach((btn) => {
    const dialog = btn.closest("dialog");
    btn.addEventListener("click", () => dialog?.close());
  });

  /* ---------------------------------------------------------------------
   11b. Menu / drawer — popover open-close + aria-expanded (T-122)
     --------------------------------------------------------------------- */
  $$("[data-menu-toggle]").forEach((btn) => {
    const menu = document.getElementById(btn.dataset.menuToggle);
    if (!menu) return;
    btn.setAttribute("popovertarget", menu.id);
    menu.addEventListener("toggle", (e) => {
      btn.setAttribute("aria-expanded", String(e.newState === "open"));
    });
  });
  $$("[data-drawer-toggle]").forEach((btn) => {
    const drawer = document.getElementById(btn.dataset.drawerToggle);
    if (!drawer) return;
    btn.setAttribute("popovertarget", drawer.id);
    drawer.addEventListener("toggle", (e) => {
      btn.setAttribute("aria-expanded", String(e.newState === "open"));
    });
  });
  // R35-015: a popover drawer left open across the 56rem breakpoint would stay
  // in the top layer over the wide-screen column. Close any open drawer when the
  // layout crosses into the wide (ordinary-column) mode; the CSS override shows
  // the nav as a column regardless, so the open state is only meaningful on the
  // narrow layout.
  {
    const wide = window.matchMedia("(width >= 56rem)");
    const closeDrawers = () => {
      if (!wide.matches) return;
      $$("[data-drawer-toggle]").forEach((btn) => {
        const drawer = document.getElementById(btn.dataset.drawerToggle);
        if (drawer && drawer.matches(":popover-open")) drawer.hidePopover();
      });
    };
    wide.addEventListener("change", closeDrawers);
  }

  /* ---------------------------------------------------------------------
   11c. Menu — roving focus + arrow keys for the light-DOM pattern
     --------------------------------------------------------------------- */
  // A role="menu" whose items no keyboard can reach is a menu only a mouse
  // can read (R28-19). Mirror wireMenu: one tab stop, ArrowUp/Down wrap,
  // Home/End, Enter/Space activates, a printable character jumps to the first
  // item that starts with it. Skip menus inside hosts that wire their own
  // (contour-menu, contour-dropdown, contour-split-button) — double-binding
  // would move focus twice per keypress.
  $$(".c-menu").forEach((menu) => {
    if (menu.closest("contour-menu, contour-dropdown, contour-split-button")) return;
    const SEL = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";
    const all = () => $$(SEL, menu);
    const enabled = () => all().filter((it) => it.getAttribute("aria-disabled") !== "true");
    if (!all().length) return;
    const rove = (keep) => {
      all().forEach((it) => it.setAttribute("tabindex", it === keep ? "0" : "-1"));
    };
    // The author's own tabindex="0" wins, then the first enabled item.
    const authored = all().find((it) => it.getAttribute("tabindex") === "0");
    rove(authored || enabled()[0] || all()[0]);

    menu.addEventListener("focusin", (e) => {
      const it = e.target.closest(SEL);
      if (it && menu.contains(it)) rove(it);
    });

    menu.addEventListener("click", (e) => {
      const it = e.target.closest(SEL);
      if (!it || !menu.contains(it) || it.getAttribute("aria-disabled") === "true") return;
      const role = it.getAttribute("role");
      const detail = { index: all().indexOf(it), label: it.textContent.trim() };
      if (role === "menuitemcheckbox" || role === "menuitemradio") {
        const checked = it.getAttribute("aria-checked") === "true";
        it.setAttribute("aria-checked", String(!checked));
        detail.checked = !checked;
      }
      it.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, detail }));
    });

    menu.addEventListener("keydown", (e) => {
      const its = enabled();
      const idx = its.indexOf(e.target);
      if (idx < 0) return;
      const move = (next) => {
        if (!next) return;
        e.preventDefault();
        // Own the key: a page-level handler (a tour, a shortcut layer) must
        // not also act on an arrow the menu already consumed.
        e.stopPropagation();
        next.focus();
        rove(next);
      };
      if (e.key === "ArrowDown") move(its[(idx + 1) % its.length]);
      else if (e.key === "ArrowUp") move(its[(idx - 1 + its.length) % its.length]);
      else if (e.key === "Home") move(its[0]);
      else if (e.key === "End") move(its[its.length - 1]);
      else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        its[idx].click();
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const ch = e.key.toLowerCase();
        const match = its.find((it) => it.textContent.trim().toLowerCase().startsWith(ch));
        if (match) move(match);
      }
    });
  });

  /* ---------------------------------------------------------------------
   12. Alerts — dismiss
     --------------------------------------------------------------------- */
  $$("[data-alert-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const alertEl = btn.closest(".c-alert");
      if (!alertEl) return;
      const animation = alertEl.animate(
        [{ opacity: 1 }, { opacity: 0, transform: "translateX(-8px)" }],
        { duration: 180, easing: "ease-in" },
      );
      animation.onfinish = () => alertEl.remove();
    });
  });

  /* ---------------------------------------------------------------------
   13. Tooltips — native popover where available, title fallback otherwise
     --------------------------------------------------------------------- */
  if ("popover" in HTMLElement.prototype) {
    $$("[data-tooltip]").forEach((trigger) => {
      const tip = document.getElementById(trigger.dataset.tooltip);
      if (!tip) return;
      trigger.setAttribute("popovertarget", tip.id);
      trigger.setAttribute("aria-describedby", tip.id);
    });
  } else {
    $$("[data-tooltip]").forEach((trigger) => {
      const tip = document.getElementById(trigger.dataset.tooltip);
      if (!tip) return;
      trigger.setAttribute("title", tip.textContent.trim());
    });
  }

  /* ---------------------------------------------------------------------
   14. Command palette
     The index is built from the page itself, so renaming a section can
     never leave a stale search result behind.
     --------------------------------------------------------------------- */
  const palette = $("[data-command-palette]");

  if (palette) {
    const field = $("[data-command-field]", palette);
    const list = $("[data-command-list]", palette);
    const empty = $("[data-command-empty]", palette);
    // The palette starts closed. Static markup may ship aria-expanded="true"
    // (the guide's does); correct the state before the first open so the
    // combobox never announces an expanded list that is not there (GC-09).
    field?.setAttribute("aria-expanded", "false");
    const supportsPopover = typeof palette.showPopover === "function";
    let index = [];
    let filtered = [];
    let active = 0;

    /* Recent results (R34-63): the palette remembers the last few commands the
       reader ran this session and surfaces them first when it opens empty, so a
       repeated jump is one keystroke. Session memory only — no storage, so a
       blocked-storage context is unaffected. */
    const RECENT_MAX = 5;
    const recent = [];
    const recentKey = (cmd) => cmd.group + "\u0000" + cmd.title;
    const rememberRecent = (cmd) => {
      const key = recentKey(cmd);
      const at = recent.findIndex((r) => recentKey(r) === key);
      if (at !== -1) recent.splice(at, 1);
      recent.unshift({ group: cmd.group, title: cmd.title });
      if (recent.length > RECENT_MAX) recent.length = RECENT_MAX;
    };

    /* Subsequence match with a bonus for prefix and substring hits. */
    const fuzzy = (query, text) => {
      if (!query) return { score: 0, hits: [] };
      const q = query.toLowerCase();
      const t = text.toLowerCase();
      const hits = [];
      let ti = 0;
      let score = 0;
      let streak = 0;
      for (const ch of q) {
        if (ch === " ") continue;
        const found = t.indexOf(ch, ti);
        if (found === -1) return null;
        hits.push(found);
        streak = found === ti ? streak + 1 : 0;
        score += 10 + streak * 6 - Math.min(found - ti, 8);
        ti = found + 1;
      }
      if (t.startsWith(q)) score += 40;
      else if (t.includes(q)) score += 25;
      score -= text.length * 0.12;
      return { score, hits };
    };


    const buildIndex = () => {
      const found = [];
      const push = (group, title, hint, icon, run, context) => {
        if (!title) return;
        found.push({ group, title, hint, icon, run, context: context || "" });
      };

      // Navigation: any list marked as a command source.
      $$("[data-command-nav] a[href]").forEach((a) => {
        // The label is the link's own text, without any trailing badge.
        const clone = a.cloneNode(true);
        clone.querySelectorAll(".c-docs-nav__badge, .c-badge, .c-tag, .c-kbd").forEach((n) => n.remove());
        push(
          a.dataset.commandGroup || "Navigate",
          clone.textContent.trim(),
          a.dataset.commandHint || "",
          a.dataset.commandIcon || "i-file",
          () => {
            // Scroll through goTo(), the same path Sections entries use: a
            // bare location.hash assignment is a silent no-op when the hash
            // already equals the target — no hashchange, no scroll (GC-08).
            const href = a.getAttribute("href");
            const target = href.startsWith("#")
              ? document.getElementById(href.slice(1))
              : null;
            if (target) goTo(target);
            else location.hash = href;
          },
        );
      });

      // Components: a page marks its searchable specimens with
      // data-command-component (the guide marks every specimen head). The
      // palette promises "Search components, sections and actions"; without
      // this block the promise was false — kpi/button/dialog matched nothing
      // (R28-16). The title is the component's name, the hint its selector.
      $$("[data-command-component]").forEach((el) => {
        push(
          "Components",
          el.dataset.commandComponent,
          el.dataset.commandHint || "",
          el.dataset.commandIcon || "i-grid",
          () => goTo(el),
          el.dataset.commandContext || "",
        );
      });

      // Sections of the current document, however they are marked up.
      $$("main section[id]").forEach((section) => {
        const heading =
          $(".c-section-head__title", section) ||
          $("h2", section) ||
          $("h3", section);
        push(
          "Sections",
          heading ? heading.textContent.replace(/[\u00b6#]/g, "").trim() : "",
          section.id,
          "i-hash",
          () => goTo(section),
        );
      });

      $$("main h2[id], main h3[id]").forEach((h) => {
        push(
          "Sections",
          h.textContent.replace(/[\u00b6#]/g, "").trim(),
          h.tagName === "H2" ? "Section" : "Subsection",
          "i-hash",
          () => goTo(h),
        );
      });

      $$("[data-command-action]").forEach((b) => {
        push(
          "Actions",
          b.dataset.commandAction,
          b.dataset.commandHint || "",
          b.dataset.commandIcon || "i-zap",
          () => b.click(),
        );
      });

      // Registered commands (T-99): a consumer's declarative shortcuts.
      commandRegistry.forEach((cmd) => {
        push(
          "Commands",
          cmd.label,
          cmd.shortcut || "",
          "i-zap",
          () => cmd.run(),
        );
      });

      return found;
    };

    const escapeHtml = (text) =>
      text.replace(/[&<>"]/g, (c) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
      })[c]);

    const highlight = (text, hits) => {
      if (!hits?.length) return escapeHtml(text);
      const set = new Set(hits);
      let html = "";
      for (let i = 0; i < text.length; i++) {
        html += set.has(i)
          ? '<mark class="c-command__mark">' + escapeHtml(text[i]) + "</mark>"
          : escapeHtml(text[i]);
      }
      return html;
    };

    /* Match the title first: a title hit is what the user is looking for,
       so it outranks a hint or group hit and carries the highlight
       indices with it. */
    const matchCommand = (query, cmd) => {
      const title = fuzzy(query, cmd.title);
      if (title) {
        // An exact title match is what the reader typed; lift it above every
        // fuzzy hit so "button" lands Button first, not a substring match.
        const exact = query && cmd.title.toLowerCase() === query.toLowerCase() ? 40 : 0;
        return { score: title.score + 24 + exact, hits: title.hits, hintHits: [] };
      }
      const hint = fuzzy(query, cmd.hint);
      if (hint) return { score: hint.score + 8, hits: [], hintHits: hint.hits };
      const group = fuzzy(query, cmd.group);
      if (group) return { score: group.score, hits: [], hintHits: [] };
      return null;
    };

    const items = () => $$(".c-command__item", list);

    function setActive(position) {
      const all = items();
      if (!all.length) {
        field.removeAttribute("aria-activedescendant");
        return;
      }
      active = (position + all.length) % all.length;
      all.forEach((el, i) => el.setAttribute("aria-selected", String(i === active)));
      const activeEl = all[active];
      if (activeEl && !activeEl.id) activeEl.id = "command-item-" + active;
      if (activeEl) field.setAttribute("aria-activedescendant", activeEl.id);
      all[active].scrollIntoView({ block: "nearest" });
    }

    const render = () => {
      const query = field.value.trim();
      const recentKeys = new Set(recent.map(recentKey));
      filtered = index
        .map((cmd) => {
          const match = matchCommand(query, cmd);
          return match ? Object.assign({}, cmd, match) : null;
        })
        .filter(Boolean)
        // With an empty query, lift this session's recent commands into a
        // "Recent" group at the top; a typed query keeps the real groups.
        .map((cmd) =>
          !query && recentKeys.has(recentKey(cmd))
            ? Object.assign({}, cmd, { group: "Recent", score: cmd.score + 100 })
            : cmd,
        )
        .sort((a, b) => b.score - a.score);

      if (!filtered.length) {
        list.innerHTML = "";
        if (empty) empty.hidden = false;
        return;
      }
      if (empty) empty.hidden = true;

      const groups = new Map();
      filtered.forEach((cmd) => {
        if (!groups.has(cmd.group)) groups.set(cmd.group, []);
        groups.get(cmd.group).push(cmd);
      });

      list.innerHTML = Array.from(groups, ([group, cmds]) => {
        const rows = cmds
          .map((cmd) => {
            const position = filtered.indexOf(cmd);
            const safeGroup = escapeHtml(group);
            // Provenance (R34-63): the hint line carries the group, the
            // selector, and — when the page supplied it — the owning context
            // (the section a component specimen lives in), so a result says
            // where it comes from before it is opened.
            const parts = [];
            if (cmd.hint) parts.push(highlight(cmd.hint, cmd.hintHits));
            if (cmd.context) parts.push(escapeHtml(cmd.context));
            const hint = parts.length ? safeGroup + " \u00b7 " + parts.join(" \u00b7 ") : safeGroup;
            return (
              '<button class="c-command__item" role="option" aria-selected="false" tabindex="-1" id="command-item-' +
              position +
              '" data-index="' +
              position +
              '" type="button">' +
              '<span class="c-command__item-icon"><svg aria-hidden="true"><use href="#' +
              escapeHtml(cmd.icon) +
              '"/></svg></span>' +
              '<span class="c-command__item-body">' +
              '<span class="c-command__item-title">' +
              highlight(cmd.title, cmd.hits) +
              "</span>" +
              '<span class="c-command__item-hint">' +
              hint +
              "</span>" +
              "</span>" +
              "</button>"
            );
          })
          .join("");
        return (
          '<div class="c-command__group"><div class="c-command__group-title">' +
          escapeHtml(group) +
          "</div>" +
          rows +
          "</div>"
        );
      }).join("");

      setActive(0);
    };

    let lastFocus = null;

    const open = () => {
      lastFocus = document.activeElement;
      index = buildIndex();
      field.value = "";
      render();
      field.setAttribute("aria-expanded", "true");
      // A page may have modalised around an open disclosure and inerted the
      // palette's subtree. A top-layer popover still shows while inert, but
      // it cannot take focus — a visible, dead palette (GC-03). Release the
      // palette's own ancestor chain. A closed popover is display:none, so
      // leaving the chain released cannot leak focus or clicks back into the
      // page once the palette closes again.
      for (let el = palette; el && el !== document.body; el = el.parentElement) {
        if (el.inert) el.inert = false;
      }
      if (supportsPopover) palette.showPopover();
      else palette.classList.add("is-open");
      requestAnimationFrame(() => field.focus());
    };

    const close = () => {
      field.setAttribute("aria-expanded", "false");
      field.removeAttribute("aria-activedescendant");
      if (supportsPopover) palette.hidePopover();
      else palette.classList.remove("is-open");
      if (lastFocus && typeof lastFocus.focus === "function" && document.contains(lastFocus)) {
        try { lastFocus.focus(); } catch (e) {}
      }
      lastFocus = null;
    };

    const isOpen = () =>
      supportsPopover
        ? palette.matches(":popover-open")
        : palette.classList.contains("is-open");

    field?.addEventListener("input", render);

    field?.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive(active + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive(active - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        const all = items();
        if (all[active]) all[active].click();
      } else if (event.key === "Escape") {
        // Escape clears the query first, and only closes on a second press.
        if (field.value) {
          event.preventDefault();
          field.value = "";
          render();
        } else {
          // Own the key: the page behind may have its own Escape contract
          // (an open snippet disclosure). Closing the palette must not also
          // dismiss the layer underneath — guide.js yields Escape to the
          // palette while it is open, and this keeps that yield true.
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }
    });

    list?.addEventListener("click", (event) => {
      const item = event.target.closest(".c-command__item");
      if (!item) return;
      const cmd = filtered[Number(item.dataset.index)];
      if (!cmd) return;
      close();
      rememberRecent(cmd);
      cmd.run();
    });

    document.addEventListener("keydown", (event) => {
      if (
        event.key.toLowerCase() === "k" &&
        (event.metaKey || event.ctrlKey) &&
        !isTyping(event.target)
      ) {
        event.preventDefault();
        if (isOpen()) close();
        else open();
        return;
      }

      // "/" opens the palette, the way a search field would — but only when
      // the reader is not already typing somewhere.
      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isTyping(event.target)
      ) {
        event.preventDefault();
        if (!isOpen()) open();
      }

      // "?" shows the keyboard shortcut help overlay.
      if (
        event.key === "?" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isTyping(event.target)
      ) {
        event.preventDefault();
        const overlay = document.querySelector("[data-shortcut-overlay]");
        if (overlay) {
          if (overlay.hasAttribute("hidden")) {
            overlay.removeAttribute("hidden");
          } else {
            overlay.setAttribute("hidden", "");
          }
        }
        return;
      }

      // Escape closes the shortcut overlay.
      if (event.key === "Escape") {
        const overlay = document.querySelector("[data-shortcut-overlay]");
        if (overlay && !overlay.hasAttribute("hidden")) {
          overlay.setAttribute("hidden", "");
        }
      }

      // Registered command shortcuts (T-99): run a command whose shortcut
      // matches the pressed key combination.
      if (!isTyping(event.target)) {
        const mod = event.metaKey || event.ctrlKey;
        for (const cmd of commandRegistry) {
          if (!cmd.shortcut) continue;
          const parts = String(cmd.shortcut).toLowerCase().split("+").map((p) => p.trim());
          const needsMod = parts.includes("mod") || parts.includes("ctrl") || parts.includes("meta");
          const key = parts.filter((p) => !["mod", "ctrl", "meta", "shift", "alt"].includes(p))[0];
          if (needsMod !== mod) continue;
          if (parts.includes("shift") !== event.shiftKey) continue;
          if (parts.includes("alt") !== event.altKey) continue;
          if (key && event.key.toLowerCase() === key) {
            event.preventDefault();
            cmd.run();
            return;
          }
        }
      }
    });

    $$("[data-command-open]").forEach((btn) =>
      btn.addEventListener("click", (event) => {
        event.preventDefault();
        open();
      }),
    );
  }

  /* ---------------------------------------------------------------------
   15. Sortable tables
     --------------------------------------------------------------------- */
  $$("table[data-sortable]").forEach((table) => {
    const headers = $$("th[aria-sort]", table);
    const tbody = table.tBodies[0];
    if (!tbody) return;

    headers.forEach((th) => {
      th.setAttribute("tabindex", "0");
      th.setAttribute("role", "columnheader");

      const apply = () => {
        const type = th.dataset.sortType || "text";
        const dir = th.getAttribute("aria-sort") === "ascending" ? -1 : 1;
        headers.forEach((h) => {
          if (h !== th) h.setAttribute("aria-sort", "none");
        });
        th.setAttribute("aria-sort", dir === 1 ? "ascending" : "descending");

        const rows = Array.from(tbody.rows);
        rows.sort((a, b) => {
          const av = a.cells[th.cellIndex]?.dataset.value ?? a.cells[th.cellIndex]?.textContent.trim() ?? "";
          const bv = b.cells[th.cellIndex]?.dataset.value ?? b.cells[th.cellIndex]?.textContent.trim() ?? "";
          if (type === "number") return (parseFloat(av) || 0) * dir - (parseFloat(bv) || 0) * dir;
          return av.localeCompare(bv, undefined, { numeric: true }) * dir;
        });
        rows.forEach((row) => tbody.append(row));
      };

      th.addEventListener("click", apply);
      th.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          apply();
        }
      });
    });
  });

  /* ---------------------------------------------------------------------
    16. Undo/Redo chrome (R37-075)
      Libreship's @libreship/core owns the undo/redo ENGINE (history stack).
      Contour scope is chrome only: buttons + keyboard shortcuts + disabled
      states bound to a host-provided history object.

      Interface (ContourHistory):
        - undo(): void — perform an undo step
        - redo(): void — perform a redo step
        - canUndo(): boolean — whether undo is available
        - canRedo(): boolean — whether redo is available
        - subscribe?(fn): () => void — optional; called with (canUndo, canRedo)
          when state changes. If absent, chrome polls on click/focus.

      Buttons: [data-undo], [data-redo] (any element, typically .c-btn).
      Keyboard: Ctrl/Cmd+Z undo, Ctrl+Shift+Z / Ctrl+Y redo.
      Guard: shortcuts only fire when target is NOT an editable field
      (input/textarea/select/contentEditable) — native field undo must win.
      Exposed helper: window.ContourUndoChrome = { bind(history) } — rebinds
      to a new history object without globals.
      --------------------------------------------------------------------- */
  (() => {
    let currentHistory = window.ContourHistory || null;
    let unsubscribe = null;

    const undoBtnSel = "[data-undo]";
    const redoBtnSel = "[data-redo]";

    const syncButtons = (history) => {
      const canU = history && typeof history.canUndo === "function" ? history.canUndo() : false;
      const canR = history && typeof history.canRedo === "function" ? history.canRedo() : false;
      $$(undoBtnSel).forEach((btn) => {
        btn.disabled = !canU;
        btn.setAttribute("aria-disabled", String(!canU));
      });
      $$(redoBtnSel).forEach((btn) => {
        btn.disabled = !canR;
        btn.setAttribute("aria-disabled", String(!canR));
      });
    };

    const wireButtons = () => {
      // Handlers read currentHistory at click time, not the bind-time capture:
      // ContourUndoChrome.bind(newHistory) must retarget already-wired buttons
      // (the __undoWired guard prevents duplicate listeners, so a captured
      // history would go stale on rebind).
      $$(undoBtnSel).forEach((btn) => {
        if (btn.__undoWired) return;
        btn.__undoWired = true;
        btn.addEventListener("click", () => {
          if (currentHistory && typeof currentHistory.undo === "function" && currentHistory.canUndo()) currentHistory.undo();
        });
      });
      $$(redoBtnSel).forEach((btn) => {
        if (btn.__redoWired) return;
        btn.__redoWired = true;
        btn.addEventListener("click", () => {
          if (currentHistory && typeof currentHistory.redo === "function" && currentHistory.canRedo()) currentHistory.redo();
        });
      });
    };

    const pollIfNeeded = (history) => {
      if (history && typeof history.subscribe !== "function") {
        $$(undoBtnSel + ", " + redoBtnSel).forEach((btn) => {
          if (btn.__undoPollWired) return;
          btn.__undoPollWired = true;
          btn.addEventListener("focus", () => syncButtons(currentHistory), { passive: true });
          btn.addEventListener("click", () => syncButtons(currentHistory), { passive: true });
        });
      }
    };

    const bindHistory = (history) => {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
      currentHistory = history;
      if (history && typeof history.subscribe === "function") {
        unsubscribe = history.subscribe(() => syncButtons(history));
      }
      syncButtons(history);
      wireButtons();
      pollIfNeeded(history);
    };

    // Initial bind from global (if present at load time)
    if (currentHistory) bindHistory(currentHistory);

    // Keyboard shortcuts (global, guarded by isTyping)
    document.addEventListener("keydown", (event) => {
      if (!currentHistory) return;
      if (isTyping(event.target)) return;
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      if (event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        if (currentHistory.canUndo()) currentHistory.undo();
      } else if ((event.key.toLowerCase() === "z" && event.shiftKey) || (event.key.toLowerCase() === "y" && !event.shiftKey)) {
        event.preventDefault();
        if (currentHistory.canRedo()) currentHistory.redo();
      }
    });

    // Public rebind helper
    window.ContourUndoChrome = Object.freeze({
      bind: (history) => {
        bindHistory(history);
      },
    });
  })();

  /* ---------------------------------------------------------------------
    17. Density toggle
      R37-123: density persists like scheme. Global (html-scoped) toggles use
      `contour-density`; subtree scopes use `contour-density:<selector>`. The
      comfortable default removes the key (no attribute = comfortable),
      mirroring scheme's "light dark" removal. Restore runs on init and
      cross-tab changes re-apply via the storage listener in section 1.
      Pre-paint: pages with an html-scoped toggle should set data-density in
      an inline head script from localStorage (the scheme inline script in
      templates/ is the pattern); subtree scopes restore post-paint here.
      --------------------------------------------------------------------- */
  const densityKey = (scopeSel) => (scopeSel === "html" ? "contour-density" : `contour-density:${scopeSel}`);
  const storedDensity = (scopeSel) => {
    try { return localStorage.getItem(densityKey(scopeSel)); } catch { return null; }
  };
  const applyDensity = (scope, scopeSel, value, persist = true) => {
    // R37-022: user-driven density swaps crossfade via View Transition;
    // restores (persist=false) apply discretely before paint settles.
    if (persist) withViewTransition(() => scope.setAttribute("data-density", value));
    else scope.setAttribute("data-density", value);
    if (!persist) return;
    try {
      if (value === "comfortable") localStorage.removeItem(densityKey(scopeSel));
      else localStorage.setItem(densityKey(scopeSel), value);
    } catch { /* storage unavailable — the page still renders correctly */ }
  };
  const densityGroups = [];
  $$("[data-density-toggle]").forEach((group) => {
    const scopeSel = group.dataset.densityToggle;
    const scope = document.querySelector(scopeSel) || document;
    const options = $$("button", group);
    densityGroups.push({ group, scope, scopeSel, options });
    const stored = storedDensity(scopeSel);
    if (stored) {
      applyDensity(scope, scopeSel, stored, false);
      options.forEach((o) => o.setAttribute("aria-pressed", String(o.dataset.value === stored)));
    }
    options.forEach((option) => {
      option.addEventListener("click", () => {
        options.forEach((o) => o.setAttribute("aria-pressed", String(o === option)));
        applyDensity(scope, scopeSel, option.dataset.value);
      });
    });
  });
  // R37-123: the preference contract, exposed for consumers and agents.
  window.ContourPrefs = Object.freeze({
    scheme: storedScheme,
    setScheme: applyScheme,
    density: () => storedDensity("html"),
    setDensity: (value) => {
      const g = densityGroups.find((d) => d.scopeSel === "html");
      if (g) {
        g.options.forEach((o) => o.setAttribute("aria-pressed", String(o.dataset.value === value)));
        applyDensity(g.scope, "html", value);
      } else {
        applyDensity(document.documentElement, "html", value);
      }
    },
  });

  /* ---------------------------------------------------------------------
   17. Table of contents scroll-spy
     --------------------------------------------------------------------- */
  const tocLinks = $$("[data-toc] a");
  if (tocLinks.length) {
    const headings = tocLinks
      .map((link) => document.getElementById(link.getAttribute("href")?.slice(1)))
      .filter(Boolean);

    const setCurrent = (id) => {
      tocLinks.forEach((link) => {
        link.setAttribute("aria-current", link.getAttribute("href") === `#${id}` ? "true" : "false");
      });
    };

    if ("IntersectionObserver" in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]) setCurrent(visible[0].target.id);
        },
        { rootMargin: "-15% 0px -75% 0px" },
      );
      headings.forEach((h) => spy.observe(h));
    }
  }

  /* ---------------------------------------------------------------------
     18. Removable filter pills and tags
     --------------------------------------------------------------------- */
  document.addEventListener("click", (event) => {
    const remove = event.target.closest("[data-remove]");
    if (!remove) return;
    const target = remove.closest("[data-removable]") || remove.parentElement;
    target?.remove();
  });

  /* ---------------------------------------------------------------------
     18b. Chart API (T-54) — a scale, a tick generator, a datum layer.
     No charting library; the frame is Contour's own. The consumer owns the
     geometry; the system owns the vocabulary.
     --------------------------------------------------------------------- */
  function linearScale(domain, range) {
    const [d0, d1] = domain;
    const [r0, r1] = range;
    const span = d1 - d0 || 1;
    return (v) => r0 + ((v - d0) / span) * (r1 - r0);
  }

  function niceTicks(min, max, count) {
    count = count || 5;
    const span = max - min || 1;
    const step = Math.pow(10, Math.floor(Math.log10(span / count)));
    const err = (count * step) / span;
    if (!isFinite(step) || step <= 0) return [min, max];
    let niceStep = step;
    if (!isFinite(niceStep) || niceStep <= 0) niceStep = step || 1;
    if (err <= 0.15) niceStep = 10 * step;
    else if (err <= 0.35) niceStep = 5 * step;
    else if (err <= 0.75) niceStep = 2 * step;
    const niceMin = Math.floor(min / niceStep) * niceStep;
    const niceMax = Math.ceil(max / niceStep) * niceStep;
    const ticks = [];
    for (let v = niceMin; v <= niceMax + niceStep / 2; v += niceStep) {
      ticks.push(Math.round(v * 1e9) / 1e9);
    }
    return ticks;
  }

  function datum(x, y, r) {
    r = r || 3;
    return { cx: x, cy: y, r: r };
  }

  /* ---------------------------------------------------------------------
     18c. Command registry (T-99) — a declarative shortcut format.
     A consumer registers commands; the palette reads them. The guard
     (editable-target) is absolute.
     --------------------------------------------------------------------- */
  const commandRegistry = [];
  function registerCommand(cmd) {
    if (!cmd || !cmd.id || typeof cmd.id !== "string") return;
    if (cmd.label != null && typeof cmd.label !== "string") return;
    if (cmd.shortcut != null && typeof cmd.shortcut !== "string") return;
    if (cmd.run != null && typeof cmd.run !== "function") return;
    commandRegistry.push(Object.freeze({
      id: cmd.id,
      label: cmd.label || cmd.id,
      shortcut: cmd.shortcut || null,
      run: typeof cmd.run === "function" ? cmd.run : function () {},
    }));
  }
  function listCommands() { return commandRegistry.slice(); }

  /* ---------------------------------------------------------------------
     19. Public API
     The system's behaviour is progressive enhancement, but a consumer who
     wants a toast, a theme setter, a copy action or a scroll-to-section
     helper should not have to reimplement them. Four functions, one
     namespace, a version.
     --------------------------------------------------------------------- */
  // Colour-vision preview producer (T-134).
  $$("[data-cvd-toggle]").forEach((group) => {
    // The preview is document-wide by default (R26-64). The producer used to be
    // hard-wired to the guide's #data section — nine sections from where the
    // control sits — so it previewed only those charts and nothing beside the
    // reader. A named data-cvd-scope narrows it; otherwise every chart and
    // datamark in the document is previewed, so the effect is not remote-only.
    // The system script must not hard-code a guide section id.
    const scope =
      (group.dataset.cvdScope && document.getElementById(group.dataset.cvdScope)) ||
      document.documentElement;
    const targets = () => $$(".u-cvd-target, .c-chart, .c-datamark", scope);
    $$("button", group).forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.dataset.cvdValue || "";
        targets().forEach((el) => {
          if (value) el.setAttribute("data-cvd", value);
          else el.removeAttribute("data-cvd");
        });
        $$("button", group).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });
  });

  // Theme-set switcher producer (T-148).
  $$("[data-theme-set]").forEach((group) => {
    $$("button", group).forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.dataset.themeValue || "";
        if (value) document.documentElement.setAttribute("data-theme", value);
        else document.documentElement.removeAttribute("data-theme");
        $$("button", group).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });
  });

  // Interface-profile producer (T-98): toggles [data-profile] on a scope.
  $$("[data-profile-toggle]").forEach((group) => {
    const scope = document.getElementById(group.dataset.profileScope || "data") || document.documentElement;
    $$("button", group).forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.dataset.profileValue || "";
        if (value) scope.setAttribute("data-profile", value);
        else scope.removeAttribute("data-profile");
        $$("button", group).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });
  });

  // Motion-pause producer (C-26) for the [data-motion] mechanism in
  // utilities.css. WCAG 2.2.2 is Level A, and prefers-reduced-motion does not
  // discharge it: that is an operating-system setting, and the criterion asks
  // for a control on the page. So the system ships the mechanism and the author
  // ships the button that drives it.
  // "auto" is the default and is taken off rather than written, which leaves
  // the media query in charge until the reader overrides it.
  $$("[data-motion-toggle]").forEach((group) => {
    // A reader pause is a PAGE-level mechanism (WCAG 2.2.2, R26-63): it must
    // reach every animation on the page, not only the demo region a toggle
    // happens to sit beside. A page's own infinite motion can live outside any
    // demo scope, so a toggle confined to `data-motion-scope` would pause the
    // demo and leave that motion running. The attribute therefore lands on the
    // document root, which the `[data-motion] *` descendant rules in
    // utilities.css pause wholesale (pseudo-elements included). A named
    // `data-motion-scope` still receives it, so a scoped demo's own element
    // carries the attribute for inspection, but the pause is never confined to
    // that scope.
    const scope =
      (group.dataset.motionScope && document.getElementById(group.dataset.motionScope)) || null;
    const targets = scope ? [document.documentElement, scope] : [document.documentElement];
    $$("button", group).forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.dataset.motionValue || "auto";
        targets.forEach((el) => {
          if (value === "auto") el.removeAttribute("data-motion");
          else el.setAttribute("data-motion", value);
        });
        $$("button", group).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });
  });

  /* ---------------------------------------------------------------------
   19. Contour plot — marching squares over a 2D field (signature motif)
     Generates isolines from a grid of values. The same algorithm as
     tools/contour-gen.py, ported to the browser.
     --------------------------------------------------------------------- */
  const marchingSquares = (grid, level) => {
    const rows = grid.length;
    const cols = grid[0].length;
    const segments = [];

    const lerp = (a, b, va, vb) => {
      if (vb === va) return 0.5;
      return (level - va) / (vb - va);
    };

    for (let y = 0; y < rows - 1; y++) {
      for (let x = 0; x < cols - 1; x++) {
        const tl = grid[y][x];
        const tr = grid[y][x + 1];
        const bl = grid[y + 1][x];
        const br = grid[y + 1][x + 1];

        const code =
          (tl >= level ? 8 : 0) |
          (tr >= level ? 4 : 0) |
          (br >= level ? 2 : 0) |
          (bl >= level ? 1 : 0);

        if (code === 0 || code === 15) continue;

        const top = { x: x + lerp(tl, tr, tl, tr), y: y };
        const right = { x: x + 1, y: y + lerp(tr, br, tr, br) };
        const bottom = { x: x + lerp(bl, br, bl, br), y: y + 1 };
        const left = { x: x, y: y + lerp(tl, bl, tl, bl) };

        // Asymptotic decider for saddle cases (5 and 10).
        let connect;
        if (code === 5) {
          const center = (tl + tr + bl + br) / 4;
          connect = center >= level ? "top-bottom" : "left-right";
        } else if (code === 10) {
          const center = (tl + tr + bl + br) / 4;
          connect = center >= level ? "left-right" : "top-bottom";
        }

        switch (code) {
          case 1: case 14: segments.push([left, bottom]); break;
          case 2: case 13: segments.push([bottom, right]); break;
          case 3: case 12: segments.push([left, right]); break;
          case 4: case 11: segments.push([top, right]); break;
          case 6: case 9: segments.push([top, bottom]); break;
          case 7: case 8: segments.push([left, top]); break;
          case 5:
            if (connect === "top-bottom") {
              segments.push([top, bottom]);
              segments.push([left, right]);
            } else {
              segments.push([top, right]);
              segments.push([left, bottom]);
            }
            break;
          case 10:
            if (connect === "left-right") {
              segments.push([left, right]);
              segments.push([top, bottom]);
            } else {
              segments.push([top, right]);
              segments.push([left, bottom]);
            }
            break;
        }
      }
    }

    return segments;
  };

  const renderContourPlot = (el) => {
    const svg = el.querySelector("svg");
    if (!svg) return;

    const valuesAttr = el.getAttribute("data-values");
    const levelsAttr = el.getAttribute("data-levels");
    if (!valuesAttr) return;

    let grid;
    try { grid = JSON.parse(valuesAttr); } catch (e) { return; }
    const levels = levelsAttr ? JSON.parse(levelsAttr) : [0.3, 0.5, 0.7];

    const rows = grid.length;
    const cols = grid[0].length;
    const w = el.clientWidth || 300;
    const h = el.clientHeight || 300;
    const sx = w / (cols - 1);
    const sy = h / (rows - 1);

    // Match the SVG viewBox to the container so path coordinates (pixel space)
    // stay inside the viewBox at any size. Without this, paths generated in
    // pixel space exceed a fixed viewBox="0 0 300 300" when the container is
    // wider than 300px, and the unclipped getBoundingClientRect() boxes cause
    // horizontal scroll in RTL.
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);

    // Clear previous contours.
    svg.querySelectorAll(".c-contour-plot__contour").forEach((n) => n.remove());

    levels.forEach((level, li) => {
      const segs = marchingSquares(grid, level);
      // Connect segments into paths (simple: just draw each segment).
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      let d = "";
      for (const [a, b] of segs) {
        d += `M ${a.x * sx} ${a.y * sy} L ${b.x * sx} ${b.y * sy} `;
      }
      path.setAttribute("d", d.trim());
      path.setAttribute("class", "c-contour-plot__contour" + (li > 0 ? " c-contour-plot__contour--level-" + (li + 1) : ""));
      svg.appendChild(path);
    });
  };

  $$("[data-contour-plot]").forEach((el) => {
    renderContourPlot(el);
    // Re-render on resize.
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(() => renderContourPlot(el)).observe(el);
    }
  });

  /* ---------------------------------------------------------------------
   20. Chart export — SVG/PNG download for c-chart
     --------------------------------------------------------------------- */
  $$("[data-chart-export]").forEach((chart) => {
    const btn = document.createElement("button");
    btn.className = "c-btn c-btn--sm c-btn--ghost";
    btn.textContent = "Export";
    btn.setAttribute("aria-label", "Export chart");
    btn.addEventListener("click", () => {
      const svg = chart.querySelector("svg");
      if (!svg) return;
      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(svg);
      const blob = new Blob([svgStr], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "chart.svg";
      a.click();
      URL.revokeObjectURL(url);
    });
    chart.appendChild(btn);
  });

  /* ---------------------------------------------------------------------
   21. Combobox — autocomplete with keyboard navigation
     --------------------------------------------------------------------- */
  $$(".c-combobox").forEach((combo) => {
    const input = combo.querySelector(".c-combobox__input");
    const list = combo.querySelector(".c-combobox__list");
    if (!input || !list) return;

    const options = [...list.querySelectorAll(".c-combobox__option")];
    let activeIndex = -1;

    const filter = (query) => {
      const q = query.toLowerCase();
      options.forEach((opt) => {
        const text = opt.textContent.toLowerCase();
        opt.hidden = q && !text.includes(q);
      });
      activeIndex = -1;
    };

    const open = () => list.removeAttribute("hidden");
    const close = () => list.setAttribute("hidden", "");

    input.addEventListener("input", () => {
      filter(input.value);
      open();
    });

    input.addEventListener("focus", () => {
      filter(input.value);
      open();
    });

    input.addEventListener("keydown", (e) => {
      const visible = options.filter((o) => !o.hidden);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeIndex = Math.min(activeIndex + 1, visible.length - 1);
        visible.forEach((o, i) => o.classList.toggle("c-combobox__option--active", i === activeIndex));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeIndex = Math.max(activeIndex - 1, 0);
        visible.forEach((o, i) => o.classList.toggle("c-combobox__option--active", i === activeIndex));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (activeIndex >= 0 && visible[activeIndex]) {
          input.value = visible[activeIndex].textContent;
          close();
        }
      } else if (e.key === "Escape") {
        close();
      }
    });

    list.addEventListener("click", (e) => {
      const opt = e.target.closest(".c-combobox__option");
      if (opt) {
        input.value = opt.textContent;
        close();
        input.focus();
      }
    });

    document.addEventListener("click", (e) => {
      if (!combo.contains(e.target)) close();
    });
  });

  /* ---------------------------------------------------------------------
   22. Tree view — expand/collapse + the tree keyboard pattern
     --------------------------------------------------------------------- */
  // Delegate on the row so a click on the label toggles too, not only the
  // twisty — the same contract wireTree gives the web component. Skip
  // contour-tree hosts: they wire their own rows (double-binding would toggle
  // twice and cancel out).
  //
  // Roving tabindex + arrow keys mirror wireTree (R28-19): a role="tree"
  // whose items no keyboard can reach is a tree only a mouse can read. One
  // tab stop, never none and never N; a collapsed branch's hidden children
  // hold no stop, because a stop on a hidden node is a stop the reader never
  // arrives at.
  $$(".c-tree").forEach((tree) => {
    if (tree.closest("contour-tree")) return;
    const SEL = ".c-tree__toggle, .c-tree__leaf";
    const stops = () => $$(SEL, tree).filter((el) => !el.closest(".c-tree__children[hidden]"));
    const rove = (keep) => {
      $$(SEL, tree).forEach((el) => el.setAttribute("tabindex", el === keep ? "0" : "-1"));
    };
    const refresh = () => {
      const visible = stops();
      const keep =
        visible.find((el) => el.getAttribute("tabindex") === "0") ||
        visible.find((el) => el === document.activeElement) ||
        visible[0];
      if (keep) rove(keep);
    };
    const toggle = (btn) => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      const row = btn.closest(".c-tree__row");
      if (row) row.setAttribute("aria-expanded", String(!expanded));
      const node = btn.closest(".c-tree__node");
      // The node is the role="treeitem" element — its aria-expanded is the
      // state assistive tech reads, so it must move with the toggle.
      if (node) node.setAttribute("aria-expanded", String(!expanded));
      const children = node?.querySelector(":scope > .c-tree__children");
      if (children) {
        if (expanded) children.setAttribute("hidden", "");
        else children.removeAttribute("hidden");
      }
      // Opening a branch must not leave a second stop behind, and collapsing
      // one must demote every stop that just became hidden.
      refresh();
    };

    $$(".c-tree__row", tree).forEach((row) => {
      row.addEventListener("click", (e) => {
        const btn = row.querySelector(":scope > .c-tree__toggle");
        if (!btn) return;
        e.stopPropagation();
        toggle(btn);
      });
    });

    // Roving the tab stop with focus, so the tree is one Tab and not N.
    tree.addEventListener("focusin", (e) => {
      const el = e.target.closest(SEL);
      if (el && tree.contains(el)) rove(el);
    });

    tree.addEventListener("keydown", (e) => {
      const el = e.target.closest(SEL);
      if (!el || !tree.contains(el)) return;
      const items = stops();
      const idx = items.indexOf(el);
      const branch = el.classList.contains("c-tree__toggle") ? el : null;
      const move = (next) => {
        if (!next) return;
        e.preventDefault();
        // Own the key: a page-level handler (a tour, a shortcut layer) must
        // not also act on an arrow the tree already consumed.
        e.stopPropagation();
        next.focus();
        rove(next);
      };
      if (e.key === "ArrowDown") move(items[idx + 1]);
      else if (e.key === "ArrowUp") move(items[idx - 1]);
      else if (e.key === "Home") move(items[0]);
      else if (e.key === "End") move(items[items.length - 1]);
      else if (e.key === "ArrowRight") {
        // Right opens a closed branch; on an open branch or a leaf it walks
        // to the next visible item — the pair a tree reader expects.
        if (branch && branch.getAttribute("aria-expanded") === "false") {
          e.preventDefault();
          e.stopPropagation();
          toggle(branch);
          rove(branch);
        } else move(items[idx + 1]);
      } else if (e.key === "ArrowLeft") {
        // Left closes an open branch; otherwise it climbs to the parent.
        if (branch && branch.getAttribute("aria-expanded") === "true") {
          e.preventDefault();
          e.stopPropagation();
          toggle(branch);
          rove(branch);
        } else {
          const parent = el.closest(".c-tree__children");
          const owner = parent ? parent.closest(".c-tree__node") : null;
          move(owner ? owner.querySelector(":scope > .c-tree__row > .c-tree__toggle") : null);
        }
      } else if ((e.key === "Enter" || e.key === " ") && branch && branch.tagName !== "BUTTON") {
        // A <button> twisty fires its native click on Enter/Space, which the
        // row handler above already turns into a toggle — do not double-fire.
        e.preventDefault();
        e.stopPropagation();
        toggle(branch);
        rove(branch);
      }
    });

    // The ARIA shape wireTree applies: level is derived from the nesting of
    // .c-tree__children, so the tree announces its depth, not just its items.
    $$(".c-tree__node", tree).forEach((node) => {
      let level = 1;
      for (let p = node.parentElement; p && p !== tree; p = p.parentElement) {
        if (p.classList.contains("c-tree__children")) level++;
      }
      node.setAttribute("aria-level", String(level));
    });

    refresh();
  });

  /* ---------------------------------------------------------------------
   23. Resizable panels — pointer + keyboard
     --------------------------------------------------------------------- */
   $$(".c-resize-handle").forEach((handle) => {
     handle.setAttribute("tabindex", "0");
     handle.setAttribute("role", "separator");
     if (!handle.hasAttribute("aria-valuenow")) handle.setAttribute("aria-valuenow", "50");
     if (!handle.hasAttribute("aria-valuemin")) handle.setAttribute("aria-valuemin", "0");
     if (!handle.hasAttribute("aria-valuemax")) handle.setAttribute("aria-valuemax", "100");
     if (!handle.hasAttribute("aria-orientation")) handle.setAttribute("aria-orientation", "vertical");
    handle.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      handle.classList.add("c-resize-handle--dragging");
      const resizable = handle.closest(".c-resizable");
      const isHorizontal = resizable?.classList.contains("c-resizable--horizontal");
      const prevPane = handle.previousElementSibling;
      const nextPane = handle.nextElementSibling;
      if (!prevPane || !nextPane) return;

      const startPos = isHorizontal ? e.clientX : e.clientY;
      const prevSize = isHorizontal ? prevPane.offsetWidth : prevPane.offsetHeight;
      const nextSize = isHorizontal ? nextPane.offsetWidth : nextPane.offsetHeight;

      const onMove = (ev) => {
        const delta = (isHorizontal ? ev.clientX : ev.clientY) - startPos;
        const newPrev = Math.max(50, prevSize + delta);
        const newNext = Math.max(50, nextSize - delta);
        prevPane.style.flex = "0 0 " + newPrev + "px";
        nextPane.style.flex = "0 0 " + newNext + "px";
      };

      const onUp = () => {
        handle.classList.remove("c-resize-handle--dragging");
        handle.releasePointerCapture(e.pointerId);
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
      };

      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
    });

    handle.addEventListener("keydown", (e) => {
      const resizable = handle.closest(".c-resizable");
      const isHorizontal = resizable?.classList.contains("c-resizable--horizontal");
      const prevPane = handle.previousElementSibling;
      const nextPane = handle.nextElementSibling;
      if (!prevPane || !nextPane) return;

      const step = 10;
      let delta = 0;
      if (isHorizontal) {
        if (e.key === "ArrowLeft") delta = -step;
        else if (e.key === "ArrowRight") delta = step;
      } else {
        if (e.key === "ArrowUp") delta = -step;
        else if (e.key === "ArrowDown") delta = step;
      }

      if (delta !== 0) {
        e.preventDefault();
        const prevSize = isHorizontal ? prevPane.offsetWidth : prevPane.offsetHeight;
        const nextSize = isHorizontal ? nextPane.offsetWidth : nextPane.offsetHeight;
        const newPrev = Math.max(50, prevSize + delta);
        const newNext = Math.max(50, nextSize - delta);
        prevPane.style.flex = "0 0 " + newPrev + "px";
        nextPane.style.flex = "0 0 " + newNext + "px";
      }
    });
  });

   /* ---------------------------------------------------------------------
    23b. Comparison slider — drag the divider to reveal before/after
      --------------------------------------------------------------------- */
   $$(".c-comparison").forEach((comp) => {
     const divider = comp.querySelector(".c-comparison__divider");
     const before = comp.querySelector(".c-comparison__pane--before");
     if (!divider || !before) return;

     const setPct = (pct) => {
       const clamped = Math.max(2, Math.min(98, pct));
       divider.style.insetInlineStart = clamped + "%";
       before.style.clipPath = "inset(0 " + (100 - clamped) + "% 0 0)";
       divider.setAttribute("aria-valuenow", String(Math.round(clamped)));
     };

     divider.setAttribute("tabindex", "0");
     divider.setAttribute("role", "separator");
     divider.setAttribute("aria-orientation", "vertical");
     divider.setAttribute("aria-valuemin", "0");
     divider.setAttribute("aria-valuemax", "100");
     if (!divider.getAttribute("aria-label")) {
       divider.setAttribute("aria-label", "Comparison divider");
     }
     // Seed from any inline position, else centre.
     const seed = parseFloat(divider.style.insetInlineStart);
     setPct(Number.isFinite(seed) ? seed : 50);

     divider.addEventListener("pointerdown", (e) => {
       e.preventDefault();
       divider.setPointerCapture(e.pointerId);
       const onMove = (ev) => {
         const rect = comp.getBoundingClientRect();
         if (!rect.width) return;
         setPct(((ev.clientX - rect.left) / rect.width) * 100);
       };
       const onUp = () => {
         try { divider.releasePointerCapture(e.pointerId); } catch (_) {}
         document.removeEventListener("pointermove", onMove);
         document.removeEventListener("pointerup", onUp);
       };
       document.addEventListener("pointermove", onMove);
       document.addEventListener("pointerup", onUp);
     });

     divider.addEventListener("keydown", (e) => {
       const current = parseFloat(divider.style.insetInlineStart);
       const base = Number.isFinite(current) ? current : 50;
       let delta = 0;
       if (e.key === "ArrowLeft") delta = -2;
       else if (e.key === "ArrowRight") delta = 2;
       if (delta !== 0) {
         e.preventDefault();
         setPct(base + delta);
       }
     });
   });

   /* ---------------------------------------------------------------------
    24. Drag and drop — native HTML5 DnD with reorder + keyboard + touch
      --------------------------------------------------------------------- */
  let draggedEl = null;
  $$(".c-draggable").forEach((el) => {
    el.setAttribute("draggable", "true");
    el.setAttribute("tabindex", "0");
    el.addEventListener("dragstart", (e) => {
      el.classList.add("c-draggable--dragging");
      draggedEl = el;
      e.dataTransfer?.setData("text/plain", el.textContent || "");
      if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
    });
    el.addEventListener("dragend", () => {
      el.classList.remove("c-draggable--dragging");
      draggedEl = null;
    });

    // Touch support: long-press to drag.
    let touchTimer = null;
    el.addEventListener("touchstart", () => {
      touchTimer = setTimeout(() => {
        el.classList.add("c-draggable--dragging");
        el.style.opacity = "0.5";
      }, 300);
    }, { passive: true });
    el.addEventListener("touchend", () => {
      if (touchTimer) clearTimeout(touchTimer);
      el.classList.remove("c-draggable--dragging");
      el.style.opacity = "";
    });
    el.addEventListener("touchmove", () => {
      if (touchTimer) clearTimeout(touchTimer);
    }, { passive: true });

    el.addEventListener("keydown", (e) => {
      const parent = el.parentElement;
      if (!parent) return;
      const siblings = [...parent.querySelectorAll(".c-draggable")];
      const idx = siblings.indexOf(el);
      if (e.key === "ArrowUp" && idx > 0) {
        e.preventDefault();
        el.classList.add("c-draggable--reordering");
        parent.insertBefore(el, siblings[idx - 1]);
        el.focus();
        setTimeout(() => el.classList.remove("c-draggable--reordering"), 200);
      } else if (e.key === "ArrowDown" && idx < siblings.length - 1) {
        e.preventDefault();
        el.classList.add("c-draggable--reordering");
        parent.insertBefore(siblings[idx + 1], el);
        el.focus();
        setTimeout(() => el.classList.remove("c-draggable--reordering"), 200);
      }
    });
  });

  $$(".c-drop-zone").forEach((zone) => {
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("c-drop-zone--active");
      const indicator = zone.querySelector(".c-drop-indicator");
      if (indicator) indicator.classList.add("c-drop-indicator--visible");
    });
    zone.addEventListener("dragleave", () => {
      zone.classList.remove("c-drop-zone--active");
      const indicator = zone.querySelector(".c-drop-indicator");
      if (indicator) indicator.classList.remove("c-drop-indicator--visible");
    });
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("c-drop-zone--active");
      const indicator = zone.querySelector(".c-drop-indicator");
      if (indicator) indicator.classList.remove("c-drop-indicator--visible");
      if (draggedEl) {
        zone.appendChild(draggedEl);
        draggedEl.classList.remove("c-draggable--dragging");
        draggedEl = null;
        return;
      }
      const data = e.dataTransfer?.getData("text/plain");
      if (data) {
        const item = document.createElement("span");
        item.className = "c-draggable c-card";
        item.style.padding = "var(--space-sm)";
        item.style.overflow = "hidden";
        item.style.textOverflow = "ellipsis";
        item.style.whiteSpace = "nowrap";
        item.style.maxInlineSize = "100%";
        item.textContent = data;
        item.setAttribute("tabindex", "0");
        zone.appendChild(item);
      }
    });
  });

  /* 25. Layer panel — drag to reorder layers */
   $$(".c-layer-panel").forEach((panel) => {
     if (!panel.hasAttribute("role")) panel.setAttribute("role", "list");
    const items = () => [...panel.querySelectorAll(".c-layer-panel__item")];
    const reorder = (el, dir) => {
      const s = items(), i = s.indexOf(el);
      if (dir < 0 && i > 0) { el.classList.add("c-layer-panel__item--dragging"); panel.insertBefore(el, s[i - 1]); el.focus(); setTimeout(() => el.classList.remove("c-layer-panel__item--dragging"), 200); }
      else if (dir > 0 && i < s.length - 1) { el.classList.add("c-layer-panel__item--dragging"); panel.insertBefore(s[i + 1], el); el.focus(); setTimeout(() => el.classList.remove("c-layer-panel__item--dragging"), 200); }
    };
    items().forEach((item) => {
      item.setAttribute("draggable", "true");
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "listitem");
      item.addEventListener("dragstart", (e) => {
        const t = e.target;
        if (t && t !== item && /^(INPUT|BUTTON|SELECT)$/.test(t.tagName) && !(t.classList && t.classList.contains("c-drag-handle"))) { e.preventDefault(); return; }
        item.classList.add("c-layer-panel__item--dragging");
        e.dataTransfer?.setData("text/plain", item.querySelector(".c-layer-panel__name")?.textContent || "");
        if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
      });
      item.addEventListener("dragend", () => item.classList.remove("c-layer-panel__item--dragging"));
      item.addEventListener("dragover", (e) => {
        e.preventDefault();
        const dragged = panel.querySelector(".c-layer-panel__item--dragging");
        if (!dragged || dragged === item) return;
        const r = item.getBoundingClientRect(), mid = r.top + r.height / 2;
        if (e.clientY < mid) panel.insertBefore(dragged, item); else panel.insertBefore(dragged, item.nextSibling);
      });
      item.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp") { e.preventDefault(); reorder(item, -1); }
        else if (e.key === "ArrowDown") { e.preventDefault(); reorder(item, 1); }
      });
    });
  });

  /**
   * Public runtime API exposed on `window.Contour`.
   * @namespace Contour
   */
  window.Contour = Object.freeze({
    /** Whether the system script has finished loading. */
    __loaded: true,
    /** Published runtime version. */
    version: "1.0",
    /** Show a toast notification. */
    toast: showToast,
    /** Apply a color scheme ("light" or "dark"). */
    setScheme: applyScheme,
    /** Alias for setScheme, for consumers that think in themes. */
    setTheme: applyScheme,
    /** Scroll to an element by id or element reference. */
    scrollTo: (id) => {
      const el = typeof id === "string" ? document.getElementById(id) : id;
      if (el) goTo(el);
    },
    /** Copy text to the clipboard. */
    copy: async (text) => copyText(text),
    /** Formatting helpers. */
    format: {
      /** Format a number with optional percent mode. */
      number: (value, format, locale) => {
        const n = Number(value);
        if (!Number.isFinite(n)) return String(value);
        if (format === "percent") return (n * 100).toFixed(0) + "%";
        try { return new Intl.NumberFormat(locale || undefined).format(n); } catch (e) { return String(n); }
      },
      /** Format a date/time value. */
      time: (value, locale) => {
        try { return new Intl.DateTimeFormat(locale || undefined).format(new Date(value)); } catch (e) { return String(value); }
      },
      /** Resolve the active locale. */
      locale: (locale) => locale || (typeof navigator !== "undefined" ? navigator.language : "en"),
    },
    /** Chart math helpers. */
    chart: { scale: linearScale, ticks: niceTicks, datum: datum },
    /** Command palette helpers. */
    commands: { register: registerCommand, list: listCommands },
  });
})();

export {};
