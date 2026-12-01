export const FACE_COLORS = {
  U: "#ffffff",
  R: "#e53935",
  F: "#00a84f",
  D: "#ffff00",
  L: "#ff8f00",
  B: "#1565c0",
};

export const MOVE_BASE_THETA = {
  U: -Math.PI / 2,
  R: -Math.PI / 2,
  F: -Math.PI / 2,
  D: Math.PI / 2,
  L: Math.PI / 2,
  B: Math.PI / 2,
};

export const MOVE_AXIS = {
  U: "Y",
  D: "Y",
  R: "X",
  L: "X",
  F: "Z",
  B: "Z",
};

export function moveLayerPred(move, pos) {
  const f = move[0];
  if (f === "U") return pos[1] === 1;
  if (f === "D") return pos[1] === -1;
  if (f === "R") return pos[0] === 1;
  if (f === "L") return pos[0] === -1;
  if (f === "F") return pos[2] === 1;
  if (f === "B") return pos[2] === -1;
  return false;
}