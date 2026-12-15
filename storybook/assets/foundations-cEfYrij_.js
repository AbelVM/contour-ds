import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{a as t,o as n}from"./blocks-Caq4ZzIn.js";import{i as r,r as i}from"./react-8OPoRgPO.js";import{s as a}from"./chunk-242VQQM5-DOg8DW0-.js";function o(e){let n={code:`code`,h1:`h1`,h2:`h2`,li:`li`,p:`p`,strong:`strong`,ul:`ul`,...r(),...e.components};return(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(t,{title:`Contour/Foundations/Overview`}),`
`,(0,c.jsx)(n.h1,{id:`contour-design-system`,children:`Contour design system`}),`
`,(0,c.jsxs)(n.p,{children:[`Contour is a token-driven design system for spatial interfaces — routing
engines, pedestrian simulators and geospatial dashboards. This workshop is
the `,(0,c.jsx)(n.strong,{children:`web-component layer`}),` only: it is not a consumer deliverable and does
not replace the style guide (`,(0,c.jsx)(n.code,{children:`index.html`}),`), which is the documentation and
the test suite for the CSS system.`]}),`
`,(0,c.jsx)(n.h2,{id:`how-to-use-this-workshop`,children:`How to use this workshop`}),`
`,(0,c.jsxs)(n.ul,{children:[`
`,(0,c.jsxs)(n.li,{children:[(0,c.jsx)(n.strong,{children:`Toolbar globals`}),` drive every story at once: theme (light/dark),
density (default/compact/roomy), motion (normal/reduced), forced colors
and text direction (LTR/RTL). Set them once and compare a component
across axes without editing the story.`]}),`
`,(0,c.jsxs)(n.li,{children:[(0,c.jsx)(n.strong,{children:`Controls`}),` are derived from the shipped contract
(`,(0,c.jsx)(n.code,{children:`dist/contour.components.json`}),`): booleans get switches, numbers get
number inputs, JSON attributes stay text. Every control carries a
description.`]}),`
`,(0,c.jsxs)(n.li,{children:[(0,c.jsx)(n.strong,{children:`Plays`}),` assert behaviour, not existence: a focused story clicks,
types, scrubs or presses keys and checks the `,(0,c.jsx)(n.code,{children:`contour:*`}),` event and the
visible state. Catalogue stubs (Contour/Elements, Contour/Catalog,
Contour/Promoted) only prove upgrade + styling.`]}),`
`,(0,c.jsxs)(n.li,{children:[(0,c.jsx)(n.strong,{children:`StateMatrix`}),` stories gather a component's states (default, selected,
disabled, error, RTL, compact, roomy) into one frame so a reviewer
judges them together.`]}),`
`,(0,c.jsxs)(n.li,{children:[(0,c.jsx)(n.strong,{children:`A11y`}),` runs as an error gate on every focused story. The three
catalogue files are ledgered `,(0,c.jsx)(n.code,{children:`todo`}),` (SB-31 / SB-04a) because a generated
fixture spans an incomplete context; `,(0,c.jsx)(n.code,{children:`test: "off"`}),` is never allowed.`]}),`
`]}),`
`,(0,c.jsx)(n.h2,{id:`themes-and-density`,children:`Themes and density`}),`
`,(0,c.jsxs)(n.p,{children:[`Light and dark themes are `,(0,c.jsx)(n.code,{children:`light-dark()`}),` token pairs switched by
`,(0,c.jsx)(n.code,{children:`data-theme`}),` (plus `,(0,c.jsx)(n.code,{children:`color-scheme`}),`). The Format document
(`,(0,c.jsx)(n.code,{children:`dist/contour.tokens.json`}),`) publishes the light branch; the Resolver
document (`,(0,c.jsx)(n.code,{children:`dist/contour.themes.json`}),`) carries the dark branch for the
108 tokens that change. Density multiplies spacing/control tokens via
`,(0,c.jsx)(n.code,{children:`data-density`}),` — it is a token switch, not a zoom.`]}),`
`,(0,c.jsx)(n.h2,{id:`tokens`,children:`Tokens`}),`
`,(0,c.jsxs)(n.p,{children:[`283 published tokens in the DTCG documents (337 design tokens defined in `,(0,c.jsx)(n.code,{children:`src/css/tokens.css`}),`, including aliases and theme branches). Groups:
colour ramps (basalt, tidal, lumen, plasma, sol, clay), semantic colour,
type, space, radius, shadow, motion (`,(0,c.jsx)(n.code,{children:`dur`}),`/`,(0,c.jsx)(n.code,{children:`ease`}),`), chart palette,
brand, density and focus. See `,(0,c.jsx)(n.strong,{children:`Contour/Foundations/Tokens`}),` for the
live tables.`]}),`
`,(0,c.jsx)(n.h2,{id:`components`,children:`Components`}),`
`,(0,c.jsxs)(n.p,{children:[`278 blocks, 303 defined custom elements, 128 `,(0,c.jsx)(n.code,{children:`contour:*`}),` events and
38 blocks with dedicated a11y notes (`,(0,c.jsx)(n.code,{children:`dist/contour.a11y.json`}),`). Maturity
is per block: `,(0,c.jsx)(n.code,{children:`complete-widget`}),`, `,(0,c.jsx)(n.code,{children:`composition`}),`, `,(0,c.jsx)(n.code,{children:`primitive`}),`, `,(0,c.jsx)(n.code,{children:`scaffold`}),`.
278 components. See the Elements catalogue — every element has at
least a catalogue story, and interactive widgets have focused stories
with plays.`]}),`
`,(0,c.jsx)(n.h2,{id:`icons`,children:`Icons`}),`
`,(0,c.jsxs)(n.p,{children:[`One set: 60 Lucide glyphs (ISC) plus the contour brand mark, vendored
into `,(0,c.jsx)(n.code,{children:`src/svg/icons.svg`}),` and generated from `,(0,c.jsx)(n.code,{children:`tools/icons/manifest.json`}),`.
See `,(0,c.jsx)(n.strong,{children:`Contour/Foundations/Icon gallery`}),`. CTA tiers: icon-only only when
the glyph is unambiguous (with an `,(0,c.jsx)(n.code,{children:`aria-label`}),` and a 44px target);
icon+text for primary/destructive actions; text for low-emphasis values.`]})]})}function s(e={}){let{wrapper:t}={...r(),...e.components};return t?(0,c.jsx)(t,{...e,children:(0,c.jsx)(o,{...e})}):o(e)}var c;function l(){return(l=e((()=>{c=a(),i(),n()})))()}l();export{s as default};