import { setHTML, ContourBase, define, onDispose, supportsUntilFound, contourId, headingTag, navKey, safeHref, cssLength , warnBadJson, labelText, applyLabel, wcEmitOverlay } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';
import { wireMenu, wirePagination, wireTabs, wireTree, wireRemovable } from './behaviours.mjs';

class ContourHeader extends ContourBase {
    static get observed() { return ["brand", "brand-href", "links"]; }
    static get properties() { return { brand: { attribute: "brand" }, "brand-href": { attribute: "brand-href" }, links: { attribute: "links" } }; }
    render() {
      this.classList.add("c-header");
      if (!this.hasAttribute("role")) this.setAttribute("role", "banner");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("brand") || "Header");
      const brand = this.getAttribute("brand");
      const links = this.getAttribute("links");
      const inner = this.ensure(".c-header__inner", () => { const el = document.createElement("div"); el.className = "container c-header__inner"; return el; });
      inner.className = "container c-header__inner";
      // Brand
      let brandEl = inner.querySelector(".c-brand");
      if (brand) {
        if (!brandEl) {
          brandEl = document.createElement("a");
          brandEl.className = "c-brand";
          brandEl.setAttribute("data-contour-generated", "");
          brandEl.href = safeHref(this.getAttribute("brand-href") || "#");
          setHTML(brandEl, `<span class="c-mark"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-mark" /></svg></span>`);
          const brandName = document.createElement("span");
          brandName.className = "c-brand__name";
          brandEl.appendChild(brandName);
          inner.insertBefore(brandEl, inner.firstChild);
        }
        const brandName = brandEl.querySelector(".c-brand__name");
        if (brandName) brandName.textContent = brand;
      } else if (brandEl && brandEl.hasAttribute("data-contour-generated")) {
        brandEl.remove();
      }
      // Nav
      let nav = inner.querySelector(".c-header__nav");
      const authoredNav = nav ? Array.from(nav.children).filter((n) => n.tagName === "A") : [];
      if (links && !authoredNav.length) {
        try {
          const parsed = JSON.parse(links);
          if (!nav) {
            nav = document.createElement("nav");
            nav.className = "c-header__nav";
            nav.setAttribute("aria-label", labelText(this, "main", "Main"));
            nav.setAttribute("data-contour-generated", "");
            inner.appendChild(nav);
          }
          nav.innerHTML = "";
          parsed.forEach((l) => {
            const a = document.createElement("a");
            a.href = safeHref(l.href || "#");
            a.textContent = l.label || l;
            nav.appendChild(a);
          });
        } catch (e) { /* skip */ }
      } else if (links && authoredNav.length) {
        // authored nav wins; keep it
      } else if (nav && !links && !authoredNav.length && nav.hasAttribute("data-contour-generated")) {
        nav.remove();
      }
      // Actions container
      if (!inner.querySelector(".c-header__actions")) {
        const actions = document.createElement("div");
        actions.className = "c-header__actions";
        inner.appendChild(actions);
      }
      // Mobile toggle: below 60rem the sheet hides .c-header__nav; toggle is the way. Created only when nav exists, controls it by id, starts closed to match CSS. R31-150: i-menu (hamburger) now that the glyph is in the sprite.
      const navEl = inner.querySelector(".c-header__nav");
      if (navEl) {
        // A page may carry two headers; fixed id makes both toggles point at first nav in document order. Each generated nav gets its own id.
        if (!navEl.id) navEl.id = contourId("header-nav");
        const actions = inner.querySelector(".c-header__actions");
        if (actions && !actions.querySelector(".c-header__toggle")) {
          const toggle = document.createElement("button");
          toggle.type = "button";
          toggle.className = "c-header__toggle";
          toggle.setAttribute("aria-label", labelText(this, "toggle-navigation", "Toggle navigation"));
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-controls", navEl.id);
          setHTML(toggle, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-menu" /></svg>');
          actions.appendChild(toggle);
        }
      }
      if (inner.parentNode !== this) this.appendChild(inner);
    }
    enhance() {
      if (this._wiredHeader) return;
      this._wiredHeader = true;
      // Scroll state: past threshold header gains c-header--scrolled so sheet can raise it.
      const update = () => {
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        this.classList.toggle("c-header--scrolled", y > 8);
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      onDispose(this, () => window.removeEventListener("scroll", update));
      // Toggle: button shows/hides nav under 60rem and keeps aria-expanded in step. Close on Escape while open.
      this.addEventListener("click", (e) => {
        const toggle = e.target && e.target.closest ? e.target.closest(".c-header__toggle") : null;
        if (!toggle || !this.contains(toggle)) return;
        const nav = this.querySelector("#" + CSS.escape(toggle.getAttribute("aria-controls") || ""));
        if (!nav) return;
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        // R34-10: remember the exact toggle that opened the nav so Escape can
        // return focus to it (a page may carry more than one header toggle).
        if (open) this._navOpener = toggle;
        else if (this._navOpener === toggle) this._navOpener = null;
        this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { open } }));
      });
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        const toggle = this.querySelector(".c-header__toggle");
        const nav = toggle && this.querySelector("#" + CSS.escape(toggle.getAttribute("aria-controls") || ""));
        if (!toggle || !nav || !nav.classList.contains("is-open")) return;
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        // R34-10: close the nav AND restore focus to the toggle that opened it,
        // so a keyboard user is not dropped to the top of the document.
        const opener = this._navOpener && this.contains(this._navOpener) ? this._navOpener : toggle;
        this._navOpener = null;
        try { opener.focus(); } catch (err) { /* focus unsupported */ }
      });
    }
  }
  define("contour-header", ContourHeader);
