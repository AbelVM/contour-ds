import { define, simple } from './core.mjs';
  // ---- Registration: class-only wrappers run last ------------------
  // define() skips an already-claimed name, so these must run after the
  // complex components above. Explicit defines keep them visible to tooling.
  define("contour-box", simple(["c-box"]));
  define("contour-cluster", simple(["c-cluster"]));
  define("contour-container", simple(["c-container"]));
  define("contour-row", simple(["c-row"]));
  define("contour-scrim", simple(["c-scrim"]));
  define("contour-stack", simple(["c-stack"]));

