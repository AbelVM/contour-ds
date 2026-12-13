import { setHTML, ContourBase, define, onDispose, supportsUntilFound, contourId, headingTag, navKey, safeHref, cssLength , warnBadJson, labelText, applyLabel, wcEmitOverlay, copyFeedback } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';
import { wireMenu, wirePagination, wireTabs, wireTree, wireRemovable } from './behaviours.mjs';

class ContourMenu extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-menu");
      if (!this.hasAttribute("role")) this.setAttribute("role", "menu");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "menu")) return;
      const items = remoteData(this, "items");
      // Slot composition wins over JSON attribute: authored items used as-is; JSON fills gaps only.
      const authoredItems = Array.from(this.querySelectorAll("li[role='menuitem'], li.c-menu__item, [role='menuitem']"));
      const authoredUl = this.querySelector("ul.c-menu");
      if (authoredItems.length) {
        // Ensure authored items are inside a ul.c-menu wrapper.
        if (!authoredUl) {
          const ul = document.createElement("ul");
          ul.className = "c-menu";
          ul.setAttribute("role", "menu");
          // Re-parent authored items into the wrapper, preserving order.
          for (const item of authoredItems) {
            if (item.parentElement === this) ul.appendChild(item);
          }
          this.appendChild(ul);
        } else {
          // Ensure classes/roles on authored items inside existing wrapper.
          for (const item of authoredItems) {
            if (!item.classList.contains("c-menu__item")) item.classList.add("c-menu__item");
            if (!item.getAttribute("role")) item.setAttribute("role", "menuitem");
            if (!item.hasAttribute("tabindex")) item.setAttribute("tabindex", "-1");
          }
        }
        // Set first enabled item to tabindex 0 for roving focus.
        const first = authoredItems.find((it) => it.getAttribute("aria-disabled") !== "true");
        if (first) first.setAttribute("tabindex", "0");
        this.classList.remove("c-menu");
        if (authoredUl) authoredUl.classList.add("c-menu");
        return;
      }
      if (authoredUl) {
        // Authored ul.c-menu exists but no items yet: keep it, don't generate.
        return;
      }
      if (items) {
         try {
           const parsed = JSON.parse(items);
           const ul = this.ensure("ul.c-menu", () => { const el = document.createElement("ul"); el.className = "c-menu"; el.setAttribute("role", "menu"); return el; });
           ul.innerHTML = "";
           ul.setAttribute("role", "menu");
           parsed.forEach((item) => {
             if (item === "---" || item === "separator") {
               const li = document.createElement("li");
               li.className = "c-menu__separator";
               li.setAttribute("role", "separator");
               ul.appendChild(li);
             } else if (typeof item === "string") {
               const li = document.createElement("li");
               li.className = "c-menu__item";
               li.setAttribute("role", "menuitem");
               li.textContent = item;
               ul.appendChild(li);
             } else if (item.group) {
               const li = document.createElement("li");
               li.className = "c-menu__group";
               li.setAttribute("role", "group");
               if (item.group) li.setAttribute("aria-label", String(item.group));
               const hdr = document.createElement("div");
               hdr.className = "c-menu__group-label";
               hdr.textContent = String(item.group);
               li.appendChild(hdr);
               if (Array.isArray(item.items)) {
                 const sub = document.createElement("ul");
                 sub.className = "c-menu";
                 sub.setAttribute("role", "menu");
                 item.items.forEach((subItem) => {
                   const sli = document.createElement("li");
                   sli.className = "c-menu__item" + (subItem.danger ? " c-menu__item--danger" : "") + (subItem.disabled ? " c-menu__item--disabled" : "");
                   sli.setAttribute("role", "menuitem");
                   if (subItem.disabled) sli.setAttribute("aria-disabled", "true");
                   if (subItem.label || subItem.title) {
                     const lbl = document.createElement("span");
                     lbl.className = "c-menu__label";
                     lbl.textContent = subItem.label || subItem.title || "";
                     sli.appendChild(lbl);
                   }
                   sub.appendChild(sli);
                 });
                 li.appendChild(sub);
               }
               ul.appendChild(li);
             } else {
               const li = document.createElement("li");
               li.className = "c-menu__item" + (item.danger ? " c-menu__item--danger" : "") + (item.disabled ? " c-menu__item--disabled" : "");
               // A checkbox/radio item carries its state, not just a label.
               const role = item.type === "checkbox" ? "menuitemcheckbox" : item.type === "radio" ? "menuitemradio" : "menuitem";
               li.setAttribute("role", role);
               if (item.type === "checkbox" || item.type === "radio") li.setAttribute("aria-checked", String(!!item.checked));
               if (item.disabled) li.setAttribute("aria-disabled", "true");
               if (item.items && Array.isArray(item.items)) {
                 li.setAttribute("aria-haspopup", "menu");
                 li.setAttribute("aria-expanded", "false");
               }
               if (item.label || item.title) {
                 const lbl = document.createElement("span");
                 lbl.className = "c-menu__label";
                 lbl.textContent = item.label || item.title || "";
                 li.appendChild(lbl);
               }
               if (item.shortcut) {
                 const sc = document.createElement("span");
                 sc.className = "c-menu__shortcut";
                 sc.textContent = item.shortcut;
                 li.appendChild(sc);
               }
               // Build nested submenu for haspopup: without it the item advertises a menu that opens onto nothing.
               if (item.items && Array.isArray(item.items)) {
                 const sub = document.createElement("ul");
                 sub.className = "c-menu";
                 sub.setAttribute("role", "menu");
                 item.items.forEach((subItem) => {
                   const sli = document.createElement("li");
                   sli.className = "c-menu__item" + (subItem.danger ? " c-menu__item--danger" : "") + (subItem.disabled ? " c-menu__item--disabled" : "");
                   sli.setAttribute("role", "menuitem");
                   if (subItem.disabled) sli.setAttribute("aria-disabled", "true");
                   if (subItem.label || subItem.title) {
                     const sl = document.createElement("span");
                     sl.className = "c-menu__label";
                     sl.textContent = subItem.label || subItem.title || "";
                     sli.appendChild(sl);
                   }
                   sub.appendChild(sli);
                 });
                 li.appendChild(sub);
               }
               ul.appendChild(li);
             }
           });
           if (ul.parentNode !== this) this.appendChild(ul);
           this.classList.remove("c-menu");
           ul.classList.add("c-menu");
         } catch (e) { warnBadJson(this, "attribute", e); }
       } else {
         renderEmpty(this, "menu");
       }
    }
    enhance() {
      wireMenu(this);
    }
  }
