// HUD and panels: big-number top bar, task card, minimap with the route
// plan, the plate-deduction card, the valley map with route costs, and
// the found-log. Clickable rectangles are collected each frame into
// `clickables` for input.js (deduction candidates, map landmarks).

import { DISTRICTS, GATES, LANDMARKS, ROUTES, COUNTS } from "./world-data.js";
import { targetGate, twinOf, WIN_GATES, MAX_ENERGY, vehicleHere } from "./state.js";
import { candidateLabel, RUNE_GLYPH } from "./gate-deduction.js";
import { cheapestRoute, nearestWestLandmark } from "./route-costs.js";
import { foundCount } from "./found-log.js";

export const clickables = [];

function panel(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.restore();
}

function wrap(ctx, text, x, y, maxW, lineH) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function drawHud(ctx, state) {
  panel(ctx, 12, 10, 1256, 62, "rgba(8,47,73,0.92)");
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#fde047";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText("MIRRORSTEP", 30, 42);
  ctx.fillStyle = "#bae6fd";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillText("your reflection walks the far bank", 252, 42);

  const stats = [
    ["GATES", `${state.opened.size}/${COUNTS.gates}`],
    ["FOUND-LOG", `${foundCount(state.log)}/60`],
    ["STEPS", `${state.steps}`],
    ["DAY", `${state.day}`],
  ];
  let x = 560;
  for (const [label, value] of stats) {
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.fillText(label, x, 28);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillText(value, x, 54);
    x += label === "FOUND-LOG" ? 150 : 118;
  }
  // Energy bar.
  ctx.fillStyle = "#7dd3fc";
  ctx.font = "800 13px system-ui, sans-serif";
  ctx.fillText("ENERGY", x, 28);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.beginPath(); ctx.roundRect(x, 42, 130, 18, 9); ctx.fill();
  ctx.fillStyle = state.energy > 30 ? "#4ade80" : "#f87171";
  ctx.beginPath(); ctx.roundRect(x, 42, Math.max(10, 130 * state.energy / MAX_ENERGY), 18, 9); ctx.fill();
  ctx.fillStyle = "#052e16";
  ctx.font = "900 15px system-ui, sans-serif";
  ctx.fillText(`${state.energy}`, x + 8, 52);
}

export function drawTaskCard(ctx, state) {
  const target = targetGate(state);
  panel(ctx, 14, 596, 664, 112, "rgba(255,251,235,0.96)");
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#b45309";
  ctx.font = "900 17px system-ui, sans-serif";
  const goal = state.won
    ? "ROAD HOME OPEN — YOU WIN"
    : `TASK · OPEN GATE ${target.gate.id} ${target.gate.name.toUpperCase()} (${target.dist} steps) · ${state.opened.size}/${WIN_GATES} TO WIN`;
  ctx.fillText(goal, 34, 626);
  ctx.fillStyle = "#1c1917";
  ctx.font = "800 23px system-ui, sans-serif";
  wrap(ctx, state.message, 34, 656, 624, 27);
  ctx.fillStyle = "#57534e";
  ctx.font = "700 15px system-ui, sans-serif";
  const v = vehicleHere(state);
  const controls = v
    ? `V ride the ${v.name} (−${v.energy} energy) · Arrows/WASD step · M map+routes · L found-log · R rest`
    : "Arrows/WASD step (mirror steps opposite) · M map+routes · L found-log · R rest at landmark";
  ctx.fillText(controls, 34, 698);
}

