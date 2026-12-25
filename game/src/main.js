// MIRRORSTEP boot: canvas, game loop, panel toggles, and the staged
// screenshot states (?shot=cover|gate|map|log) which render the game's
// own scene and HUD from real mid-game states — the same code a player
// sees, posed at the moment the mirror rule is clearest.

import { newGame, move, choosePairing, rideVehicle, travelRoute, rest } from "./state.js";
import { drawScene } from "./scene-render.js";
import {
  clickables, drawHud, drawTaskCard, drawMinimap,
  drawDeduction, drawMapOverlay, drawLogOverlay, drawWinBanner,
} from "./hud-panels.js";
import { attachInput } from "./input.js";
import { GATES, LANDMARKS } from "./world-data.js";
import { deductionFor } from "./gate-deduction.js";
import { recordInscription } from "./found-log.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");

let state = newGame();
let showMap = false;
let showLog = false;
let logOnLeft = false;

const game = {
  get state() { return state; },
  move(dir) { if (!showMap) move(state, dir); announce(); },
  choosePairing(i) { choosePairing(state, i); announce(); },
  rideVehicle() { rideVehicle(state); announce(); },
  travelRoute(id) { if (travelRoute(state, id)) showMap = false; announce(); },
  rest() { rest(state); announce(); },
  toggleMap() { showMap = !showMap; showLog = false; },
  toggleLog() { showLog = !showLog; showMap = false; logOnLeft = false; },
  closePanels() { showMap = false; showLog = false; },
  newGame() { state = newGame(); showMap = false; showLog = false; announce(); },
};

function announce() {
  status.textContent = state.message;
}

// Pose a believable mid-game state for screenshots: twelve gates already
// open (Gate 7 still shut), the found-log partly filled by both bodies.
function stageMidGame() {
  state = newGame();
  for (const id of [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13]) {
    state.opened.add(id);
    const gate = GATES.find((g) => g.id === id);
    if (gate.deduction) recordInscription(state.log, id);
  }
  for (const l of LANDMARKS) {
    if (l.row >= 4 && l.row <= 11) {
      const entry = state.log.find((e) => e.id === `landmark-${l.id}`);
      if (entry) entry.found = true;
    }
  }
  state.steps = 214;
  state.energy = 78;
  state.minutes = 640;
  state.hero = { col: 6, row: 8 };
  state.message = "STEP WEST — your mirror steps EAST. Open Gate 7.";
}

function applyShotMode() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return false;
  stageMidGame();
  if (shot === "gate") {
    // One step from the plates: both bodies about to hold Gate 7 together.
    state.hero = { col: 5, row: 8 };
    state.message = "One more step WEST and both plates are held — Gate 7 will read its engraving.";
  } else if (shot === "map") {
    showMap = true;
  } else if (shot === "log") {
    state.hero = { col: 4, row: 8 }; // standing on Gate 7's west plate
    state.pendingDeduction = deductionFor(GATES.find((g) => g.id === 7));
    state.message = "Gate 7 Sunspill Gate: both plates held! Read the engraving — choose the true pair (1-3).";
    showLog = true;
    logOnLeft = true;
  }
  announce();
  return true;
}

const staged = applyShotMode();
attachInput(canvas, game);
announce();

// Exposed for the headless playtest: drive the real game, read real state.
window.__mirrorstep = { game, get state() { return state; } };

function frame(now) {
  const t = staged ? 1400 : now;
  clickables.length = 0;
  drawScene(ctx, state, t);
  drawHud(ctx, state);
  drawMinimap(ctx, state);
  drawTaskCard(ctx, state);
  if (showLog && logOnLeft) {
    drawLogOverlay(ctx, state, 14);
    drawDeduction(ctx, state, 656, 300);
  } else {
    drawDeduction(ctx, state);
    if (showLog) drawLogOverlay(ctx, state);
  }
  if (showMap) drawMapOverlay(ctx, state);
  drawWinBanner(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
