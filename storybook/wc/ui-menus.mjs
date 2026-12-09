import { ContourBase, define, contourId, onDispose, navKey, safeColor, safeHref, cssLength , warnBadJson, labelText, flagOn, formatValue, wcEmitOverlay } from './core.mjs';
import { wireRemovable, modalContain } from './behaviours.mjs';
import { parseArrayAttr, renderEmpty } from './states.mjs';

// Top-layer menu escapes ancestor overflow clips and stacking contexts; popover="manual" keeps dismiss in-component.
function menuPopoverCapable(el) {
  return !!el && typeof el.showPopover === "function" && typeof el.hidePopover === "function";
}
// Place open menu below trigger (above if viewport overflow), aligned to start/end edge.
// Inline styles win over sheet's absolute/inset rules (assume in-tree containing block).
function placeMenu(m, triggerEl, gap, alignEnd) {
  if (!m || !triggerEl) return;
  const r = triggerEl.getBoundingClientRect();
  const mw = m.offsetWidth || 0;
  const mh = m.offsetHeight || 0;
  let top = r.bottom + gap;
  if (top + mh > window.innerHeight && r.top - gap - mh >= 0) top = r.top - gap - mh;
  let left = alignEnd ? r.right - mw : r.left;
  left = Math.max(0, Math.min(left, Math.max(0, window.innerWidth - mw)));
  m.style.position = "fixed";
  m.style.inset = "auto";
  m.style.margin = "0";
  m.style.top = top + "px";
  m.style.left = left + "px";
}
// Fixed menu doesn't scroll with trigger; keep attached while open.
function armMenuReposition(host, m, getTrigger, gap, alignEnd) {
  disarmMenuReposition(host);
  const re = () => { if (!m.hidden) placeMenu(m, getTrigger(), gap, alignEnd); };
  host._menuReposition = re;
  window.addEventListener("scroll", re, true);
  window.addEventListener("resize", re);
}
function disarmMenuReposition(host) {
  const re = host._menuReposition;
  if (!re) return;
  window.removeEventListener("scroll", re, true);
  window.removeEventListener("resize", re);
  host._menuReposition = null;
}
// One open/close path: mirror the `hidden` bit into the top layer and place the menu; without the popover API it keeps in-tree absolute positioning.
function setMenuOpen(host, m, getTrigger, open, alignEnd) {
  if (!m) return;
  if (open) {
    m.hidden = false;
    if (menuPopoverCapable(m)) {
      // Read sheet's gap before :popover-open rules zero margin; prior open left inline margin:0.
      m.style.removeProperty("margin");
      const cs = getComputedStyle(m);
      const gap = parseFloat(cs.marginBlockStart || cs.marginTop) || 0;
      try { m.showPopover(); } catch (e) { /* already open */ }
      placeMenu(m, getTrigger(), gap, alignEnd);
      armMenuReposition(host, m, getTrigger, gap, alignEnd);
    }
  } else {
    if (menuPopoverCapable(m) && m.matches(":popover-open")) { try { m.hidePopover(); } catch (e) { /* already closed */ } }
    disarmMenuReposition(host);
    m.hidden = true;
  }
}

/**
 * Dropdown: a trigger button with a menu of items from JSON `items` or slotted
 * `.c-menu__item` children. Attributes: `label`, `items`.
 */
