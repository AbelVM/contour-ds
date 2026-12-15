// Barrel: the map family split into per-concern fragments (map-controls,
// map-layers, map-area, map-shell, map-legend over map-shared helpers).
// Importing this registers every map element; import a fragment directly
// to register only its concern.
import "./map-controls.mjs";
import "./map-layers.mjs";
import "./map-area.mjs";
import "./map-shell.mjs";
import "./map-legend.mjs";
