// MIRRORSTEP world data: one river valley, two cliffs, nine districts.
// Every headline number in the game is generated here from structured data:
// 9 districts, 36 named landmarks, 48 mirror gates, 72 costed routes,
// 24 plate-deduction tasks, 3 vehicles, and a 60-entry found-log.
// The hero walks the west cliff on a 10 x 18 grid; the red mirror twin
// walks the east cliff, reflected across the river (see mirror-rule.js).

export const COLS = 10; // west-cliff columns, 0 = high rim, 9 = riverbank
export const ROWS = 18; // valley rows, 0 = north headwaters, 17 = south mouth

export const DISTRICTS = [
  { id: 0, name: "Headwater Steps", rows: [0, 1], hue: "#7fc8a9", blurb: "Springs stair down from the snow rim." },
  { id: 1, name: "Kitewind Shelf", rows: [2, 3], hue: "#f2c14e", blurb: "Gliders launch where the valley exhales." },
  { id: 2, name: "Amber Orchard", rows: [4, 5], hue: "#e8873a", blurb: "Terraced fruit trees, warm as stored sun." },
  { id: 3, name: "The Twin Falls", rows: [6, 7], hue: "#4aa3c7", blurb: "Two waterfalls argue across the river." },
  { id: 4, name: "Sunspill Basin", rows: [8, 9], hue: "#f6d743", blurb: "The valley widens and noon pools here." },
  { id: 5, name: "Cablecross Reach", rows: [10, 11], hue: "#c96f4a", blurb: "Old cable cars stitch cliff to cliff." },
  { id: 6, name: "Raftmarket Flats", rows: [12, 13], hue: "#5dbb8a", blurb: "Rafts, stalls, and river gossip." },
  { id: 7, name: "Echo Amphitheatre", rows: [14, 15], hue: "#9b7ec8", blurb: "A shout returns wearing your voice." },
  { id: 8, name: "Southmouth Gate", rows: [16, 17], hue: "#e05d5d", blurb: "The river leaves; the road home begins." },
];

// 36 landmarks: four per district, two on each bank. kind drives the icon
// drawn on the cliff; col is distance from the river on that bank.
const LANDMARK_SEEDS = [
  ["First Spring", "spring", "W", 7, 0], ["Snowrim Cairn", "cairn", "W", 1, 1],
  ["Mirrorpool", "pool", "E", 8, 0], ["Dawn Watchtower", "tower", "E", 2, 1],
  ["Kite Launch", "glider", "W", 1, 2], ["Windbells", "bells", "W", 5, 3],
  ["Red Kite Roost", "roost", "E", 3, 2], ["Gust Arch", "arch", "E", 7, 3],
  ["Amber Terraces", "orchard", "W", 4, 4], ["Cider Press", "press", "W", 8, 5],
  ["Beehive Wall", "hives", "E", 5, 4], ["Orchard Shrine", "shrine", "E", 2, 5],
  ["Westfall", "falls", "W", 8, 6], ["Spray Garden", "garden", "W", 6, 7],
  ["Eastfall", "falls", "E", 8, 7], ["Rainbow Ledge", "ledge", "E", 4, 6],
  ["Sunspill Plaza", "plaza", "W", 6, 8], ["Noon Obelisk", "obelisk", "W", 3, 9],
  ["Gate Seven Arch", "arch", "E", 6, 8], ["Reflector Stones", "stones", "E", 5, 9],
  ["Cable Station West", "cable", "W", 2, 10], ["Ferryman's Hut", "hut", "W", 8, 11],
  ["Cable Station East", "cable", "E", 2, 10], ["Pulley Yard", "yard", "E", 6, 11],
  ["Raftmarket", "market", "W", 8, 12], ["Net Lofts", "lofts", "W", 5, 13],
  ["Fishsmoke Row", "smoke", "E", 8, 13], ["Toll Bridge Foot", "bridge", "E", 9, 12],
  ["Echo Bowl", "bowl", "W", 4, 14], ["Whisper Steps", "steps", "W", 7, 15],
  ["Answering Wall", "wall", "E", 3, 14], ["Choir Pines", "pines", "E", 6, 15],
  ["Southmouth Beacon", "beacon", "W", 6, 16], ["Homeward Milestone", "stone", "W", 8, 17],
  ["Last Ferry", "ferry", "E", 9, 17], ["Gate of Leaving", "gate", "E", 4, 16],
];

export const LANDMARKS = LANDMARK_SEEDS.map(([name, kind, bank, col, row], i) => ({
  id: i,
  name,
  kind,
  bank, // "W" hero bank, "E" mirror bank
  col,
  row,
  district: DISTRICTS.findIndex((d) => row >= d.rows[0] && row <= d.rows[1]),
}));

