import { setHTML, ContourBase, define, onDispose, supportsUntilFound, contourId, headingTag, navKey, safeHref, cssLength , warnBadJson, labelText, applyLabel, wcEmitOverlay } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';
import { wireMenu, wirePagination, wireTabs, wireTree, wireRemovable } from './behaviours.mjs';

class ContourTree extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["items", "virtual", "item-height", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "selectable", "cache-key", "no-cache", "density"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" }, "item-height": { attribute: "item-height" } }; }
    _itemHeight() {
      const h = Number(this.getAttribute("item-height"));
      if (Number.isFinite(h) && h > 0) return h;
      return cssLength("--virtual-list-item-height", 28);
    }
    _labelToPaths(nodes, pathPrefix, map) {
      (nodes || []).forEach((node, i) => {
        const p = pathPrefix + "." + i;
        const label = String(node.label || node).trim().slice(0, 120);
        if (!map.has(label)) map.set(label, []);
        map.get(label).push(p);
        if (Array.isArray(node.children)) this._labelToPaths(node.children, p, map);
      });
    }
    _restoreExpanded() {
      const persist = this.getAttribute("persist");
      if (!persist || !this._treeData) return;
      let labels = null;
      try {
        if (persist === "storage" && this.id) {
          const saved = localStorage.getItem("contour-tree:" + this.id);
          if (saved !== null) labels = JSON.parse(saved);
        } else if (persist === "url") {
          const v = new URLSearchParams(window.location.search).get("c-tree");
          if (v !== null) labels = JSON.parse(v);
        }
      } catch (e) { labels = null; }
      if (!Array.isArray(labels)) return;
      const want = new Set(labels.map((l) => String(l)));
      const map = new Map();
      this._labelToPaths(this._treeData, "", map);
      const expanded = this._expanded || (this._expanded = new Set());
      for (const lbl of want) {
        const paths = map.get(lbl);
        if (paths) paths.forEach((p) => expanded.add(p));
      }
    }
    _persistExpanded() {
      const persist = this.getAttribute("persist");
      if (!persist || !this._expanded) return;
      // Map expanded paths back to labels.
      const pathToNode = new Map();
      const walk = (nodes, pathPrefix) => {
        (nodes || []).forEach((node, i) => {
          const p = pathPrefix + "." + i;
          pathToNode.set(p, node);
          if (Array.isArray(node.children)) walk(node.children, p);
        });
      };
      walk(this._treeData, "");
      const open = [];
      for (const p of this._expanded) {
        const node = pathToNode.get(p);
        if (node) open.push(String(node.label || node).trim().slice(0, 120));
      }
      try {
        if (persist === "storage" && this.id) {
          localStorage.setItem("contour-tree:" + this.id, JSON.stringify(open));
        } else if (persist === "url") {
          const url = new URL(window.location.href);
          url.searchParams.set("c-tree", JSON.stringify(open));
          window.history.replaceState(null, "", url.toString());
        }
      } catch (e) {}
    }
    _flatten(nodes, pathPrefix, depth, expanded, out) {
      (nodes || []).forEach((node, i) => {
        const p = pathPrefix + "." + i;
        const hasChildren = Array.isArray(node.children) && node.children.length > 0;
        const isExpanded = expanded.has(p);
        out.push({ node, path: p, depth, hasChildren, expanded: isExpanded });
        if (hasChildren && isExpanded) {
          this._flatten(node.children, p, depth + 1, expanded, out);
        }
      });
    }
    _renderNodeFlat(rootUl, f, setsize, posinset) {
      const node = f.node;
      const depth = f.depth;
      const li = document.createElement("div");
      li.className = "c-tree__node";
      li.setAttribute("role", "treeitem");
      li.setAttribute("aria-level", String(depth));
      li.setAttribute("aria-setsize", String(setsize));
      li.setAttribute("aria-posinset", String(posinset));
      li.dataset.path = f.path;
      if (f.hasChildren) {
        li.setAttribute("aria-expanded", String(f.expanded));
        const row = document.createElement("div");
        row.className = "c-tree__row" + (node.active ? " c-tree__row--active" : "") + (node.dir ? " c-tree__row--dir" : "");
        // Density-aware indent matching plain tree's indent token, not hardcoded rem ignoring scoped density.
        row.style.paddingInlineStart = `calc(${depth - 1} * 1rem * var(--density, 1))`;
        const toggle = document.createElement("button");
        toggle.className = "c-tree__toggle";
        toggle.setAttribute("type", "button");
        toggle.setAttribute("aria-expanded", String(f.expanded));
        toggle.setAttribute("aria-label", labelText(this, "toggle", "Toggle"));
        setHTML(toggle, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>');
        row.appendChild(toggle);
        const span = document.createElement("span");
        span.textContent = node.label;
        row.appendChild(span);
        li.appendChild(row);
      } else {
        const leaf = document.createElement("div");
        leaf.className = "c-tree__leaf" + (node.active ? " c-tree__row--active" : "") + (node.dir ? " c-tree__row--dir" : "");
        leaf.style.paddingInlineStart = `calc(${depth} * 1rem * var(--density, 1))`;
        if (this.hasAttribute("selectable")) {
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.className = "c-tree__select";
                     cb.setAttribute("aria-label", labelText(this, "select", "Select") + " " + (node.label || node));
          // Key selection by path, not label, so duplicate labels (e.g. two "Dups") don't collide.
          if (this._selectedTree && this._selectedTree.has(f.path)) cb.checked = true;
          leaf.insertBefore(cb, leaf.firstChild);
        }
        leaf.appendChild(document.createTextNode(node.label || node));
        li.appendChild(leaf);
      }
      return li;
    }
    _renderWindow(rootUl, scrollTop) {
      if (!this._treeData) return;
      const ih = this._itemHeight();
      const expanded = this._expanded || (this._expanded = new Set());
      const flat = [];
      this._flatten(this._treeData, "", 1, expanded, flat);
      const total = flat.length;
      const viewportSize = rootUl.clientHeight || 320;
      const visibleCount = Math.ceil(viewportSize / ih) + 6;
      let start = Math.floor((scrollTop || 0) / ih);
      if (start < 0) start = 0;
      if (start > Math.max(0, total - visibleCount)) start = Math.max(0, total - visibleCount);
      const end = Math.min(total, start + visibleCount);
      const topSize = start * ih;
      const bottomSize = Math.max(0, (total - end) * ih);
      setHTML(rootUl, "");
      const top = document.createElement("div");
      top.className = "c-tree__spacer c-tree__spacer--top";
      top.style.height = topSize + "px";
      rootUl.appendChild(top);
      // Sibling sets for aria-setsize/aria-posinset (group by parent path).
      const byParent = new Map();
      flat.forEach((f, k) => {
        const pp = f.path.includes(".") ? f.path.slice(0, f.path.lastIndexOf(".")) : "";
        let s = byParent.get(pp);
        if (!s) { s = []; byParent.set(pp, s); }
        s.push(k);
      });
      for (let i = start; i < end; i++) {
        const f = flat[i];
        const pp = f.path.includes(".") ? f.path.slice(0, f.path.lastIndexOf(".")) : "";
        const sibs = byParent.get(pp);
        rootUl.appendChild(this._renderNodeFlat(rootUl, f, sibs.length, sibs.indexOf(i) + 1));
      }
      const bottom = document.createElement("div");
      bottom.className = "c-tree__spacer c-tree__spacer--bottom";
      bottom.style.height = bottomSize + "px";
      rootUl.appendChild(bottom);
    }
render() {
       this.classList.add("c-tree");
       // Slot composition wins over JSON attribute (same as ContourMenu): authored tree preserved across re-renders instead of rebuilt from items.
        const authored = Array.from(this.children).filter((n) => !n.classList || !n.classList.contains("c-tree"));
        wireStates(this);
        loadRemote(this, "items");
        if (renderStates(this, "tree")) return;
        const items = remoteData(this, "items");
        if (items && !authored.length) {
         try {
           const parsed = JSON.parse(items);
           const rootUl = this.ensure("div.c-tree", () => { const el = document.createElement("div"); el.className = "c-tree"; el.setAttribute("role", "tree"); return el; });
           setHTML(rootUl, "");
           rootUl.className = "c-tree";
           rootUl.setAttribute("role", "tree");
           const virtual = this.hasAttribute("virtual");
           if (virtual) {
             this._treeData = parsed;
             this._expanded = this._expanded || new Set();
             this._treeRoot = rootUl;
             this._restoreExpanded();
             rootUl.style.maxHeight = rootUl.style.maxHeight || "24rem";
             rootUl.style.overflow = "auto";
             const scrollTop = this._treeScrollTop || 0;
             this._renderWindow(rootUl, scrollTop);
             try { rootUl.scrollTop = scrollTop; } catch (e) {}
           } else {
             this._treeData = null;
              const render = (nodes, parent, depth, pathPrefix) => {
                 const ul = parent ? document.createElement("div") : rootUl;
                 if (parent) {
                   ul.className = "c-tree__children";
                   ul.setAttribute("role", "group");
                   if (supportsUntilFound()) ul.setAttribute("hidden", "until-found"); else ul.setAttribute("hidden", "");
                 }
                nodes.forEach((node, i) => {
                 const p = (pathPrefix || "") + "." + i;
                 const li = document.createElement("div");
                 li.className = "c-tree__node";
                 li.setAttribute("role", "treeitem");
                 li.setAttribute("aria-level", String(depth));
                 li.setAttribute("aria-setsize", String(nodes.length));
                 li.setAttribute("aria-posinset", String(i + 1));
                 li.dataset.path = p;
                  if (node.children) {
                    li.setAttribute("aria-expanded", "false");
                    const row = document.createElement("div");
                    row.className = "c-tree__row" + (node.active ? " c-tree__row--active" : "") + (node.dir ? " c-tree__row--dir" : "");
                   if (node.indent) {
                     const ind = document.createElement("span");
                     ind.className = "c-tree__indent";
                     ind.style.inlineSize = (node.indent * 1) + "rem";
                     row.appendChild(ind);
                   }
                   const toggle = document.createElement("button");
                   toggle.className = "c-tree__toggle";
                   toggle.setAttribute("type", "button");
                   toggle.setAttribute("aria-expanded", "false");
                  toggle.setAttribute("aria-label", labelText(this, "toggle", "Toggle"));
setHTML(toggle, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>');
                  row.appendChild(toggle);
                  const span = document.createElement("span");
                  span.textContent = node.label;
                  row.appendChild(span);
                  li.appendChild(row);
                  render(node.children, li, depth + 1, p);
                } else {
                  const leaf = document.createElement("div");
                  leaf.className = "c-tree__leaf" + (node.active ? " c-tree__row--active" : "") + (node.dir ? " c-tree__row--dir" : "");
                  if (node.indent) {
                    const ind = document.createElement("span");
                    ind.className = "c-tree__indent";
                    ind.style.inlineSize = (node.indent * 1) + "rem";
                    leaf.appendChild(ind);
                  }
                  if (this.hasAttribute("selectable")) {
                     const cb = document.createElement("input");
                     cb.type = "checkbox";
                     cb.className = "c-tree__select";
          cb.setAttribute("aria-label", labelText(this, "select", "Select") + " " + (node.label || node));
                     if (this._selectedTree && this._selectedTree.has(p)) cb.checked = true;
                     leaf.insertBefore(cb, leaf.firstChild);
                   }
                  leaf.appendChild(document.createTextNode(node.label || node));
                 li.appendChild(leaf);
                }
                ul.appendChild(li);
              });
              if (parent) parent.appendChild(ul);
            };
            render(parsed, null, 1, "");
           }
           this.classList.remove("c-tree");
           rootUl.classList.add("c-tree");
           if (rootUl.parentNode !== this) this.appendChild(rootUl);
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!items && !authored.length) {
        renderEmpty(this, "tree");
      }
    }
    enhance() {
      // Toggle handling for virtual trees only. Non-virtual handled by wireTree in behaviours.mjs. Both firing on same click canceled each other: ContourTree set aria-expanded to !expanded, then wireTree read new value and set it back.
      if (!this._wiredTreeToggle) {
        this._wiredTreeToggle = true;
        this.addEventListener("click", (e) => {
          if (!this.hasAttribute("virtual")) return;
          let toggle = e.target && e.target.closest ? e.target.closest(".c-tree__toggle") : null;
          if (!toggle) {
            const row = e.target && e.target.closest ? e.target.closest(".c-tree__row") : null;
            if (row) toggle = row.querySelector(":scope > .c-tree__toggle");
          }
          if (!toggle || !this.contains(toggle)) return;
          e.stopPropagation();
          const nodeEl = toggle.closest(".c-tree__node");
          const path = nodeEl && nodeEl.dataset ? nodeEl.dataset.path : null;
          const expanded = toggle.getAttribute("aria-expanded") === "true";
          if (path && this._expanded) {
            if (expanded) this._expanded.delete(path); else this._expanded.add(path);
          }
          toggle.setAttribute("aria-expanded", String(!expanded));
          const row = toggle.closest(".c-tree__row");
          if (row) row.setAttribute("aria-expanded", String(!expanded));
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { path, expanded: !expanded } }));
          if (this.hasAttribute("virtual") && this._treeRoot) {
            const s = this._treeRoot;
            this._treeScrollTop = s.scrollTop || 0;
            this._renderWindow(s, this._treeScrollTop);
            try { s.scrollTop = this._treeScrollTop; } catch (err) {}
            this._persistExpanded();
          }
        });
      }
      // Scroll-driven windowing for virtual trees.
      if (this.hasAttribute("virtual") && !this._wiredTreeScroll) {
        this._wiredTreeScroll = true;
        const attach = () => {
          const s = this.querySelector(".c-tree");
          if (!s || s._treeScrollWired) return;
          s._treeScrollWired = true;
          let raf = 0;
          const onScroll = () => {
            if (raf) return;
            raf = requestAnimationFrame(() => {
              raf = 0;
              this._treeScrollTop = s.scrollTop || 0;
              this._renderWindow(s, this._treeScrollTop);
              try { s.scrollTop = this._treeScrollTop; } catch (err) {}
            });
          };
          s.addEventListener("scroll", onScroll, { passive: true });
          onDispose(this, () => { s.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); });
        };
        attach();
        // retry if root not ready
        if (!this.querySelector(".c-tree")) {
          const mo = new MutationObserver(() => { if (this.querySelector(".c-tree")) { attach(); mo.disconnect(); } });
          mo.observe(this, { childList: true, subtree: true });
          onDispose(this, () => mo.disconnect());
        }
      }
      // Auto-scroll during drag for virtual trees (so off-screen targets
      // become reachable). Delegated on the host; only active in virtual mode.
      if (this.hasAttribute("virtual") && !this._wiredTreeDragScroll) {
        this._wiredTreeDragScroll = true;
        let dragScrollRaf = 0;
        let dragScrollDir = 0;
        const tick = () => {
          if (!dragScrollDir) { dragScrollRaf = 0; return; }
          const s = this._treeRoot;
          if (s) {
            s.scrollTop += dragScrollDir * 8;
            this._treeScrollTop = s.scrollTop;
            this._renderWindow(s, this._treeScrollTop);
          }
          dragScrollRaf = requestAnimationFrame(tick);
        };
        this.addEventListener("dragover", (e) => {
          const s = this._treeRoot;
          if (!s) return;
          const rect = s.getBoundingClientRect();
          const edge = 40;
          if (e.clientY < rect.top + edge) dragScrollDir = -1;
          else if (e.clientY > rect.bottom - edge) dragScrollDir = 1;
          else dragScrollDir = 0;
          if (dragScrollDir && !dragScrollRaf) dragScrollRaf = requestAnimationFrame(tick);
        });
        const stop = () => {
          dragScrollDir = 0;
          if (dragScrollRaf) { cancelAnimationFrame(dragScrollRaf); dragScrollRaf = 0; }
        };
        this.addEventListener("dragend", stop);
        this.addEventListener("drop", stop);
      }
      // Interaction lives in behaviours.mjs (shared with shadow wrappers). One implementation prevents drift: shadow copy queried root for slotted nodes, found none, wired nothing.
      wireTree(this);
    }
  }
  define("contour-tree", ContourTree);
