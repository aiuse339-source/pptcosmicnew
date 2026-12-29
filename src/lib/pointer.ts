/** Shared pointer state (px + NDC), updated by the liquid cursor and read by shaders. */
export const pointer = {
  x: 0,
  y: 0,
  nx: 0,
  ny: 0,
  inside: 0,
  /** 0 = normal, 1 = hovering an interactive element */
  hot: 0,
};
