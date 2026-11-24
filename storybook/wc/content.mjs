import { ContourBase, define, sanitizeHtml, headingTag, formatValue, navKey, isRtl, safeHref , warnBadJson, labelText, contourId } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';
import { wireCopy } from './behaviours.mjs';

/* Line numbers for a code block (CDS-075).

   The numbers are real elements rather than a CSS counter on `::before`, for two
   reasons: a counter cannot be left out of a selection, and a number that is not
   in the DOM cannot be excluded from the copied text. `.c-code__line-number`
   carries `user-select: none` so a drag does not take it, and `wireCopy` drops it
   before writing to the clipboard, so the copied text is the code and nothing
   else.

   Splitting walks the top level only. A text node is split on its newlines; an
   element that contains a newline of its own (a multi-line highlighted token) is
   kept whole on the line it starts on, because taking it apart would break the
   markup the highlighter produced. */
const splitCodeLines = (code) => {
  const lines = [];
  let line = null;
  const add = (n) => {
    if (!line) {
      line = document.createElement("span");
      line.className = "c-code__line";
      // R24-135: mark generated line spans so they can be identified and
      // dropped on re-render.
      line.setAttribute("data-contour-generated", "line");
      lines.push(line);
    }
    line.appendChild(n);
  };
  Array.from(code.childNodes).forEach((n) => {
    if (n.nodeType !== 3) { add(n); return; }
    String(n.textContent || "").split("\n").forEach((p, i) => {
      if (i) line = null;
      if (p) add(document.createTextNode(p));
    });
  });
  const last = lines[lines.length - 1];
  if (last && !last.textContent && lines.length > 1) lines.pop();
  if (!lines.length) return;
  const frag = document.createDocumentFragment();
  lines.forEach((l, i) => {
    const num = document.createElement("span");
    num.className = "c-code__line-number";
    num.setAttribute("aria-hidden", "true");
    num.textContent = String(i + 1);
    l.prepend(num);
    frag.appendChild(l);
  });
  code.textContent = "";
  code.appendChild(frag);
};

const joinCodeLines = (code) => {
  const frag = document.createDocumentFragment();
  Array.from(code.querySelectorAll(".c-code__line")).forEach((l) => {
    Array.from(l.childNodes).forEach((n) => {
      if (n.classList && n.classList.contains("c-code__line-number")) return;
      frag.appendChild(n);
    });
    frag.appendChild(document.createTextNode("\n"));
  });
  code.textContent = "";
  code.appendChild(frag);
};

class ContourCard extends ContourBase {
    static get observed() { return ["title", "variant", "heading"]; }
    static get properties() { return { title: { attribute: "title" }, variant: { attribute: "variant" } }; }
    render() {
      this.classList.add("c-card");
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-card--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-card--" + variant);
      const title = this.getAttribute("title");
      if (title) {
        const h = this.ensure(".c-card__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-card__title"; return el; });
        if (h.parentNode === this && this.firstChild !== h) this.prepend(h);
        h.textContent = title;
      } else {
        const h = this.querySelector(".c-card__title");
        if (h) h.remove();
      }
    }
  }
  define("contour-card", ContourCard);
class ContourFeature extends ContourBase {
    static get observed() { return ["index", "title", "body", "heading"]; }
    static get properties() { return { index: { attribute: "index" }, title: { attribute: "title" }, body: { attribute: "body" } }; }
    render() {
      this.classList.add("c-feature");
      // `.c-feature` defines three parts: `__index`, `__title`, `__body`. It has
      // no icon slot, so the index line is the label this block actually carries.
      const index = this.getAttribute("index");
      const title = this.getAttribute("title");
      const body = this.getAttribute("body");
      if (index) {
        const x = this.ensure(".c-feature__index", () => { const el = document.createElement("span"); el.className = "c-feature__index"; return el; });
        x.textContent = index;
      } else {
        const x = this.querySelector(".c-feature__index");
        if (x) x.remove();
      }
      if (title) {
        const t = this.ensure(".c-feature__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-feature__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-feature__title");
        if (t) t.remove();
      }
      if (body) {
        const b = this.ensure(".c-feature__body", () => { const el = document.createElement("p"); el.className = "c-feature__body"; return el; });
        b.textContent = body;
      } else {
        const b = this.querySelector(".c-feature__body");
        if (b) b.remove();
      }
    }
  }
  define("contour-feature", ContourFeature);