define("contour-menu", ContourMenu);
class ContourTabs extends ContourBase {
    static get observed() { return ["tabs", "items", "active", "autoplay", "pause", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "orientation", "closable", "cache-key", "no-cache", "data-url-state"]; }
    static get properties() { return { tabs: { attribute: "tabs" }, active: { attribute: "active" }, autoplay: { attribute: "autoplay", type: Number }, pause: { attribute: "pause", type: Boolean }, src: { attribute: "src" }, orientation: { attribute: "orientation" }, closable: { attribute: "closable", type: Boolean } }; }
    // R34-98: reveal the selected tab inside the horizontal scroller (native
    // scroll, `scrollIntoView` with block:"nearest" so the page never moves),
    // and restore focus to it when a tab was focused before the rebuild — the
    // base class rebuilds the list, which would otherwise drop focus to <body>.
    _revealSelectedTab(focusedIdx) {
      const list = this.querySelector(".c-tabs__list");
      if (!list) return;
      const sel = list.querySelector('[role="tab"][aria-selected="true"]') || list.querySelector('[role="tab"]');
      if (!sel) return;
      try { sel.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (_) { /* jsdom */ }
      if (focusedIdx >= 0) {
        try { sel.focus({ preventScroll: true }); } catch (_) { try { sel.focus(); } catch (__) { /* ignore */ } }
      }
    }
    render() {
      this.classList.add("c-tabs");
      wireStates(this);
      loadRemote(this, "tabs");
      if (renderStates(this, "tabs")) return;
      // Capture a focused tab before any rebuild so it can be restored after.
      const _active = document.activeElement;
      const _focusedTabIdx = _active && _active.getAttribute && _active.getAttribute("role") === "tab" && this.contains(_active)
        ? Array.from(this.querySelectorAll("[role='tab']")).indexOf(_active)
        : -1;
      // `items` is the attribute the guide's counterpart markup uses (same name CSS block reads); `tabs` is legacy. Accept both so documented markup works.
      const tabs = remoteData(this, "tabs") || remoteData(this, "items") || this.getAttribute("tabs") || this.getAttribute("items");
      // Slot composition wins over JSON attribute (same as ContourMenu): authored tabs/panels used as-is; JSON fills gaps only.
      const authoredTabs = Array.from(this.querySelectorAll("[role='tab']"));
      const authoredList = this.querySelector(".c-tabs__list");
      const authoredPanels = Array.from(this.querySelectorAll(".c-tabs__panel"));

      if (authoredTabs.length) {
        // Ensure authored tabs are inside a .c-tabs__list wrapper.
        if (!authoredList) {
          const list = document.createElement("div");
          list.className = "c-tabs__list";
          list.setAttribute("role", "tablist");
          const orientation = this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
          list.setAttribute("aria-orientation", orientation);
          if (orientation === "vertical") this.classList.add("c-tabs--vertical"); else this.classList.remove("c-tabs--vertical");
          for (const tab of authoredTabs) {
            if (tab.parentElement === this) list.appendChild(tab);
          }
          this.prepend(list);
        }
        // Normalise attributes on authored tabs and link panels.
        const orientation = this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
        if (authoredList) authoredList.setAttribute("aria-orientation", orientation);
        if (orientation === "vertical") this.classList.add("c-tabs--vertical"); else this.classList.remove("c-tabs--vertical");

        const authoredIndexRaw = authoredTabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
        // U-31: a controlled `active` (index, tab id or label) owns the selected
        // tab for authored content, so the host no longer sets aria-selected /
        // tabindex / panel.hidden itself.
        const activeAttr = this.getAttribute("active");
        let authoredIndex = -1;
        if (activeAttr != null) {
          const asNum = parseInt(activeAttr, 10);
          authoredIndex = Number.isFinite(asNum) ? asNum : authoredTabs.findIndex((t) => t.id === activeAttr || t.textContent.trim() === activeAttr);
        }
        if (authoredIndex < 0) authoredIndex = authoredIndexRaw;
        authoredTabs.forEach((tab, i) => {
          if (!tab.classList.contains("c-tabs__tab")) tab.classList.add("c-tabs__tab");
          if (!tab.getAttribute("role")) tab.setAttribute("role", "tab");
          let panelId = tab.getAttribute("aria-controls");
          if (!panelId) {
            // Only generate a panel if there's authored content to pair with. Empty generated panel is worse — screen reader announces "blank".
            const authoredPanel = authoredPanels[i];
            if (authoredPanel) {
              panelId = authoredPanel.id || contourId("c-tabs-panel");
              authoredPanel.id = panelId;
              tab.setAttribute("aria-controls", panelId);
            }
          } else {
            // Tab has aria-controls: ensure the panel exists and is linked.
            let panel = authoredPanels.find((p) => p.id === panelId);
            if (!panel) {
              panel = document.createElement("div");
              panel.className = "c-tabs__panel";
              panel.dataset.generated = "true";
              panel.id = panelId;
              panel.setAttribute("role", "tabpanel");
              this.appendChild(panel);
            }
          }
          const selected = authoredIndex >= 0 ? i === authoredIndex : i === 0;
          tab.setAttribute("aria-selected", String(selected));
          tab.tabIndex = selected ? 0 : -1;
          const ctrl = tab.getAttribute("aria-controls");
          const panel = ctrl ? document.getElementById(ctrl) : null;
          if (panel) panel.hidden = !selected;
        });
        this._revealSelectedTab(_focusedTabIdx);
        return;
      }

      if (tabs && !authoredTabs.length) {
         try {
           const parsed = JSON.parse(tabs);
            const list = this.ensure(".c-tabs__list", () => { const el = document.createElement("div"); el.className = "c-tabs__list"; el.setAttribute("role", "tablist"); return el; });
            list.setAttribute("role", "tablist");
            const orientation = this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
            list.setAttribute("aria-orientation", orientation);
            if (orientation === "vertical") this.classList.add("c-tabs--vertical"); else this.classList.remove("c-tabs--vertical");
             // Preserve the selected tab across rebuilds (G-31): read the
             // pre-drop selection before clearing, then re-apply it.
             const _prevTabs = Array.from(list.querySelectorAll("[role='tab']"));
             const _prevSel = _prevTabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
             // U-31: controlled `active` overrides the previous selection.
             const _activeAttr = this.getAttribute("active");
             const _activeNum = _activeAttr != null ? parseInt(_activeAttr, 10) : NaN;
             const _keepIdx = Number.isFinite(_activeNum)
               ? Math.max(0, Math.min(_activeNum, parsed.length - 1))
               : (_prevSel >= 0 ? _prevSel : 0);
             list.innerHTML = "";
             // Remove any previously generated panels so re-render doesn't stack.
             Array.from(this.querySelectorAll(".c-tabs__panel")).forEach((n) => n.remove());
             parsed.forEach((t, i) => {
               const label = typeof t === "string" ? t : (t.label || t.title || "");
               const panelId = contourId("c-tabs-panel");
               // A tab is not a <button> when closable: HTML forbids interactive content inside a button, so close control would be invalid markup and unreachable.
               const btn = document.createElement(this.hasAttribute("closable") ? "div" : "button");
               btn.className = "c-tabs__tab";
               if (btn.tagName === "BUTTON") btn.type = "button";
               btn.setAttribute("role", "tab");
               btn.setAttribute("aria-selected", String(i === _keepIdx));
               btn.setAttribute("aria-controls", panelId);
               btn.tabIndex = i === _keepIdx ? 0 : -1;
              const tabLabel = document.createElement("span");
              tabLabel.textContent = label;
              btn.textContent = "";
              btn.appendChild(tabLabel);
               let closeBtn = null;
               if (this.hasAttribute("closable")) {
                 closeBtn = document.createElement("button");
                 closeBtn.type = "button";
                 closeBtn.className = "c-tabs__close";
                closeBtn.setAttribute("aria-label", labelText(this, "close", "Close") + " " + label);
                closeBtn.textContent = "×";
                closeBtn.addEventListener("click", (e) => {
                  e.stopPropagation();
                  const idx = Array.from(list.querySelectorAll("[role='tab']")).indexOf(btn);
                  // remove tab + panel
                  const ctrl = btn.getAttribute("aria-controls");
                  const panel = ctrl ? document.getElementById(ctrl) : null;
                  btn.remove();
                  if (panel) panel.remove();
                  this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true, detail: { index: idx, label } }));
                  // activate first remaining tab
                  const remaining = list.querySelectorAll("[role='tab']");
                  if (remaining.length) remaining[0].click();
                });
                btn.appendChild(closeBtn);
               }
               // R34-11: the close is a SIBLING of the tab inside a wrapper, not
               // nested in it — a tab (role=tab) must not contain another control.
               if (closeBtn) {
                 const item = document.createElement("div");
                 item.className = "c-tabs__item";
                 item.appendChild(btn);
                 item.appendChild(closeBtn);
                 list.appendChild(item);
               } else {
                 list.appendChild(btn);
               }
              const panel = document.createElement("div");
              panel.className = "c-tabs__panel";
              panel.dataset.generated = "true";
              panel.id = panelId;
              panel.setAttribute("role", "tabpanel");
              if (typeof t === "object" && t !== null && t.content !== undefined) {
                panel.textContent = String(t.content);
              }
               if (i !== _keepIdx) panel.hidden = true;
              this.appendChild(panel);
            });
             if (list.parentNode !== this) this.prepend(list);
             this._revealSelectedTab(_focusedTabIdx);
          } catch (e) { warnBadJson(this, "attribute", e); }
        } else if (!tabs && !authoredTabs.length) {
          const list = this.querySelector(".c-tabs__list");
          if (list) list.remove();
          renderEmpty(this, "tabs");
        }
     }
    enhance() {
      // Late-appended authored children re-render (P12): declarative markup appended after connect no longer needs createElement-before-connect.
      if (!this._tabsChildObserver && typeof MutationObserver === "function") {
        this._tabsChildObserver = new MutationObserver((muts) => {
          // Only authored appends count: generated tabs live inside .c-tabs__list and generated panels are rebuilt by render itself — reacting to those loops forever.
          // The base class's own reset/restore re-inserts the same authored nodes every render (core.mjs _contourAuthored restore); those re-insertions are not appends. A node already in the authored snapshot is not new — only a node absent from it counts. Without this, each render's restore re-queues a render and the observer microtask loop never reaches timers (round-3 gap 10).
          const known = new Set((this._contourAuthored && this._contourAuthored.nodes) || []);
          const relevant = muts.some((m) => Array.from(m.addedNodes).some((n) => n.nodeType === 1 && !known.has(n) && !n.hasAttribute("data-generated") && !n.closest(".c-tabs__list") && ((n.getAttribute && n.getAttribute("role") === "tab") || (n.classList && n.classList.contains("c-tabs__panel")))));
          if (relevant) this.requestRender();
        });
        this._tabsChildObserver.observe(this, { childList: true });
        onDispose(this, () => { this._tabsChildObserver.disconnect(); this._tabsChildObserver = null; });
      }
      wireTabs(this);
      // Tabs autoplay mirrors streaming chart's interval contract (data.mjs): autoplay advances, pause stops, timer owned once, gated on reduced motion. Advance is a click on next tab, so wireTabs' listener handles activation and emits contour:tab-change. Hover/focus also stop loop (WCAG 2.2.2).
      const sync = () => {
        const seconds = parseFloat(this.getAttribute("autoplay") || "");
        const paused = this.hasAttribute("pause") || this._tabsHover || this._tabsFocus;
        const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
        const want = Number.isFinite(seconds) && seconds > 0 && !paused && !reduced;
        if (want === this._tabsAutoplayRunning) return;
        this._tabsAutoplayRunning = want;
        if (this._tabsTimer !== undefined) { clearInterval(this._tabsTimer); this._tabsTimer = undefined; }
        if (!want) return;
        this._tabsTimer = setInterval(() => {
          if (!this.isConnected || this.hasAttribute("pause") || this._tabsHover || this._tabsFocus) return;
          const list = this.querySelector(".c-tabs__list");
          const tabs = list ? Array.from(list.querySelectorAll("[role='tab']")) : [];
          if (!tabs.length) return;
          const cur = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
          const next = tabs[(cur + 1) % tabs.length];
          if (next) next.click();
        }, Math.max(1000, seconds * 1000));
      };
      // Re-run on every render so autoplay/pause attribute changes are picked up; listeners and disposer installed once.
      sync();
      if (this._wiredTabsAutoplay) return;
      this._wiredTabsAutoplay = true;
      this.addEventListener("pointerenter", () => { this._tabsHover = true; sync(); });
      this.addEventListener("pointerleave", () => { this._tabsHover = false; sync(); });
      this.addEventListener("focusin", () => { this._tabsFocus = true; sync(); });
      this.addEventListener("focusout", () => { this._tabsFocus = false; sync(); });
      onDispose(this, () => { if (this._tabsTimer !== undefined) { clearInterval(this._tabsTimer); this._tabsTimer = undefined; } });
    }
  }
