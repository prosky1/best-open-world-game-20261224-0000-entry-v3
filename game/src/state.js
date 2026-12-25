// Game state and every action the player can take. Pure logic, no DOM:
// the playtest drives this same code headlessly.
// Win: open 12 of the 48 mirror gates — the valley road home unlocks.
// Lose a day: energy hits zero, you camp where you stand and wake with
// half energy; opened gates and the found-log are kept.

import { GATES, LANDMARKS, VEHICLES, districtAt } from "./world-data.js";
import { mirrorOf, stepHero, platesSatisfied, nearestGate, describeStep } from "./mirror-rule.js";
import { deductionFor, checkCandidate } from "./gate-deduction.js";
import { cheapestRoute, nearestWestLandmark } from "./route-costs.js";
import { buildFoundLog, discoverNear, recordInscription, foundCount } from "./found-log.js";

export const WIN_GATES = 12;
export const MAX_ENERGY = 100;

export function newGame() {
  const state = {
    hero: { col: 6, row: 8 }, // Sunspill Plaza, mid-valley
    energy: MAX_ENERGY,
    steps: 0,
    minutes: 0,
    day: 1,
    opened: new Set(),
    log: buildFoundLog(),
    message: "STEP WEST — your mirror steps EAST. Open Gate 7.",
    lastStep: null,
    pendingDeduction: null, // puzzle while standing on a sealed plate
    won: false,
    exhausted: false,
  };
  discoverNear(state.log, state.hero, mirrorOf(state.hero));
  return state;
}

export function twinOf(state) {
  return mirrorOf(state.hero);
}

export function currentDistrict(state) {
  return districtAt(state.hero.row);
}

export function targetGate(state) {
  // Gate 7 is the named first objective; afterwards the nearest shut gate.
  const seven = GATES.find((g) => g.id === 7);
  if (!state.opened.has(7)) return { gate: seven, dist: Math.abs(seven.west.col - state.hero.col) + Math.abs(seven.west.row - state.hero.row) };
  return nearestGate(GATES, state.hero, state.opened);
}

function spend(state, energy, minutes) {
  state.energy -= energy;
  state.minutes += minutes;
  if (state.energy <= 0) {
    state.energy = 0;
    state.exhausted = true;
    state.message = "Exhausted. Press R to camp and wake with half energy.";
  }
}

function afterArrive(state) {
  const newly = discoverNear(state.log, state.hero, twinOf(state));
  if (newly.length) {
    state.message = `Found-log +${newly.length}: ${newly.map((e) => e.title).join(", ")} (${foundCount(state.log)}/60)`;
  }
  // Standing on a gate plate?
  state.pendingDeduction = null;
  for (const gate of GATES) {
    if (state.opened.has(gate.id)) continue;
    if (!platesSatisfied(gate, state.hero)) continue;
    if (gate.deduction) {
      state.pendingDeduction = deductionFor(gate);
      state.message = `Gate ${gate.id} ${gate.name}: both plates held! Read the engraving — choose the true pair (1-3).`;
    } else {
      openGate(state, gate);
    }
    break;
  }
}

function openGate(state, gate) {
  state.opened.add(gate.id);
  state.pendingDeduction = null;
  if (gate.deduction) recordInscription(state.log, gate.id);
  state.energy = Math.min(MAX_ENERGY, state.energy + 8);
  state.message = `Gate ${gate.id} ${gate.name} OPEN — twin plates held together. ${state.opened.size}/${WIN_GATES} toward the road home.`;
  if (state.opened.size >= WIN_GATES && !state.won) {
    state.won = true;
    state.message = `THE ROAD HOME IS OPEN — ${state.opened.size} mirror gates held by two bodies, one will. You win in ${state.steps} steps, day ${state.day}.`;
  }
}

export function move(state, dirName) {
  if (state.won) return false;
  if (state.exhausted) { state.message = "Exhausted. Press R to camp."; return false; }
  const next = stepHero(state.hero, dirName);
  if (!next) {
    state.message = dirName === "east" ? "The river. Your twin cannot cross for you — find a gate bridge." : "Cliff edge. The valley wall says no.";
    return false;
  }
  state.hero = next;
  state.steps += 1;
  state.lastStep = dirName;
  spend(state, 1, 2);
  if (!state.exhausted) state.message = describeStep(dirName) + ".";
  afterArrive(state);
  return true;
}

export function choosePairing(state, index) {
  const puzzle = state.pendingDeduction;
  if (!puzzle) return false;
  const gate = GATES.find((g) => g.id === puzzle.gateId);
  if (checkCandidate(puzzle, index)) {
    openGate(state, gate);
    return true;
  }
  spend(state, 6, 10);
  state.message = `Wrong pairing — the plates shudder and stay shut (−6 energy). Re-read the engraving: ${puzzle.clue}`;
  return false;
}

export function vehicleHere(state) {
  return VEHICLES.find((v) => v.from.col === state.hero.col && v.from.row === state.hero.row) || null;
}

export function rideVehicle(state) {
  const v = vehicleHere(state);
  if (!v || state.exhausted || state.won) return false;
  if (state.energy < v.energy) { state.message = `Too tired for the ${v.name} (${v.energy} energy). Rest at a landmark (R).`; return false; }
  state.hero = { ...v.to };
  spend(state, v.energy, v.minutes);
  state.message = `${v.name}: ${v.blurb} (−${v.energy} energy, ${v.minutes} min)`;
  afterArrive(state);
  return true;
}

// Road travel: from the nearest west landmark to a chosen landmark along
// the cheapest of the 72 routes. East-bank destinations land the hero on
// the mirrored west tile — the twin does the visiting.
export function travelRoute(state, landmarkId) {
  if (state.exhausted || state.won) return false;
  const start = nearestWestLandmark(state.hero).landmark;
  const route = cheapestRoute(start.id, landmarkId);
  if (!route) { state.message = "No route reaches there."; return false; }
  if (state.energy < route.energy) {
    state.message = `Route needs ${route.energy} energy, you have ${state.energy}. Rest first (R at a landmark).`;
    return false;
  }
  const dest = LANDMARKS[landmarkId];
  state.hero = dest.bank === "W"
    ? { col: dest.col, row: dest.row }
    : { col: 9 - dest.col, row: dest.row };
  spend(state, route.energy, route.minutes);
  state.message = `Road: ${route.path.map((id) => LANDMARKS[id].name).join(" → ")} · ${route.minutes} min · −${route.energy} energy.`;
  afterArrive(state);
  return true;
}

export function rest(state) {
  const near = LANDMARKS.some(
    (l) => l.bank === "W" && Math.abs(l.col - state.hero.col) + Math.abs(l.row - state.hero.row) <= 1
  );
  if (state.exhausted) {
    state.day += 1;
    state.energy = 50;
    state.exhausted = false;
    state.minutes += 480;
    state.message = `Day ${state.day}. You wake where you fell, gates still open: ${state.opened.size}/${WIN_GATES}.`;
    return true;
  }
  if (!near) { state.message = "Rest needs a landmark within one step."; return false; }
  state.energy = Math.min(MAX_ENERGY, state.energy + 40);
  state.minutes += 60;
  state.message = `Rested an hour. Energy ${state.energy}/${MAX_ENERGY}.`;
  return true;
}
