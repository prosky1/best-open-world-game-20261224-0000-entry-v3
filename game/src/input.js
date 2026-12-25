// Keyboard and mouse input. Arrows/WASD step the hero (the twin steps
// opposite automatically), 1-3 choose a deduction pairing, M toggles the
// route map, L the found-log, V rides a vehicle, R rests, N new game.
// Clicks hit the rectangles hud-panels collected last frame; clicking an
// adjacent plateau tile also steps toward it.

import { clickables } from "./hud-panels.js";
import { westX, rowY } from "./scene-render.js";

const KEY_DIRS = {
  ArrowLeft: "west", a: "west", A: "west",
  ArrowRight: "east", d: "east", D: "east",
  ArrowUp: "north", w: "north", W: "north",
  ArrowDown: "south", s: "south", S: "south",
};

export function attachInput(canvas, game) {
  window.addEventListener("keydown", (ev) => {
    const dir = KEY_DIRS[ev.key];
    if (dir) {
      ev.preventDefault();
      game.move(dir);
      return;
    }
    if (ev.key >= "1" && ev.key <= "3") game.choosePairing(Number(ev.key) - 1);
    else if (ev.key === "m" || ev.key === "M") game.toggleMap();
    else if (ev.key === "l" || ev.key === "L") game.toggleLog();
    else if (ev.key === "v" || ev.key === "V") game.rideVehicle();
    else if (ev.key === "r" || ev.key === "R") game.rest();
    else if (ev.key === "n" || ev.key === "N") game.newGame();
    else if (ev.key === "Escape") game.closePanels();
  });

  canvas.addEventListener("pointerdown", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (1280 / rect.width);
    const y = (ev.clientY - rect.top) * (720 / rect.height);
    for (const c of clickables) {
      if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) {
        if (c.action === "pairing") game.choosePairing(c.index);
        if (c.action === "travel") game.travelRoute(c.index);
        return;
      }
    }
    // Click an adjacent west-plateau tile to step onto it.
    const hero = game.state.hero;
    const dx = x - westX(hero.col);
    const dy = y - (rowY(hero.row) + 8);
    if (Math.abs(dx) > 24 || Math.abs(dy) > 18) {
      if (Math.abs(dx) / 46 > Math.abs(dy) / 27) game.move(dx > 0 ? "east" : "west");
      else game.move(dy > 0 ? "south" : "north");
    }
  });
}
