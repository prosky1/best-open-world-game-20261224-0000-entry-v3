// The valley panorama: bright sky, two cliffs, one turquoise river.
// West cliff (hero, warm sand + green rim) on the left, east cliff (red
// twin, rose rock) on the right, river between them acting as the mirror.
// Landmarks stand on both banks with readable name labels; gate plates
// glow gold (west) and red (east); dashed routes link each body to the
// target gate's plates so the two-positions-at-once plan is visible.

import { DISTRICTS, GATES, LANDMARKS, VEHICLES } from "./world-data.js";
import { drawFigure, drawNameTag, HERO_PALETTE, TWIN_PALETTE } from "./character-art.js";
import { targetGate, twinOf } from "./state.js";

export const VIEW = { w: 1280, h: 720 };
export const westX = (col) => 76 + col * 42;
export const eastX = (col) => 1204 - col * 42;
export const rowY = (row) => 176 + row * 27;

function skyAndPeaks(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, "#7dd3fc");
  sky.addColorStop(0.45, "#bae6fd");
  sky.addColorStop(0.75, "#fef3c7");
  sky.addColorStop(1, "#fde68a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // Sun with rays, top centre over the river.
  ctx.save();
  ctx.translate(640, 132);
  ctx.fillStyle = "rgba(253,224,71,0.35)";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(9, -86);
    ctx.lineTo(-9, -86);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#fde047";
  ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fef08a";
  ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Drifting clouds.
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  for (const [cx, cy, s] of [[210, 92, 1], [1030, 76, 1.25], [430, 130, 0.7], [870, 138, 0.8]]) {
    const x = cx + Math.sin(t / 9000 + cx) * 14;
    ctx.beginPath();
    ctx.ellipse(x, cy, 52 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 34 * s, cy + 6 * s, 38 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 36 * s, cy + 7 * s, 34 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far snow peaks behind both rims.
  for (const [base, dir, col] of [[-40, 1, "#93c5fd"], [1320, -1, "#a5b4fc"]]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(base, 300);
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(base + dir * (70 + i * 95), 150 + (i % 2) * 46);
      ctx.lineTo(base + dir * (120 + i * 95), 300);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 5; i++) {
      const px = base + dir * (70 + i * 95);
      const py = 150 + (i % 2) * 46;
      ctx.beginPath();
      ctx.moveTo(px - 20, py + 30);
      ctx.lineTo(px, py);
      ctx.lineTo(px + 20, py + 30);
      ctx.lineTo(px + 7, py + 22);
      ctx.lineTo(px, py + 30);
      ctx.lineTo(px - 8, py + 21);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function cliff(ctx, side) {
  // side: "W" warm sand cliff, "E" rose cliff. Green plateau is the play
  // surface; a strata-banded cliff face drops from its rim to the river,
  // so both bodies visibly stand on cliffs above the mirror water.
  const west = side === "W";
  const rimX = west ? 472 : 808;      // plateau edge
  const footX = west ? 552 : 728;     // cliff foot at the river
  const edgeX = west ? 0 : 1280;
  // Plateau surface.
  const grad = ctx.createLinearGradient(0, 140, 0, 700);
  grad.addColorStop(0, west ? "#4ade80" : "#86efac");
  grad.addColorStop(1, west ? "#15803d" : "#16a34a");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(edgeX, 140);
  ctx.lineTo(rimX, 164);
  ctx.lineTo(rimX - (west ? 26 : -26), 720);
  ctx.lineTo(edgeX, 720);
  ctx.closePath();
  ctx.fill();
  // District tint bands across the plateau.
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.hue + "30";
    const y0 = rowY(d.rows[0]) - 16;
    const y1 = rowY(d.rows[1]) + 16;
    ctx.fillRect(west ? 0 : 808, y0, 472, y1 - y0);
  }
  // Cliff face: horizontal strata bands slanting down to the river.
  const strata = west
    ? ["#fbbf24", "#f59e0b", "#d97706", "#b45309", "#92400e", "#78350f"]
    : ["#fda4af", "#fb7185", "#f43f5e", "#e11d48", "#be123c", "#881337"];
  for (let i = 0; i < strata.length; i++) {
    const y0 = 164 + i * 94;
    ctx.fillStyle = strata[i];
    ctx.beginPath();
    ctx.moveTo(rimX - (west ? i * 4 : -i * 4), y0);
    ctx.lineTo(footX, y0 + 30);
    ctx.lineTo(footX, y0 + 124);
    ctx.lineTo(rimX - (west ? (i + 1) * 4 : -(i + 1) * 4), y0 + 94);
    ctx.closePath();
    ctx.fill();
  }
  // Rim highlight where grass meets rock.
  ctx.strokeStyle = west ? "#fef3c7" : "#ffe4e6";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(rimX, 164);
  ctx.lineTo(rimX - (west ? 26 : -26), 720);
  ctx.stroke();
}

function river(ctx, t, state) {
  const grad = ctx.createLinearGradient(545, 0, 735, 0);
  grad.addColorStop(0, "#38bdf8");
  grad.addColorStop(0.5, "#67e8f9");
  grad.addColorStop(1, "#38bdf8");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(552, 164);
  ctx.quadraticCurveTo(640, 196, 728, 164);
  ctx.lineTo(742, 720);
  ctx.lineTo(538, 720);
  ctx.closePath();
  ctx.fill();
  // Flow sparkles drifting south.
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = 572 + ((i * 53) % 112);
    const y = 190 + ((i * 89 + t / 22) % 500);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 12, y + 7, x + 26, y);
    ctx.stroke();
  }
  // Bridges arc over the river at every opened gate's row — kept slim
  // and translucent so a dozen open gates read as crossings, not a ladder.
  for (const gate of GATES) {
    if (!state.opened.has(gate.id)) continue;
    const y = rowY(gate.west.row);
    ctx.strokeStyle = "rgba(146,64,14,0.32)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(540, y);
    ctx.quadraticCurveTo(640, y - 22, 740, y);
    ctx.stroke();
  }
  // The raft waits on the water at Raftmarket.
  const raft = VEHICLES.find((v) => v.id === "raft");
  const ry = rowY(raft.from.row);
  ctx.fillStyle = "#b45309";
  ctx.beginPath();
  ctx.roundRect(596, ry - 8, 88, 16, 7);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(640, ry - 52);
  ctx.lineTo(640, ry - 10);
  ctx.lineTo(672, ry - 10);
  ctx.closePath();
  ctx.fill();
}

const ICON_DRAW = {
  tower(ctx, x, y, s) { ctx.fillRect(x - 9 * s, y - 44 * s, 18 * s, 44 * s); ctx.beginPath(); ctx.moveTo(x - 13 * s, y - 44 * s); ctx.lineTo(x, y - 62 * s); ctx.lineTo(x + 13 * s, y - 44 * s); ctx.fill(); },
  arch(ctx, x, y, s) { ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.arc(x, y, 20 * s, Math.PI, 0); ctx.stroke(); },
  falls(ctx, x, y, s) { for (const dx of [-12, -4, 4, 12]) ctx.fillRect(x + dx * s - 2.5 * s, y - 54 * s, 5 * s, 54 * s); ctx.beginPath(); ctx.ellipse(x, y, 20 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill(); },
  tree(ctx, x, y, s) { ctx.fillRect(x - 3 * s, y - 22 * s, 6 * s, 22 * s); ctx.beginPath(); ctx.arc(x, y - 36 * s, 19 * s, 0, Math.PI * 2); ctx.fill(); },
  pool(ctx, x, y, s) { ctx.beginPath(); ctx.ellipse(x, y - 4 * s, 24 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill(); },
  stones(ctx, x, y, s) { for (const [dx, r] of [[-14, 9], [0, 13], [14, 8]]) { ctx.beginPath(); ctx.arc(x + dx * s, y - r * s, r * s, 0, Math.PI * 2); ctx.fill(); } },
  bells(ctx, x, y, s) { ctx.fillRect(x - 20 * s, y - 46 * s, 40 * s, 6 * s); for (const dx of [-13, 0, 13]) { ctx.beginPath(); ctx.arc(x + dx * s, y - 30 * s, 8 * s, 0, Math.PI * 2); ctx.fill(); } },
  beacon(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x - 10 * s, y); ctx.lineTo(x, y - 50 * s); ctx.lineTo(x + 10 * s, y); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - 56 * s, 8 * s, 0, Math.PI * 2); ctx.fill(); },
  obelisk(ctx, x, y, s) { ctx.fillRect(x - 6 * s, y - 54 * s, 12 * s, 54 * s); },
  market(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x - 24 * s, y - 22 * s); ctx.lineTo(x, y - 42 * s); ctx.lineTo(x + 24 * s, y - 22 * s); ctx.fill(); ctx.fillRect(x - 20 * s, y - 22 * s, 40 * s, 22 * s); },
  cable(ctx, x, y, s) { ctx.fillRect(x - 16 * s, y - 34 * s, 32 * s, 26 * s); ctx.fillRect(x - 2 * s, y - 52 * s, 4 * s, 18 * s); },
  glider(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x, y - 54 * s); ctx.lineTo(x + 24 * s, y - 30 * s); ctx.lineTo(x, y - 38 * s); ctx.lineTo(x - 24 * s, y - 30 * s); ctx.closePath(); ctx.fill(); },
  pines(ctx, x, y, s) { for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(x + dx * s - 11 * s, y); ctx.lineTo(x + dx * s, y - 44 * s); ctx.lineTo(x + dx * s + 11 * s, y); ctx.fill(); } },
  orchard(ctx, x, y, s) { for (const dx of [-18, 0, 18]) { ctx.beginPath(); ctx.arc(x + dx * s, y - 26 * s, 15 * s, 0, Math.PI * 2); ctx.fill(); } },
  shrine(ctx, x, y, s) { ctx.fillRect(x - 18 * s, y - 26 * s, 36 * s, 26 * s); ctx.beginPath(); ctx.moveTo(x - 23 * s, y - 26 * s); ctx.lineTo(x, y - 46 * s); ctx.lineTo(x + 23 * s, y - 26 * s); ctx.fill(); },
  bridge(ctx, x, y, s) { ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.arc(x, y + 8 * s, 24 * s, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); },
  gate(ctx, x, y, s) { ctx.fillRect(x - 22 * s, y - 46 * s, 9 * s, 46 * s); ctx.fillRect(x + 13 * s, y - 46 * s, 9 * s, 46 * s); ctx.fillRect(x - 26 * s, y - 54 * s, 52 * s, 10 * s); },
};
const ICON_COLOR = {
  falls: "#e0f2fe", pool: "#38bdf8", spring: "#7dd3fc", orchard: "#ea580c",
  pines: "#166534", garden: "#ec4899", beacon: "#f59e0b", market: "#dc2626",
  cable: "#7c3aed", glider: "#f97316", shrine: "#b45309", hives: "#facc15",
};
function drawLandmark(ctx, l, labelled) {
  const x = l.bank === "W" ? westX(l.col) : eastX(l.col);
  const y = rowY(l.row) + 12;
  ctx.save();
  ctx.fillStyle = ICON_COLOR[l.kind] || "#fef3c7";
  ctx.strokeStyle = ICON_COLOR[l.kind] || "#fef3c7";
  const draw = ICON_DRAW[l.kind] || ICON_DRAW.tree;
  draw(ctx, x, y, labelled ? 1 : 0.62);
  ctx.restore();
  if (labelled) {
    ctx.save();
    ctx.font = "800 16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.strokeText(l.name, x, y + 24);
    ctx.fillStyle = "#1c2b1a";
    ctx.fillText(l.name, x, y + 24);
    ctx.restore();
  }
}