define("contour-tabs", ContourTabs);
class ContourCodeTabs extends ContourBase {
    static get observed() { return ["tabs", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "cache-key", "no-cache"]; }
    static get properties() { return { tabs: { attribute: "tabs" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-code-tabs");
      wireStates(this);
      loadRemote(this, "tabs");
      if (renderStates(this, "code-tabs")) return;
      const tabs = remoteData(this, "tabs");
      const list = this.querySelector(".c-code-tabs__list");
      const authored = list ? Array.from(list.children).filter((n) => n.getAttribute && n.getAttribute("role") === "tab") : [];
      if (tabs && !authored.length) {
        try {
          const parsed = JSON.parse(tabs);
           const l = this.ensure(".c-code-tabs__list", () => { const el = document.createElement("div"); el.className = "c-code-tabs__list"; el.setAttribute("role", "tablist"); return el; });
           l.setAttribute("role", "tablist");
            const _prevCodeTabs = Array.from(l.querySelectorAll("[role='tab']"));
            const _prevCodeSel = _prevCodeTabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
            const _keepCodeIdx = _prevCodeSel >= 0 ? _prevCodeSel : 0;
            l.innerHTML = "";
            Array.from(this.querySelectorAll(".c-code-tabs__panel")).forEach((n) => n.remove());
            parsed.forEach((t, i) => {
              const label = typeof t === "string" ? t : (t.label || t.title || "");
              const panelId = contourId("c-code-tabs-panel");
              const btn = document.createElement("button");
              btn.className = "c-code-tabs__tab";
              btn.type = "button";
              btn.setAttribute("role", "tab");
              btn.setAttribute("aria-selected", String(i === _keepCodeIdx));
              btn.setAttribute("aria-controls", panelId);
              btn.tabIndex = i === _keepCodeIdx ? 0 : -1;
             btn.textContent = label;
             l.appendChild(btn);
             const panel = document.createElement("div");
             panel.className = "c-code-tabs__panel";
             panel.id = panelId;
             panel.setAttribute("role", "tabpanel");
             if (typeof t === "object" && t !== null && t.content !== undefined) {
                // Use <pre><code> for code panels.
                const pre = document.createElement("pre");
                // R36-050: the pre is the panel's horizontal scroller.
                pre.setAttribute("tabindex", "0");
                pre.setAttribute("role", "region");
                pre.setAttribute("aria-label", labelText(this, "code-sample", "Code sample"));
                const code = document.createElement("code");
               code.textContent = String(t.content);
               pre.appendChild(code);
               panel.appendChild(pre);
               // Copy button.
               const copyBtn = document.createElement("button");
               copyBtn.className = "c-btn c-btn--ghost c-btn--sm c-code-tabs__copy";
               copyBtn.type = "button";
                copyBtn.textContent = labelText(this, "copy", "Copy");
                copyBtn.setAttribute("aria-label", labelText(this, "copy-code", "Copy code"));
               copyBtn.dataset.copy = String(t.content);
               panel.appendChild(copyBtn);
             }
              if (i !== _keepCodeIdx) panel.hidden = true;
             this.appendChild(panel);
           });
           if (l.parentNode !== this) this.prepend(l);
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!tabs && list) {
        list.remove();
        renderEmpty(this, "code-tabs");
      } else if (!tabs && !list) {
        renderEmpty(this, "code-tabs");
      }
    }
    enhance() {
      wireTabs(this);
      // R24-42: copy button handler.
      if (!this._wiredCodeTabs) {
        this._wiredCodeTabs = true;
        this.addEventListener("click", (e) => {
          const btn = e.target && e.target.closest ? e.target.closest(".c-code-tabs__copy") : null;
          if (!btn || !this.contains(btn)) return;
          const text = btn.dataset.copy || "";
          if (text) {
             try { navigator.clipboard.writeText(text); copyFeedback(btn, true); } catch (err) { copyFeedback(btn, false); }
          }
        });
      }
    }
  }
define("contour-code-tabs", ContourCodeTabs);
class ContourBreadcrumb extends ContourBase {
    static get observed() { return ["items", "separator", "max", "label", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, separator: { attribute: "separator" }, max: { attribute: "max", type: Number }, label: { attribute: "label" }, src: { attribute: "src" } } };
    render() {
      this.classList.add("c-breadcrumb");
      if (!this.hasAttribute("role")) this.setAttribute("role", "navigation");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "breadcrumb", "Breadcrumb"));
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "breadcrumb")) return;
      const items = remoteData(this, "items");
      // Slot composition: authored <li> items win over the JSON attribute.
      const nav = this.querySelector("nav");
      const ol = nav ? nav.querySelector("ol") : null;
      const authored = ol ? Array.from(ol.children).filter((n) => n.tagName === "LI") : [];
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
          const n = this.ensure("nav", () => { const el = document.createElement("nav"); el.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "breadcrumb", "Breadcrumb")); return el; });
          n.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "breadcrumb", "Breadcrumb"));
          // A unique id per instance: two breadcrumbs on a page must not share
          // one, and the overflow button points at this one through aria-controls.
          if (!n.id) n.id = contourId("contour-breadcrumb-list");
          n.innerHTML = "";
          // Items are an ordered list so screen readers announce position.
          const ol = document.createElement("ol");
          ol.className = "c-breadcrumb__list";
          n.appendChild(ol);
          const sep = this.getAttribute("separator") || "/";
          const max = this._overflowExpanded ? null : this.max;
          const shown = Number.isFinite(max) && max > 1 && parsed.length > max
            ? parsed.slice(-max)
            : parsed;
          if (Number.isFinite(max) && max > 1 && parsed.length > max) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "c-breadcrumb__overflow";
            btn.setAttribute("aria-label", `Show ${parsed.length - shown.length + 1} more items`);
            btn.setAttribute("aria-expanded", "false");
            btn.setAttribute("aria-controls", n.id);
            btn.textContent = "…";
            btn.addEventListener("click", () => {
               // Handler-owned flag outside OBSERVED to avoid re-entering render.
              this._overflowExpanded = true;
              this.requestRender();
              this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { expanded: true } }));
            });
            const li = document.createElement("li");
            li.appendChild(btn);
            ol.appendChild(li);
          }
          shown.forEach((item, i) => {
            const li = document.createElement("li");
            if (i < shown.length - 1) {
              const a = document.createElement("a");
              a.href = safeHref(item.href || "#");
              a.textContent = item.label || item;
              // U-25: a step link emits the step it chooses, with its absolute
              // index (accounting for overflow), label and href.
              const absIndex = parsed.length - shown.length + i;
              a.dataset.stepIndex = String(absIndex);
              a.addEventListener("click", () => {
                this.dispatchEvent(new CustomEvent("contour:step-select", { bubbles: true, composed: true, detail: { index: absIndex, label: a.textContent, href: a.getAttribute("href") } }));
              });
              li.appendChild(a);
              const s = document.createElement("span");
              s.className = "c-breadcrumb__sep";
              s.setAttribute("aria-hidden", "true");
              s.textContent = sep;
              li.appendChild(s);
            } else {
              const span = document.createElement("span");
              span.textContent = item.label || item;
              span.setAttribute("aria-current", "page");
              li.appendChild(span);
            }
            ol.appendChild(li);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
       } else if (!items && nav) {
         nav.remove();
       } else if (!items && !nav) {
         renderEmpty(this, "breadcrumb");
       }
    }
  }
