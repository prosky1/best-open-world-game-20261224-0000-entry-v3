// Route planner: 72 costed routes link the 36 landmarks. Travelling a
// route costs minutes and energy, so the cheapest path to a far gate is a
// real decision — walk the cliff step by step, or pay for the road.
// Dijkstra over the route graph, weighted by energy (minutes as tiebreak).

import { LANDMARKS, ROUTES } from "./world-data.js";

const ADJ = new Map();
for (const r of ROUTES) {
  if (!ADJ.has(r.from)) ADJ.set(r.from, []);
  if (!ADJ.has(r.to)) ADJ.set(r.to, []);
  ADJ.get(r.from).push({ to: r.to, route: r });
  ADJ.get(r.to).push({ to: r.from, route: r });
}

export function routesFrom(landmarkId) {
  return (ADJ.get(landmarkId) || []).map((e) => ({
    route: e.route,
    to: LANDMARKS[e.to],
  }));
}

// Cheapest-energy path between two landmarks. Returns the landmark id
// path plus total minutes and energy, or null if unreachable.
export function cheapestRoute(fromId, toId) {
  if (fromId === toId) return { path: [fromId], minutes: 0, energy: 0 };
  const dist = new Map([[fromId, 0]]);
  const mins = new Map([[fromId, 0]]);
  const prev = new Map();
  const queue = [fromId];
  const done = new Set();
  while (queue.length) {
    queue.sort((a, b) => (dist.get(a) - dist.get(b)) || (mins.get(a) - mins.get(b)));
    const u = queue.shift();
    if (done.has(u)) continue;
    done.add(u);
    if (u === toId) break;
    for (const e of ADJ.get(u) || []) {
      const nd = dist.get(u) + e.route.energy;
      const nm = mins.get(u) + e.route.minutes;
      if (nd < (dist.get(e.to) ?? Infinity) || (nd === dist.get(e.to) && nm < (mins.get(e.to) ?? Infinity))) {
        dist.set(e.to, nd);
        mins.set(e.to, nm);
        prev.set(e.to, u);
        queue.push(e.to);
      }
    }
  }
  if (!dist.has(toId)) return null;
  const path = [toId];
  while (path[0] !== fromId) path.unshift(prev.get(path[0]));
  return { path, minutes: mins.get(toId), energy: dist.get(toId) };
}

// The west-bank landmark nearest a grid position: where road travel
// starts and ends for the hero.
export function nearestWestLandmark(pos) {
  let best = null;
  for (const l of LANDMARKS) {
    if (l.bank !== "W") continue;
    const d = Math.abs(l.col - pos.col) + Math.abs(l.row - pos.row);
    if (!best || d < best.dist) best = { landmark: l, dist: d };
  }
  return best;
}

export function routeSummary(route) {
  const names = route.path.map((id) => LANDMARKS[id].name).join(" → ");
  return `${names} · ${route.minutes} min · ${route.energy} energy`;
}