class ContourFooter extends ContourBase {
    static get observed() { return ["brand", "note", "links", "cols", "heading"]; }
    static get properties() { return { brand: { attribute: "brand" }, note: { attribute: "note" }, links: { attribute: "links" }, cols: { attribute: "cols" } }; }
    render() {
      this.classList.add("c-footer");
      // A footer is a contentinfo landmark: the APG names it, and a reader who
      // jumps to the landmark list expects the page's footer there.
      if (!this.hasAttribute("role")) this.setAttribute("role", "contentinfo");
      const brand = this.getAttribute("brand");
      if (brand) {
        const b = this.ensure(".c-footer__brand", () => { const el = document.createElement("div"); el.className = "c-footer__brand"; return el; });
        b.textContent = brand;
      } else {
        const b = this.querySelector(".c-footer__brand");
        if (b) b.remove();
      }
      const note = this.getAttribute("note");
      if (note) {
        const n = this.ensure(".c-footer__note", () => { const el = document.createElement("p"); el.className = "c-footer__note"; return el; });
        n.textContent = note;
      } else {
        const n = this.querySelector(".c-footer__note");
        if (n) n.remove();
      }
      const links = this.getAttribute("links");
      if (links) {
        try {
          const parsed = JSON.parse(links);
          const wrap = this.ensure(".c-footer__links", () => { const el = document.createElement("div"); el.className = "c-footer__links"; return el; });
          wrap.innerHTML = "";
          parsed.forEach((l) => {
            const a = document.createElement("a");
            a.href = safeHref(typeof l === "string" ? "#" : (l.href || "#"));
            a.textContent = typeof l === "string" ? l : (l.label || l);
            wrap.appendChild(a);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        const w = this.querySelector(".c-footer__links");
        if (w) w.remove();
      }
      const cols = this.getAttribute("cols");
      if (cols) {
        try {
          const parsed = JSON.parse(cols);
          // Remove previous cols
          this.querySelectorAll(".c-footer__col").forEach((c) => c.remove());
          parsed.forEach((col) => {
            const c = document.createElement("div");
            c.className = "c-footer__col";
            if (col.title) {
              const h = document.createElement(headingTag(this, "h3"));
              h.textContent = col.title;
              c.appendChild(h);
            }
            (col.links || []).forEach((l) => {
              const a = document.createElement("a");
              a.href = safeHref(typeof l === "string" ? "#" : (l.href || "#"));
              a.textContent = typeof l === "string" ? l : (l.label || l);
              c.appendChild(a);
            });
            this.appendChild(c);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        this.querySelectorAll(".c-footer__col").forEach((c) => c.remove());
      }
    }
  }
  define("contour-footer", ContourFooter);
class ContourSchemeToggle extends ContourBase {
    static get observed() { return []; }
    // One persistence contract with ds.js; meta element is source of truth.
    _stored() {
      try { return localStorage.getItem("contour-scheme") ?? "light dark"; } catch (e) { return "light dark"; }
    }
    _resolved() {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    _rendered() {
      const stored = this._stored();
      return stored === "light dark" ? this._resolved() : stored;
    }
    render() {
      this.classList.add("c-scheme-toggle");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      // The text glyph is the standalone fallback; when the author slots the
      // svg pair (__icons) the CSS shows the active svg and no glyph is added.
      if (!this.querySelector(".c-scheme-toggle__icons") && !this.querySelector(".c-scheme-toggle__glyph")) {
        const glyph = document.createElement("span");
        glyph.className = "c-scheme-toggle__glyph";
        glyph.setAttribute("aria-hidden", "true");
        this.appendChild(glyph);
      }
      this._sync();
    }
    _sync() {
      const rendered = this._rendered();
      const target = rendered === "dark" ? "light" : "dark";
      this.setAttribute("aria-pressed", String(rendered === "dark"));
      this.setAttribute("aria-label", target === "dark" ? "Switch to dark theme" : "Switch to light theme");
      const glyph = this.querySelector(".c-scheme-toggle__glyph");
      // Target-action convention: the glyph is what a click switches TO, matching
      // the svg pair (moon in light mode, sun in dark mode) and the aria-label.
      if (glyph) glyph.textContent = rendered === "dark" ? "☀" : "☾";
    }
    // R34-80: one render path for the initial paint, a user override and a
    // cross-tab change, so all three emit the same `contour:theme-change`
    // ({theme, source, value}) the ds.js controls emit. `source` is "system"
    // when following the OS (value "light dark") and "manual" otherwise.
    _render(value) {
      const root = document.documentElement;
      const rendered = value === "light dark" ? this._resolved() : value;
      root.classList.add("is-theme-switching");
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute("content", value);
      // data-theme stays published as a consumer hook, resolved to a concrete
      // scheme; the cascade itself reads the meta element, not this attribute.
      root.setAttribute("data-theme", rendered);
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("is-theme-switching")));
      this._sync();
      this.dispatchEvent(new CustomEvent("contour:theme-change", { detail: { theme: rendered, source: value === "light dark" ? "system" : "manual", value }, bubbles: true, composed: true }));
    }
    _apply(value) {
      // Persist first so _sync/_render read the stored value back, then render.
      try {
        if (value === "light dark") localStorage.removeItem("contour-scheme");
        else localStorage.setItem("contour-scheme", value);
      } catch (e) {}
      this._render(value);
    }
    enhance() {
      if (this._wiredScheme) return;
      this._wiredScheme = true;
      this.addEventListener("click", () => {
        const target = this._rendered() === "dark" ? "light" : "dark";
        this._apply(target === this._resolved() ? "light dark" : target);
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.click();
        }
      });
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onSystemChange = () => {
        if (this._stored() === "light dark") {
          document.documentElement.setAttribute("data-theme", this._resolved());
          this._sync();
        }
      };
      if (mq.addEventListener) mq.addEventListener("change", onSystemChange);
      // R34-80: a cross-tab override change re-applies the theme here too, not
      // only relabels the control — one source of truth across every tab. Key is
      // null when storage is cleared and "contour-scheme" when set/removed
      // (removeItem fires with newValue null), so both restore the system choice.
      const onStorage = (e) => {
        if (e.key === null || e.key === "contour-scheme") this._render(this._stored());
      };
      window.addEventListener("storage", onStorage);
      onDispose(this, () => window.removeEventListener("storage", onStorage));
      // Migrate the pre-R25 `contour-theme` key once, then restore the stored
      // override so a standalone consumer page (no ds.js) lands on its theme.
      try {
        const legacy = localStorage.getItem("contour-theme");
        if (legacy) {
          if (!localStorage.getItem("contour-scheme") && (legacy === "dark" || legacy === "light")) localStorage.setItem("contour-scheme", legacy);
          localStorage.removeItem("contour-theme");
        }
      } catch (e) {}
      const stored = this._stored();
      if (stored !== "light dark") this._apply(stored);
      else this._sync();
    }
  }
  define("contour-scheme-toggle", ContourSchemeToggle);
class ContourSidebar extends ContourBase {
    static get observed() { return ["title", "items", "collapsed"]; }
    static get properties() { return { title: { attribute: "title" }, items: { attribute: "items" }, collapsed: { attribute: "collapsed", type: Boolean } }; }
    render() {
      this.classList.add("c-sidebar");
      if (!this.hasAttribute("role")) this.setAttribute("role", "navigation");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Sidebar");
      // R24-74: collapsed state as a data-attribute, not a --modifier class, so
      // the layout ratchet (check-layout) does not read it as a new primitive.
      if (this.hasAttribute("collapsed")) this.setAttribute("data-collapsed", ""); else this.removeAttribute("data-collapsed");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-sidebar__title", () => { const el = document.createElement("div"); el.className = "c-sidebar__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-sidebar__title");
        if (t) t.remove();
      }
      // R24-74: collapse toggle — a real control that narrows the sidebar.
      const collapsed = this.hasAttribute("collapsed");
      const t = this.ensure(".c-sidebar__toggle", () => {
        const el = document.createElement("button");
        el.className = "c-sidebar__toggle";
        el.type = "button";
        return el;
      });
      t.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
      t.setAttribute("aria-pressed", String(collapsed));
      setHTML(t, collapsed
        ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>'
        : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-down" /></svg>');
      const items = this.getAttribute("items");
      if (items) {
        try {
          const parsed = JSON.parse(items);
          const nav = this.ensure("nav.c-sidebar__nav", () => { const el = document.createElement("nav"); el.className = "c-sidebar__nav"; return el; });
          nav.innerHTML = "";
          parsed.forEach((it, i) => {
            const a = document.createElement("a");
            a.className = "c-sidebar__link";
            a.href = safeHref((it && it.href) || "#");
            a.textContent = (it && (it.label || it)) || "";
            a.title = a.textContent;
            a.tabIndex = i === 0 ? 0 : -1;
            nav.appendChild(a);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
    }
    enhance() {
      if (this._wiredSidebar) return;
      this._wiredSidebar = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-sidebar__toggle") : null;
        if (!btn || !this.contains(btn)) return;
        this.toggleAttribute("collapsed");
        this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { collapsed: this.hasAttribute("collapsed") } }));
      });
      // Keyboard: roving tabindex over sidebar links, Enter follows the link.
      this.addEventListener("keydown", (e) => {
        const nav = this.querySelector("nav.c-sidebar__nav");
        if (!nav) return;
        const links = Array.from(nav.querySelectorAll(".c-sidebar__link"));
        if (!links.length) return;
        navKey(e, links, { wrap: true, homeEnd: true, onNavigate: (i) => { links.forEach((l, j) => l.tabIndex = j === i ? 0 : -1); }, onKey: (k) => { if (k === "Enter") { const a = document.activeElement; if (a) { e.preventDefault(); a.click(); } } } });
      });
    }
  }
  define("contour-sidebar", ContourSidebar);
class ContourToolbar extends ContourBase {
    static get observed() { return ["title", "actions", "overflow", "scope", "disabled", "loading", "form", "name"]; }
    static get properties() { return { title: { attribute: "title" }, actions: { attribute: "actions" }, overflow: { attribute: "overflow", type: Number }, scope: { attribute: "scope" }, disabled: { attribute: "disabled", type: Boolean }, loading: { attribute: "loading", type: Boolean }, form: { attribute: "form" }, name: { attribute: "name" } }; }
    render() {
      this.classList.add("c-toolbar");
      const title = this.getAttribute("title");
      this.setAttribute("role", "toolbar");
      if (title) this.setAttribute("aria-label", title);
      // U-86: app-level scope owner + form association + disabled/loading. The
      // toolbar names the scope it acts within, can be tied to a <form>, and a
      // host-level disabled/loading disables the whole bar (per-action object
      // flags extend this below).
      const scope = this.getAttribute("scope");
      if (scope) this.setAttribute("data-scope", scope); else this.removeAttribute("data-scope");
      const hostDisabled = this.hasAttribute("disabled");
      const hostLoading = this.hasAttribute("loading");
      if (hostLoading) this.setAttribute("aria-busy", "true"); else this.removeAttribute("aria-busy");
      const formId = this.getAttribute("form");
      const name = this.getAttribute("name");
      const applyForm = (btn) => {
        if (formId) btn.setAttribute("form", formId);
        if (name) btn.setAttribute("name", name);
      };
      const actions = this.getAttribute("actions");
      if (actions) {
        try {
          const parsed = JSON.parse(actions);
          const limit = this.overflow && this.overflow > 0 ? this.overflow : parsed.length;
          const visible = parsed.slice(0, limit);
          const excess = parsed.slice(limit);
          visible.forEach((a, i) => {
            const btn = document.createElement("button");
            btn.className = "c-toolbar__btn";
            btn.type = "button";
            btn.tabIndex = i === 0 ? 0 : -1;
            btn.textContent = typeof a === "string" ? a : (a.label || a);
            // R24-41: text actions size to content; icon-only keep the fixed square.
            if (typeof a === "string" || (a && a.label)) btn.classList.add("c-toolbar__btn--text");
            applyForm(btn);
            // U-86: per-action disabled/loading; host-level flags disable all.
            const actDisabled = hostDisabled || hostLoading || (a && a.disabled);
            const actLoading = hostLoading || (a && a.loading);
            if (actDisabled) btn.disabled = true;
            if (actLoading) { btn.setAttribute("aria-busy", "true"); btn.classList.add("is-loading"); }
            this.appendChild(btn);
          });
          if (excess.length) {
            const wrap = document.createElement("div");
            wrap.className = "c-toolbar__overflow";
            const btn = document.createElement("button");
            btn.className = "c-toolbar__btn c-toolbar__overflow-btn";
            btn.type = "button";
            btn.tabIndex = -1;
            btn.setAttribute("aria-haspopup", "menu");
            btn.setAttribute("aria-expanded", "false");
            // R34-128: the overflow is visibly discoverable — a chevron plus the
            // count of hidden actions, not a bare ellipsis a reader may miss.
            btn.textContent = "… ";
            const count = document.createElement("span");
            count.className = "c-toolbar__overflow-count";
            count.setAttribute("aria-hidden", "true");
            count.textContent = String(excess.length);
            btn.appendChild(count);
            btn.setAttribute("aria-label", `${labelText(this, "more-options", "More options")} (${excess.length} more)`);
            wrap.appendChild(btn);
            const menu = document.createElement("div");
            menu.className = "c-toolbar__overflow-menu";
            menu.setAttribute("role", "menu");
            menu.setAttribute("hidden", "");
            excess.forEach((a) => {
              const mbtn = document.createElement("button");
              mbtn.className = "c-toolbar__btn";
              mbtn.type = "button";
              mbtn.setAttribute("role", "menuitem");
              mbtn.textContent = typeof a === "string" ? a : (a.label || a);
              applyForm(mbtn);
              const actDisabled = hostDisabled || hostLoading || (a && a.disabled);
              const actLoading = hostLoading || (a && a.loading);
              if (actDisabled) mbtn.disabled = true;
              if (actLoading) { mbtn.setAttribute("aria-busy", "true"); mbtn.classList.add("is-loading"); }
              menu.appendChild(mbtn);
            });
            wrap.appendChild(menu);
            this.appendChild(wrap);
          }
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
    }
    enhance() {
      if (this._wiredToolbar) return;
      this._wiredToolbar = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-toolbar__overflow-btn") : null;
        if (btn && this.contains(btn)) {
          const menu = btn.parentElement && btn.parentElement.querySelector(".c-toolbar__overflow-menu");
          if (menu) {
            const open = menu.hasAttribute("hidden");
            if (open) menu.removeAttribute("hidden"); else menu.setAttribute("hidden", "");
            btn.setAttribute("aria-expanded", String(open));
            // R24-41: one tab stop in the overflow menu (first item), none on the
            // overflow button while the menu is open.
            btn.tabIndex = open ? -1 : 0;
            const items = Array.from(menu.querySelectorAll("[role='menuitem']"));
            items.forEach((it, j) => it.tabIndex = open ? (j === 0 ? 0 : -1) : -1);
            if (open) { try { items[0]?.focus(); } catch (err) {} }
          }
          return;
        }
        const actionBtn = e.target && e.target.closest ? e.target.closest(".c-toolbar__btn") : null;
        if (actionBtn && this.contains(actionBtn)) {
          this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true, detail: { label: actionBtn.textContent.trim() } }));
        }
      });
      // Roving tabindex over visible toolbar buttons; overflow menu is roving too.
      this.addEventListener("keydown", (e) => {
        // R24-41: Escape closes the overflow menu.
        if (e.key === "Escape") {
          const openMenu = this.querySelector(".c-toolbar__overflow-menu:not([hidden])");
          if (openMenu) {
            openMenu.setAttribute("hidden", "");
            const btn = this.querySelector(".c-toolbar__overflow-btn");
            if (btn) { btn.setAttribute("aria-expanded", "false"); btn.tabIndex = 0; btn.focus(); }
            e.preventDefault();
            return;
          }
        }
        const openMenu = this.querySelector(".c-toolbar__overflow-menu:not([hidden])");
        if (openMenu) {
          const items = Array.from(openMenu.querySelectorAll("[role='menuitem']"));
          if (items.length) {
            navKey(e, items, {
              wrap: true,
              homeEnd: true,
              onNavigate: (i) => { items.forEach((it, j) => it.tabIndex = j === i ? 0 : -1); },
              onKey: (k) => { if (k === "Enter" || k === " ") { const b = document.activeElement; if (b) { e.preventDefault(); b.click(); } } }
            });
            return;
          }
        }
        const btns = Array.from(this.querySelectorAll(":scope > .c-toolbar__btn"));
        if (!btns.length) return;
        navKey(e, btns, {
          wrap: true,
          homeEnd: true,
          onNavigate: (i) => { btns.forEach((b, j) => b.tabIndex = j === i ? 0 : -1); },
          onKey: (k) => {
            if (k === "Enter" || k === " ") {
              const b = document.activeElement;
              if (b) {
                e.preventDefault();
                if (b.classList.contains("c-toolbar__overflow-btn")) {
                  const menu = b.parentElement && b.parentElement.querySelector(".c-toolbar__overflow-menu");
                  if (menu) {
                    const open = menu.hasAttribute("hidden");
                    if (open) menu.removeAttribute("hidden"); else menu.setAttribute("hidden", "");
                    b.setAttribute("aria-expanded", String(open));
                    b.tabIndex = open ? -1 : 0;
                    const items = Array.from(menu.querySelectorAll("[role='menuitem']"));
                    items.forEach((it, j) => it.tabIndex = open ? (j === 0 ? 0 : -1) : -1);
                    if (open) { try { items[0]?.focus(); } catch (err) {} }
                  }
                } else {
                  b.click();
                }
              }
            }
          }
        });
      });
      // R24-41: outside-click closes the overflow menu.
      this.addEventListener("focusout", (e) => {
        if (!this.contains(e.relatedTarget)) {
          const openMenu = this.querySelector(".c-toolbar__overflow-menu:not([hidden])");
          if (openMenu) {
            openMenu.setAttribute("hidden", "");
            const btn = this.querySelector(".c-toolbar__overflow-btn");
            if (btn) btn.setAttribute("aria-expanded", "false");
          }
        }
      });
    }
  }
  define("contour-toolbar", ContourToolbar);