define("contour-breadcrumb", ContourBreadcrumb);
class ContourPagination extends ContourBase {
  static get observed() { return ["pages", "current", "index-base", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "cache-key", "no-cache"]; }
  static get properties() { return { pages: { attribute: "pages" }, current: { attribute: "current" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-pagination");
      // Pagination is a navigation landmark: APG names it; screen reader's landmark list is where readers look for "page N of M".
      if (!this.hasAttribute("role")) this.setAttribute("role", "navigation");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "pagination", "Pagination"));
      wireStates(this);
      loadRemote(this, "pages");
      if (renderStates(this, "pagination")) return;
      const pages = remoteData(this, "pages");
      // Drop previously generated links so a re-render cannot stack a second set.
      Array.from(this.querySelectorAll(".c-pagination__link")).forEach((n) => n.remove());
      // U-8: controlled 0-based mode. `index-base="0"` makes `current`, the
      // emitted `page`, and the button labels 0-based (0 .. pages-1), so a
      // consumer with a 0-based in-memory model drives the pager directly. The
      // default stays 1-based.
      const base = this.getAttribute("index-base") === "0" ? 0 : 1;
      let currentAttr = this.getAttribute("current") || String(base);
      if (this.getAttribute("persist") === "storage" && this.id) {
        try { const stored = localStorage.getItem("contour-pagination:" + this.id); if (stored !== null) currentAttr = stored; } catch (e) {}
      } else if (this.getAttribute("persist") === "url") {
        // R34-13: scope the URL key to the host id so two pagers do not share one
        // `c-pagination` parameter.
        try { const key = this.id ? "c-pagination-" + this.id : "c-pagination"; const v = new URLSearchParams(window.location.search).get(key); if (v !== null) currentAttr = v; } catch (e) {}
      }
      const current = parseInt(currentAttr, "10") || base;
      // Publish current page as `page` attribute so state is readable without a click (activate handler sets it on navigation).
      this.setAttribute("page", String(current));
      if (pages) {
        let count = parseInt(pages, 10);
        if (!Number.isFinite(count) || count < 1) {
          try { const p = JSON.parse(pages); if (Array.isArray(p)) count = p.length; } catch (e) {}
        }
        const last = base + count - 1;
        // Prev button.
        const prev = document.createElement("button");
        prev.type = "button";
        prev.className = "c-pagination__link c-pagination__prev";
        prev.setAttribute("data-action", "prev");
        setHTML(prev, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-left" /></svg>');
        prev.setAttribute("aria-label", labelText(this, "prev", "Previous page"));
        // Disable prev at the first page.
        if (current <= base) prev.setAttribute("disabled", "");
        this.appendChild(prev);
        // Ellipsis windowing: show first, last, current±1, with ellipsis for gaps. Keeps button count bounded for large page counts (60 pages → ~7 buttons).
        const window = new Set([base, last, current]);
        if (current > base) window.add(current - 1);
        if (current < last) window.add(current + 1);
        const sorted = [...window].filter(p => p >= base && p <= last).sort((a, b) => a - b);
        let prevPage = base - 1;
        for (const i of sorted) {
          if (prevPage >= base && i - prevPage > 1) {
            const gap = document.createElement("span");
            gap.className = "c-pagination__ellipsis";
            gap.textContent = "…";
            gap.setAttribute("aria-hidden", "true");
            this.appendChild(gap);
          }
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "c-pagination__link";
          btn.textContent = String(i);
          if (i === current) {
            btn.setAttribute("aria-current", "page");
          }
          this.appendChild(btn);
          prevPage = i;
        }
        // Next button.
        const next = document.createElement("button");
        next.type = "button";
        next.className = "c-pagination__link c-pagination__next";
        next.setAttribute("data-action", "next");
        setHTML(next, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>');
        next.setAttribute("aria-label", labelText(this, "next", "Next page"));
        // Disable next on the last page.
        if (current >= last) next.setAttribute("disabled", "");
        this.appendChild(next);
      } else {
        renderEmpty(this, "pagination");
      }
    }
    enhance() {
      wirePagination(this);
    }
  }
define("contour-pagination", ContourPagination);
class ContourPagerFull extends ContourBase {
    static get observed() { return ["prev", "next"]; }
    static get properties() { return { prev: { attribute: "prev" }, next: { attribute: "next" } }; }
    render() {
      this.classList.add("c-pager");
      // Pager is a navigation landmark like pagination: screen reader's landmark list is where readers look for prev/next.
      if (!this.hasAttribute("role")) this.setAttribute("role", "navigation");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "pagination", "Pagination"));
      // Drop previously generated links so a re-render cannot stack a second set.
      Array.from(this.querySelectorAll(".c-pager__link")).forEach((n) => n.remove());
      const prev = this.getAttribute("prev");
      const next = this.getAttribute("next");
      if (prev) {
        const a = document.createElement("a");
        a.className = "c-pager__link";
        a.href = safeHref(prev.split("|")[1] || "#");
        const dir = document.createElement("span");
        dir.className = "c-pager__dir";
        dir.textContent = labelText(this, "previous", "← Previous");
        a.appendChild(dir);
        const title = document.createElement("span");
        title.className = "c-pager__title";
        title.textContent = prev.split("|")[0];
        a.appendChild(title);
        this.appendChild(a);
      }
      if (next) {
        const a = document.createElement("a");
        a.className = "c-pager__link c-pager__link--next";
        a.href = safeHref(next.split("|")[1] || "#");
        const dir = document.createElement("span");
        dir.className = "c-pager__dir";
        dir.textContent = labelText(this, "next", "Next") + " →";
        a.appendChild(dir);
        const title = document.createElement("span");
        title.className = "c-pager__title";
        title.textContent = next.split("|")[0];
        a.appendChild(title);
        this.appendChild(a);
      }
    }
  }
  define("contour-pager", ContourPagerFull);
