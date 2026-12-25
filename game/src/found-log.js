// The found-log: 60 entries to discover across the valley —
// 36 landmarks (found when either body, hero or twin, comes near) and
// 24 plate inscriptions (recorded when a deduction gate is solved).
// The log is the game's memory: every discovery is written down with the
// district it belongs to, so exploration visibly accumulates.

import { DISTRICTS, GATES, LANDMARKS } from "./world-data.js";
import { deductionFor, candidateLabel } from "./gate-deduction.js";

export function buildFoundLog() {
  const entries = [];
  for (const l of LANDMARKS) {
    entries.push({
      id: `landmark-${l.id}`,
      kind: "landmark",
      title: l.name,
      district: DISTRICTS[l.district].name,
      bank: l.bank === "W" ? "west bank" : "east bank (seen by your twin)",
      detail: `${l.kind} in ${DISTRICTS[l.district].name}. ${DISTRICTS[l.district].blurb}`,
      found: false,
    });
  }
  for (const g of GATES) {
    if (!g.deduction) continue;
    const puzzle = deductionFor(g);
    entries.push({
      id: `inscription-${g.id}`,
      kind: "inscription",
      title: `Gate ${g.id} inscription — ${g.name}`,
      district: DISTRICTS[g.district].name,
      bank: "twin plates",
      detail: `“${puzzle.clue}” True pair: ${candidateLabel(puzzle.candidates[puzzle.answerIndex])}.`,
      found: false,
    });
  }
  return entries; // 36 + 24 = 60
}

export function foundCount(log) {
  return log.filter((e) => e.found).length;
}

// Mark nearby landmarks found. The hero discovers west-bank landmarks by
// standing within one tile; the twin does the same on the east bank, so
// walking one cliff explores both. Returns newly found entries.
export function discoverNear(log, hero, twin) {
  const newly = [];
  for (const l of LANDMARKS) {
    const body = l.bank === "W" ? hero : twin;
    const near = Math.abs(l.col - body.col) + Math.abs(l.row - body.row) <= 1;
    if (!near) continue;
    const entry = log.find((e) => e.id === `landmark-${l.id}`);
    if (entry && !entry.found) {
      entry.found = true;
      newly.push(entry);
    }
  }
  return newly;
}

export function recordInscription(log, gateId) {
  const entry = log.find((e) => e.id === `inscription-${gateId}`);
  if (entry && !entry.found) {
    entry.found = true;
    return entry;
  }
  return null;
}
