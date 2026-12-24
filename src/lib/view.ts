import type { P3 } from "./model";

/** The two pictures in public/brain/, made by scripts/brain/render.py with these same numbers, so a point in millimeters lands where it belongs. */
export const VIEW = {
  side: { src: "/brain/side.webp", small: "/brain/side-small.webp", px: [1274, 1040], mm: [196, 160], m: [[-0.4078, 0.9131, 0], [-0.0912, -0.0407, 0.995], [0.9085, 0.4057, 0.0998]] },
  top: { src: "/brain/top.webp", small: undefined, px: [800, 980], mm: [160, 196], m: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
} as const;
export type ViewName = keyof typeof VIEW;

/** Across and down as shares of the picture, and how near the viewer in millimeters (0 is the middle of the brain). */
export function place(view: ViewName, [x, y, z]: P3): { x: number; y: number; near: number } {
  const { m, mm } = VIEW[view], q = [x, y + 17, z - 9], to = (r: readonly number[]) => r[0] * q[0] + r[1] * q[1] + r[2] * q[2];
  return { x: 0.5 + to(m[0]) / mm[0], y: 0.5 - to(m[1]) / mm[1], near: to(m[2]) };
}