export function drawMinimap(ctx, state) {
  const x = 1036, y = 84, w = 230, h = 178;
  panel(ctx, x, y, w, h, "rgba(8,47,73,0.90)");
  ctx.fillStyle = "#fde047";
  ctx.font = "900 16px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("VALLEY MAP", x + 14, y + 24);
  ctx.fillStyle = "#bae6fd";
  ctx.font = "700 12px system-ui, sans-serif";
  ctx.fillText("9 districts", x + 150, y + 24);
  // River spine + banks.
  ctx.fillStyle = "#166534";
  ctx.fillRect(x + 14, y + 36, 82, h - 50);
  ctx.fillStyle = "#9f1239";
  ctx.fillRect(x + w - 96, y + 36, 82, h - 50);
  ctx.fillStyle = "#22d3ee";
  ctx.fillRect(x + 96, y + 36, 38, h - 50);
  const mx = (bank, col) => bank === "W" ? x + 20 + col * 7.4 : x + w - 20 - col * 7.4;
  const my = (row) => y + 44 + row * 7.1;
  // Gate dots.
  for (const g of GATES) {
    ctx.fillStyle = state.opened.has(g.id) ? "#fde047" : "rgba(255,255,255,0.55)";
    ctx.beginPath(); ctx.arc(mx("W", g.west.col), my(g.west.row), 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx("E", g.east.col), my(g.east.row), 2.6, 0, Math.PI * 2); ctx.fill();
  }
  // Dashed plan to the target plates.
  const target = targetGate(state);
  const twin = twinOf(state);
  if (target) {
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(mx("W", state.hero.col), my(state.hero.row));
    ctx.lineTo(mx("W", target.gate.west.col), my(target.gate.west.row));
    ctx.stroke();
    ctx.strokeStyle = "#fca5a5";
    ctx.beginPath();
    ctx.moveTo(mx("E", twin.col), my(twin.row));
    ctx.lineTo(mx("E", target.gate.east.col), my(target.gate.east.row));
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = "#2dd4bf";
  ctx.beginPath(); ctx.arc(mx("W", state.hero.col), my(state.hero.row), 6, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = "#ffffff"; ctx.stroke();
  ctx.fillStyle = "#ef4444";
  ctx.beginPath(); ctx.arc(mx("E", twin.col), my(twin.row), 6, 0, Math.PI * 2); ctx.fill();
  ctx.stroke();
}

export function drawDeduction(ctx, state, px = 716, py = 300) {
  const puzzle = state.pendingDeduction;
  if (!puzzle) return;
  const gate = GATES.find((g) => g.id === puzzle.gateId);
  const x = px, y = py, w = 548, h = 300;
  panel(ctx, x, y, w, h, "rgba(255,251,235,0.98)");
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#7c2d12";
  ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillText(`GATE ${gate.id} — READ THE PLATE`, x + 26, y + 42);
  ctx.fillStyle = "#1c1917";
  ctx.font = "800 21px system-ui, sans-serif";
  ctx.fillText(`Your plate:  ${RUNE_GLYPH[puzzle.west.rune]} ${puzzle.west.rune} · ${puzzle.west.notches} notches`, x + 26, y + 80);
  ctx.font = "700 20px system-ui, sans-serif";
  wrap(ctx, `Engraving: “${puzzle.clue}”`, x + 26, y + 114, w - 52, 25);
  ctx.font = "800 17px system-ui, sans-serif";
  ctx.fillStyle = "#b45309";
  ctx.fillText("Which east plate is the true pair?  (keys 1-3 or click)", x + 26, y + 172);
  puzzle.candidates.forEach((c, i) => {
    const bx = x + 26 + i * 172, by = y + 192, bw = 158, bh = 82;
    ctx.fillStyle = i === 1 ? "#fee2e2" : "#fef3c7";
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill();
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.stroke();
    ctx.fillStyle = "#7c2d12";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${i + 1}. ${RUNE_GLYPH[c.rune]}`, bx + bw / 2, by + 38);
    ctx.font = "800 17px system-ui, sans-serif";
    ctx.fillStyle = "#1c1917";
    ctx.fillText(`${c.rune} · ${c.notches} notches`, bx + bw / 2, by + 66);
    ctx.textAlign = "left";
    clickables.push({ x: bx, y: by, w: bw, h: bh, action: "pairing", index: i });
  });
}

export function drawMapOverlay(ctx, state) {
  ctx.fillStyle = "rgba(8,47,73,0.55)";
  ctx.fillRect(0, 0, 1280, 720);
  const x = 90, y = 56, w = 1100, h = 608;
  panel(ctx, x, y, w, h, "#fffbeb");
  ctx.textAlign = "left";
  ctx.fillStyle = "#7c2d12";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.fillText("VALLEY MAP — 72 ROUTES, EVERY ONE COSTED", x + 32, y + 48);
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillStyle = "#57534e";
  ctx.fillText("Click a landmark to travel the cheapest route (energy + minutes). M or Esc closes.", x + 32, y + 78);

  const nx = (l) => l.bank === "W" ? x + 70 + l.col * 38 : x + w - 70 - l.col * 38;
  const ny = (l) => y + 116 + l.row * 26;
  // River.
  ctx.fillStyle = "#a5f3fc";
  ctx.fillRect(x + w / 2 - 34, y + 96, 68, h - 130);
  ctx.save();
  ctx.translate(x + w / 2, y + 330);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = "#0369a1";
  ctx.font = "900 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("THE MIRROR RIVER", 0, 7);
  ctx.restore();
  // District bands + names.
  ctx.textAlign = "left";
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.hue + "2e";
    ctx.fillRect(x + 24, ny({ row: d.rows[0] }) - 13, w - 48, 52);
    ctx.fillStyle = "#44403c";
    ctx.font = "800 14px system-ui, sans-serif";
    ctx.fillText(d.name.toUpperCase(), x + 30, ny({ row: d.rows[0] }) - 18 + 14);
  }
  // All 72 routes.
  ctx.strokeStyle = "rgba(146,64,14,0.35)";
  ctx.lineWidth = 2;
  for (const r of ROUTES) {
    const a = LANDMARKS[r.from], b = LANDMARKS[r.to];
    ctx.beginPath();
    ctx.moveTo(nx(a), ny(a));
    ctx.lineTo(nx(b), ny(b));
    ctx.stroke();
  }
  // Cheapest route to the target gate's district highlighted with costs.
  const target = targetGate(state);
  const start = nearestWestLandmark(state.hero).landmark;
  let highlighted = null;
  if (target) {
    const dest = LANDMARKS.reduce((best, l) => {
      const d = Math.abs(l.col - target.gate.west.col) + Math.abs(l.row - target.gate.west.row);
      return !best || d < best.d ? { l, d } : best;
    }, null).l;
    highlighted = cheapestRoute(start.id, dest.id);
  }
  if (highlighted && highlighted.path.length > 1) {
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 7]);
    ctx.beginPath();
    highlighted.path.forEach((id, i) => {
      const l = LANDMARKS[id];
      if (i === 0) ctx.moveTo(nx(l), ny(l)); else ctx.lineTo(nx(l), ny(l));
    });
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#991b1b";
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText(
      `Cheapest road to Gate ${target.gate.id}: ${highlighted.path.map((id) => LANDMARKS[id].name).join(" → ")} · ${highlighted.minutes} min · ${highlighted.energy} energy`,
      x + 32, y + h - 22
    );
  }
  // Landmark nodes + labels, clickable for travel.
  for (const l of LANDMARKS) {
    const px = nx(l), py = ny(l);
    ctx.fillStyle = l.bank === "W" ? "#0f766e" : "#dc2626";
    ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    ctx.font = "800 14px system-ui, sans-serif";
    ctx.textAlign = l.bank === "W" ? "left" : "right";
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "rgba(255,251,235,0.95)";
    const lx = l.bank === "W" ? px + 12 : px - 12;
    ctx.strokeText(l.name, lx, py + 5);
    ctx.fillStyle = "#1c1917";
    ctx.fillText(l.name, lx, py + 5);
    clickables.push({ x: px - 14, y: py - 14, w: 28, h: 28, action: "travel", index: l.id });
  }
  // Hero + twin markers.
  const twin = twinOf(state);
  ctx.fillStyle = "#0f766e";
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("● YOU", x + 70 + state.hero.col * 38 - 14, y + 116 + state.hero.row * 26 - 16);
  ctx.fillStyle = "#dc2626";
  ctx.textAlign = "right";
  ctx.fillText("YOUR MIRROR ●", x + w - 70 - twin.col * 38 + 14, y + 116 + twin.row * 26 - 16);
}

export function drawLogOverlay(ctx, state, px = 640) {
  const x = px, y = 84, w = 626, h = 624;
  panel(ctx, x, y, w, h, "rgba(255,251,235,0.98)");
  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#134e4a";
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillText(`FOUND-LOG  ${foundCount(state.log)}/60`, x + 28, y + 46);
  ctx.font = "700 17px system-ui, sans-serif";
  ctx.fillStyle = "#57534e";
  ctx.fillText("36 landmarks + 24 inscriptions. Your twin finds the east bank. L closes.", x + 28, y + 74);
  const found = state.log.filter((e) => e.found).slice(-13).reverse();
  let yy = y + 116;
  if (!found.length) {
    ctx.fillStyle = "#1c1917";
    ctx.font = "700 19px system-ui, sans-serif";
    ctx.fillText("Nothing found yet — walk near a landmark, either body counts.", x + 28, yy);
  }
  for (const e of found) {
    ctx.fillStyle = e.kind === "inscription" ? "#b45309" : "#0f766e";
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillText(`${e.kind === "inscription" ? "✎" : "⚑"} ${e.title}`, x + 28, yy);
    ctx.fillStyle = "#44403c";
    ctx.font = "600 16px system-ui, sans-serif";
    yy = wrap(ctx, `${e.district} · ${e.bank} — ${e.detail}`, x + 28, yy + 24, w - 56, 21) + 30;
    if (yy > y + h - 40) break;
  }
  const missing = state.log.filter((e) => !e.found).length;
  ctx.fillStyle = "#78716c";
  ctx.font = "800 16px system-ui, sans-serif";
  ctx.fillText(`Still out there: ${missing} entries across 9 districts.`, x + 28, y + h - 24);
}

export function drawWinBanner(ctx, state) {
  if (!state.won) return;
  panel(ctx, 290, 250, 700, 190, "rgba(8,47,73,0.95)");
  ctx.textAlign = "center";
  ctx.fillStyle = "#fde047";
  ctx.font = "900 44px system-ui, sans-serif";
  ctx.fillText("THE ROAD HOME IS OPEN", 640, 322);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 23px system-ui, sans-serif";
  ctx.fillText(`${state.opened.size} mirror gates held · ${state.steps} steps · day ${state.day} · found-log ${foundCount(state.log)}/60`, 640, 366);
  ctx.font = "700 19px system-ui, sans-serif";
  ctx.fillStyle = "#bae6fd";
  ctx.fillText("Keep exploring all 48 gates, or press N for a new valley run.", 640, 404);
}
