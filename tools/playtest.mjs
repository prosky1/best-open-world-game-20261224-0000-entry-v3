// Headless playtest: drives the real game logic (state.js and friends)
// and asserts the headline counts, the mirror rule, deduction uniqueness,
// route planning, vehicles, the found-log, and a full win path.
// Run: node tools/playtest.mjs   (exit 1 on any failure)

import { COUNTS, GATES, LANDMARKS, ROUTES, VEHICLES, DISTRICTS } from "../game/src/world-data.js";
import { mirrorOf, stepHero, platesSatisfied } from "../game/src/mirror-rule.js";
import { deductionFor, satisfyingCount } from "../game/src/gate-deduction.js";
import { cheapestRoute } from "../game/src/route-costs.js";
import { buildFoundLog } from "../game/src/found-log.js";
import { newGame, move, choosePairing, rideVehicle, travelRoute, rest, twinOf, WIN_GATES } from "../game/src/state.js";

let pass = 0, fail = 0;
function check(name, cond, extra = "") {
  if (cond) { pass++; console.log(`PASS ${name}`); }
  else { fail++; console.log(`FAIL ${name} ${extra}`); }
}

// Headline counts are real data, not README claims.
check("9 districts", COUNTS.districts === 9 && DISTRICTS.length === 9);
check("36 landmarks", COUNTS.landmarks === 36 && LANDMARKS.length === 36);
check("48 gates", COUNTS.gates === 48 && GATES.length === 48);
check("72 routes", COUNTS.routes === 72 && ROUTES.length === 72);
check("24 deduction tasks", COUNTS.deductions === 24);
check("3 vehicles", COUNTS.vehicles === 3 && VEHICLES.length === 3);
check("60 found-log entries", buildFoundLog().length === 60);
check("gate plates unique", new Set(GATES.map((g) => `${g.west.col},${g.west.row}`)).size === 48);
check("every gate east plate is the reflection", GATES.every((g) => g.east.col === 9 - g.west.col && g.east.row === g.west.row));
check("routes have time+energy costs", ROUTES.every((r) => r.minutes > 0 && r.energy > 0));

// Mirror rule: west step moves twin east, rows always shared.
{
  const s = newGame();
  const twinBefore = twinOf(s);
  move(s, "west");
  const twinAfter = twinOf(s);
  check("step WEST -> twin steps EAST", twinAfter.col === twinBefore.col + 1 && twinAfter.row === twinBefore.row);
  move(s, "north");
  check("step NORTH -> twin steps NORTH (same row)", twinOf(s).row === s.hero.row);
  check("mirrorOf reflects column", mirrorOf({ col: 2, row: 5 }).col === 7);
  check("river blocks east edge", stepHero({ col: 9, row: 0 }, "east") === null);
}

// Gate 7 tutorial: two steps west, plates held, deduction appears.
{
  const s = newGame();
  move(s, "west");
  check("gate 7 not yet held one step away", !s.pendingDeduction && s.opened.size === 0);
  move(s, "west");
  const gate7 = GATES.find((g) => g.id === 7);
  check("both plates held at gate 7", platesSatisfied(gate7, s.hero));
  check("deduction puzzle presented", !!s.pendingDeduction && s.pendingDeduction.gateId === 7);
  const wrong = (s.pendingDeduction.answerIndex + 1) % 3;
  const energyBefore = s.energy;
  check("wrong pairing rejected + costs energy", choosePairing(s, wrong) === false && s.energy === energyBefore - 6 && !s.opened.has(7));
  check("correct pairing opens gate 7", choosePairing(s, s.pendingDeduction.answerIndex) === true && s.opened.has(7));
  check("inscription recorded in found-log", s.log.find((e) => e.id === "inscription-7").found);
}

// Every deduction puzzle has exactly one satisfying candidate.
{
  let ok = true;
  for (const g of GATES.filter((x) => x.deduction)) {
    if (satisfyingCount(deductionFor(g)) !== 1) ok = false;
  }
  check("all 24 deductions uniquely solvable from clue", ok);
}

// Plain (non-deduction) gate opens on plate contact alone.
{
  const s = newGame();
  const plain = GATES.find((g) => !g.deduction);
  s.hero = { col: plain.west.col, row: plain.west.row };
  move(s, "north"); move(s, "south"); // leave and return onto the plate
  check("plain gate opens when both plates held", s.opened.has(plain.id));
}

// Route planner: real Dijkstra path with summed costs.
{
  const route = cheapestRoute(0, 35);
  check("route headwaters->southmouth exists", !!route && route.path.length > 2);
  check("route costs positive", route.energy > 0 && route.minutes > 0);
  const s = newGame();
  const before = { ...s.hero };
  check("road travel moves hero + spends energy", travelRoute(s, 30) === true && (s.hero.col !== before.col || s.hero.row !== before.row) && s.energy < 100);
}

// Vehicles board at stations and land at their pair.
{
  const s = newGame();
  const glider = VEHICLES.find((v) => v.id === "glider");
  s.hero = { ...glider.from };
  check("glider ride lands at destination", rideVehicle(s) === true && s.hero.col === glider.to.col && s.hero.row === glider.to.row);
  const s2 = newGame();
  check("no vehicle away from station", rideVehicle(s2) === false);
}

// Found-log discovery by both bodies.
{
  const s = newGame();
  const east = LANDMARKS.find((l) => l.bank === "E" && l.row === 8);
  s.hero = { col: 9 - east.col, row: east.row }; // twin stands on it
  move(s, "north"); move(s, "south");
  check("twin discovers east-bank landmark", s.log.find((e) => e.id === `landmark-${east.id}`).found);
}

// Rest + exhaustion + win path: open WIN_GATES gates by walking plates.
{
  const s = newGame();
  s.energy = 1;
  move(s, "west");
  check("exhaustion at zero energy", s.exhausted === true);
  check("camp restores half energy, next day", rest(s) === true && s.energy === 50 && s.day === 2);

  const w = newGame();
  w.energy = 100000; // playtest stamina: verify win logic, not tuning
  let guard = 0;
  while (!w.won && guard++ < 60) {
    const gate = GATES.find((g) => !w.opened.has(g.id));
    // Walk hero onto the gate's west plate step by step.
    let steps = 0;
    while ((w.hero.col !== gate.west.col || w.hero.row !== gate.west.row) && steps++ < 60) {
      if (w.hero.col < gate.west.col) move(w, "east");
      else if (w.hero.col > gate.west.col) move(w, "west");
      else if (w.hero.row < gate.west.row) move(w, "south");
      else move(w, "north");
      if (w.pendingDeduction) choosePairing(w, w.pendingDeduction.answerIndex);
    }
    if (w.pendingDeduction) choosePairing(w, w.pendingDeduction.answerIndex);
  }
  check(`win after ${WIN_GATES} gates`, w.won === true && w.opened.size >= WIN_GATES, `opened=${w.opened.size}`);
}

console.log(`\nPLAYTEST ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
