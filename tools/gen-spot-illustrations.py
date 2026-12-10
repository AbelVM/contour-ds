#!/usr/bin/env python3
"""Spot illustrations for c-empty variants (R37-044).

Generated, never drawn (AGENTS.md rule 5): each variant is iso-lines of a
real field extracted with contour-gen.py's marching squares and its
level-nudge pass, which guarantees zero crossings. Static SVGs ship in
src/svg/spot-*.svg and are referenced from .c-empty__illustration; the
runtime form follows R37-025 (isoline-field) when that component lands.

Usage: python3 tools/gen-spot-illustrations.py
"""
import importlib.util
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
spec = importlib.util.spec_from_file_location("contour_gen", os.path.join(HERE, "contour-gen.py"))
cg = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cg)

import numpy as np  # noqa: E402

SIZE = 240
GRID = 120

# variant -> (field builder, seed, levels)
VARIANTS = {
    "spot-empty": (cg.summit_field, 3, 7),        # nested loops: nothing here yet
    "spot-no-results": (cg.terrain_field, 11, 9),  # wandering lines, no summit
    "spot-error": (cg.summit_field, 17, 7),       # broken summit (saddle field)
    "spot-offline": (cg.terrain_field, 23, 9),    # flat, sparse field
    "spot-complete": (cg.summit_field, 29, 9),    # full nested summit
}


def build_variant(name, builder, seed, levels):
    field = builder(GRID, GRID, seed=seed) if name not in ("spot-empty", "spot-complete") else builder(GRID, GRID, seed=seed)
    lo, hi = float(field.min()), float(field.max())
    scale = SIZE / GRID
    paths = []
    for index in range(levels):
        level = lo + (hi - lo) * (index + 1) / (levels + 1)
        level, polys = cg.level_without_crossings(field, level, GRID)
        for poly in polys:
            if len(poly) < 6:
                continue
            smoothed = cg.chaikin(cg.decimate(poly, 3.5), iterations=1)
            scaled = [(x * scale, y * scale) for x, y in smoothed]
            d = cg.to_path(scaled)
            if d:
                paths.append(d)
    paths = paths[:14]
    body = "".join(f'<path d="{d}"/>' for d in paths)
    svg = (
        f"<svg xmlns='http://www.w3.org/2000/svg' width='{SIZE}' height='{SIZE}' "
        f"viewBox='0 0 {SIZE} {SIZE}' role='img' aria-label='{name}'>"
        f"<g fill='none' stroke='currentColor' stroke-width='1.5' "
        f"stroke-linejoin='round' stroke-linecap='round'>{body}</g></svg>"
    )
    out = os.path.join(ROOT, "src", "svg", f"{name}.svg")
    with open(out, "w", encoding="utf-8") as handle:
        handle.write(svg)
    return len(paths)


def main():
    for name, (builder, seed, levels) in VARIANTS.items():
        n = build_variant(name, builder, seed, levels)
        print(f"{name}: {n} paths -> src/svg/{name}.svg")


if __name__ == "__main__":
    main()