class ContourDropdown extends ContourBase {
    static get observed() { return ["label", "items", "empty"]; }
    static get properties() { return { label: { attribute: "label" }, items: { attribute: "items" } }; }
    render() {
      this.classList.add("c-dropdown");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "dropdown", "Dropdown"));
      const btn = this.ensure(".c-dropdown__trigger", () => { const el = document.createElement("button"); el.className = "c-dropdown__trigger c-btn c-btn--sm"; el.type = "button"; return el; });
      btn.textContent = this.getAttribute("label") || "Menu";
      // Trigger advertises menu before open: reader hears "has popup menu, collapsed", not "button".
      btn.setAttribute("aria-haspopup", "menu");
      btn.setAttribute("aria-expanded", "false");
      const menu = this.ensure(".c-dropdown__menu", () => { const el = document.createElement("div"); el.className = "c-dropdown__menu c-menu"; el.setAttribute("role", "menu"); el.hidden = true; if (menuPopoverCapable(el)) el.setAttribute("popover", "manual"); return el; });
      if (!menu.id) menu.id = (this.id || contourId("dd")) + "-menu";
      btn.setAttribute("aria-controls", menu.id);
      // Slotted content: authored .c-menu__item children take precedence over JSON `items`.
      const authoredItems = Array.from(this.querySelectorAll(":scope > .c-menu__item"));
      const items = this.getAttribute("items");
      if (authoredItems.length) {
        menu.innerHTML = "";
        authoredItems.forEach((it) => { menu.appendChild(it); });
      } else if (items) {
        const parsed = parseArrayAttr(this, "items", warnBadJson);
        menu.innerHTML = "";
        if (parsed.length === 0) {
          renderEmpty(this, "dropdown");
        } else {
          parsed.forEach((it) => {
            const li = document.createElement("button");
            li.className = "c-menu__item";
            li.type = "button";
            li.setAttribute("role", "menuitem");
            li.textContent = typeof it === "string" ? it : (it.label || it.title || "");
            menu.appendChild(li);
          });
        }
      }
      if (menu.parentNode !== this) this.appendChild(menu);
      if (btn.parentNode !== this) this.insertBefore(btn, menu);
    }
    enhance() {
      if (this._wiredDropdown) return;
      this._wiredDropdown = true;
      const btn = () => this.querySelector(".c-dropdown__trigger");
      const menu = () => this.querySelector(".c-dropdown__menu");
      this.addEventListener("click", (e) => {
        const b = btn();
        const m = menu();
        // Item selection.
        const item = e.target && e.target.closest ? e.target.closest(".c-menu__item") : null;
        if (item && m && m.contains(item) && !m.hidden) {
          const idx = Array.from(m.querySelectorAll(".c-menu__item")).indexOf(item);
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx, value: item.textContent } }));
          setMenuOpen(this, m, btn, false, false);
          if (b) { b.setAttribute("aria-expanded", "false"); try { b.focus(); } catch (err) {} }
          return;
        }
        if (e.target === b || (b && b.contains(e.target))) {
          if (m) {
            const open = m.hidden;
            setMenuOpen(this, m, btn, open, false);
            b.setAttribute("aria-expanded", String(open));
            if (open) {
              if (!m.id) m.id = (this.id || contourId("dd")) + "-menu";
              b.setAttribute("aria-controls", m.id);
              const first = m.querySelector(".c-menu__item");
              if (first) try { first.focus(); } catch (err) {}
            }
          }
        }
      });
      const docClick = (e) => {
        const m = menu();
        const b = btn();
        if (m && !m.hidden && !this.contains(e.target)) { setMenuOpen(this, m, btn, false, false); if (b) b.setAttribute("aria-expanded", "false"); }
      };
      document.addEventListener("click", docClick);
      onDispose(this, () => document.removeEventListener("click", docClick));
      onDispose(this, () => disarmMenuReposition(this));
       const keyHandler = (e) => {
        const m = menu(); const b = btn();
        if (e.key === "Escape" && m && !m.hidden) { e.preventDefault(); e.stopPropagation(); setMenuOpen(this, m, btn, false, false); if (b) { b.setAttribute("aria-expanded", "false"); try { b.focus(); } catch (err) {} } return; }
        // ArrowDown on trigger opens the menu.
        if (e.key === "ArrowDown" && e.target === b && m && m.hidden) { e.preventDefault(); setMenuOpen(this, m, btn, true, false); b.setAttribute("aria-expanded", "true"); if (!m.id) m.id = (this.id || contourId("dd")) + "-menu"; b.setAttribute("aria-controls", m.id); const first = m.querySelector(".c-menu__item"); if (first) try { first.focus(); } catch (err) {} return; }
        if (!m || m.hidden) return;
        const items = Array.from(m.querySelectorAll(".c-menu__item"));
        // Typeahead: filter items as user types.
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const query = (this._ddTypeaheadQuery || "") + e.key.toLowerCase();
          this._ddTypeaheadQuery = query;
          clearTimeout(this._ddTypeaheadTimer);
          this._ddTypeaheadTimer = setTimeout(() => { this._ddTypeaheadQuery = ""; }, 800);
          const match = items.find((it) => it.textContent.toLowerCase().startsWith(query));
          if (match) match.focus();
        }
        navKey(e, items, { wrap: true, enter: false, onKey: (k) => { if (k === "Enter" || k === " ") document.activeElement.click(); } });
      };
      // Focusout close: close menu when focus leaves component.
      const focusoutHandler = (e) => {
        const m = menu();
        if (m && !m.hidden && !this.contains(e.relatedTarget)) {
          setMenuOpen(this, m, btn, false, false);
          const b = btn();
          if (b) b.setAttribute("aria-expanded", "false");
        }
      };
      this.addEventListener("focusout", focusoutHandler);
      onDispose(this, () => this.removeEventListener("focusout", focusoutHandler));
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
    }
  }
  define("contour-dropdown", ContourDropdown);
