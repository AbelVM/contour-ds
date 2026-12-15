import { decimateMinMax } from './svg.mjs';

export const STREAM_BUFFER_MAX = 600;
export const capBuffer = (arr, max = STREAM_BUFFER_MAX) => {
  if (!Array.isArray(arr) || arr.length <= max) return arr;
  // R32-12: a numeric series is reduced with extrema-preserving buckets, so a
  // short spike survives the 600-point cap instead of being stepped over by a
  // fixed stride. Non-numeric payloads (histogram bins) keep the stride.
  if (arr.every((v) => typeof v === "number" && Number.isFinite(v))) return decimateMinMax(arr, max);
  const step = Math.ceil(arr.length / max);
  const out = [];
  for (let i = 0; i < arr.length; i += step) out.push(arr[i]);
  const last = arr[arr.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
};