function platesAndRoutes(ctx, state, t) {
  // All shut gates: small glowing plate rings on both banks.
  for (const gate of GATES) {
    if (state.opened.has(gate.id)) continue;
    const wx = westX(gate.west.col), wy = rowY(gate.west.row) + 8;
    const ex = eastX(gate.east.col), ey = rowY(gate.east.row) + 8;
    ctx.strokeStyle = "rgba(251,191,36,0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(wx, wy, 11, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(248,113,113,0.45)";
    ctx.beginPath(); ctx.ellipse(ex, ey, 11, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Target gate: big pulsing plates + dashed plan lines from both bodies.
  const target = targetGate(state);
  if (!target) return;
  const gate = target.gate;
  const pulse = 1 + Math.sin(t / 280) * 0.16;
  const wx = westX(gate.west.col), wy = rowY(gate.west.row) + 8;
  const ex = eastX(gate.east.col), ey = rowY(gate.east.row) + 8;
  const hero = state.hero, twin = twinOf(state);
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(westX(hero.col), rowY(hero.row) - 30);
  ctx.lineTo(wx, wy - 14);
  ctx.stroke();
  ctx.strokeStyle = "#fecaca";
  ctx.beginPath();
  ctx.moveTo(eastX(twin.col), rowY(twin.row) - 30);
  ctx.lineTo(ex, ey - 14);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [x, y, col] of [[wx, wy, "#f59e0b"], [ex, ey, "#dc2626"]]) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(x, y, 26 * pulse, 11 * pulse, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff7ed";
    ctx.beginPath(); ctx.ellipse(x, y, 15 * pulse, 6 * pulse, 0, 0, Math.PI * 2); ctx.fill();
    // Gate arch posts rising from the plate.
    ctx.fillStyle = col;
    ctx.fillRect(x - 24, y - 58, 8, 58);
    ctx.fillRect(x + 16, y - 58, 8, 58);
    ctx.fillRect(x - 28, y - 68, 56, 11);
  }
  ctx.font = "900 21px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  const label = `GATE ${gate.id} · ${gate.name.replace(" Gate", "").toUpperCase()}`;
  ctx.strokeText(label, wx - 36, wy - 88);
  ctx.fillStyle = "#7c2d12";
  ctx.fillText(label, wx - 36, wy - 88);
  ctx.strokeText(`GATE ${gate.id}`, ex, ey - 82);
  ctx.fillStyle = "#7f1d1d";
  ctx.fillText(`GATE ${gate.id}`, ex, ey - 82);
  ctx.restore();
}

function cableLine(ctx) {
  // Only the river span of the cable line is drawn, cliff rim to cliff
  // rim, so the wire never slices across the two bodies.
  const v = VEHICLES.find((x) => x.id === "cable");
  const x1 = 472, y1 = rowY(v.from.row) - 46;
  const x2 = 808, y2 = y1;
  ctx.strokeStyle = "rgba(76,29,149,0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(640, y1 + 42, x2, y2);
  ctx.stroke();
  ctx.fillStyle = "#7c3aed";
  ctx.beginPath();
  ctx.roundRect(612, y1 + 18, 56, 40, 8);
  ctx.fill();
  ctx.fillStyle = "#ede9fe";
  ctx.fillRect(620, y1 + 26, 40, 16);
}

export function drawScene(ctx, state, t) {
  skyAndPeaks(ctx, t);
  cliff(ctx, "W");
  cliff(ctx, "E");
  river(ctx, t, state);
  cableLine(ctx);

  // Walkable grid dots on both plateaus.
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let c = 0; c < 10; c++) {
    for (let r = 0; r < 18; r++) {
      ctx.beginPath(); ctx.arc(westX(c), rowY(r) + 8, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(eastX(c), rowY(r) + 8, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }

  // District names along both rims.
  ctx.save();
  ctx.font = "800 15px system-ui, sans-serif";
  for (const d of DISTRICTS) {
    const y = rowY(d.rows[0]) - 4;
    ctx.textAlign = "left";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.strokeText(d.name.toUpperCase(), 14, y);
    ctx.fillStyle = "#14532d";
    ctx.fillText(d.name.toUpperCase(), 14, y);
    if (y > 292) { // east rim labels hide under the minimap up north
      ctx.textAlign = "right";
      ctx.strokeText(d.name.toUpperCase(), 1266, y);
      ctx.fillText(d.name.toUpperCase(), 1266, y);
    }
  }
  ctx.restore();

  // Landmarks: labelled near the hero's district band, icons elsewhere;
  // labels that would sit under either body are suppressed.
  const heroRow = state.hero.row;
  const twinPos = twinOf(state);
  for (const l of LANDMARKS) {
    const lx = l.bank === "W" ? westX(l.col) : eastX(l.col);
    const bodyX = l.bank === "W" ? westX(state.hero.col) : eastX(twinPos.col);
    const underBody = Math.abs(lx - bodyX) < 96 && Math.abs(l.row - heroRow) <= 1;
    drawLandmark(ctx, l, Math.abs(l.row - heroRow) <= 2 && !underBody);
  }

  platesAndRoutes(ctx, state, t);

  // The two bodies, big and unmistakable. Twin mirrors the stride.
  const stride = t / 160;
  const heroX = westX(state.hero.col), heroY = rowY(state.hero.row) + 14;
  const twin = twinOf(state);
  const twinX = eastX(twin.col), twinY = rowY(twin.row) + 14;
  drawFigure(ctx, twinX, twinY, 132, TWIN_PALETTE, -1, -stride);
  drawFigure(ctx, heroX, heroY, 132, HERO_PALETTE, 1, stride);
  drawNameTag(ctx, heroX, heroY + 8, "YOU", "#0f766e");
  drawNameTag(ctx, twinX, twinY + 8, "YOUR MIRROR", "#dc2626");
}