class ContourSteps extends ContourBase {
    static get observed() { return ["steps", "current", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "heading", "cache-key", "no-cache"]; }
    static get properties() { return { steps: { attribute: "steps" }, current: { attribute: "current", type: Number }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-steps");
      // Native list semantics: an <ol> carries the numbering and the <li> items
      // are list items, rather than a role="list" on a <div> with role="listitem"
      // children recreating what the platform already provides.
      let list = this.querySelector(".c-steps__list");
      if (!list) {
        // R24-147: steps are a vertical list — the <ol> numbers itself and the
        // items are native list items; there is no orientation attribute.
        list = document.createElement("ol");
        list.className = "c-steps__list";
        list.setAttribute("aria-label", this.getAttribute("aria-label") || "Steps");
        this.appendChild(list);
      }
      wireStates(this);
      loadRemote(this, "steps");
      if (renderStates(this, "steps")) return;
      const steps = remoteData(this, "steps");
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-steps__item"));
      // R24-147: authored items are adopted into the ol so they share the list's
      // semantics and the aria-current / tabindex pass below applies to them too.
      authored.forEach((it) => { if (it.parentNode !== list) list.appendChild(it); });
      if (steps && !authored.length) {
        // Drop previously generated items so a re-render cannot stack a second set.
        Array.from(list.querySelectorAll(".c-steps__item")).forEach((n) => n.remove());
        try {
          const parsed = JSON.parse(steps);
          parsed.forEach((st, i) => {
            const item = document.createElement("li");
            item.className = "c-steps__item";
            item.tabIndex = -1;
            const title = typeof st === "string" ? st : st.title;
            const body = typeof st === "string" ? "" : st.body;
            if (title) {
              const h = document.createElement(headingTag(this, "h3"));
              h.className = "c-steps__title";
              h.textContent = title;
              item.appendChild(h);
            }
            if (body) {
              const p = document.createElement("p");
              p.className = "c-steps__body";
              p.textContent = body;
              item.appendChild(p);
            }
            list.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!steps && !authored.length) {
        renderEmpty(this, "steps");
      }
      // Reflect the current step onto the items (aria-current) without clobbering
      // a re-render's generated nodes.
      const attrCurrent = this.getAttribute("current");
      const current = (this._current != null) ? this._current : (attrCurrent != null ? parseInt(attrCurrent, 10) : NaN);
      const items = Array.from(this.querySelectorAll(".c-steps__item"));
      items.forEach((it, i) => {
        if (Number.isFinite(current) && i === current) it.setAttribute("aria-current", "step");
        else it.removeAttribute("aria-current");
        it.tabIndex = (Number.isFinite(current) && i === current) ? 0 : -1;
      });
      if (items.length && !Number.isFinite(current)) {
        items[0].tabIndex = 0;
      }
    }
    enhance() {
      if (!this._wiredSteps) {
        this._wiredSteps = true;
        this.addEventListener("keydown", (e) => {
          const items = Array.from(this.querySelectorAll(".c-steps__item"));
          if (!items.length) return;
          navKey(e, items, { wrap: false, homeEnd: true, rtl: isRtl(this),           onNavigate: (i) => { this._current = i; items.forEach((it, j) => { if (j === i) it.setAttribute("aria-current", "step"); else it.removeAttribute("aria-current"); it.tabIndex = j === i ? 0 : -1; }); const title = items[i].querySelector(".c-steps__title")?.textContent || ""; this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { index: i, title } })); }, onKey: () => { if (e.key === "Enter" || e.key === " ") { const idx = items.indexOf(document.activeElement); const title = document.activeElement.querySelector(".c-steps__title")?.textContent || ""; this.dispatchEvent(new CustomEvent("contour:step-activate", { bubbles: true, composed: true, detail: { index: idx, title } })); } } });
        });
        this.addEventListener("click", (e) => {
          const item = e.target && e.target.closest ? e.target.closest(".c-steps__item") : null;
          if (!item || !this.contains(item)) return;
          const items = Array.from(this.querySelectorAll(".c-steps__item"));
          const idx = items.indexOf(item);
          if (idx < 0) return;
          this._current = idx;
          items.forEach((it, i) => {
            if (i === idx) it.setAttribute("aria-current", "step");
            else it.removeAttribute("aria-current");
            it.tabIndex = i === idx ? 0 : -1;
          });
          const title = item.querySelector(".c-steps__title")?.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:step-activate", { bubbles: true, composed: true, detail: { index: idx, title } }));
        });
      }
    }
  }
define("contour-steps", ContourSteps);
class ContourLink extends ContourBase {
    static get observed() { return ["href", "label"]; }
    static get properties() { return { href: { attribute: "href" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-link");
      const href = this.getAttribute("href");
      const label = this.getAttribute("label");
      // R24-144: remove only generated anchors — an authored-only link keeps
      // its own markup and renders nothing generated.
      Array.from(this.querySelectorAll("a[data-contour-generated]")).forEach((n) => n.remove());
      if (href && label) {
        const a = document.createElement("a");
        a.dataset.contourGenerated = "";
        a.href = safeHref(href);
        a.textContent = label;
        const ariaLabel = this.getAttribute("aria-label");
        if (ariaLabel) a.setAttribute("aria-label", ariaLabel);
        this.appendChild(a);
      }
    }
  }
  define("contour-link", ContourLink);
class ContourBrand extends ContourBase {
    static get observed() { return ["name", "tag"]; }
    static get properties() { return { name: { attribute: "name" }, tag: { attribute: "tag" } }; }
    render() {
      this.classList.add("c-brand");
      const name = this.getAttribute("name");
      const tag = this.getAttribute("tag");
      if (name) {
        const n = this.ensure(".c-brand__name", () => { const el = document.createElement("span"); el.className = "c-brand__name"; return el; });
        n.textContent = name;
      } else {
        const n = this.querySelector(".c-brand__name");
        if (n) n.remove();
      }
      if (tag) {
        const t = this.ensure(".c-brand__tag", () => { const el = document.createElement("span"); el.className = "c-brand__tag"; return el; });
        t.textContent = tag;
      } else {
        const t = this.querySelector(".c-brand__tag");
        if (t) t.remove();
      }
    }
  }
  define("contour-brand", ContourBrand);
class ContourSectionHead extends ContourBase {
    static get observed() { return ["title", "desc", "heading"]; }
    static get properties() { return { title: { attribute: "title" }, desc: { attribute: "desc" } }; }
    render() {
      this.classList.add("c-section-head");
      const title = this.getAttribute("title");
      const desc = this.getAttribute("desc");
      // icon badge
      if (!this.querySelector(".c-icon-badge")) {
        const badge = document.createElement("div");
        badge.className = "c-icon-badge";
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#i-crosshair");
        svg.appendChild(use);
        badge.replaceChildren(svg);
        this.prepend(badge);
      }
      // content wrapper
      let content = this.querySelector(":scope > div:not(.c-icon-badge)");
      if (!content) {
        content = document.createElement("div");
        this.appendChild(content);
      }
      if (title) {
        const t = this.ensure(".c-section-head__title", () => { const el = document.createElement(headingTag(this, "h2")); el.className = "c-section-head__title"; return el; });
        t.textContent = title;
        if (t.parentNode !== content) content.appendChild(t);
      } else {
        const t = this.querySelector(".c-section-head__title");
        if (t) t.remove();
      }
      if (desc) {
        const d = this.ensure(".c-section-head__desc", () => { const el = document.createElement("p"); el.className = "c-section-head__desc"; return el; });
        d.textContent = desc;
        if (d.parentNode !== content) content.appendChild(d);
      } else {
        const d = this.querySelector(".c-section-head__desc");
        if (d) d.remove();
      }
    }
  }
  define("contour-section-head", ContourSectionHead);
class ContourDiff extends ContourBase {
    static get observed() { return ["before", "after"]; }
    static get properties() { return { before: { attribute: "before" }, after: { attribute: "after" } }; }
    render() {
      this.classList.add("c-diff");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", "Diff");
      // The block is a list of lines, not two panes: `.c-diff__line` carries the
      // +/- sign, the line number, and the text, and `--add`/`--del` are the only
      // two states it defines. A removed line and an added line are what a
      // before/after pair actually becomes in a diff.
      Array.from(this.querySelectorAll(".c-diff__line")).forEach((n) => n.remove());
      const line = (kind, sign, text, num) => {
        const el = document.createElement("div");
        el.className = kind ? `c-diff__line c-diff__line--${kind}` : "c-diff__line";
        el.setAttribute("role", "listitem");
        el.setAttribute("tabindex", "0");
        // R24-136: emit sign+number+text (3 children matching the grid).
        const s = document.createElement("span");
        s.className = "c-diff__sign";
        s.textContent = sign;
        const n = document.createElement("span");
        n.className = "c-diff__num";
        n.setAttribute("aria-hidden", "true");
        n.textContent = String(num || "");
        const code = document.createElement("span");
        code.textContent = text;
        el.append(s, n, code);
        return el;
      };
      const before = this.getAttribute("before");
      const after = this.getAttribute("after");
      // R24-136: split before/after on newlines so multi-line values render
      // as separate diff lines.
      let lineNum = 1;
      if (before) {
        String(before).split("\n").forEach((l) => {
          this.appendChild(line("del", "−", l, lineNum++));
        });
      }
      if (after) {
        String(after).split("\n").forEach((l) => {
          this.appendChild(line("add", "+", l, lineNum++));
        });
      }
    }
    enhance() {
      if (this._wiredDiff) return;
      this._wiredDiff = true;
      this.addEventListener("click", (e) => {
        const line = e.target && e.target.closest ? e.target.closest(".c-diff__line") : null;
        if (line && this.contains(line)) {
          const kind = line.classList.contains("c-diff__line--add") ? "add" : line.classList.contains("c-diff__line--del") ? "del" : "context";
          const text = line.querySelector("span:last-child")?.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:diff-activate", { bubbles: true, composed: true, detail: { kind, text } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const line = e.target && e.target.closest ? e.target.closest(".c-diff__line") : null;
        if (!line || !this.contains(line)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          line.click();
        }
      });
    }
  }
  define("contour-diff", ContourDiff);
class ContourDoDont extends ContourBase {
    static get observed() { return ["do", "dont"]; }
    static get properties() { return { do: { attribute: "do" }, dont: { attribute: "dont" } }; }
    render() {
      this.classList.add("c-do-dont");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", "Do and don't");
      // An item is one element with one state modifier — `__item--do`,
      // `__item--dont` — and the word on top of it is `__label`. There is no
      // `__do` or `__dont` element in the system.
      Array.from(this.querySelectorAll(".c-do-dont__item")).forEach((n) => n.remove());
      // R24-139: tabindex + role are set in render so they survive re-render
      // (enhance() only runs once). Items are keyboard-activated (Enter/Space),
      // so they are buttons, not plain listitems — listitem alone is not
      // focusable and carries no activation semantics.
      const item = (kind, word, text) => {
        const el = document.createElement("div");
        el.className = `c-do-dont__item c-do-dont__item--${kind}`;
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
        const label = document.createElement("p");
        label.className = "c-do-dont__label";
        label.textContent = word;
        const body = document.createElement("p");
        body.className = "u-muted";
        body.textContent = text;
        el.append(label, body);
        return el;
      };
      const doText = this.getAttribute("do");
      const dontText = this.getAttribute("dont");
      if (doText) this.appendChild(item("do", "Do", doText));
      if (dontText) this.appendChild(item("dont", "Don't", dontText));
    }
    enhance() {
      if (this._wiredDoDont) return;
      this._wiredDoDont = true;
      this.addEventListener("click", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-do-dont__item") : null;
        if (item && this.contains(item)) {
          const kind = item.classList.contains("c-do-dont__item--do") ? "do" : "dont";
          const text = item.querySelector(".u-muted")?.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:do-dont-activate", { bubbles: true, composed: true, detail: { kind, text } }));
        }
      });
      // Make items focusable and keyboard-activatable.
      Array.from(this.querySelectorAll(".c-do-dont__item")).forEach((it) => {
        if (!it.hasAttribute("tabindex")) it.setAttribute("tabindex", "0");
        if (!it.hasAttribute("role")) it.setAttribute("role", "button");
      });
      this.addEventListener("keydown", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-do-dont__item") : null;
        if (!item || !this.contains(item)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.click();
        }
      });
    }
  }
  define("contour-do-dont", ContourDoDont);
class ContourFlag extends ContourBase {
    static get observed() { return ["variant", "label"]; }
    static get properties() { return { variant: { attribute: "variant" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-flag");
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-flag--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-flag--" + variant);
      const label = this.getAttribute("label");
      if (label) {
        // R24-144: update the text node, not textContent — an authored icon or
        // any other authored child must survive re-render.
        let text = Array.from(this.childNodes).find((n) => n.nodeType === 3);
        if (!text) { text = document.createTextNode(""); this.appendChild(text); }
        text.nodeValue = label;
      }
    }
  }
  define("contour-flag", ContourFlag);
class ContourInstallFull extends ContourBase {
    static get observed() { return ["command", "prompt", "copyable"]; }
    static get properties() { return { command: { attribute: "command" }, prompt: { attribute: "prompt" }, copyable: { attribute: "copyable" } }; }
    render() {
      this.classList.add("c-install");
      const prompt = this.getAttribute("prompt") || "$";
      const command = this.getAttribute("command") || "";
      if (command) {
        const p = this.ensure(".c-install__prompt", () => { const el = document.createElement("span"); el.className = "c-install__prompt"; return el; });
        p.textContent = prompt;
        const c = this.ensure(".c-install__command", () => { const el = document.createElement("span"); el.className = "c-install__command"; return el; });
        c.textContent = command;
        if (this.hasAttribute("copyable")) {
          this.ensure(".c-install__copy", () => {
            const btn = document.createElement("button");
            btn.className = "c-btn c-btn--ghost c-btn--sm c-install__copy";
            btn.type = "button";
            btn.setAttribute("aria-label", labelText(this, "copy-command", "Copy command"));
            btn.textContent = labelText(this, "copy", "Copy");
            return btn;
          });
        } else {
          const btn = this.querySelector(".c-install__copy");
          if (btn) btn.remove();
        }
      }
    }
    enhance() {
      // Interaction lives in behaviours.mjs, which the shadow wrappers call too.
      // One implementation, so the two layers cannot drift apart again: the shadow
      // copy queried its root for slotted nodes, found none, and wired nothing.
      wireCopy(this);
    }
  }
  define("contour-install", ContourInstallFull);
class ContourTestimonialFull extends ContourBase {
    static get observed() { return ["quote", "name", "role"]; }
    static get properties() { return { quote: { attribute: "quote" }, name: { attribute: "name" }, role: { attribute: "role" } }; }
    render() {
      this.classList.add("c-testimonial");
      const quote = this.getAttribute("quote");
      if (quote) {
        const q = this.ensure(".c-testimonial__quote", () => { const el = document.createElement("blockquote"); el.className = "c-testimonial__quote"; return el; });
        q.textContent = quote;
      } else {
        const q = this.querySelector(".c-testimonial__quote");
        if (q) q.remove();
      }
      const name = this.getAttribute("name");
      const role = this.getAttribute("role");
      if (name) {
        const by = this.ensure(".c-testimonial__byline", () => { const el = document.createElement("figcaption"); el.className = "c-testimonial__byline"; return el; });
        const n = by.querySelector(".c-testimonial__name") || (() => { const el = document.createElement("cite"); el.className = "c-testimonial__name"; by.appendChild(el); return el; })();
        n.className = "c-testimonial__name";
        n.textContent = name;
        if (role) {
          const r = by.querySelector(".c-testimonial__role") || (() => { const el = document.createElement("span"); el.className = "c-testimonial__role"; by.appendChild(el); return el; })();
          r.className = "c-testimonial__role";
          r.textContent = role;
        } else {
          const r = by.querySelector(".c-testimonial__role");
          if (r) r.remove();
        }
      } else {
        const by = this.querySelector(".c-testimonial__byline");
        if (by) by.remove();
      }
    }
  }
  define("contour-testimonial", ContourTestimonialFull);
class ContourShowcaseFull extends ContourBase {
    static get observed() { return ["title", "text", "media", "reverse", "items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "heading", "cache-key", "no-cache"]; }
    static get properties() { return { title: { attribute: "title" }, text: { attribute: "text" }, media: { attribute: "media" }, reverse: { attribute: "reverse" }, items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-showcase");
      this.setAttribute("role", "list");
      if (this.hasAttribute("reverse")) this.classList.add("c-showcase--reverse"); else this.classList.remove("c-showcase--reverse");
      const title = this.getAttribute("title");
      if (title) this.setAttribute("aria-label", title);
      else this.removeAttribute("aria-label");
      this.setAttribute("role", "region");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "showcase")) return;
      const items = remoteData(this, "items");
      const text = this.getAttribute("text");
      const media = this.getAttribute("media");
      if (media) {
        // A figure with a figcaption is the native shape for an illustration
        // with a caption; the old div[role=img] hid the caption from the reader.
        const m = this.ensure(".c-showcase__media", () => { const el = document.createElement("figure"); el.className = "c-showcase__media"; return el; });
        if (/^https?:\/\/|^\/|^\.\/|\.(png|jpg|jpeg|svg|webp|gif|avif)$/i.test(media.trim())) {
          let img = m.querySelector("img");
          if (!img) { img = document.createElement("img"); m.appendChild(img); }
          img.src = media.trim();
          img.alt = title || "";
        } else {
          m.innerHTML = sanitizeHtml(media);
        }
        if (title) {
          let cap = m.querySelector(".c-showcase__caption");
          if (!cap) { cap = document.createElement("figcaption"); cap.className = "c-showcase__caption"; m.appendChild(cap); }
          cap.textContent = title;
        }
      } else {
        const m = this.querySelector(".c-showcase__media");
        if (m) m.remove();
      }
      if (title) {
        const t = this.ensure(".c-showcase__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-showcase__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-showcase__title");
        if (t) t.remove();
      }
      if (text) {
        const p = this.ensure(".c-showcase__text", () => { const el = document.createElement("p"); el.className = "c-showcase__text"; return el; });
        p.textContent = text;
      } else {
        const p = this.querySelector(".c-showcase__text");
        if (p) p.remove();
      }
      const ul = this.querySelector(".c-showcase__list");
      const authored = ul ? Array.from(ul.children).filter((n) => n.tagName === "LI") : [];
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
          const l = this.ensure(".c-showcase__list", () => { const el = document.createElement("ul"); el.className = "c-showcase__list"; return el; });
          l.replaceChildren();
          parsed.forEach((it) => {
            const li = document.createElement("li");
            li.textContent = typeof it === "string" ? it : (it.label || it.title || "");
            l.appendChild(li);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!items && !authored.length && !title && !text && !media) {
        renderEmpty(this, "showcase");
      } else if (!items && ul) {
        ul.remove();
      }
    }
    enhance() {
      if (this._wiredShowcase) return;
      this._wiredShowcase = true;
      this.addEventListener("click", (e) => {
        const media = e.target && e.target.closest ? e.target.closest(".c-showcase__media") : null;
        if (media && this.contains(media)) {
          const title = this.getAttribute("title") || "";
          this.dispatchEvent(new CustomEvent("contour:showcase-activate", { bubbles: true, composed: true, detail: { title } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        // R24-139: authored interactive children own Enter/Space — only act when
        // the target is not a button, link, or other focusable authored control.
        const target = e.target && e.target.closest ? e.target.closest("button, a, input, select, textarea, [role='button'], [role='link'], [role='checkbox'], [role='menuitem'], [role='option'], [role='tab']") : null;
        if (target && this.contains(target)) return;
        if (e.key === "Enter" || e.key === " ") {
          const media = this.querySelector(".c-showcase__media");
          if (media) {
            e.preventDefault();
            const title = this.getAttribute("title") || "";
            this.dispatchEvent(new CustomEvent("contour:showcase-activate", { bubbles: true, composed: true, detail: { title } }));
          }
        }
      });
    }
  }
define("contour-showcase", ContourShowcaseFull);
class ContourPricingFull extends ContourBase {
    static get observed() { return []; }
    render() {
      // `.c-pricing` is the grid; every part the guide shows lives on `.c-price`.
      // A pricing element that scaffolded its own label invented a name no rule
      // defines, so the grid holds its children and stays a container.
      this.classList.add("c-pricing");
    }
  }
  define("contour-pricing", ContourPricingFull);
class ContourRecipeFull extends ContourBase {
    static get observed() { return ["title", "body", "canvas", "heading", "url", "tags", "head", "index"]; }
    static get properties() { return { title: { attribute: "title" }, body: { attribute: "body" }, canvas: { attribute: "canvas" }, url: { attribute: "url" }, tags: { attribute: "tags" }, head: { attribute: "head" }, index: { attribute: "index" } }; }
    render() {
      this.classList.add("c-recipe");
      // Frame chrome (browser mockup): opt-in via `url` attribute.
      const url = this.getAttribute("url");
      let frame = this.querySelector(".c-recipe__frame");
      if (url) {
        if (!frame) {
          frame = document.createElement("div");
          frame.className = "c-recipe__frame";
          const bar = document.createElement("div");
          bar.className = "c-recipe__frame-bar";
          for (let i = 0; i < 3; i++) { const dot = document.createElement("span"); dot.className = "c-recipe__frame-dot"; bar.appendChild(dot); }
          const urlEl = document.createElement("span");
          urlEl.className = "c-recipe__frame-url";
          bar.appendChild(urlEl);
          frame.appendChild(bar);
          this.prepend(frame);
        }
        const urlEl = frame.querySelector(".c-recipe__frame-url");
        if (urlEl) urlEl.textContent = url;
      } else if (frame) {
        frame.remove();
      }
      // Head (category/eyebrow above title).
      const head = this.getAttribute("head");
      if (head) {
        const h = this.ensure(".c-recipe__head", () => { const el = document.createElement("div"); el.className = "c-recipe__head"; return el; });
        h.textContent = head;
      } else {
        const h = this.querySelector(".c-recipe__head");
        if (h) h.remove();
      }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-recipe__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-recipe__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-recipe__title");
        if (t) t.remove();
      }
      // Index (recipe number, e.g. "01").
      const index = this.getAttribute("index");
      if (index) {
        const idx = this.ensure(".c-recipe__index", () => { const el = document.createElement("span"); el.className = "c-recipe__index"; return el; });
        idx.textContent = index;
      } else {
        const idx = this.querySelector(".c-recipe__index");
        if (idx) idx.remove();
      }
      const body = this.getAttribute("body");
      if (body) {
        const b = this.ensure(".c-recipe__desc", () => { const el = document.createElement("p"); el.className = "c-recipe__desc"; return el; });
        b.textContent = body;
      } else {
        const b = this.querySelector(".c-recipe__desc");
        if (b) b.remove();
      }
      // Tags (comma-separated list).
      const tags = this.getAttribute("tags");
      if (tags) {
        const t = this.ensure(".c-recipe__tags", () => { const el = document.createElement("div"); el.className = "c-recipe__tags"; return el; });
        t.innerHTML = "";
        tags.split(",").map((s) => s.trim()).filter(Boolean).forEach((tag) => {
          const span = document.createElement("span");
          span.textContent = tag;
          t.appendChild(span);
        });
      } else {
        const t = this.querySelector(".c-recipe__tags");
        if (t) t.remove();
      }
      const canvas = this.getAttribute("canvas");
      if (canvas) {
        const c = this.ensure(".c-recipe__canvas", () => { const el = document.createElement("div"); el.className = "c-recipe__canvas"; return el; });
        if (/^https?:\/\/|^\/|^\.\/|\.(png|jpg|jpeg|svg|webp|gif|avif)$/i.test(canvas.trim())) {
          let img = c.querySelector("img");
          if (!img) { img = document.createElement("img"); c.appendChild(img); }
          img.src = canvas.trim();
          img.alt = "";
        } else {
          c.innerHTML = sanitizeHtml(canvas);
        }
      } else {
        const c = this.querySelector(".c-recipe__canvas");
        if (c) c.remove();
      }
    }
  }
  define("contour-recipe", ContourRecipeFull);
class ContourLogosFull extends ContourBase {
    static get observed() { return []; }
  render() {
    this.classList.add("c-logos");
    // R24-143: no invented brands — an empty logo wall renders nothing.
    // Authored children keep their own markup; nothing is synthesized.
  }
  }
  define("contour-logos", ContourLogosFull);
class ContourLandingFeaturesFull extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-landing-features");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "landing-features")) return;
      const items = remoteData(this, "items");
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-landing-features__item"));
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
          this.querySelectorAll(".c-landing-features__item").forEach((el) => el.remove());
          parsed.forEach((it) => {
            const item = document.createElement("div");
            item.className = "c-landing-features__item";
            if (it.icon) {
              const ic = document.createElement("span");
              ic.className = "c-landing-features__icon";
              const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
              svg.setAttribute("aria-hidden", "true");
              const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
              use.setAttribute("href", "#" + String(it.icon).replace(/[^a-zA-Z0-9_-]/g, ""));
              svg.appendChild(use);
              ic.appendChild(svg);
              item.appendChild(ic);
            }
             if (it.title) {
               const t = document.createElement("span");
               t.className = "c-landing-features__title";
               t.textContent = it.title;
               item.appendChild(t);
             }
            if (it.text) {
              const tx = document.createElement("p");
              tx.className = "c-landing-features__text";
              tx.textContent = it.text;
              item.appendChild(tx);
            }
            this.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!items && !authored.length) {
        this.querySelectorAll(".c-landing-features__item").forEach((el) => el.remove());
        renderEmpty(this, "landing-features");
      }
    }
  }
define("contour-landing-features", ContourLandingFeaturesFull);
class ContourLandingHeroFull extends ContourBase {
    static get observed() { return ["actions", "title", "text", "heading", "preview"]; }
    static get properties() { return { actions: { attribute: "actions" }, title: { attribute: "title" }, text: { attribute: "text" }, preview: { attribute: "preview" } }; }
    render() {
      this.classList.add("c-landing-hero");
      // Preview mockup (product screenshot): opt-in via `preview` attribute.
      const preview = this.getAttribute("preview");
      let pv = this.querySelector(".c-landing-hero__preview");
      if (preview) {
        if (!pv) {
          pv = document.createElement("div");
          pv.className = "c-landing-hero__preview";
          const bar = document.createElement("div");
          bar.className = "c-landing-hero__preview-bar";
          for (let i = 0; i < 3; i++) { const dot = document.createElement("span"); dot.className = "c-landing-hero__preview-dot"; bar.appendChild(dot); }
          const body = document.createElement("div");
          body.className = "c-landing-hero__preview-body";
          pv.appendChild(bar);
          pv.appendChild(body);
          this.appendChild(pv);
        }
        const body = pv.querySelector(".c-landing-hero__preview-body");
        if (body) {
          if (/^https?:\/\/|^\/|^\.\/|\.(png|jpg|jpeg|svg|webp|gif|avif)$/i.test(preview.trim())) {
            body.innerHTML = "";
            const img = document.createElement("img");
            img.src = preview.trim();
            img.alt = "";
            body.appendChild(img);
          } else {
            body.innerHTML = sanitizeHtml(preview);
          }
        }
      } else if (pv) {
        pv.remove();
      }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-landing-hero__title", () => { const el = document.createElement(headingTag(this, "h2")); el.className = "c-landing-hero__title"; return el; });
        t.textContent = title;
      }
      const text = this.getAttribute("text");
      if (text) {
        const t = this.ensure(".c-landing-hero__text", () => { const el = document.createElement("p"); el.className = "c-landing-hero__text"; return el; });
        t.textContent = text;
      }
      const actions = this.getAttribute("actions");
      const a = this.querySelector(".c-landing-hero__actions");
      const authored = a ? Array.from(a.children) : [];
      if (actions && !authored.length) {
        const el = this.ensure(".c-landing-hero__actions", () => { const e = document.createElement("div"); e.className = "c-landing-hero__actions"; return e; });
        try {
          const parsed = JSON.parse(actions);
          if (Array.isArray(parsed)) {
            el.replaceChildren();
            parsed.forEach((act) => {
              const btn = document.createElement(act.href ? "a" : "button");
              btn.className = "c-btn" + (act.primary ? " c-btn--primary" : "");
              if (act.href) btn.href = safeHref(act.href);
              else btn.type = "button";
              btn.textContent = act.label || act.text || "";
              el.appendChild(btn);
            });
          } else {
            el.innerHTML = sanitizeHtml(actions);
          }
        } catch (_) {
          el.innerHTML = sanitizeHtml(actions);
        }
      } else if (!actions && a && !authored.length) {
        a.remove();
      }
    }
  }
  define("contour-landing-hero", ContourLandingHeroFull);
class ContourLinkishFull extends ContourBase {
    static get observed() { return []; }
    render() { this.classList.add("c-linkish"); }
  }
  define("contour-linkish", ContourLinkishFull);
class ContourPriceFull extends ContourBase {
    static get observed() { return ["value", "format", "locale"]; }
    static get properties() { return { value: { attribute: "value" }, format: { attribute: "format" }, locale: { attribute: "locale" } }; }
    render() {
      this.classList.add("c-price");
      const value = this.getAttribute("value");
      // R24-137: format into a generated .c-price__amount span, preserving
      // authored card parts (currency symbol, period, etc.).
      let amount = this.querySelector(".c-price__amount");
      if (value) {
        if (!amount) {
          amount = document.createElement("span");
          amount.className = "c-price__amount";
          this.appendChild(amount);
        }
        amount.textContent = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"));
      } else if (amount) {
        amount.remove();
      }
    }
  }
  define("contour-price", ContourPriceFull);
class ContourProseFull extends ContourBase {
    static get observed() { return []; }
    render() { this.classList.add("c-prose"); }
  }
  define("contour-prose", ContourProseFull);
class ContourPanel extends ContourBase {
    static get observed() { return ["title", "subtitle", "status", "heading", "collapsible", "collapsed", "flush"]; }
    static get properties() { return { title: { attribute: "title" }, subtitle: { attribute: "subtitle" }, status: { attribute: "status" }, collapsible: { attribute: "collapsible", type: Boolean }, collapsed: { attribute: "collapsed", type: Boolean }, flush: { attribute: "flush", type: Boolean } }; }
    render() {
      this.classList.add("c-panel");
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Panel");
      const title = this.getAttribute("title");
      const subtitle = this.getAttribute("subtitle");
      const status = this.getAttribute("status");
      if (title) {
        const h = this.ensure(".c-panel__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-panel__title"; return el; });
        if (h.parentNode === this && this.firstChild !== h) this.prepend(h);
        h.textContent = title;
      } else {
        const h = this.querySelector(".c-panel__title");
        if (h) h.remove();
      }
      if (subtitle) {
        const sub = this.ensure(".c-panel__subtitle", () => { const el = document.createElement("p"); el.className = "c-panel__subtitle"; return el; });
        sub.textContent = subtitle;
      } else {
        const sub = this.querySelector(".c-panel__subtitle");
        if (sub) sub.remove();
      }
      if (status) {
        const st = this.ensure(".c-panel__status", () => { const el = document.createElement("span"); el.className = "c-panel__status"; return el; });
        Array.from(st.classList).forEach((c) => { if (c.startsWith("c-panel__status--")) st.classList.remove(c); });
        if (status === "error" || status === "live") st.classList.add("c-panel__status--" + status);
        st.textContent = status;
      } else {
        const st = this.querySelector(".c-panel__status");
        if (st) st.remove();
      }
      // Collapsible widget chrome (CARTO-inspired): opt-in via `collapsible`.
      if (this.hasAttribute("collapsible")) {
        let btn = this.querySelector(".c-panel__collapse");
        if (!btn) {
          btn = document.createElement("button");
          btn.type = "button";
          btn.className = "c-panel__collapse c-btn c-btn--ghost c-btn--sm";
          btn.setAttribute("aria-label", labelText(this, "collapse", "Toggle panel"));
          // R24-134: SVG glyph instead of text arrows.
          btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><use href="#i-chevron-down" /></svg>';
          this.appendChild(btn);
        }
        if (this.hasAttribute("collapsed")) {
          this.classList.add("c-panel--collapsed");
          btn.setAttribute("aria-expanded", "false");
          btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><use href="#i-chevron-right" /></svg>';
        } else {
          this.classList.remove("c-panel--collapsed");
          btn.setAttribute("aria-expanded", "true");
          btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><use href="#i-chevron-down" /></svg>';
        }
      } else {
        const btn = this.querySelector(".c-panel__collapse");
        if (btn) btn.remove();
        this.classList.remove("c-panel--collapsed");
      }
      // Wrap authored content in a body so it picks up the panel's padding.
      const body = this.ensure(".c-panel__body", () => { const el = document.createElement("div"); el.className = "c-panel__body"; return el; });
      body.classList.toggle("c-panel__body--flush", this.hasAttribute("flush"));
      const head = this.querySelector(".c-panel__head");
      // R24-134: exclude collapse toggle from body wrap — it must stay
      // visible when the panel is collapsed so the user can re-expand.
      const collapseBtn = this.querySelector(".c-panel__collapse");
      Array.from(this.childNodes).forEach((n) => {
        if (n === body || n === head) return;
        if (n.nodeType === 1 && (n.classList.contains("c-panel__title") || n.classList.contains("c-panel__subtitle") || n.classList.contains("c-panel__status"))) return;
        // R24-134: don't move the collapse button into the body.
        if (n === collapseBtn) return;
        body.appendChild(n);
      });
      if (!body.parentNode) this.appendChild(body);
      // keep head before body
      if (head && head.parentNode === this && body.parentNode === this && head.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_PRECEDING) {
        this.insertBefore(body, head.nextSibling);
      }
    }
    enhance() {
      if (this._wiredPanel) return;
      this._wiredPanel = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-panel__collapse") : null;
        if (!btn || !this.contains(btn)) return;
        e.preventDefault();
        this.toggleAttribute("collapsed");
        this.dispatchEvent(new CustomEvent("contour:collapse", { bubbles: true, composed: true, detail: { collapsed: this.hasAttribute("collapsed") } }));
      });
    }
  }
  define("contour-panel", ContourPanel);
class ContourCta extends ContourBase {
    static get observed() { return ["title", "text", "actions", "heading"]; }
    static get properties() { return { title: { attribute: "title" }, text: { attribute: "text" }, actions: { attribute: "actions" } }; }
    render() {
      this.classList.add("c-cta");
      const title = this.getAttribute("title");
      const text = this.getAttribute("text");
      if (title) {
        const t = this.ensure(".c-cta__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-cta__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-cta__title");
        if (t) t.remove();
      }
      if (text) {
        const p = this.ensure(".c-cta__text", () => { const el = document.createElement("p"); el.className = "c-cta__text"; return el; });
        p.textContent = text;
      } else {
        const p = this.querySelector(".c-cta__text");
        if (p) p.remove();
      }
      const actions = this.getAttribute("actions");
      // R24-138: remove only generated actions wrap, not authored actions.
      const prevWrap = this.querySelector(".c-cta__actions");
      if (prevWrap) prevWrap.remove();
      if (actions) {
        try {
          const parsed = JSON.parse(actions);
          const wrap = document.createElement("div");
          wrap.className = "c-cta__actions";
          // R24-138: support {label, href, primary} like landing-hero.
          let hasPrimary = false;
          parsed.forEach((a) => {
            const label = typeof a === "string" ? a : (a.label || a);
            const href = typeof a === "object" && a ? a.href : null;
            const primary = typeof a === "object" && a ? a.primary : false;
            // R24-138: single-primary signal — first primary wins, rest are secondary.
            const isPrimary = primary && !hasPrimary;
            if (isPrimary) hasPrimary = true;
            const btn = document.createElement(href ? "a" : "button");
            btn.className = isPrimary ? "c-btn c-btn--primary" : "c-btn c-btn--ghost";
            if (href) { btn.href = href; btn.setAttribute("role", "button"); }
            else btn.type = "button";
            btn.textContent = label;
            wrap.appendChild(btn);
          });
          this.appendChild(wrap);
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
    }
  }
  define("contour-cta", ContourCta);
class ContourCode extends ContourBase {
    static get observed() { return ["title", "copyable", "numbered"]; }
    static get properties() { return { title: { attribute: "title" }, copyable: { attribute: "copyable", type: Boolean }, numbered: { attribute: "numbered", type: Boolean } }; }
    render() {
      this.classList.add("c-code");
      const title = this.getAttribute("title");
      if (title) {
        const head = this.ensure(".c-code__head", () => { const el = document.createElement("div"); el.className = "c-code__head"; return el; });
        if (head.parentNode === this && this.firstChild !== head) this.prepend(head);
        const t = head.querySelector(".c-code__title") || (() => { const el = document.createElement("div"); el.className = "c-code__title"; head.appendChild(el); return el; })();
        t.textContent = title;
      } else {
        const head = this.querySelector(".c-code__head");
        if (head) head.remove();
        const t = this.querySelector(".c-code__title");
        if (t) t.remove();
      }
      if (this.hasAttribute("copyable")) {
        const head = this.ensure(".c-code__head", () => { const el = document.createElement("div"); el.className = "c-code__head"; return el; });
        // R24-135: copy button into head with c-btn classes + icon + labelText.
        this.ensure(".c-code__copy", () => {
          const btn = document.createElement("button");
          btn.className = "c-btn c-btn--ghost c-btn--sm c-code__copy";
          btn.type = "button";
          btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14"><use href="#i-copy" /></svg>';
          btn.setAttribute("aria-label", labelText(this, "copy", "Copy"));
          head.appendChild(btn);
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-code__copy");
        if (btn) btn.remove();
      }
      // Wrap authored code text in a pre so it picks up padding.
      const pre = this.ensure("pre", () => { const el = document.createElement("pre"); return el; });
      Array.from(this.childNodes).forEach((n) => {
        if (n === pre || (n.nodeType === 1 && (n.classList.contains("c-code__head") || n.classList.contains("c-code__copy")))) return;
        pre.appendChild(n);
      });
      if (!pre.querySelector("code")) {
        const code = document.createElement("code");
        while (pre.firstChild) code.appendChild(pre.firstChild);
        pre.appendChild(code);
      }
      if (pre.parentNode !== this) this.appendChild(pre);
      // keep head before pre
      const head = this.querySelector(".c-code__head");
      if (head && head.parentNode === this && pre.parentNode === this && head.compareDocumentPosition(pre) & Node.DOCUMENT_POSITION_PRECEDING) {
        this.insertBefore(pre, head.nextSibling);
      }
      // Line numbers are applied after the code is wrapped, and are idempotent:
      // the split is guarded by a flag on the <code>, so a re-render cannot
      // number the same source twice.
      const numbered = this.hasAttribute("numbered");
      this.classList.toggle("c-code--numbered", numbered);
      const codeEl = pre.querySelector("code");
      if (codeEl) {
        const split = codeEl.dataset.contourLines === "1";
        if (numbered && !split) {
          splitCodeLines(codeEl);
          codeEl.dataset.contourLines = "1";
        } else if (!numbered && split) {
          joinCodeLines(codeEl);
          delete codeEl.dataset.contourLines;
        }
      }
    }
    enhance() {
      // Interaction lives in behaviours.mjs, which the shadow wrappers call too.
      // One implementation, so the two layers cannot drift apart again: the shadow
      // copy queried its root for slotted nodes, found none, and wired nothing.
      wireCopy(this);
    }
  }
  define("contour-code", ContourCode);
class ContourPlate extends ContourBase {
    static get observed() { return []; }
    render() { this.classList.add("c-plate"); }
  }
  define("contour-plate", ContourPlate);
class ContourPullquote extends ContourBase {
    static get observed() { return ["quote", "name"]; }
    static get properties() { return { quote: { attribute: "quote" }, name: { attribute: "name" } }; }
    render() {
      this.classList.add("c-pullquote");
      const quote = this.getAttribute("quote");
      // `.c-pullquote` defines no `__quote` or `__byline`: the guide's specimen is
      // the paragraph itself, and the one element the sheet styles inside it is
      // `cite`, which is what an attribution is.
      if (quote) {
        // Preserve a generated <cite> (attribution) while updating the quote text.
        Array.from(this.childNodes).forEach((n) => { if (n.nodeType === 3) n.remove(); });
        const cite = this.querySelector("cite");
        this.insertBefore(document.createTextNode(quote), cite);
      }
      const name = this.getAttribute("name");
      if (name) {
        const by = this.ensure("cite", () => { const el = document.createElement("cite"); this.appendChild(el); return el; });
        by.textContent = name;
      } else {
        const by = this.querySelector("cite");
        if (by) by.remove();
      }
    }
  }
  define("contour-pullquote", ContourPullquote);
class ContourAnchor extends ContourBase {
    static get observed() { return ["href", "label"]; }
    static get properties() { return { href: { attribute: "href" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-anchor");
      const href = this.getAttribute("href");
      const label = this.getAttribute("label");
      // R24-144: remove only generated anchors — an authored-only link keeps
      // its own markup and renders nothing generated.
      Array.from(this.querySelectorAll("a[data-contour-generated]")).forEach((n) => n.remove());
      if (href && label) {
        const a = document.createElement("a");
        a.dataset.contourGenerated = "";
        a.href = safeHref(href);
        a.textContent = label;
        const ariaLabel = this.getAttribute("aria-label");
        if (ariaLabel) a.setAttribute("aria-label", ariaLabel);
        this.appendChild(a);
      }
    }
  }
  define("contour-anchor", ContourAnchor);

/**
 * Geocoder (CARTO-inspired): engine-agnostic search input + result list.
 * The consumer runs the geocoding service and passes results via `results`
 * (JSON array of {label, lat, lon}) or `src`. Contour renders the input and
 * list and emits `contour:search` (query) and `contour:select` (result).
 * Attributes: `placeholder`, `value`, `results`, `empty`, `loading`, `error`,
 * `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourGeocoder extends ContourBase {
    static get observed() { return ["placeholder", "value", "results", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { placeholder: { attribute: "placeholder" }, value: { attribute: "value" }, results: { attribute: "results" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-geocoder");
      wireStates(this);
      loadRemote(this, ["results"]);
      if (renderStates(this, "geocoder")) return;
      // Input. It carries `c-input` as well as the block's own class: the
      // system's control contract (focus ring, hover, `:user-invalid`, the
      // `--target-control` height) is what a text field is supposed to look
      // like, and re-implementing a subset of it in the block's CSS is how the
      // two drifted apart (F-CSS18, F-GEO1).
      let inp = this.querySelector(".c-geocoder__input");
      if (!inp) {
        inp = document.createElement("input");
        inp.type = "search";
        inp.className = "c-input c-geocoder__input";
        if (!inp.hasAttribute("aria-label")) inp.setAttribute("aria-label", this.getAttribute("placeholder") || "Search location");
        // Combobox contract: the input owns the list, announces which option is
        // active, and the list is only "expanded" while it holds results.
        inp.setAttribute("role", "combobox");
        inp.setAttribute("aria-autocomplete", "list");
        inp.setAttribute("aria-expanded", "false");
        this.appendChild(inp);
      }
      const ph = this.getAttribute("placeholder");
      if (ph) inp.setAttribute("placeholder", ph);
      const val = this.getAttribute("value");
      if (val !== null && inp.value !== val) inp.value = val;
      // Results
      Array.from(this.querySelectorAll(".c-geocoder__result")).forEach((n) => n.remove());
      Array.from(this.querySelectorAll(".c-geocoder__list")).forEach((n) => n.remove());
      let results = [];
      const rAttr = this.getAttribute("results");
      if (rAttr) { try { results = JSON.parse(rAttr); } catch (e) { results = []; } }
      const remote = remoteData(this, "results");
      // R24-133: remoteData returns a string (the raw src response). Parse it
      // as JSON so fetched results render (mirror ContourSteps pattern).
      if (typeof remote === "string") {
        try { const parsed = JSON.parse(remote); if (Array.isArray(parsed)) results = parsed; } catch (e) {}
      } else if (Array.isArray(remote)) {
        results = remote;
      }
      if (Array.isArray(results) && results.length) {
        // A rebuilt list has no active option, whatever was active before.
        this._geocoderIndex = -1;
        // One list id per host, so `aria-controls` keeps pointing at the list
        // that actually exists after a re-render.
        if (!this._geocoderListId) this._geocoderListId = contourId("geocoder-list");
        const list = document.createElement("ul");
        list.className = "c-geocoder__list";
        list.id = this._geocoderListId;
        list.setAttribute("role", "listbox");
        results.forEach((r, idx) => {
          const li = document.createElement("li");
          li.className = "c-geocoder__result";
          li.id = this._geocoderListId + "-" + idx;
          li.setAttribute("role", "option");
          li.setAttribute("aria-selected", "false");
          li.setAttribute("tabindex", "-1");
          li.textContent = (typeof r === "object") ? (r.label || r.name || "") : String(r);
          if (typeof r === "object") {
            if (r.lat != null) li.dataset.lat = String(r.lat);
            if (r.lon != null) li.dataset.lon = String(r.lon);
          }
          list.appendChild(li);
        });
        this.appendChild(list);
        inp.setAttribute("aria-controls", this._geocoderListId);
        inp.setAttribute("aria-expanded", "true");
      } else {
        inp.removeAttribute("aria-controls");
        inp.setAttribute("aria-expanded", "false");
        inp.removeAttribute("aria-activedescendant");
        this._geocoderIndex = -1;
        if (!this.hasAttribute("loading") && !this.hasAttribute("error")) {
          // R24-132: suppress pre-query empty state — don't show "No results"
          // before the user has typed anything.
          const inp = this.querySelector(".c-geocoder__input");
          if (inp && inp.value) renderEmpty(this, "geocoder");
        }
      }
    }
    enhance() {
      if (this._wiredGeocoder) return;
      this._wiredGeocoder = true;
      const inp = this.querySelector(".c-geocoder__input");
      // The current option, by index into `.c-geocoder__result`. `render()`
      // rebuilds the list, so the index is re-derived from the DOM per event
      // rather than captured (rule 12).
      // `render()` rebuilds the list, so the active index is re-derived from the
      // DOM per event rather than captured (rule 12). It starts at -1 — "nothing
      // active" — and must be a number, because `undefined + 1` is NaN and a
      // NaN index silently selected nothing.
      if (typeof this._geocoderIndex !== "number") this._geocoderIndex = -1;
      const options = () => Array.from(this.querySelectorAll(".c-geocoder__result"));
      const active = () => {
        const opts = options();
        const i = this._geocoderIndex;
        return i >= 0 && i < opts.length ? opts[i] : null;
      };
      const setActive = (i) => {
        const opts = options();
        if (!opts.length) return;
        const next = Math.max(0, Math.min(opts.length - 1, Number.isFinite(i) ? i : 0));
        opts.forEach((o, n) => o.setAttribute("aria-selected", n === next ? "true" : "false"));
        this._geocoderIndex = next;
        if (inp) {
          if (next >= 0) inp.setAttribute("aria-activedescendant", opts[next].id);
          else inp.removeAttribute("aria-activedescendant");
        }
      };
      const clearActive = () => {
        this._geocoderIndex = -1;
        options().forEach((o) => o.setAttribute("aria-selected", "false"));
        if (inp) inp.removeAttribute("aria-activedescendant");
      };
      const select = (li) => {
        if (!li) return;
        // R24-132: emit numeric lat/lon, not strings.
        const result = { label: li.textContent.trim(), lat: li.dataset.lat ? Number(li.dataset.lat) : undefined, lon: li.dataset.lon ? Number(li.dataset.lon) : undefined };
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { result } }));
      };
      if (inp) {
        // R24-132: delegate input/keydown on host (rule 12). The input is
        // rebuilt on every render, so listeners on the input itself are lost.
        // Delegate on the host and look the input up inside the handler.
        this.addEventListener("input", (e) => {
          if (e.target !== inp) return;
          clearActive();
          if (this._geocoderTimer) clearTimeout(this._geocoderTimer);
          this._geocoderTimer = setTimeout(() => {
            this._geocoderTimer = null;
            if (!this.isConnected) return;
            this.dispatchEvent(new CustomEvent("contour:search", { bubbles: true, composed: true, detail: { query: inp.value } }));
          }, 200);
        });
        this.addEventListener("keydown", (e) => {
          if (e.target !== inp) return;
          const opts = options();
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            if (!opts.length) return;
            e.preventDefault();
            const cur = this._geocoderIndex < 0 ? (e.key === "ArrowDown" ? -1 : opts.length) : this._geocoderIndex;
            setActive(cur + (e.key === "ArrowDown" ? 1 : -1));
            return;
          }
          if (e.key === "Enter") {
            e.preventDefault();
            // R24-132: Enter commits the label + closes the list.
            const li = active();
            if (li) {
              select(li);
              inp.setAttribute("aria-expanded", "false");
              inp.removeAttribute("aria-controls");
              clearActive();
            } else {
              this.dispatchEvent(new CustomEvent("contour:search", { bubbles: true, composed: true, detail: { query: inp.value } }));
            }
            return;
          }
          if (e.key === "Escape") {
            // R24-132: Escape hides the list (not ARIA-only).
            if (opts.length && inp.getAttribute("aria-expanded") === "true") {
              e.preventDefault();
              clearActive();
              inp.setAttribute("aria-expanded", "false");
              inp.removeAttribute("aria-controls");
              // Actually hide the list from the DOM.
              const list = this.querySelector(".c-geocoder__list");
              if (list) list.remove();
            }
          }
        });
      }
      this.addEventListener("click", (e) => {
        const li = e.target && e.target.closest ? e.target.closest(".c-geocoder__result") : null;
        if (!li || !this.contains(li)) return;
        select(li);
      });
      this.addEventListener("keydown", (e) => {
        const li = e.target && e.target.closest ? e.target.closest(".c-geocoder__result") : null;
        if (!li || !this.contains(li)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select(li);
        }
      });
    }
    disconnectedCallback() {
      // A pending debounce must not outlive its host (F-RO10).
      if (this._geocoderTimer) { clearTimeout(this._geocoderTimer); this._geocoderTimer = null; }
      super.disconnectedCallback();
    }
  }
  define("contour-geocoder", ContourGeocoder);
