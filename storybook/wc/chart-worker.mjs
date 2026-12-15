// R37-074: worker-based chart data aggregation
// Threshold: total points across series > 20000 triggers worker aggregation
export const WORKER_AGGREGATION_THRESHOLD = 20000;
// Target bucket count for worker aggregation (peak-preserving min/max per bucket)
export const WORKER_BUCKET_COUNT = 1000;

/**
 * Peak-preserving binning for a numeric series.
 * Partitions the series into `bucketCount` buckets and preserves the min and max
 * value from each bucket (by index order), plus the endpoints.
 * Returns the decimated values array.
 *
 * @param {number[]} values - Finite numbers in plot order
 * @param {number} bucketCount - Target number of buckets (>= 2)
 * @returns {number[]} Decimated values preserving peaks/troughs
 */
export function binPeakPreserving(values, bucketCount) {
  if (!Array.isArray(values)) return [];
  const n = values.length;
  if (n <= bucketCount) return values.slice();
  if (bucketCount < 2) {
    const step = Math.ceil(n / Math.max(1, bucketCount));
    const out = [];
    for (let i = 0; i < n; i += step) out.push(values[i]);
    if (out[out.length - 1] !== values[n - 1]) out.push(values[n - 1]);
    return out;
  }
  // Reserve two endpoints; remaining budget split across buckets (2 points each: min + max)
  const buckets = Math.max(1, Math.floor((bucketCount - 2) / 2));
  const picked = new Set([0, n - 1]);
  for (let b = 0; b < buckets; b++) {
    const start = Math.floor((b * (n - 2)) / buckets) + 1;
    const end = Math.floor(((b + 1) * (n - 2)) / buckets) + 1; // exclusive
    if (end <= start) continue;
    let lo = start, hi = start;
    for (let i = start + 1; i < end; i++) {
      if (values[i] < values[lo]) lo = i;
      if (values[i] > values[hi]) hi = i;
    }
    picked.add(lo);
    picked.add(hi);
  }
  return [...picked].sort((a, b) => a - b).map((i) => values[i]);
}

/**
 * Compute a fingerprint for a dataset to detect material changes.
 * Hashes series attribute hashes and lengths.
 *
 * @param {Array} parsedSeries - Parsed series array
 * @returns {string} Fingerprint string
 */
export function datasetFingerprint(parsedSeries) {
  if (!Array.isArray(parsedSeries)) return "";
  return parsedSeries.map(s => {
    const vals = Array.isArray(s.values) ? s.values : [];
    const len = vals.length;
    // Simple hash of first, middle, last values + length
    let h = len;
    if (len > 0) {
      h += vals[0] * 31;
      h += vals[Math.floor(len / 2)] * 31 * 31;
      h += vals[len - 1] * 31 * 31 * 31;
    }
    return String(h);
  }).join("|");
}

// Inline worker source as template string (created lazily via Blob URL)
export const WORKER_SOURCE = `
self.onmessage = function(e) {
  const { series, bucketCount } = e.data;
  if (!Array.isArray(series)) return;
  const result = series.map(s => {
    const vals = Array.isArray(s.values) ? s.values : [];
    const finite = vals.filter(v => typeof v === 'number' && isFinite(v));
    if (finite.length <= bucketCount) return { values: finite, decimated: false };
    const decimated = binPeakPreserving(finite, bucketCount);
    return { values: decimated, decimated: true, originalLength: finite.length };
  });
  self.postMessage({ series: result });
};

function binPeakPreserving(values, bucketCount) {
  const n = values.length;
  if (n <= bucketCount) return values.slice();
  if (bucketCount < 2) {
    const step = Math.ceil(n / Math.max(1, bucketCount));
    const out = [];
    for (let i = 0; i < n; i += step) out.push(values[i]);
    if (out[out.length - 1] !== values[n - 1]) out.push(values[n - 1]);
    return out;
  }
  const buckets = Math.max(1, Math.floor((bucketCount - 2) / 2));
  const picked = new Set([0, n - 1]);
  for (let b = 0; b < buckets; b++) {
    const start = Math.floor((b * (n - 2)) / buckets) + 1;
    const end = Math.floor(((b + 1) * (n - 2)) / buckets) + 1;
    if (end <= start) continue;
    let lo = start, hi = start;
    for (let i = start + 1; i < end; i++) {
      if (values[i] < values[lo]) lo = i;
      if (values[i] > values[hi]) hi = i;
    }
    picked.add(lo);
    picked.add(hi);
  }
  return [...picked].sort((a, b) => a - b).map(i => values[i]);
}
`;
