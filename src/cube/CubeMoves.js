import { MOVE_AXIS, MOVE_BASE_THETA, moveLayerPred } from "./CubeConstants.js";

export function turnsFor(move) {
  if (move.includes("2")) return 2;
  if (move.includes("'")) return 3;
  return 1;
}

export function rotPoint(axis, theta, p) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const [x, y, z] = p;
  if (axis === "X") return [x, y * c - z * s, y * s + z * c];
  if (axis === "Y") return [x * c + z * s, y, -x * s + z * c];
  if (axis === "Z") return [x * c - y * s, x * s + y * c, z];
  return [x, y, z];
}

export function axisQuat(axis, theta) {
  const h = theta / 2;
  const s = Math.sin(h);
  const c = Math.cos(h);
  if (axis === "X") return [s, 0, 0, c];
  if (axis === "Y") return [0, s, 0, c];
  if (axis === "Z") return [0, 0, s, c];
  return [0, 0, 0, 1];
}

export function qmul(a, b) {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

export function affectedByMove(move, pos) {
  return moveLayerPred(move[0] === move[0].toUpperCase() ? move : move, pos);
}

export function moveInfo(move) {
  const face = move[0].toUpperCase();
  const axis = MOVE_AXIS[face];
  const base = MOVE_BASE_THETA[face];
  const turns = turnsFor(move);
  const total = base * turns;
  return { face, axis, base, turns, total, pred: (pos) => moveLayerPred(move, pos) };
}