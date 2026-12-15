import { setHTML, ContourBase, define, contourId, onDispose, warnBadJson, labelText } from './core.mjs';
import { modalContain } from './behaviours.mjs';

/**
 * Command Palette: web component wrapper.
 * Attributes: `open`, `items`.
 */
class ContourCommandPalette extends ContourBase {
    static get observed() { return ["open", "items", "query", "presentation"]; }
    static get properties() { return { open: { attribute: "open", type: Boolean }, items: { attribute: "items" }, query: { attribute: "query" }, presentation: { attribute: "presentation" } }; }
    // U-22: a controlled query (attribute) plus an optional custom filter
    // predicate for hosts that match by synonyms rather than label substring.
    // Keyboard ownership lives on the search field: ArrowUp/Down/Home/End move
    // the cursor, Enter executes the active option, Escape closes.
    get filter() { return this._cmdCustomFilter || null; }
    set filter(fn) {
      this._cmdCustomFilter = typeof fn === "function" ? fn : null;
      if (this._cmdFilter) this._cmdFilter(this._cmdQuery || "");
    }
    /** Programmatically execute the visible option at `index` (number) or `label`. */
    execute(index) {
      const vis = Array.from(this.querySelectorAll(".c-command-palette__item")).filter((it) => !it.hidden);
      const it = typeof index === "number" ? vis[index] : vis.find((n) => (n.dataset.label || n.textContent) === index);
      if (!it) return false;
      const detail = { index: Number(it.dataset.index), label: it.dataset.label || it.textContent };
      this.value = detail;
      this._remember(detail.label);
      this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail }));
      this.hide();
      return true;
    }
    attributeChangedCallback(name, oldValue, newValue) {
      super.attributeChangedCallback(name, oldValue, newValue);
      // The open attribute is a first-class input (R20 T-18): setting it opens
      // the palette, removing it closes. It used to be observed but ignored.
      if (name === "open" && this.isConnected && oldValue !== newValue) {
        if (newValue !== null) this.show(); else this.hide();
      }
    }
    _recentsKey() { return "contour-command-palette:" + (this.id || "default") + ":recents"; }
    _recents() {
      try { const r = JSON.parse(localStorage.getItem(this._recentsKey()) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { warnBadJson(this, "recents", e); return []; }
    }
    _remember(label) {
      try {
        const r = this._recents().filter((l) => l !== label);
        r.unshift(label);
        localStorage.setItem(this._recentsKey(), JSON.stringify(r.slice(0, 5)));
      } catch (e) { /* storage is best-effort */ }
    }
    _cmdRow(label, index, recent, meta) {
      const row = document.createElement("div");
      row.className = "c-command-palette__item";
      row.setAttribute("role", "option");
      row.id = this.id + "-opt-" + (recent ? "r" : "") + index;
      row.dataset.index = String(index);
      row.dataset.label = label;
      // U-40: render the item's metadata — description and shortcut — beside
      // the label; group headers are emitted separately by render().
      const name = document.createElement("span");
      name.className = "c-command-palette__label";
      name.textContent = label;
      row.appendChild(name);
      if (meta && typeof meta === "object") {
        if (meta.description) {
          const desc = document.createElement("span");
          desc.className = "c-command-palette__desc";
          desc.textContent = String(meta.description);
          row.appendChild(desc);
        }
        if (meta.shortcut) {
          const kbd = document.createElement("kbd");
          kbd.className = "c-command-palette__shortcut";
          kbd.textContent = String(meta.shortcut);
          row.appendChild(kbd);
        }
      }
      if (recent) row.dataset.recent = "true";
      return row;
    }
    render() {
      this.classList.add("c-command-palette");
      // U-43: inline presentation embeds the palette (no dialog role, no top
      // layer, no modal containment); popover remains the default.
      const cmdInline = (this.getAttribute("presentation") || "").toLowerCase() === "inline";
      this._cmdInline = cmdInline;
      if (cmdInline) {
        if (!this.hasAttribute("role") || this.getAttribute("role") === "dialog") this.setAttribute("role", "region");
        this.removeAttribute("aria-modal");
        this.removeAttribute("popover");
      } else {
        if (!this.hasAttribute("role") || this.getAttribute("role") === "region") this.setAttribute("role", "dialog");
        if (!this.hasAttribute("aria-modal")) this.setAttribute("aria-modal", "true");
        if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      }
      if (!this.hasAttribute("aria-label") && !this.hasAttribute("aria-labelledby")) {
        this.setAttribute("aria-label", labelText(this, "command-palette", "Command palette"));
      }
      if (!this.id) this.id = contourId("cmd-palette");
      // R24-38: use div.c-command__input > input.c-command__field structure
      // so the CSS border/bg/focus-ring applies.
      const inputWrap = this.ensure(".c-command__input", () => { const el = document.createElement("div"); el.className = "c-command__input"; return el; });
      const search = this.ensure(".c-command__field", () => { const el = document.createElement("input"); el.className = "c-command__field"; el.type = "search"; el.placeholder = labelText(this, "search", "Search…"); el.setAttribute("aria-label", labelText(this, "search-commands", "Search commands")); el.setAttribute("role", "combobox"); el.setAttribute("aria-autocomplete", "list"); el.setAttribute("aria-expanded", "false"); return el; });
      const isOpen = this.hasAttribute("open") || this.classList.contains("is-open") || (typeof this.matches === "function" && this.matches(":popover-open"));
      search.setAttribute("aria-expanded", String(isOpen));
      if (!inputWrap.contains(search)) inputWrap.appendChild(search);
      const list = this.ensure(".c-command-palette__list", () => { const el = document.createElement("div"); el.className = "c-command-palette__list"; el.setAttribute("role", "listbox"); return el; });
      if (!list.hasAttribute("aria-label") && !list.hasAttribute("aria-labelledby")) {
        list.setAttribute("aria-label", labelText(this, "commands", "Commands"));
      }
      if (!list.id) list.id = this.id + "-list";
      search.setAttribute("aria-controls", list.id);
      let parsed = [];
      const items = this.getAttribute("items");
      if (items) { try { parsed = JSON.parse(items); } catch (e) { warnBadJson(this, "items", e); } }
      if (!Array.isArray(parsed)) parsed = [];
      const labelOf = (it) => typeof it === "string" ? it : (it.label || it.title || "");
      setHTML(list, "");
      // Recents: the last committed labels, shown while the query is empty.
      const queryAttr = this.getAttribute("query");
      if (queryAttr != null) this._cmdQuery = queryAttr;
      const q = (this._cmdQuery || "").toLowerCase().trim();
      const recents = q ? [] : this._recents().filter((l) => parsed.some((it) => labelOf(it) === l));
      if (recents.length) {
        const g = document.createElement("div");
        g.className = "c-command-palette__group";
        g.setAttribute("role", "presentation");
        g.textContent = labelText(this, "recent", "Recent");
        list.appendChild(g);
        recents.forEach((label) => {
          const idx = parsed.findIndex((it) => labelOf(it) === label);
          list.appendChild(this._cmdRow(label, idx, true, parsed[idx]));
        });
      }
      // Group headers for items that carry {group}; presentation rows, not
      // options, so the cursor and the filter skip them.
      let lastGroup = null;
      parsed.forEach((it, i) => {
        const g = typeof it === "object" && it !== null ? (it.group || null) : null;
        if (g && g !== lastGroup) {
          const h = document.createElement("div");
          h.className = "c-command-palette__group";
          h.setAttribute("role", "presentation");
          h.textContent = g;
          list.appendChild(h);
          lastGroup = g;
        }
        list.appendChild(this._cmdRow(labelOf(it), i, false, it));
      });
      // The query survives re-render: the search node is rebuilt, the host
      // remembers what was typed and re-applies the filter.
      if (this._cmdQuery) search.value = this._cmdQuery;
      if (this._cmdFilter) this._cmdFilter(this._cmdQuery || "");
      else if (this._cmdSetActive) this._cmdSetActive(this._cmdCursor || 0);
    }
    show() {
      const inline = this._cmdInline === true || (this.getAttribute("presentation") || "").toLowerCase() === "inline";
      if (this.classList.contains("is-open") || this.matches(":popover-open")) {
        if (!this.hasAttribute("open")) this.setAttribute("open", "");
        return;
      }
      if (!inline && typeof this.showPopover === "function") { try { this.showPopover(); } catch (e) {} }
      this.classList.add("is-open");
      if (!inline) modalContain(this, true);
      const s = this.querySelector(".c-command__field");
      if (s) { s.setAttribute("aria-expanded", "true"); try { s.focus(); } catch (e) {} }
      if (!this.hasAttribute("open")) this.setAttribute("open", "");
    }
    hide() {
      const inline = this._cmdInline === true || (this.getAttribute("presentation") || "").toLowerCase() === "inline";
      const isOpen = this.classList.contains("is-open") || this.matches(":popover-open");
      if (!isOpen) { if (this.hasAttribute("open")) this.removeAttribute("open"); return; }
      if (!inline && typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (e) {} }
      this.classList.remove("is-open");
      if (!inline) modalContain(this, false);
      const s = this.querySelector(".c-command__field");
      if (s) s.setAttribute("aria-expanded", "false");
      if (this.hasAttribute("open")) this.removeAttribute("open");
    }
    toggle() { if (this.classList.contains("is-open") || this.matches(":popover-open")) this.hide(); else this.show(); }
    enhance() {
      // Rows are rebuilt on every render: re-apply the cursor before the
      // one-shot wiring guard.
      if (this._cmdSetActive) this._cmdSetActive(this._cmdCursor || 0);
      if (this._wiredCmdPalette) return;
      this._wiredCmdPalette = true;
      const search = () => this.querySelector(".c-command__field");
      const list = () => this.querySelector(".c-command-palette__list");
      const items = () => Array.from(this.querySelectorAll(".c-command-palette__item"));
      const visibleItems = () => items().filter((it) => !it.hidden);
      // A cursor, not the focus position: items are not focusable, so the cursor is the single source of truth for the active option.
      const setActive = (idx) => {
        const vis = visibleItems();
        if (!vis.length) { this._cmdCursor = 0; return; }
        this._cmdCursor = Math.max(0, Math.min(idx, vis.length - 1));
        vis.forEach((it, i) => it.classList.toggle("is-active", i === this._cmdCursor));
        const active = vis[this._cmdCursor];
        const s = search();
        if (s && active) s.setAttribute("aria-activedescendant", active.id);
        else if (s) s.removeAttribute("aria-activedescendant");
      };
      const filter = (q) => {
        const needle = (q || "").toLowerCase().trim();
        const custom = this._cmdCustomFilter;
        items().forEach((it) => {
          const raw = it.dataset.label || it.textContent || "";
          const label = raw.toLowerCase();
          const match = custom ? !!custom(raw, needle, it) : label.includes(needle);
          it.hidden = needle !== "" && !match;
        });
        // A group header stays only while it has a visible item before the
        // next header.
        Array.from(list().querySelectorAll(".c-command-palette__group")).forEach((g) => {
          let n = g.nextElementSibling, any = false;
          while (n && !n.classList.contains("c-command-palette__group")) {
            if (!n.hidden && n.classList.contains("c-command-palette__item")) any = true;
            n = n.nextElementSibling;
          }
          g.hidden = !any;
        });
        // No-results is a state, not an empty box.
        let empty = list().querySelector(".c-command-palette__empty");
        const anyVisible = items().some((it) => !it.hidden);
        if (!anyVisible) {
          if (!empty) { empty = document.createElement("div"); empty.className = "c-command-palette__empty"; empty.setAttribute("role", "status"); list().appendChild(empty); }
          empty.textContent = labelText(this, "no-matches", "No matches");
          empty.hidden = false;
        } else if (empty) empty.hidden = true;
        setActive(0);
      };
      const select = (it) => {
        if (!it) return;
        const detail = { index: Number(it.dataset.index), label: it.dataset.label || it.textContent };
        // The return value: the last committed command, readable without
        // listening for the event (R20 T-18).
        this.value = detail;
        this._remember(detail.label);
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail }));
        this.hide();
      };
      this._cmdSetActive = setActive;
      this._cmdFilter = filter;
      // Delegated on the host: the search node is rebuilt every render, so node-bound listeners would die.
      this.addEventListener("input", (e) => {
        const s = search();
        if (!s || e.target !== s) return;
        this._cmdQuery = s.value;
        filter(s.value);
        // U-22: the query is a controlled input — announce it so a host can
        // own the filter (and optionally set the `query` attribute back).
        this.dispatchEvent(new CustomEvent("contour:filter", { bubbles: true, composed: true, detail: { query: s.value } }));
      });
      this.addEventListener("keydown", (e) => {
        const s = search();
        if (!s || e.target !== s) return;
        const vis = visibleItems();
        if (e.key === "Escape") { e.preventDefault(); this.hide(); return; }
        if (!vis.length) return;
        if (e.key === "ArrowDown") { e.preventDefault(); setActive(this._cmdCursor + 1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setActive(this._cmdCursor - 1); }
        else if (e.key === "Home") { e.preventDefault(); setActive(0); }
        else if (e.key === "End") { e.preventDefault(); setActive(vis.length - 1); }
        else if (e.key === "Enter") { e.preventDefault(); select(vis[this._cmdCursor]); }
      });
      this.addEventListener("click", (e) => {
        const it = e.target && e.target.closest ? e.target.closest(".c-command-palette__item") : null;
        if (it && this.contains(it) && !it.hidden) select(it);
      });
      // focus return on close
      let lastFocus = null;
      this.addEventListener("beforetoggle", (e) => {
        if (e.newState === "open") {
          lastFocus = document.activeElement;
          this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
        } else {
          // Release containment when the popover closes via the platform (Escape, light-dismiss), not only via hide().
          modalContain(this, false);
          if (lastFocus && typeof lastFocus.focus === "function") {
            this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
            try { lastFocus.focus(); } catch (err) {}
          }
        }
      });
      // R24-112: release containment if the palette is removed while open.
      onDispose(this, () => { if (this.classList.contains("is-open") || this.matches(":popover-open")) modalContain(this, false); });
      // U-22: apply a controlled query on first render (before any input event).
      if (this._cmdQuery) filter(this._cmdQuery);
      setActive(0);
    }
  }
  define("contour-command-palette", ContourCommandPalette);
