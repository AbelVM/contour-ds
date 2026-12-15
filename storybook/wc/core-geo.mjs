  // Haversine distance in meters between two lat/lon points.
  /** Return the great-circle distance between two latitude/longitude points. */
  export function haversine(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => d * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  // Bearing in degrees (clockwise from north) from point 1 to point 2.
  /** Return the initial bearing from one latitude/longitude point to another. */
  export function bearing(lat1, lon1, lat2, lon2) {
    const toRad = (d) => d * Math.PI / 180;
    const toDeg = (r) => r * 180 / Math.PI;
    const dLon = toRad(lon2 - lon1);
    const y = Math.sin(dLon) * Math.cos(toRad(lat2));
    const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) - Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }
  // Mercator resolution (meters per pixel) at a given latitude and zoom.
  /** The latitude Web Mercator can represent; beyond it the projection diverges. */
  export const MERCATOR_MAX_LAT = 85.05112878;

  /** Clamp a latitude into the Mercator domain; NaN when the input is not a number. */
  export function clampLat(lat) {
    const v = Number(lat);
    if (!Number.isFinite(v)) return NaN;
    return Math.max(-MERCATOR_MAX_LAT, Math.min(MERCATOR_MAX_LAT, v));
  }

  /** Wrap a longitude into [-180, 180). NaN when the input is not a number. */
  export function normaliseLng(lng) {
    const v = Number(lng);
    if (!Number.isFinite(v)) return NaN;
    return ((((v + 180) % 360) + 360) % 360) - 180;
  }

  /**
   * Normalise a west/south/east/north box. A box that crosses the antimeridian
   * arrives as `west > east` (MapLibre reports 170 → -170 that way), which makes
   * `east - west` negative and hides the crossing. The returned box is unwrapped
   * — `east` continues past 180 — and says so, so a span is always positive and
   * a consumer that needs the engine's own numbers can subtract 360 from `east`
   * when `crossesAntimeridian` is true.
   */
  export function unwrapBounds(bounds) {
    const b = bounds || {};
    const west = normaliseLng(b.west);
    const eastRaw = normaliseLng(b.east);
    const crossesAntimeridian = Number.isFinite(west) && Number.isFinite(eastRaw) && west > eastRaw;
    return {
      west,
      south: clampLat(b.south),
      east: crossesAntimeridian ? eastRaw + 360 : eastRaw,
      north: clampLat(b.north),
      crossesAntimeridian,
    };
  }

  /** Return meters per pixel for Web Mercator at a latitude and zoom level. */
  export function mercatorResolution(lat, zoom) {
    // Beyond ±85.05112878° the projection is undefined and cos() collapses
    // toward zero (resolution 6e-17 at the pole instead of a finite number).
    const phi = clampLat(lat);
    if (!Number.isFinite(phi)) return NaN;
    return 156543.03392 * Math.cos(phi * Math.PI / 180) / Math.pow(2, zoom);
  }