// 48 mirror gates. Each gate is a pair of plates: the hero stands on the
// west plate, the mirror twin must stand on the east plate at the same
// moment. Because the twin is a reflection, a gate is only openable from
// the one hero tile whose reflection lands on the east plate — planning a
// route means planning two positions at once. 24 gates also carry a
// plate-deduction task (gate-deduction.js): read the engraving, pick the
// true pairing from three candidates.
const GATE_NAMES = [
  "Springgate", "Cairngate", "Poolgate", "Towngate", "Kitegate", "Bellgate",
  "Sunspill Gate", "Gustgate", "Ambergate", "Pressgate", "Hivegate", "Shrinegate",
  "Fallgate", "Spraygate", "Rainbowgate", "Ledgegate", "Plazagate", "Noongate",
  "Roostgate", "Reflectorgate", "Cablegate", "Ferrygate", "Pulleygate",
  "Hutgate", "Marketgate", "Loftgate", "Smokegate", "Tollgate", "Echogate",
  "Whispergate", "Answergate", "Choirgate", "Beacongate", "Milestonegate",
  "Ferrygate South", "Leavinggate", "Rimgate", "Bankgate", "Highgate",
  "Lowgate", "Northgate", "Midgate", "Crossgate", "Twogate", "Pairgate",
  "Stepback Gate", "Farbank Gate", "Home Gate",
];

function gatePlate(i) {
  // Deterministic spread over the whole grid, no two gates share a plate.
  // Offsets place Gate 7's plate at (4, 8) in Sunspill Basin, two steps
  // west of the start — the first objective teaches the mirror rule.
  const col = (i * 7 + 2) % COLS;
  const row = (i * 11 + 14) % ROWS;
  return { col, row };
}

export const GATES = GATE_NAMES.map((name, i) => {
  const plate = gatePlate(i);
  return {
    id: i + 1,
    name,
    west: plate, // hero plate (west cliff grid)
    // East plate is the reflection of the west plate: the only tile the
    // mirror twin can occupy while the hero stands on the west plate.
    east: { col: COLS - 1 - plate.col, row: plate.row },
    deduction: i % 2 === 0, // 24 of the 48 gates carry a deduction task
    district: DISTRICTS.findIndex((d) => plate.row >= d.rows[0] && plate.row <= d.rows[1]),
  };
});

// 72 costed routes between the 36 landmarks. Each route has a time cost
// (minutes) and an energy cost; the route planner (route-costs.js) runs
// Dijkstra over this graph so route choice is a real decision.
function buildRoutes() {
  const routes = [];
  const seen = new Set();
  const add = (a, b) => {
    if (a === b) return;
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (seen.has(key)) return;
    seen.add(key);
    const A = LANDMARKS[a];
    const B = LANDMARKS[b];
    const dist = Math.abs(A.col - B.col) + Math.abs(A.row - B.row) * 2 + (A.bank !== B.bank ? 6 : 0);
    routes.push({
      id: routes.length,
      from: a,
      to: b,
      minutes: 3 + dist * 2,
      energy: 1 + Math.round(dist * 0.6),
      crossing: A.bank !== B.bank,
    });
  };
  // Ring through every landmark in valley order, then cross-river links,
  // then same-bank shortcuts, until exactly 72 routes exist.
  for (let i = 0; i < LANDMARKS.length - 1; i++) add(i, i + 1);
  for (let d = 0; d < 9; d++) {
    add(d * 4, d * 4 + 2);
    add(d * 4 + 1, d * 4 + 3);
  }
  for (let i = 0; routes.length < 72 && i < LANDMARKS.length; i++) {
    add(i, (i + 4) % LANDMARKS.length);
    if (routes.length < 72) add(i, (i + 8) % LANDMARKS.length);
  }
  return routes.slice(0, 72);
}

export const ROUTES = buildRoutes();

// 3 vehicles, each boarded at a station landmark and ridden to its pair.
export const VEHICLES = [
  {
    id: "glider", name: "Kite Glider", icon: "🪁",
    from: { col: 1, row: 2 }, to: { col: 6, row: 8 },
    energy: 6, minutes: 12,
    blurb: "Ride the valley exhale from Kite Launch to Sunspill Plaza.",
  },
  {
    id: "raft", name: "River Raft", icon: "🛶",
    from: { col: 9, row: 12 }, to: { col: 9, row: 17 },
    energy: 4, minutes: 20,
    blurb: "Float the current from Raftmarket to the Southmouth.",
  },
  {
    id: "cable", name: "Cable Car", icon: "🚡",
    from: { col: 2, row: 10 }, to: { col: 2, row: 4 },
    energy: 5, minutes: 15,
    blurb: "The old cable line hauls you north to the Amber Orchard.",
  },
];

export const COUNTS = {
  districts: DISTRICTS.length,
  landmarks: LANDMARKS.length,
  gates: GATES.length,
  routes: ROUTES.length,
  deductions: GATES.filter((g) => g.deduction).length,
  vehicles: VEHICLES.length,
};

export function districtAt(row) {
  return DISTRICTS.find((d) => row >= d.rows[0] && row <= d.rows[1]);
}

export function landmarkAt(bank, col, row) {
  return LANDMARKS.find((l) => l.bank === bank && l.col === col && l.row === row) || null;
}

export function gateAtWest(col, row) {
  return GATES.find((g) => g.west.col === col && g.west.row === row) || null;
}