class ContourTocFull extends ContourBase {
    static get observed() { return ["title", "items", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "empty", "no-cache"]; }
    static get properties() { return { title: { attribute: "title" }, items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-toc");
      this.setAttribute("role", "group");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "toc")) return;
      const items = remoteData(this, "items");
      const title = this.getAttribute("title") || "On this page";
      const titleEl = this.ensure(".c-toc__title", () => { const el = document.createElement("div"); el.className = "c-toc__title"; return el; });
      titleEl.textContent = title;
      const list = this.querySelector(".c-toc__list");
      const authored = list ? Array.from(list.children).filter((n) => n.tagName === "A") : [];
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
          const l = this.ensure(".c-toc__list", () => { const el = document.createElement("nav"); el.className = "c-toc__list"; return el; });
          l.className = "c-toc__list";
          l.setAttribute("aria-label", title);
          l.innerHTML = "";
          parsed.forEach((item, i) => {
            const a = document.createElement("a");
            a.className = "c-toc__link" + (item.sub ? " c-toc__link--sub" : "");
            a.href = safeHref(item.href || "#");
            a.textContent = item.label || item;
            a.tabIndex = i === 0 ? 0 : -1;
            if (item.current) a.setAttribute("aria-current", "true");
            l.appendChild(a);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!items && list) {
        list.remove();
        renderEmpty(this, "toc");
      } else if (!items && !list) {
        renderEmpty(this, "toc");
      }
    }
    enhance() {
      // Scroll-spy marks the toc link whose section crossed the reading line; geometry-based, rAF-throttled.
      if (this._wiredTocSpy) return;
      const links = () => Array.from(this.querySelectorAll(".c-toc__link"));
      const pairs = () => links()
        .map((a) => {
          const href = a.getAttribute("href") || "";
          if (!href.startsWith("#") || href.length < 2) return null;
          const el = document.getElementById(href.slice(1));
          return el ? { a, el } : null;
        })
        .filter(Boolean);
      if (!pairs().length) return;
      this._wiredTocSpy = true;

      const readingLine = () => {
        const raw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height"));
        return (Number.isFinite(raw) ? raw : 0) + Math.min(120, window.innerHeight * 0.2);
      };

      const update = () => {
        const all = pairs();
        if (!all.length) return;
        const line = readingLine();
        let current = all[0];
        for (const p of all) {
          if (p.el.getBoundingClientRect().top <= line) current = p;
        }
        // Last section wins at bottom of scrollable page; short documents stay on first.
        const scrollable = document.documentElement.scrollHeight > window.innerHeight + 2;
        if (scrollable && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
          current = all[all.length - 1];
        }
        const id = current.el.id;
        links().forEach((a) => {
          const isCurrent = a.getAttribute("href") === "#" + id;
          if (isCurrent) {
            if (a.getAttribute("aria-current") !== "true") a.setAttribute("aria-current", "true");
          } else if (a.hasAttribute("aria-current")) {
            a.removeAttribute("aria-current");
          }
        });
      };

      let queued = 0;
      const schedule = () => {
        if (queued) return;
        queued = requestAnimationFrame(() => { queued = 0; update(); });
      };
      this.listen(window, "scroll", schedule, { passive: true });
      this.listen(window, "resize", schedule);
      this.listen(window, "hashchange", schedule);
      update();
      onDispose(this, () => { if (queued) cancelAnimationFrame(queued); });
      // Smooth scroll on link click (F-23).
      if (!this._wiredTocScroll) {
        this._wiredTocScroll = true;
        this.addEventListener("click", (e) => {
          const a = e.target && e.target.closest ? e.target.closest(".c-toc__link") : null;
          if (!a || !this.contains(a)) return;
          const href = a.getAttribute("href") || "";
          if (!href.startsWith("#") || href.length < 2) return;
          const target = document.getElementById(href.slice(1));
          if (!target) return;
          e.preventDefault();
          try { target.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (err) { target.scrollIntoView(); }
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { href } }));
        });
        // Keyboard: roving tabindex over TOC links, Enter follows the link.
        this.addEventListener("keydown", (e) => {
          const links = Array.from(this.querySelectorAll(".c-toc__link"));
          if (!links.length) return;
          navKey(e, links, { wrap: true, homeEnd: true, onNavigate: (i) => { links.forEach((a, j) => a.tabIndex = j === i ? 0 : -1); }, onKey: (k) => { if (k === "Enter") { const a = document.activeElement; if (a) { e.preventDefault(); a.click(); } } } });
        });
      }
    }
  }
define("contour-toc", ContourTocFull);