/**
 * Side Sheet: web component wrapper.
 * Attributes: `open`, `side`, `title`.
 */
class ContourSideSheet extends ContourBase {
    static get observed() { return ["open", "side", "title", "mode", "size"]; }
    static get properties() { return { open: { attribute: "open", type: Boolean }, side: { attribute: "side" }, title: { attribute: "title" }, mode: { attribute: "mode" }, size: { attribute: "size" } }; }
    // Dialog-family parity: the open attribute is the state; these methods route through it so the observer owns events, containment and focus.
    show() { this.setAttribute("open", ""); }
    // showModal is an action, not a state write (native dialog semantics):
    // it forces the modal path for this opening without touching `mode`.
    showModal() { this._sheetForceModal = true; this.show(); }
    close() { this.removeAttribute("open"); }
    get open() { return this.hasAttribute("open"); }
    set open(v) { if (v) this.show(); else this.close(); }
    _modal() { return this._sheetForceModal || (this.getAttribute("mode") || "modal") !== "non-modal"; }
    render() {
      this.classList.add("c-side-sheet");
      this.setAttribute("role", "dialog");
      // Non-modal mode keeps the background live: no aria-modal, no
      // containment, no focus trap (R20 T-19).
      if (this._modal()) this.setAttribute("aria-modal", "true");
      else this.removeAttribute("aria-modal");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Side sheet");
      // Strip stale modifiers before projecting the current ones: changing
      // `side` or `size` used to accumulate classes.
      for (const c of Array.from(this.classList)) {
        if (/^c-side-sheet--(start|end|sm|md|lg)$/.test(c)) this.classList.remove(c);
      }
      const side = this.getAttribute("side") === "start" ? "start" : "end";
      this.classList.add("c-side-sheet--" + side);
      const size = this.getAttribute("size");
      if (size === "sm" || size === "md" || size === "lg") this.classList.add("c-side-sheet--" + size);
      if (this.getAttribute("mode") === "docked") this.classList.add("c-side-sheet--docked");
      if (this.hasAttribute("open")) { this.classList.add("is-open"); this.removeAttribute("inert"); }
      else { this.classList.remove("is-open"); // R24-119: inert when closed so content is not focusable offscreen.
        this.setAttribute("inert", ""); }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-side-sheet__title", () => { const el = document.createElement("div"); el.className = "c-side-sheet__title"; return el; });
        t.textContent = title;
      }
    }
    enhance() {
      if (this._wiredSideSheet) return;
      this._wiredSideSheet = true;
      let lastFocus = null;
      const keyHandler = (e) => {
        if (e.key === "Escape" && this.hasAttribute("open")) { e.preventDefault(); this.close(); return; }
        // The focus trap is modal-only; a non-modal sheet shares the page.
        if (e.key === "Tab" && this.hasAttribute("open") && this._modal()) {
          const focusables = Array.from(this.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")).filter((el) => !el.hasAttribute("disabled"));
          if (!focusables.length) { e.preventDefault(); return; }
          const first = focusables[0], last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
      this.addEventListener("click", (e) => {
        if (e.target === this) this.close();
      });
      // R33-110 / R34-96: swipe-to-close, scoped to a dedicated edge zone.
      // Touch/pen only; a drag that starts within EDGE_ZONE px of the anchored
      // edge and is not on an interactive/scrollable control moves the sheet;
      // past 80 px toward the edge it closes, a shorter drag snaps back. The
      // old handler started on any pointerdown, so a horizontal drag on a
      // nested input, table or range slider closed the sheet from inside it.
      const EDGE_ZONE = 24; // px; the WCAG 2.5.8 target floor, kept physical
      const SWIPE_CLOSE = 80; // px past which the sheet commits to closing
      // A control that owns its own horizontal gesture must never yield to the
      // sheet's swipe (nested input/table/range/select/editable/canvas).
      const SWIPE_BLOCK = "input, select, textarea, button, a[href], [role=slider], [role=spinbutton], [contenteditable], table, .c-table-wrap, canvas, [data-no-swipe]";
      const onBlocked = (t) => t instanceof Element && !!t.closest(SWIPE_BLOCK);
      // The anchored edge is physical: side=end is the inline-end edge, which
      // is the right in LTR and the left under RTL.
      const nearEdge = (clientX) => {
        const r = this.getBoundingClientRect();
        const rtl = getComputedStyle(this).direction === "rtl";
        const atInlineStart = this.getAttribute("side") === "start";
        const nearLeft = rtl ? !atInlineStart : atInlineStart;
        return nearLeft ? (clientX - r.left) <= EDGE_ZONE : (r.right - clientX) <= EDGE_ZONE;
      };
      let sheetSwipe = null;
      const onSheetMove = (e) => {
        if (!sheetSwipe) return;
        const dx = e.clientX - sheetSwipe.x;
        sheetSwipe.dx = dx;
        if (!sheetSwipe.active && Math.abs(dx) > 8) { sheetSwipe.active = true; this.classList.add("is-swiping"); }
        if (sheetSwipe.active) this.style.setProperty("--sheet-swipe-x", dx + "px");
      };
      const endSheetSwipe = () => {
        window.removeEventListener("pointermove", onSheetMove);
        window.removeEventListener("pointerup", endSheetSwipe);
        window.removeEventListener("pointercancel", endSheetSwipe);
        if (!sheetSwipe) return;
        const { dx, active } = sheetSwipe;
        sheetSwipe = null;
        this.classList.remove("is-swiping");
        this.style.removeProperty("--sheet-swipe-x");
        const closing = this.getAttribute("side") === "start" ? dx < -SWIPE_CLOSE : dx > SWIPE_CLOSE;
        if (active && closing) this.close();
      };
      this.addEventListener("pointerdown", (e) => {
        if (!this.hasAttribute("open")) return;
        if (e.pointerType === "mouse") return; // mouse keeps text/scroll selection
        // R34-96: only a drag that begins in the dedicated edge zone, off any
        // interactive/scrollable control, may swipe the sheet closed.
        if (onBlocked(e.target) || !nearEdge(e.clientX)) return;
        sheetSwipe = { x: e.clientX, dx: 0, active: false };
        window.addEventListener("pointermove", onSheetMove);
        window.addEventListener("pointerup", endSheetSwipe);
        window.addEventListener("pointercancel", endSheetSwipe);
      });
      onDispose(this, () => {
        window.removeEventListener("pointermove", onSheetMove);
        window.removeEventListener("pointerup", endSheetSwipe);
        window.removeEventListener("pointercancel", endSheetSwipe);
      });
      // Focus management: capture focus on open, restore on close; the transition guard decides whether a close happened.
      let wasOpen = false;
      const transition = () => {
        const isOpen = this.hasAttribute("open");
        if (isOpen && !wasOpen) {
          wasOpen = true;
          lastFocus = document.activeElement;
          if (this._modal()) modalContain(this, true);
          const first = this.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
          if (first) try { first.focus(); } catch (err) {}
          this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
        } else if (!isOpen && wasOpen) {
          wasOpen = false;
          if (this._modal()) modalContain(this, false);
          this._sheetForceModal = false;
          if (lastFocus && typeof lastFocus.focus === "function") try { lastFocus.focus(); } catch (err) {}
          lastFocus = null;
          this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
        }
      };
      const obs = new MutationObserver(transition);
      obs.observe(this, { attributes: true, attributeFilter: ["open"] });
      if (this.hasAttribute("open")) transition();
      onDispose(this, () => { obs.disconnect(); if (this.hasAttribute("open") && this._modal()) modalContain(this, false); });
    }
  }
  define("contour-side-sheet", ContourSideSheet);

/**
 * Tour: a coach-mark walkthrough. Attributes: `steps` (JSON of strings or
 * {text, target}), `current`, `open`, and `persist` (with an `id`) to remember
 * completion in localStorage. The tour advances `current` itself (R20 T-20) —
 * clicks used to emit events only, so without a consumer round-trip the tour
 * never moved. ArrowLeft/Right step, Escape closes (only while open), the tip
 * positions near its step's target, and a step counter names the place.
 * Non-modal by design: the page behind stays live. The tip is a polite live
 * region; each step scrolls its target into view and focuses it when it is
 * focusable, otherwise the Next/Done button (UG-12).
 */
class ContourTour extends ContourBase {
    static get observed() { return ["steps", "current", "open", "persist", "id", "label"]; }
    static get properties() { return { steps: { attribute: "steps" }, current: { attribute: "current" }, open: { attribute: "open", type: Boolean }, persist: { attribute: "persist", type: Boolean }, label: { attribute: "label" } }; }
    _steps() {
      let parsed = [];
      try { const s = this.getAttribute("steps"); parsed = s ? JSON.parse(s) : []; } catch (e) { warnBadJson(this, "steps", e); parsed = []; }
      return Array.isArray(parsed) ? parsed : [];
    }
    _current(n) {
      const c = Number(this.getAttribute("current") || 0);
      return Number.isFinite(c) ? Math.min(Math.max(0, c), Math.max(0, n - 1)) : 0;
    }
    _storageKey() {
      if (!this.id) {
        if (this.hasAttribute("persist") && !this._tourWarnedNoId) {
          this._tourWarnedNoId = true;
          console.warn("[contour-tour] persist requires an id attribute");
        }
        return null;
      }
      return "contour-tour:" + this.id;
    }
    _completed() {
      if (!this.hasAttribute("persist")) return false;
      const key = this._storageKey();
      try { return key ? localStorage.getItem(key) === "done" : false; } catch (e) { return false; }
    }
    _markCompleted() {
      if (!this.hasAttribute("persist")) return;
      const key = this._storageKey();
      try { if (key) localStorage.setItem(key, "done"); } catch (e) { /* storage is best-effort */ }
    }
    show() { this.setAttribute("open", ""); }
    close() {
      if (!this.hasAttribute("open")) return;
      this.removeAttribute("open");
      this._markCompleted();
      this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
    }
    render() {
      this.classList.add("c-tour");
      this.setAttribute("role", "dialog");
      // No aria-modal: a tour is a coach mark pointing at a page target, so the page behind stays live.
      // Label door (gap 5): `label` names the dialog when authored; explicit aria-label wins.
      this.setAttribute("aria-label", this.getAttribute("aria-label") || this.getAttribute("label") || labelText(this, "tour", "Tour"));
      const parsed = this._steps();
      // First render normalizes open state: a tour with steps starts open unless persistence says it completed; after that `open` is the source of truth.
      if (!this._tourInitialized) {
        this._tourInitialized = true;
        if (parsed.length && !this.hasAttribute("open") && !this._completed()) this.setAttribute("open", "");
      }
      const isOpen = this.hasAttribute("open") && parsed.length > 0;
      if (isOpen) this.removeAttribute("hidden"); else this.setAttribute("hidden", "");
      const current = this._current(parsed.length);
      const step = parsed[current] || {};
      const counter = this.ensure(".c-tour__step", () => { const el = document.createElement("div"); el.className = "c-tour__step"; return el; });
      counter.textContent = labelText(this, "step", "Step") + " " + (current + 1) + " / " + parsed.length;
      const tip = this.ensure(".c-tour__tip", () => { const el = document.createElement("div"); el.className = "c-tour__tip"; return el; });
      // UG-12: step changes must reach assistive tech — the tip is a polite
      // live region, so each new step text is announced without interrupting.
      tip.setAttribute("aria-live", "polite");
      tip.textContent = typeof step === "string" ? step : (step.text || step.title || "");
      if (counter.nextSibling !== tip) this.insertBefore(counter, tip);
      const nav = this.ensure(".c-tour__nav", () => { const el = document.createElement("div"); el.className = "c-tour__nav c-btn-group"; return el; });
      const back = this.ensure(".c-tour__back", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-tour__back"; el.type = "button"; return el; }, nav);
      back.textContent = labelText(this, "back", "Back");
      back.disabled = current === 0;
      const next = this.ensure(".c-tour__next", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-tour__next"; el.type = "button"; return el; }, nav);
      next.textContent = current >= parsed.length - 1 ? labelText(this, "done", "Done") : labelText(this, "next", "Next");
      const close = this.ensure(".c-tour__close", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-tour__close"; el.type = "button"; return el; }, nav);
      close.textContent = labelText(this, "close", "Close");
      // Keep the controls in order regardless of which were just created.
      if (nav.firstChild !== back) nav.insertBefore(back, nav.firstChild);
      if (back.nextSibling !== next) nav.insertBefore(next, back.nextSibling);
      if (next.nextSibling !== close) nav.insertBefore(close, next.nextSibling);
      // Target highlight: a step may name the element it points at, so the
      // reader sees what the tip is about instead of a floating box.
      if (this._tourTarget && this._tourTarget.classList) this._tourTarget.classList.remove("c-tour__target");
      this._tourTarget = null;
      const targetSel = isOpen && typeof step === "object" && step ? step.target : null;
      if (targetSel) {
        const target = document.querySelector(targetSel);
        if (target && target.classList) {
          target.classList.add("c-tour__target");
          this._tourTarget = target;
          // Scroll an offscreen target into view before positioning the tip, so both land on what the reader can see.
          if (typeof target.scrollIntoView === "function") {
            try { target.scrollIntoView({ block: "nearest" }); } catch (e) { /* best-effort */ }
          }
        }
      }
      if (isOpen) this._positionTour();
      // Focus rule: on open and step change, focus the spotlighted target when focusable, else Next; applied in a microtask after the base class's focus restoration.
      if (isOpen) {
        if (this._tourFocusStep !== current || !this._tourOpen) {
          this._tourFocusStep = current;
          queueMicrotask(() => {
            if (!this.isConnected || !this.hasAttribute("open")) return;
            // Re-resolve both nodes here (rule 12): a later render in the same
            // task may have superseded this step's target or rebuilt Next.
            const target = this._tourTarget;
            const focusable = target && target.isConnected && typeof target.focus === "function" && !target.disabled &&
              target.matches("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])");
            const el = focusable ? target : this.querySelector(".c-tour__next");
            if (el) { try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) { /* best-effort */ } } }
          });
        }
      } else {
        this._tourFocusStep = null;
      }
      this._tourOpen = isOpen;
    }
    _positionTour() {
      // Position near the target (below, or above when there is no room), clamped to the viewport; otherwise bottom-center.
      const vw = window.innerWidth, vh = window.innerHeight;
      const w = this.offsetWidth || 280, h = this.offsetHeight || 120;
      const target = this._tourTarget;
      if (target && target.getBoundingClientRect) {
        const r = target.getBoundingClientRect();
        let top = r.bottom + 8;
        if (top + h > vh - 8) top = Math.max(8, r.top - h - 8);
        const left = Math.min(Math.max(8, r.left), Math.max(8, vw - w - 8));
        this.style.insetBlockStart = top + "px";
        this.style.insetInlineStart = left + "px";
        this.style.insetBlockEnd = "auto";
        this.style.transform = "";
      } else {
        this.style.insetBlockStart = "auto";
        this.style.insetBlockEnd = "1rem";
        this.style.insetInlineStart = "50%";
        this.style.transform = "translateX(-50%)";
      }
    }
    enhance() {
      if (this._wiredTour) return;
      this._wiredTour = true;
      // A tour is a coach mark, not a modal: no modalContain, and focus follows the render() rule, never a page-wide trap.
      const step = (dir) => {
        const parsed = this._steps();
        if (!parsed.length || !this.hasAttribute("open")) return;
        const cur = this._current(parsed.length);
        if (dir === "next") {
          if (cur >= parsed.length - 1) { this.close(); return; }
          this.setAttribute("current", String(cur + 1));
          this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { direction: "next", index: cur + 1 } }));
        } else {
          if (cur === 0) return;
          this.setAttribute("current", String(cur - 1));
          this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { direction: "prev", index: cur - 1 } }));
        }
      };
      this._tourStep = step;
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        if (t.closest(".c-tour__next")) { step("next"); return; }
        if (t.closest(".c-tour__back")) { step("prev"); return; }
        if (t.closest(".c-tour__close")) this.close();
      });
      const keyHandler = (e) => {
        if (!this.hasAttribute("open")) return;
        const tag = e.target && e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (e.key === "Escape") { this.close(); return; }
        const inTour = this.contains(e.target) || (this._tourTarget && (e.target === this._tourTarget || this._tourTarget.contains(e.target)));
        if (!inTour) return;
        if (e.key === "ArrowRight") { e.preventDefault(); step("next"); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); step("prev"); }
      };
      document.addEventListener("keydown", keyHandler);
      const reposition = () => { if (this.hasAttribute("open")) this._positionTour(); };
      window.addEventListener("scroll", reposition, { passive: true, capture: true });
      window.addEventListener("resize", reposition, { passive: true });
      onDispose(this, () => {
        document.removeEventListener("keydown", keyHandler);
        window.removeEventListener("scroll", reposition, { capture: true });
        window.removeEventListener("resize", reposition);
        if (this._tourTarget && this._tourTarget.classList) this._tourTarget.classList.remove("c-tour__target");
      });
    }
  }
  define("contour-tour", ContourTour);