/**
 * Split Button: web component wrapper.
 * Attributes: `label`, `menu`.
 */
class ContourSplitButton extends ContourBase {
    static get observed() { return ["label", "menu", "empty"]; }
    static get properties() { return { label: { attribute: "label" }, menu: { attribute: "menu" } }; }
    render() {
      this.classList.add("c-split-button");
      const main = this.ensure(".c-split-button__main", () => { const el = document.createElement("button"); el.className = "c-btn c-split-button__main"; el.type = "button"; return el; });
      main.textContent = this.getAttribute("label") || labelText(this, "action", "Action");
      const toggle = this.ensure(".c-split-button__toggle", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--icon c-split-button__toggle"; el.type = "button"; el.setAttribute("aria-label", labelText(this, "more-options", "More options")); el.textContent = "▾"; return el; });
      const menu = this.ensure(".c-split-button__menu", () => { const el = document.createElement("div"); el.className = "c-menu c-split-button__menu"; el.setAttribute("role", "menu"); el.hidden = true; if (menuPopoverCapable(el)) el.setAttribute("popover", "manual"); return el; });
      // The toggle opens a menu: it says so, it owns the state, and it names the
      // node it opens. Without all three a reader hears an unlabelled "▾".
      if (!menu.id) menu.id = (this.id || contourId("split")) + "-menu";
      toggle.setAttribute("aria-haspopup", "menu");
      toggle.setAttribute("aria-controls", menu.id);
      toggle.setAttribute("aria-expanded", String(!menu.hidden));
      const items = this.getAttribute("menu");
      if (items) {
        const parsed = parseArrayAttr(this, "menu", warnBadJson);
        menu.innerHTML = "";
        if (parsed.length === 0) {
          renderEmpty(this, "split-button");
        } else {
          parsed.forEach((it) => {
            const li = document.createElement("button");
            li.className = "c-menu__item";
            li.type = "button";
            li.setAttribute("role", "menuitem");
            li.textContent = typeof it === "string" ? it : (it.label || it.title || "");
            menu.appendChild(li);
          });
        }
      }
      if (main.parentNode !== this) this.appendChild(main);
      if (toggle.parentNode !== this) this.appendChild(toggle);
      if (menu.parentNode !== this) this.appendChild(menu);
    }
    enhance() {
      if (this._wiredSplitButton) return;
      this._wiredSplitButton = true;
      const toggle = () => this.querySelector(".c-split-button__toggle");
      const menu = () => this.querySelector(".c-split-button__menu");
      const items = () => Array.from(menu()?.querySelectorAll(".c-menu__item") || []);
      // One open/close path for click/keyboard/outside-click: toggle event and aria-expanded fire once per transition.
      const setOpen = (open, focusFirst) => {
        const m = menu(); const t = toggle();
        if (!m) return;
        const was = !m.hidden;
        // Top-layer menu, end-aligned to toggle, escapes ancestor overflow clips.
        setMenuOpen(this, m, toggle, open, true);
        if (t) t.setAttribute("aria-expanded", String(open));
        if (open && focusFirst) { const first = items()[0]; if (first) try { first.focus(); } catch (e) {} }
        if (was !== open) this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { open } }));
      };
      onDispose(this, () => disarmMenuReposition(this));
      this.addEventListener("click", (e) => {
        const main = e.target && e.target.closest ? e.target.closest(".c-split-button__main") : null;
        if (main && this.contains(main)) {
          // Primary action is half the widget; used to do nothing.
          this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true, detail: { label: main.textContent } }));
          return;
        }
        const t = toggle();
        if (e.target === t || (t && t.contains(e.target))) {
          const m = menu();
          setOpen(m ? m.hidden : false, true);
          return;
        }
        const item = e.target && e.target.closest ? e.target.closest(".c-menu__item") : null;
        if (item && this.contains(item)) {
          const index = items().indexOf(item);
          setOpen(false, false);
          try { toggle()?.focus(); } catch (err) {}
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { label: item.textContent, index } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const t = toggle();
        const m = menu();
        const list = items();
        const onToggle = e.target === t || (t && t.contains(e.target));
        const idx = list.indexOf(e.target);
        if (onToggle && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
          e.preventDefault();
          setOpen(true, true);
        } else if (onToggle && e.key === "ArrowUp") {
          e.preventDefault();
          setOpen(true, false);
          const last = list[list.length - 1]; if (last) try { last.focus(); } catch (err) {}
        } else if (idx >= 0) {
          if (e.key === "ArrowDown") { e.preventDefault(); list[(idx + 1) % list.length]?.focus(); }
          else if (e.key === "ArrowUp") { e.preventDefault(); list[(idx - 1 + list.length) % list.length]?.focus(); }
          else if (e.key === "Home") { e.preventDefault(); list[0]?.focus(); }
          else if (e.key === "End") { e.preventDefault(); list[list.length - 1]?.focus(); }
          else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false, false); try { t?.focus(); } catch (err) {} }
          // Enter/Space on menuitem is native button's own click.
        } else if (e.key === "Escape" && m && !m.hidden) {
          e.preventDefault(); e.stopPropagation(); setOpen(false, false); try { t?.focus(); } catch (err) {}
        }
        // Typeahead: filter items as user types.
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const query = (this._sbTypeaheadQuery || "") + e.key.toLowerCase();
          this._sbTypeaheadQuery = query;
          clearTimeout(this._sbTypeaheadTimer);
          this._sbTypeaheadTimer = setTimeout(() => { this._sbTypeaheadQuery = ""; }, 800);
          const match = list.find((it) => it.textContent.toLowerCase().startsWith(query));
          if (match) match.focus();
        }
      });
      // Focusout close: close menu when focus leaves component.
      const focusoutHandler = (e) => {
        const m = menu();
        if (m && !m.hidden && !this.contains(e.relatedTarget)) {
          setOpen(false, false);
        }
      };
      this.addEventListener("focusout", focusoutHandler);
      onDispose(this, () => this.removeEventListener("focusout", focusoutHandler));
      const docClick = (e) => {
        const m = menu();
        if (m && !m.hidden && !this.contains(e.target)) setOpen(false, false);
      };
      document.addEventListener("click", docClick);
      onDispose(this, () => document.removeEventListener("click", docClick));
    }
  }
  define("contour-split-button", ContourSplitButton);
