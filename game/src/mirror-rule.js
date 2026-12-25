// The signature physics of MIRRORSTEP: the river is a mirror.
// Every step the hero takes on the west cliff, the red twin takes the
// reflected step on the east cliff at the same instant:
//   hero steps WEST  -> twin steps EAST   (away from the river, mirrored)
//   hero steps EAST  -> twin steps WEST   (toward the river, mirrored)
//   hero steps NORTH -> twin steps NORTH  (along the valley, same row)
//   hero steps SOUTH -> twin steps SOUTH
// So the twin's column is always the reflection of the hero's column and
// the row is always shared. A mirror gate opens only when both bodies
// stand on its twin plates together — you plan two positions with one pair
// of feet.

import { COLS, ROWS } from "./world-data.js";

export const DIRS = {
  west: { dc: -1, dr: 0, label: "WEST", mirrorLabel: "EAST" },
  east: { dc: 1, dr: 0, label: "EAST", mirrorLabel: "WEST" },
  north: { dc: 0, dr: -1, label: "NORTH", mirrorLabel: "NORTH" },
  south: { dc: 0, dr: 1, label: "SOUTH", mirrorLabel: "SOUTH" },
};

export function mirrorOf(hero) {
  return { col: COLS - 1 - hero.col, row: hero.row };
}

export function inBounds(pos) {
  return pos.col >= 0 && pos.col < COLS && pos.row >= 0 && pos.row < ROWS;
}

// One hero step. Returns the new hero position, or null if the cliff edge
// (or the river) blocks the step. The twin needs no separate move call:
// its position is always mirrorOf(hero), which is exactly the opposite
// step on the far bank.
export function stepHero(hero, dirName) {
  const d = DIRS[dirName];
  if (!d) return null;
  const next = { col: hero.col + d.dc, row: hero.row + d.dr };
  return inBounds(next) ? next : null;
}

export function describeStep(dirName) {
  const d = DIRS[dirName];
  return `STEP ${d.label} — your mirror steps ${d.mirrorLabel}`;
}

// A gate's plates are satisfied when the hero is on the west plate and
// (therefore) the twin is on the east plate. Both are checked explicitly
// so the rule stays honest if the reflection ever changes.
export function platesSatisfied(gate, hero) {
  const twin = mirrorOf(hero);
  return (
    hero.col === gate.west.col &&
    hero.row === gate.west.row &&
    twin.col === gate.east.col &&
    twin.row === gate.east.row
  );
}

// How many steps (Manhattan) until hero and twin can stand on a gate's
// plates together. Because the twin is locked to the reflection, this is
// just the hero's distance to the west plate — the planning puzzle is
// choosing WHICH gate's plate to aim for while energy lasts.
export function stepsToGate(gate, hero) {
  return Math.abs(gate.west.col - hero.col) + Math.abs(gate.west.row - hero.row);
}

export function nearestGate(gates, hero, openedIds) {
  let best = null;
  for (const g of gates) {
    if (openedIds.has(g.id)) continue;
    const d = stepsToGate(g, hero);
    if (!best || d < best.dist) best = { gate: g, dist: d };
  }
  return best;
}
