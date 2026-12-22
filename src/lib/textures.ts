import * as THREE from "three";

export const CYAN = "#22d3ee";
export const VIOLET = "#a855f7";
export const ORANGE = "#ff9a2e";

export function canvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Color HDR (>1) para que el bloom lo haga brillar. */
export function glow(hex: string, k = 2.2) {
  return new THREE.Color(hex).multiplyScalar(k);
}

export function drawDockButton(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  icon: string,
  label: string,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "rgba(6,30,52,0.88)";
  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 54);
  ctx.fill();
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 8;
  ctx.shadowColor = CYAN;
  ctx.shadowBlur = 28;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = CYAN;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${h * 0.34}px system-ui, "Segoe UI Symbol", sans-serif`;
  ctx.fillText(icon, w / 2, h * 0.42);
  ctx.fillStyle = "#e6f1ff";
  ctx.font = `600 ${h * 0.12}px system-ui, "Segoe UI", sans-serif`;
  ctx.fillText(label, w / 2, h * 0.78);
}
