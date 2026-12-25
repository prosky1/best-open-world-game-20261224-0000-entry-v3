// Character art: the hero and the red mirror twin, drawn as bold flat
// figures big enough to read at thumbnail size. The twin is the hero's
// reflection — same silhouette, mirrored pose, red cloak, scarf flying
// the opposite way. facing: +1 looks east (toward the river from the
// west cliff), -1 looks west.

export const HERO_PALETTE = {
  cloak: "#0f766e", cloakDark: "#0a4f49", scarf: "#f97316",
  skin: "#f2c49b", hair: "#3b2a1e", boot: "#5b3a22", staff: "#8a5a2b",
};
export const TWIN_PALETTE = {
  cloak: "#dc2626", cloakDark: "#991b1b", scarf: "#facc15",
  skin: "#f6cfae", hair: "#1f130d", boot: "#450a0a", staff: "#7c2d12",
};

export function drawFigure(ctx, x, feetY, height, palette, facing, stride) {
  const h = height;
  const w = h * 0.42;
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(facing, 1);

  // Ground shadow.
  ctx.fillStyle = "rgba(20,40,30,0.30)";
  ctx.beginPath();
  ctx.ellipse(0, 2, w * 0.62, h * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();

  const hipY = -h * 0.46;
  const shoulderY = -h * 0.78;
  const headR = h * 0.115;
  const headY = shoulderY - headR * 1.15;
  const swing = Math.sin(stride) * h * 0.10;

  // Legs mid-stride, boots.
  ctx.strokeStyle = palette.boot;
  ctx.lineWidth = h * 0.075;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, hipY);
  ctx.lineTo(w * 0.30 + swing, -h * 0.06);
  ctx.moveTo(0, hipY);
  ctx.lineTo(-w * 0.30 - swing, -h * 0.06);
  ctx.stroke();
  ctx.fillStyle = palette.boot;
  ctx.fillRect(w * 0.30 + swing - h * 0.03, -h * 0.075, h * 0.13, h * 0.06);
  ctx.fillRect(-w * 0.30 - swing - h * 0.03, -h * 0.075, h * 0.13, h * 0.06);

  // Cloak: a bold bell shape, darker fold on the trailing side.
  ctx.fillStyle = palette.cloak;
  ctx.beginPath();
  ctx.moveTo(0, shoulderY - h * 0.04);
  ctx.quadraticCurveTo(w * 0.52, shoulderY + h * 0.10, w * 0.46, hipY + h * 0.16);
  ctx.quadraticCurveTo(w * 0.10, hipY + h * 0.24, -w * 0.30, hipY + h * 0.20);
  ctx.quadraticCurveTo(-w * 0.58, hipY + h * 0.02, -w * 0.30, shoulderY + h * 0.06);
  ctx.quadraticCurveTo(-w * 0.12, shoulderY - h * 0.05, 0, shoulderY - h * 0.04);
  ctx.fill();
  ctx.fillStyle = palette.cloakDark;
  ctx.beginPath();
  ctx.moveTo(-w * 0.30, shoulderY + h * 0.06);
  ctx.quadraticCurveTo(-w * 0.58, hipY + h * 0.02, -w * 0.30, hipY + h * 0.20);
  ctx.quadraticCurveTo(-w * 0.05, hipY + h * 0.16, -w * 0.02, shoulderY + h * 0.02);
  ctx.closePath();
  ctx.fill();

  // Belt + satchel.
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(-w * 0.30, hipY - h * 0.015, w * 0.66, h * 0.045);
  ctx.fillStyle = "#92400e";
  ctx.fillRect(-w * 0.42, hipY + h * 0.03, w * 0.30, h * 0.13);

  // Front arm reaching toward the river, staff planted ahead.
  ctx.strokeStyle = palette.cloakDark;
  ctx.lineWidth = h * 0.065;
  ctx.beginPath();
  ctx.moveTo(w * 0.16, shoulderY + h * 0.05);
  ctx.lineTo(w * 0.52, shoulderY + h * 0.24);
  ctx.stroke();
  ctx.strokeStyle = palette.staff;
  ctx.lineWidth = h * 0.035;
  ctx.beginPath();
  ctx.moveTo(w * 0.56, shoulderY - h * 0.10);
  ctx.lineTo(w * 0.60, -h * 0.02);
  ctx.stroke();
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.arc(w * 0.56, shoulderY - h * 0.13, h * 0.045, 0, Math.PI * 2);
  ctx.fill();

  // Head, hair cap, determined eye looking across the river.
  ctx.fillStyle = palette.skin;
  ctx.beginPath();
  ctx.arc(w * 0.04, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.hair;
  ctx.beginPath();
  ctx.arc(w * 0.01, headY - headR * 0.28, headR * 1.02, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(w * 0.04, headY - headR * 0.55, -headR * 0.9, headY - headR * 0.2);
  ctx.fill();
  ctx.fillStyle = "#1c1917";
  ctx.beginPath();
  ctx.arc(w * 0.04 + headR * 0.45, headY + headR * 0.05, headR * 0.13, 0, Math.PI * 2);
  ctx.fill();

  // Scarf streaming behind — the twin's streams the opposite way because
  // the whole figure is mirrored.
  ctx.fillStyle = palette.scarf;
  ctx.beginPath();
  ctx.moveTo(-w * 0.05, shoulderY + h * 0.01);
  ctx.quadraticCurveTo(-w * 0.62, shoulderY - h * 0.06 + Math.sin(stride * 1.7) * h * 0.03, -w * 0.78, shoulderY + h * 0.16);
  ctx.quadraticCurveTo(-w * 0.42, shoulderY + h * 0.17, -w * 0.02, shoulderY + h * 0.11);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-w * 0.16, shoulderY - h * 0.015, w * 0.42, h * 0.075);

  ctx.restore();
}

// Name banner under a figure: YOU / YOUR MIRROR, readable at 300px.
export function drawNameTag(ctx, x, y, text, bg) {
  ctx.save();
  ctx.font = "800 19px system-ui, sans-serif";
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y, w, 28, 14);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 15);
  ctx.restore();
}