class ContourFilterBar extends ContourBase {
    static get observed() { return ["label", "input-label", "toolbar-label", "value", "divider", "items", "input", "placeholder", "mode", "modes", "scope", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "count", "clearable", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, "input-label": { attribute: "input-label" }, "toolbar-label": { attribute: "toolbar-label" }, value: { attribute: "value" }, divider: { attribute: "divider" }, items: { attribute: "items" }, src: { attribute: "src" }, count: { attribute: "count" }, clearable: { attribute: "clearable" }, scope: { attribute: "scope" } }; }
    render() {
      this.classList.add("c-filter-bar");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "filter-bar")) return;
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-filter-bar__label", () => { const el = document.createElement("span"); el.className = "c-filter-bar__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-filter-bar__label");
        if (l) l.remove();
      }
       if (this.hasAttribute("divider")) {
         this.ensure(".c-filter-bar__divider", () => { const el = document.createElement("span"); el.className = "c-filter-bar__divider"; return el; });
       } else {
         const d = this.querySelector(".c-filter-bar__divider");
         if (d) d.remove();
       }
       // Text input support
       if (this.hasAttribute("input") || this.hasAttribute("placeholder")) {
         let inp = this.querySelector(".c-filter-bar__input");
         if (!inp) { inp = document.createElement("input"); inp.type = "search"; inp.className = "c-filter-bar__input"; this.appendChild(inp); }
         // U-29: the filter input accepts an explicit accessible name.
         inp.setAttribute("aria-label", this.getAttribute("input-label") || this.getAttribute("label") || labelText(this, "filter", "Filter"));
         // U-37: a controlled `value` is reflected onto the generated input, so
         // a host drives the field instead of querying the internal node.
         const controlledValue = this.getAttribute("value");
         if (controlledValue != null && document.activeElement !== inp) inp.value = controlledValue;
         const ph = this.getAttribute("placeholder");
         if (ph) inp.setAttribute("placeholder", ph);
       } else {
         const inp = this.querySelector(".c-filter-bar__input");
         if (inp) inp.remove();
       }
       // Mode toolbar
       const modesAttr = this.getAttribute("modes");
       let modes = null;
       if (modesAttr) { try { modes = JSON.parse(modesAttr); } catch (e) { modes = modesAttr.split(",").map((s) => s.trim()); } }
       if (modes || this.hasAttribute("mode")) {
         let bar = this.querySelector(".c-filter-bar__modes");
         if (!bar) { bar = document.createElement("div"); bar.className = "c-filter-bar__modes"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", this.getAttribute("toolbar-label") || label || labelText(this, "filter-modes", "Filter modes")); this.appendChild(bar); }
         setHTML(bar, "");
         const current = this.getAttribute("mode");
         const list = Array.isArray(modes) ? modes : ["draw", "erase", "select"];
         list.forEach((m) => {
           const name = typeof m === "string" ? m : (m.label || m.value || m);
           const val = typeof m === "string" ? m : (m.value || m.label || m);
           const btn = document.createElement("button");
           btn.type = "button";
           btn.className = "c-filter-bar__mode";
           btn.textContent = name;
           btn.dataset.mode = val;
           if (current && current === val) btn.setAttribute("aria-pressed", "true");
           bar.appendChild(btn);
         });
        } else {
          const bar = this.querySelector(".c-filter-bar__modes");
          if (bar) bar.remove();
        }
        // Scope toggle (viewport / global) — CARTO-inspired.
        const scope = this.getAttribute("scope");
        if (scope === "viewport" || scope === "global") {
          Array.from(this.querySelectorAll(".c-filter-bar__scope")).forEach((n) => n.remove());
          const bar = document.createElement("div");
          bar.className = "c-filter-bar__modes c-filter-bar__scope";
          bar.setAttribute("role", "toolbar");
          bar.setAttribute("aria-label", labelText(this, "data-scope", "Data scope"));
          ["viewport", "global"].forEach((s) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "c-filter-bar__mode c-filter-bar__scope-btn";
            btn.textContent = s === "viewport" ? "Viewport" : "Global";
            btn.dataset.scope = s;
            if (scope === s) btn.setAttribute("aria-pressed", "true");
            bar.appendChild(btn);
          });
          this.appendChild(bar);
        } else {
          const bar = this.querySelector(".c-filter-bar__scope");
          if (bar) bar.remove();
        }
        // Render filter pills from items.
      Array.from(this.querySelectorAll(".c-filter-pill")).forEach((n) => n.remove());
      const items = remoteData(this, "items");
      // Slotted content: authored .c-filter-pill children take precedence.
      const authoredPills = Array.from(this.querySelectorAll(":scope > .c-filter-pill"));
      let parsed = null;
      if (authoredPills.length) {
        parsed = authoredPills.map((p) => p.textContent.trim());
        authoredPills.forEach((p) => p.remove());
      } else if (items) { try { parsed = JSON.parse(items); } catch (e) { parsed = null; } }
      if (Array.isArray(parsed)) {
        parsed.forEach((it) => {
          const pill = document.createElement("span");
          pill.className = "c-filter-pill";
          const isObj = typeof it === "object" && it !== null;
          const txt = typeof it === "string" ? it : (it.label || it.value || "");
          // Carry identity on pill so contour:remove reports key/value.
          const key = isObj ? it.key : null;
          const value = isObj ? it.value : it;
          if (key != null && key !== "") pill.setAttribute("key", String(key));
          if (value != null && value !== "") pill.setAttribute("value", String(value));
          pill.textContent = txt;
          // R24-40: a string pill is removable too. Only an object that sets
          // removable:false suppresses the remove button.
          if (!isObj || it.removable !== false) {
            const btn = document.createElement("button");
            btn.className = "c-filter-pill__remove";
            btn.type = "button";
            btn.setAttribute("aria-label", labelText(this, "remove", "Remove") + " " + txt);
            btn.textContent = "×";
            pill.appendChild(btn);
          }
          this.appendChild(pill);
        });
      }
      // Clear-all affordance (CARTO-inspired): panel-level clear with active count.
      Array.from(this.querySelectorAll(".c-filter-bar__clear-all")).forEach((n) => n.remove());
      if (this.hasAttribute("clearable")) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "c-btn c-btn--ghost c-btn--sm c-filter-bar__clear-all";
        const count = this.getAttribute("count");
        // R31-145: clear-all is icon+text (never icon-only destructive).
        setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-x" /></svg>');
        btn.appendChild(document.createTextNode(" " + (count ? (labelText(this, "clear-all", "Clear all") + " (" + count + ")") : labelText(this, "clear-all", "Clear all"))));
        this.appendChild(btn);
      }
      if (!parsed && !label) renderEmpty(this, "filter-bar");
    }
     enhance() {
       wireRemovable(this);
       if (this._wiredFilterBar) return;
       this._wiredFilterBar = true;
        this.addEventListener("click", (e) => {
          const btn = e.target && e.target.closest ? e.target.closest(".c-filter-bar__mode") : null;
          if (!btn || !this.contains(btn)) return;
          // Mode and scope buttons are independent pressed pools.
          if (btn.classList.contains("c-filter-bar__scope-btn")) {
            const scope = btn.dataset.scope || null;
            Array.from(this.querySelectorAll(".c-filter-bar__scope-btn")).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            if (scope) this.setAttribute("scope", scope);
            this.dispatchEvent(new CustomEvent("contour:scope-change", { bubbles: true, composed: true, detail: { scope } }));
          } else {
            const mode = btn.dataset.mode || btn.textContent.trim();
            Array.from(this.querySelectorAll(".c-filter-bar__mode:not(.c-filter-bar__scope-btn)")).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            this.dispatchEvent(new CustomEvent("contour:mode-change", { bubbles: true, composed: true, detail: { mode } }));
          }
        });
        this.addEventListener("keydown", (e) => {
          const modes = Array.from(this.querySelectorAll(".c-filter-bar__mode"));
          navKey(e, modes, { wrap: false, onKey: () => { document.activeElement.click(); } });
        });
       // text input
       const inp = this.querySelector(".c-filter-bar__input");
       if (inp && !inp._wiredFilterInput) {
         inp._wiredFilterInput = true;
         inp.addEventListener("input", () => {
           this.dispatchEvent(new CustomEvent("contour:input", { bubbles: true, composed: true, detail: { value: inp.value } }));
         });
         inp.addEventListener("change", () => {
           this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: inp.value } }));
         });
       }
       // Clear-all (CARTO-inspired): delegated on host.
       if (!this._wiredClearAll) {
         this._wiredClearAll = true;
         this.addEventListener("click", (e) => {
           const btn = e.target && e.target.closest ? e.target.closest(".c-filter-bar__clear-all") : null;
           if (!btn || !this.contains(btn)) return;
           e.preventDefault();
           this.dispatchEvent(new CustomEvent("contour:clear-all", { bubbles: true, composed: true, detail: {} }));
         });
       }
     }
  }
  define("contour-filter-bar", ContourFilterBar);
  class ContourCommand extends ContourBase {
    static get observed() { return ["placeholder", "items", "recent", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache", "anchor"]; }
    static get properties() { return { placeholder: { attribute: "placeholder" }, items: { attribute: "items" }, recent: { attribute: "recent" }, empty: { attribute: "empty" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-command");
      if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "command-palette", "Command palette"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "command")) return;
      const placeholder = this.getAttribute("placeholder") || "Search…";
      // Mirror palette structure so CSS applies instead of UA input border.
      const inputWrap = this.ensure(".c-command__input", () => { const el = document.createElement("div"); el.className = "c-command__input"; return el; });
      const input = this.ensure(".c-command__field", () => { const el = document.createElement("input"); el.className = "c-command__field"; el.type = "text"; return el; });
      if (!inputWrap.contains(input)) inputWrap.appendChild(input);
      input.type = "text";
      input.placeholder = placeholder;
      input.setAttribute("aria-label", labelText(this, "command", "Command"));
      input.setAttribute("role", "combobox");
      input.setAttribute("aria-autocomplete", "list");
      // R34-12: the command is a closed popover at first render, so aria-expanded
      // starts false and the beforetoggle handler flips it — not true before open.
      input.setAttribute("aria-expanded", "false");
       const list = this.querySelector(".c-command__list");
       if (list && !list.id) list.id = contourId("c-command-list");
       if (list && list.id) input.setAttribute("aria-controls", list.id);
       // R24-38: anchor wiring — position-anchor on the host, anchor-name on the
       // trigger element, like map-popup / ContourPopover.
       this._applyCommandAnchor();
       const items = remoteData(this, "items");
       const list2 = this.querySelector(".c-command__list");
       const authored = list2 ? Array.from(list2.children).filter((n) => n.classList && n.classList.contains("c-command__item") || n.classList && n.classList.contains("c-command__group")) : [];
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
           const l = this.ensure(".c-command__list", () => { const el = document.createElement("div"); el.className = "c-command__list"; el.setAttribute("role", "listbox"); el.id = contourId("c-command-list"); return el; });
          l.setAttribute("role", "listbox");
          setHTML(l, "");
          const recentRaw = this.getAttribute("recent");
          if (recentRaw) {
            try {
              const recentParsed = JSON.parse(recentRaw);
              const group = document.createElement("div");
              group.className = "c-command__group";
              const gt = document.createElement("div");
              gt.className = "c-command__group-title";
              gt.textContent = labelText(this, "recent", "Recent");
              group.appendChild(gt);
              recentParsed.forEach((it) => {
                const item = document.createElement("div");
                item.className = "c-command__item";
                item.setAttribute("role", "option");
                const body = document.createElement("div");
                body.className = "c-command__item-body";
                const t = document.createElement("div");
                t.className = "c-command__item-title";
                t.textContent = typeof it === "string" ? it : (it.title || it.label || "");
                t.title = t.textContent;
                body.appendChild(t);
                item.appendChild(body);
                group.appendChild(item);
              });
              l.appendChild(group);
            } catch (e) { /* skip */ }
          }
          parsed.forEach((it) => {
            if (it.group) {
              const group = document.createElement("div");
              group.className = "c-command__group";
              const gt = document.createElement("div");
              gt.className = "c-command__group-title";
              gt.textContent = it.group;
              group.appendChild(gt);
              const item = document.createElement("div");
              item.className = "c-command__item";
              item.setAttribute("role", "option");
              if (it.icon) {
                const ic = document.createElement("span");
                ic.className = "c-command__item-icon";
                ic.textContent = it.icon;
                item.appendChild(ic);
              }
              const body = document.createElement("div");
              body.className = "c-command__item-body";
              if (it.title || it.label) {
                const t = document.createElement("div");
                t.className = "c-command__item-title";
                t.textContent = it.title || it.label;
                t.title = t.textContent;
                body.appendChild(t);
              }
              if (it.hint) {
                const h = document.createElement("span");
                h.className = "c-command__item-hint";
                h.textContent = it.hint;
                h.title = it.hint;
                body.appendChild(h);
              }
              if (it.shortcut) {
                const sc = document.createElement("kbd");
                sc.className = "c-command__item-shortcut";
                sc.textContent = it.shortcut;
                item.appendChild(sc);
              }
              item.appendChild(body);
              group.appendChild(item);
              l.appendChild(group);
            } else {
              const item = document.createElement("div");
              item.className = "c-command__item";
              item.setAttribute("role", "option");
              if (it.icon) {
                const ic = document.createElement("span");
                ic.className = "c-command__item-icon";
                ic.textContent = it.icon;
                item.appendChild(ic);
              }
              const body = document.createElement("div");
              body.className = "c-command__item-body";
              if (it.title || it.label) {
                const t = document.createElement("div");
                t.className = "c-command__item-title";
                t.textContent = it.title || it.label;
                t.title = t.textContent;
                body.appendChild(t);
              }
              if (it.hint) {
                const h = document.createElement("span");
                h.className = "c-command__item-hint";
                h.textContent = it.hint;
                h.title = it.hint;
                body.appendChild(h);
              }
              if (it.shortcut) {
                const sc = document.createElement("kbd");
                sc.className = "c-command__item-shortcut";
                sc.textContent = it.shortcut;
                item.appendChild(sc);
              }
              item.appendChild(body);
              l.appendChild(item);
            }
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!items && list) {
        list.remove();
      }
      const empty = this.getAttribute("empty");
      if (empty) {
        const e = this.ensure(".c-command__empty", () => { const el = document.createElement("div"); el.className = "c-command__empty"; return el; });
        e.textContent = empty;
        // Empty message shown only when query yields nothing.
        e.hidden = this.querySelectorAll(".c-command__item").length > 0;
      } else {
        const e = this.querySelector(".c-command__empty");
        if (e) e.remove();
      }
      // Live filter region exists empty at mount; filled only when typing.
      const status = this.ensure(".c-command__status", () => { const el = document.createElement("div"); el.className = "c-command__status"; el.setAttribute("role", "status"); return el; });
      status.textContent = "";
      if (!items && !list) {
        renderEmpty(this, "command");
      }
    }
    // R24-38: anchor wiring — position-anchor on the host, anchor-name on the
    // trigger element, like map-popup / ContourPopover.
    _applyCommandAnchor() {
      const anchorSel = this.getAttribute("anchor");
      const anchorEl = anchorSel ? (anchorSel.startsWith("#") ? document.getElementById(anchorSel.slice(1)) : document.querySelector(anchorSel)) : null;
      if (this._commandAnchorEl && this._commandAnchorEl !== anchorEl) {
        this._commandAnchorEl.style.removeProperty("anchor-name");
        this._commandAnchorEl.removeAttribute("aria-controls");
        this._commandAnchorEl.removeAttribute("aria-expanded");
      }
      this._commandAnchorEl = anchorEl || null;
      if (anchorEl) {
        const anchorName = "--command-" + this.id;
        anchorEl.style.setProperty("anchor-name", anchorName);
        this.style.setProperty("position-anchor", anchorName);
        anchorEl.setAttribute("aria-controls", this.id);
        if (!this._commandAnchorDispose) {
          this._commandAnchorDispose = true;
          onDispose(this, () => {
            if (this._commandAnchorEl) { this._commandAnchorEl.style.removeProperty("anchor-name"); this._commandAnchorEl.removeAttribute("aria-controls"); this._commandAnchorEl.removeAttribute("aria-expanded"); }
            this._commandAnchorDispose = false;
          });
        }
      } else {
        this.style.removeProperty("position-anchor");
      }
    }
    // R24-38: show/hide/toggle with aria-expanded sync, mirroring
    // ContourCommandPalette (ui.mjs) and ContourPopover.
    show() {
      if (this.matches(":popover-open")) { if (!this.hasAttribute("open")) this.setAttribute("open", ""); return; }
      if (typeof this.showPopover === "function") { try { this.showPopover(); } catch (e) {} }
      this.classList.add("is-open");
      const inp = this.querySelector(".c-command__field");
      if (inp) inp.setAttribute("aria-expanded", "true");
      if (!this.hasAttribute("open")) this.setAttribute("open", "");
      this._setCommandTriggerExpanded(true);
    }
    hide() {
      const isOpen = this.matches(":popover-open");
      if (!isOpen) { if (this.hasAttribute("open")) this.removeAttribute("open"); return; }
      if (typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (e) {} }
      this.classList.remove("is-open");
      const inp = this.querySelector(".c-command__field");
      if (inp) inp.setAttribute("aria-expanded", "false");
      if (this.hasAttribute("open")) this.removeAttribute("open");
      this._setCommandTriggerExpanded(false);
    }
    toggle() { if (this.matches(":popover-open")) this.hide(); else this.show(); }
    _setCommandTriggerExpanded(open) {
      const trg = this._commandAnchorEl;
      if (!trg) return;
      trg.setAttribute("aria-controls", this.id);
      trg.setAttribute("aria-expanded", String(!!open));
    }
    enhance() {
      if (this._wiredCommand) return;
      this._wiredCommand = true;
      // Emit contour:open/close (canonical) plus deprecated aliases; sync aria-expanded.
      this.addEventListener("beforetoggle", (e) => {
        if (e.newState === "open") {
          this.classList.add("is-open");
          wcEmitOverlay(this, "contour:open", {});
          const inp = this.querySelector(".c-command__field");
          if (inp) { inp.setAttribute("aria-expanded", "true"); try { inp.focus(); } catch (e) {} }
          this._setCommandTriggerExpanded(true);
        } else {
          this.classList.remove("is-open");
          wcEmitOverlay(this, "contour:close", {});
          const inp = this.querySelector(".c-command__field");
          if (inp) inp.setAttribute("aria-expanded", "false");
          this._setCommandTriggerExpanded(false);
        }
      });
      // Re-apply anchor on open (like map-popup).
      this.addEventListener("toggle", (e) => {
        if (e.newState === "open") { requestAnimationFrame(() => { this._applyCommandAnchor(); }); }
      });
      const input = () => this.querySelector(".c-command__field");
      const items = () => Array.from(this.querySelectorAll(".c-command__item"));
      // R31-100: the cursor walks only items the reader can see. A hidden option
      // (filtered out by typing) is not a stop; arrowing onto it moved the active
      // descendant to an invisible row.
      const visibleItems = () => items().filter((el) => !el.hidden && !el.closest("[hidden]"));
      let cursor = -1;
      const mark = () => {
        visibleItems().forEach((it, i) => {
          it.classList.toggle("c-command__item--active", i === cursor);
          it.setAttribute("aria-selected", String(i === cursor));
          if (i === cursor) {
            if (!it.id) it.id = contourId("contour-command-option");
            const inp = input();
            if (inp) inp.setAttribute("aria-activedescendant", it.id);
          }
        });
        if (cursor < 0) {
          const inp = input();
          if (inp) inp.removeAttribute("aria-activedescendant");
        }
      };
      this.addEventListener("keydown", (e) => {
        const inp = input();
        if (!inp || e.target !== inp) return;
        const its = visibleItems();
        if (!its.length) return;
        if (e.key === "ArrowDown") { e.preventDefault(); cursor = Math.min(cursor + 1, its.length - 1); mark(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); cursor = Math.max(cursor - 1, 0); mark(); }
        else if (e.key === "Home") { e.preventDefault(); cursor = 0; mark(); }
        else if (e.key === "End") { e.preventDefault(); cursor = its.length - 1; mark(); }
         else if (e.key === "Enter") {
           e.preventDefault();
           if (cursor >= 0 && its[cursor]) {
             const item = its[cursor];
             const idx = items().indexOf(item);
             this.dispatchEvent(new CustomEvent("contour:select", { detail: { index: idx, label: item.textContent.trim() }, bubbles: true, composed: true }));
             this.hide();
           }
          } else if (e.key === "Escape") {
           this.hide();
         }
      });
      this.addEventListener("click", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-command__item") : null;
        if (item && this.contains(item)) {
          const idx = items().indexOf(item);
          this.dispatchEvent(new CustomEvent("contour:select", { detail: { index: idx, label: item.textContent.trim() }, bubbles: true, composed: true }));
          this.hide();
        }
      });
      // Typing narrows option set; hidden items excluded from cursor walk.
      this.addEventListener("input", (e) => {
        const inp = input();
        if (!inp || e.target !== inp) return;
        const q = inp.value.trim().toLowerCase();
        const all = items();
        let visible = 0;
        all.forEach((it) => {
          const match = !q || (it.textContent || "").toLowerCase().includes(q);
          it.hidden = !match;
          if (match) visible += 1;
        });
        this.querySelectorAll(".c-command__group").forEach((g) => {
          const hasVisible = Array.from(g.querySelectorAll(".c-command__item")).some((it) => !it.hidden);
          g.hidden = !hasVisible;
        });
        // Highlight first visible result; reveal empty message only on no match.
        const firstVisible = all.findIndex((it) => !it.hidden);
        // mark() numbers the visible set, not the full item list.
        cursor = firstVisible >= 0 ? 0 : -1;
        mark();
        const emptyEl = this.querySelector(".c-command__empty");
        if (emptyEl) emptyEl.hidden = visible !== 0;
        const status = this.querySelector(".c-command__status");
        if (status) status.textContent = q ? `${visible} of ${all.length}` : "";
      });
    }
  }
define("contour-command", ContourCommand);

/**
 * Spatial filter (CARTO-inspired): draw-on-map affordance. Engine-agnostic:
 * Contour renders the mode toolbar and emits `contour:draw-start` (with the
 * `mode`) and `contour:spatial-filter` to signal intent; it does NOT own the
 * drawn geometry. The engine that owns the canvas emits its own draw-end with
 * the geometry payload (R31-94: engine ownership is explicit, so a consumer
 * never waits for a `contour:draw-end` the seam does not send). The consumer
 * runs the spatial query against its map engine.
 * Attributes: `modes`, `mode`, `active`, `bounds`, `operator`, `loading`,
 * `error`, `retry`, `skeleton`, `src`, `cache-key`.
 */
class ContourSpatialFilter extends ContourBase {
    // Pure UI component; unused loader attrs dropped from observed.
    static get observed() { return ["modes", "mode", "active", "bounds", "operator", "loading", "error", "retry", "cache-key", "skeleton", "src", "crs", "count", "validation"]; }
    static get properties() { return { modes: { attribute: "modes" }, mode: { attribute: "mode" }, active: { attribute: "active" }, bounds: { attribute: "bounds" }, operator: { attribute: "operator" }, crs: { attribute: "crs" }, count: { attribute: "count" }, validation: { attribute: "validation" } }; }
    render() {
      this.classList.add("c-spatial-filter");
      // The host is a labelled group; the mode bar is a labelled toolbar, so a
      // screen reader announces both the filter and its control set (NAV-19).
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "spatial-filter", "Spatial filter"));
      wireStates(this);
      // No remote src; loader call and attrs removed.
      if (renderStates(this, "spatial-filter")) return;
      const modesAttr = this.getAttribute("modes");
      let modes = null;
      if (modesAttr) { try { modes = JSON.parse(modesAttr); } catch (e) { modes = modesAttr.split(",").map((s) => s.trim()); } }
      const list = Array.isArray(modes) ? modes : ["rect", "circle", "polygon", "clear"];
      let bar = this.querySelector(".c-spatial-filter__modes");
      if (!bar) { bar = document.createElement("div"); bar.className = "c-spatial-filter__modes"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", labelText(this, "spatial-filter-modes", "Spatial filter modes")); this.appendChild(bar); }
      setHTML(bar, "");
      // Clicked mode persists across re-renders via private field.
      const attrMode = this.getAttribute("mode");
      if (attrMode !== this._spatialSeenMode) { this._spatialMode = null; this._spatialSeenMode = attrMode; }
      const current = this._spatialMode != null ? this._spatialMode : attrMode;
      list.forEach((m) => {
        const name = typeof m === "string" ? m : (m.label || m.value || m);
        const val = typeof m === "string" ? m : (m.value || m.label || m);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "c-spatial-filter__mode c-btn c-btn--ghost c-btn--sm";
        // R31-155: each mode carries a shape glyph (icon+text); the name stays.
        const MODE_GLYPH = { rect: "i-square", circle: "i-circle", polygon: "i-triangle", lasso: "i-lasso", clear: "i-x" };
        const glyph = MODE_GLYPH[val];
        if (glyph) setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + glyph + '" /></svg>');
        btn.appendChild(document.createTextNode((glyph ? " " : "") + name));
        btn.dataset.mode = val;
        if (current && current === val) btn.setAttribute("aria-pressed", "true");
        bar.appendChild(btn);
      });
      // Operator selection
      let operator = this.querySelector(".c-spatial-filter__operator");
      if (!operator) { operator = document.createElement("div"); operator.className = "c-spatial-filter__operator"; this.appendChild(operator); }
      const ops = ["intersects", "contains", "within", "disjoint"];
      const currentOp = this.getAttribute("operator") || "intersects";
      setHTML(operator, "");
      const opLabel = document.createElement("span");
      opLabel.textContent = labelText(this, "operator", "Operator") + ":";
      operator.appendChild(opLabel);
      const opSelect = document.createElement("select");
      opSelect.className = "c-input c-spatial-filter__operator-select";
      opSelect.setAttribute("aria-label", labelText(this, "operator", "Operator"));
      opSelect.setAttribute("data-contour-label", "true");
      ops.forEach((op) => {
        const o = document.createElement("option");
        o.value = op;
        o.textContent = op;
        if (op === currentOp) o.setAttribute("selected", "");
        opSelect.appendChild(o);
      });
      operator.appendChild(opSelect);
      // Bounds readout
      let readout = this.querySelector(".c-spatial-filter__readout");
      if (!readout) { readout = document.createElement("div"); readout.className = "c-spatial-filter__readout"; this.appendChild(readout); }
      const bounds = this.getAttribute("bounds");
      // R34-166: result preview + CRS. The readout names the drawn extent, the
      // CRS it is in, and the feature count the host computed.
      const crs = this.getAttribute("crs");
      const count = this.getAttribute("count");
      readout.textContent = bounds || "—";
      if (crs) readout.textContent += ` · ${crs}`;
      let preview = this.querySelector(".c-spatial-filter__preview");
      if (count != null && count !== "") {
        if (!preview) { preview = document.createElement("div"); preview.className = "c-spatial-filter__preview"; this.appendChild(preview); }
        preview.textContent = `${count} ${labelText(this, "features", "features")}`;
      } else if (preview) { preview.remove(); }
      // R34-166: validation message is a live, assertive error (shape+word).
      const validation = this.getAttribute("validation");
      // U-84: reflect the validation state as data-validation so a host reads
      // one vocabulary (valid/invalid/self-intersecting/empty) without parsing
      // the message, and style the geometry frame off it.
      if (validation) this.setAttribute("data-validation", validation); else this.removeAttribute("data-validation");
      let err = this.querySelector(".c-spatial-filter__validation");
      if (validation) {
        if (!err) { err = document.createElement("div"); err.className = "c-spatial-filter__validation"; err.setAttribute("role", "alert"); this.appendChild(err); }
        err.textContent = validation;
      } else if (err) { err.remove(); }
      // R34-166: draft/commit/cancel. A drawn shape is a draft until applied.
      if (this._spatialDraft) {
        const apply = this.ensure("button.c-spatial-filter__apply", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--primary c-spatial-filter__apply"; b.setAttribute("data-spatial-apply", ""); return b; });
        applyLabel(apply, this, "apply", "Apply");
        const cancel = this.ensure("button.c-spatial-filter__cancel", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--ghost c-spatial-filter__cancel"; b.setAttribute("data-spatial-cancel", ""); return b; });
        applyLabel(cancel, this, "cancel", "Cancel");
      } else {
        const a = this.querySelector(".c-spatial-filter__apply"); if (a) a.remove();
        const c = this.querySelector(".c-spatial-filter__cancel"); if (c) c.remove();
      }
      // Clear all
      let clearAll = this.querySelector(".c-spatial-filter__clear-all");
      if (!clearAll) { clearAll = document.createElement("button"); clearAll.type = "button"; clearAll.className = "c-spatial-filter__clear-all"; this.appendChild(clearAll); }
      applyLabel(clearAll, this, "clear-all", "Clear all");
      // R24-43: same field-over-attribute persistence as `mode` above.
      const attrActive = this.hasAttribute("active");
      if (attrActive !== this._spatialSeenActive) { this._spatialActive = null; this._spatialSeenActive = attrActive; }
      if (this._spatialActive != null ? this._spatialActive : attrActive) {
        this.classList.add("c-spatial-filter--active");
      } else {
        this.classList.remove("c-spatial-filter--active");
      }
    }
    enhance() {
      if (this._wiredSpatialFilter) return;
      this._wiredSpatialFilter = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!btn || !this.contains(btn)) return;
        // R34-166: apply commits the draft; cancel discards it.
        if (btn.hasAttribute("data-spatial-apply")) {
          this._spatialDraft = false;
          this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "commit", crs: this.getAttribute("crs") || "", count: this.getAttribute("count") || "", validation: this.getAttribute("validation") || "" } }));
          this.render();
          return;
        }
        if (btn.hasAttribute("data-spatial-cancel")) {
          this._spatialDraft = false;
          this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "cancel" } }));
          this.render();
          return;
        }
        if (btn.classList.contains("c-spatial-filter__clear-all")) {
          this.classList.remove("c-spatial-filter--active");
          Array.from(this.querySelectorAll(".c-spatial-filter__mode")).forEach((b) => b.setAttribute("aria-pressed", "false"));
          // R24-43: clear the persisted mode + active fields so a re-render
          // cannot restore the old selection.
          this._spatialActive = false;
          this._spatialMode = null;
          this._spatialDraft = false;
          this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true, detail: {} }));
          this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "clear-all" } }));
          return;
        }
        const modeBtn = btn.closest(".c-spatial-filter__mode");
        if (!modeBtn) return;
        const mode = modeBtn.dataset.mode || modeBtn.textContent.trim();
        if (mode === "clear") {
          this.classList.remove("c-spatial-filter--active");
          Array.from(this.querySelectorAll(".c-spatial-filter__mode")).forEach((b) => b.setAttribute("aria-pressed", "false"));
          this._spatialActive = false;
          this._spatialMode = null;
          this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true, detail: {} }));
          return;
        }
        this.classList.add("c-spatial-filter--active");
        Array.from(this.querySelectorAll(".c-spatial-filter__mode")).forEach((b) => b.setAttribute("aria-pressed", String(b === modeBtn)));
         // Persist mode/active in private fields to survive re-render.
        this._spatialActive = true;
        this._spatialMode = mode;
        // R34-166: a drawn shape is a draft until Apply; show the commit/cancel
        // controls and announce the draft.
        this._spatialDraft = true;
        this.dispatchEvent(new CustomEvent("contour:draw-start", { bubbles: true, composed: true, detail: { mode } }));
        this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "draw-start", mode } }));
        this.render();
      });
      this.addEventListener("change", (e) => {
        const select = e.target;
        if (select && select.classList.contains("c-spatial-filter__operator-select")) {
          this.setAttribute("operator", select.value);
          this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "operator", operator: select.value } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const modes = Array.from(this.querySelectorAll(".c-spatial-filter__mode"));
        navKey(e, modes, { wrap: false, onKey: () => { document.activeElement.click(); } });
      });
    }
  }
  define("contour-spatial-filter", ContourSpatialFilter);
