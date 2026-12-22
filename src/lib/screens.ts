import { CYAN, VIOLET } from "./textures";

type Ctx = CanvasRenderingContext2D;

function rnd(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/** Marco de vidrio con borde cian brillante. */
export function glassFrame(ctx: Ctx, w: number, h: number, r = 30, alpha = 0.82) {
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, `rgba(8,34,58,${alpha})`);
  g.addColorStop(1, `rgba(6,16,36,${alpha})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, h - 16, r);
  ctx.fill();
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 6;
  ctx.shadowColor = CYAN;
  ctx.shadowBlur = 26;
  ctx.stroke();
  ctx.shadowBlur = 0;
  // brillo interior sutil
  ctx.strokeStyle = "rgba(160,235,255,0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(22, 22, w - 44, h - 44, r - 8);
  ctx.stroke();
}

/** Pantalla izquierda: editor de código con árbol de archivos. */
export function drawCodeEditor(ctx: Ctx, w: number, h: number) {
  glassFrame(ctx, w, h);
  const r = rnd(11);
  // sidebar
  ctx.fillStyle = "rgba(10,40,70,0.55)";
  ctx.fillRect(30, 30, 190, h - 60);
  // logos React + TS
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 5;
  ctx.shadowColor = CYAN;
  ctx.shadowBlur = 14;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(95, 95, 46, 17, (i * Math.PI) / 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = CYAN;
  ctx.beginPath();
  ctx.arc(95, 95, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#2f74c0";
  ctx.beginPath();
  ctx.roundRect(150, 55, 52, 52, 6);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "800 28px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TS", 176, 83);
  // árbol de archivos
  const tree = [
    [0, 1], [1, 0], [1, 0], [1, 1], [2, 0], [2, 0], [2, 0], [1, 1], [2, 0], [2, 0], [1, 0], [1, 0], [0, 1], [1, 0], [1, 0], [1, 0],
  ];
  tree.forEach(([lvl, folder], i) => {
    const y = 160 + i * 25;
    const x = 52 + lvl * 20;
    ctx.fillStyle = folder ? "#f5c451" : "#8fb4d8";
    ctx.beginPath();
    ctx.roundRect(x, y - 6, 14, 12, 3);
    ctx.fill();
    ctx.fillStyle = "rgba(190,215,240,0.8)";
    ctx.beginPath();
    ctx.roundRect(x + 22, y - 4, 40 + r() * 70, 8, 4);
    ctx.fill();
  });
  // pestañas
  for (let t = 0; t < 3; t++) {
    ctx.fillStyle = t === 0 ? "rgba(34,211,238,0.28)" : "rgba(30,60,90,0.5)";
    ctx.beginPath();
    ctx.roundRect(240 + t * 150, 38, 138, 34, 8);
    ctx.fill();
    ctx.fillStyle = "rgba(220,240,255,0.8)";
    ctx.beginPath();
    ctx.roundRect(256 + t * 150, 51, 80, 8, 4);
    ctx.fill();
  }
  // código
  const cols = [CYAN, VIOLET, "#f472b6", "#a3e635", "#fbbf24", "#e6f1ff", "#60a5fa"];
  for (let row = 0; row < 19; row++) {
    const y = 105 + row * 26;
    ctx.fillStyle = "rgba(120,160,200,0.55)";
    ctx.font = "16px monospace";
    ctx.textAlign = "right";
    ctx.fillText(String(row + 1), 272, y + 6);
    let x = 292 + Math.floor(r() * 4) * 28;
    const parts = 2 + Math.floor(r() * 5);
    for (let p = 0; p < parts; p++) {
      const len = 26 + r() * 110;
      ctx.fillStyle = cols[Math.floor(r() * cols.length)];
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.roundRect(x, y - 2, len, 12, 5);
      ctx.fill();
      x += len + 12;
      if (x > w - 70) break;
    }
  }
  ctx.globalAlpha = 1;
}

function stackIcon(ctx: Ctx, x: number, y: number, s: number, color: string) {
  for (let i = 0; i < 3; i++) {
    const yy = y + i * s * 0.34;
    const g = ctx.createLinearGradient(x, yy, x + s, yy + s * 0.3);
    g.addColorStop(0, color);
    g.addColorStop(1, "#1b64c8");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, yy, s, s * 0.28, 8);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(x + s * 0.15, yy + s * 0.14, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Pantalla central: diagrama de arquitectura. */
export function drawArchitecture(ctx: Ctx, w: number, h: number) {
  glassFrame(ctx, w, h);
  const nodes: [number, number][] = [
    [w * 0.5, h * 0.3],
    [w * 0.2, h * 0.55],
    [w * 0.8, h * 0.55],
    [w * 0.5, h * 0.76],
  ];
  // conexiones
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 4;
  ctx.shadowColor = CYAN;
  ctx.shadowBlur = 12;
  const links = [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3]];
  links.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(nodes[a][0], nodes[a][1]);
    ctx.lineTo(nodes[b][0], nodes[b][1]);
    ctx.stroke();
  });
  ctx.shadowBlur = 0;
  links.forEach(([a, b]) => {
    const mx = (nodes[a][0] + nodes[b][0]) / 2;
    const my = (nodes[a][1] + nodes[b][1]) / 2;
    ctx.fillStyle = "#e6f9ff";
    ctx.beginPath();
    ctx.arc(mx, my, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  nodes.forEach(([x, y], i) => {
    const s = i === 0 ? 120 : 96;
    stackIcon(ctx, x - s / 2, y - s * 0.5, s, i === 3 ? "#4ba3ff" : "#35c9ff");
    ctx.fillStyle = "rgba(210,235,255,0.85)";
    ctx.beginPath();
    ctx.roundRect(x - 44, y + s * 0.62, 88, 10, 5);
    ctx.fill();
  });
  // encabezado
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(54 + i * 24, 50, 7, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Pantalla derecha: cerebro IA + lista de módulos. */
export function drawBrain(ctx: Ctx, w: number, h: number) {
  glassFrame(ctx, w, h);
  const r = rnd(5);
  // puntos con forma de cerebro (dos lóbulos)
  const pts: [number, number][] = [];
  const cx = w * 0.33;
  const cy = h * 0.5;
  while (pts.length < 130) {
    const x = (r() * 2 - 1) * 1;
    const y = (r() * 2 - 1) * 1;
    const inA = ((x + 0.28) / 0.62) ** 2 + ((y + 0.05) / 0.62) ** 2 < 1;
    const inB = ((x - 0.28) / 0.62) ** 2 + ((y + 0.05) / 0.62) ** 2 < 1;
    const inC = ((x) / 0.4) ** 2 + ((y - 0.55) / 0.34) ** 2 < 1;
    if (inA || inB || inC) pts.push([cx + x * 230, cy + y * 190]);
  }
  ctx.lineWidth = 1.6;
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
      if (d < 70) {
        ctx.strokeStyle = `rgba(34,211,238,${0.5 - d / 160})`;
        ctx.beginPath();
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo(pts[j][0], pts[j][1]);
        ctx.stroke();
      }
    }
  ctx.shadowColor = CYAN;
  ctx.shadowBlur = 14;
  pts.forEach(([x, y], i) => {
    ctx.fillStyle = i % 9 === 0 ? "#ff7ad9" : "#bff6ff";
    ctx.beginPath();
    ctx.arc(x, y, i % 9 === 0 ? 5.5 : 3.6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.shadowBlur = 0;
  // lista de módulos
  const colors = ["#3b82f6", "#22d3ee", "#a855f7", "#f472b6", "#fbbf24", "#34d399"];
  for (let i = 0; i < 6; i++) {
    const y = 90 + i * 78;
    ctx.fillStyle = "rgba(20,60,95,0.7)";
    ctx.beginPath();
    ctx.roundRect(w * 0.62, y, w * 0.33, 58, 14);
    ctx.fill();
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.arc(w * 0.62 + 32, y + 29, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(220,240,255,0.85)";
    ctx.beginPath();
    ctx.roundRect(w * 0.62 + 62, y + 18, 80 + r() * 70, 9, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(160,190,220,0.6)";
    ctx.beginPath();
    ctx.roundRect(w * 0.62 + 62, y + 34, 50 + r() * 60, 7, 3);
    ctx.fill();
  }
}

/** HUD sobre la superficie del escritorio: radar, barras y anillos. */
export function drawDeskHud(ctx: Ctx, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.shadowColor = CYAN;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = CYAN;
  const ring = (x: number, y: number, rad: number, lw = 3, a = 0.9) => {
    ctx.lineWidth = lw;
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.stroke();
  };
  // radar izquierda
  [150, 110, 70, 30].forEach((rad, i) => ring(180, 250, rad, 3, 0.9 - i * 0.12));
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(180, 250);
  ctx.lineTo(300, 180);
  ctx.moveTo(30, 250);
  ctx.lineTo(330, 250);
  ctx.moveTo(180, 100);
  ctx.lineTo(180, 400);
  ctx.stroke();
  // barras
  ctx.globalAlpha = 0.95;
  const bars = [60, 110, 80, 150, 120, 180, 140, 200];
  bars.forEach((b, i) => {
    ctx.fillStyle = CYAN;
    ctx.fillRect(420 + i * 28, 360 - b, 18, b);
  });
  // anillo central grande
  ring(w * 0.58, h * 0.5, 175, 4);
  ring(w * 0.58, h * 0.5, 135, 2, 0.7);
  ring(w * 0.58, h * 0.5, 95, 3, 0.8);
  // arcos derecha
  ring(w * 0.86, h * 0.45, 110, 3, 0.8);
  ring(w * 0.86, h * 0.45, 70, 5, 0.9);
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

/** Fila/ítem del panel de especialidades (con ícono y chevron). */
export function drawRow(ctx: Ctx, w: number, h: number, icon: string, label: string) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "rgba(8,32,56,0.78)";
  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, 26);
  ctx.fill();
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 4;
  ctx.shadowColor = CYAN;
  ctx.shadowBlur = 16;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = CYAN;
  ctx.font = `700 ${h * 0.5}px system-ui, "Segoe UI Symbol", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(icon, h * 0.62, h / 2 + 3);
  ctx.fillStyle = "#e6f1ff";
  ctx.textAlign = "left";
  ctx.font = `600 ${h * 0.34}px system-ui, "Segoe UI", sans-serif`;
  ctx.fillText(label, h * 1.15, h / 2 + 3);
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(w - h * 0.7, h / 2 - h * 0.17);
  ctx.lineTo(w - h * 0.52, h / 2);
  ctx.lineTo(w - h * 0.7, h / 2 + h * 0.17);
  ctx.stroke();
}

/** Placa del panel de especialidades con título. */
export function drawSpecPlate(ctx: Ctx, w: number, h: number) {
  glassFrame(ctx, w, h, 40, 0.7);
  ctx.fillStyle = "#e6f1ff";
  ctx.font = "700 64px system-ui, 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Especialidades", 70, 90);
}
