/** Imagen de fondo (px) y zonas interactivas, en píxeles de la imagen. */
export const BG = { w: 1671, h: 941, src: "/portfolio-bg.png" };

export type Hotspot = {
  id: string;
  /** sección que abre, o "inicio" / "asistente" */
  target: string;
  label: string;
  /** x, y, ancho, alto en px de la imagen */
  box: [number, number, number, number];
  kind: "nav" | "btn" | "zone" | "row";
  /** contorno exacto (px de la imagen); si existe, `box` se calcula de aquí */
  poly?: [number, number][];
  /** radio de las esquinas del contorno dibujado (px de la imagen) */
  radius?: number;
  /** false = sin resalte dibujado (solo clic y etiqueta) */
  glow?: false;
};

/** Contorno con esquinas redondeadas (curvas cuadráticas en cada vértice). */
export function roundedPath(pts: [number, number][], r: number): string {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const l1 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]);
    const l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const t1 = Math.min(r, l1 / 2) / l1;
    const t2 = Math.min(r, l2 / 2) / l2;
    const a = [p1[0] + (p0[0] - p1[0]) * t1, p1[1] + (p0[1] - p1[1]) * t1];
    const b = [p1[0] + (p2[0] - p1[0]) * t2, p1[1] + (p2[1] - p1[1]) * t2];
    d += `${i ? "L" : "M"}${a[0].toFixed(1)},${a[1].toFixed(1)}Q${p1[0]},${p1[1]} ${b[0].toFixed(1)},${b[1].toFixed(1)}`;
  }
  return d + "Z";
}

const bbox = (p: [number, number][]): [number, number, number, number] => {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
};

const P = (
  id: string,
  target: string,
  label: string,
  kind: Hotspot["kind"],
  poly: [number, number][],
  radius = 6,
): Hotspot => ({ id, target, label, kind, poly, radius, box: bbox(poly) });

const base: Hotspot[] = [
  // barra superior
  { id: "logo", target: "inicio", label: "Inicio (logo MB)", box: [105, 12, 345, 56], kind: "nav" },
  { id: "nav-inicio", target: "inicio", label: "Inicio", box: [722, 18, 86, 46], kind: "nav" },
  { id: "nav-sobre", target: "sobre-mi", label: "Sobre mí", box: [852, 18, 118, 46], kind: "nav" },
  { id: "nav-tec", target: "tecnologias", label: "Tecnologías", box: [1022, 18, 146, 46], kind: "nav" },
  { id: "nav-proy", target: "proyectos", label: "Proyectos", box: [1212, 18, 130, 46], kind: "nav" },
  { id: "nav-cont", target: "contacto", label: "Contacto", box: [1388, 18, 124, 46], kind: "nav" },
  // botón del héroe
  { id: "btn-conoceme", target: "sobre-mi", label: "Conóceme", box: [100, 538, 204, 54], kind: "btn" },
  // elementos de la escena
  { id: "z-robot", target: "asistente", label: "Asistente MB-Bot", box: [572, 160, 140, 148], kind: "zone", glow: false },
  { id: "z-arch", target: "tecnologias", label: "Tecnologías (arquitectura)", box: [714, 340, 208, 124], kind: "zone" },
  { id: "z-cube", target: "tecnologias", label: "Stack tecnológico", box: [770, 512, 100, 94], kind: "zone", glow: false },
  { id: "z-avatar", target: "sobre-mi", label: "Sobre mí", box: [1085, 318, 250, 480], kind: "zone", glow: false },
  // panel Especialidades
];

const polys: Hotspot[] = [
  P("z-code", "proyectos", "Proyectos (código)", "zone", [[462, 269], [698, 343], [706, 352], [704, 466], [697, 477], [456, 541], [450, 534], [451, 280]]),
  P("z-ia", "esp-ia", "Soluciones con IA", "zone", [[942, 338], [1105, 295], [1115, 306], [1116, 490], [1112, 497], [947, 479], [937, 470], [934, 352]]),
  P("r-web", "esp-web", "Aplicaciones Web", "row", [[1302, 282], [1607, 259], [1608, 325], [1304, 339]], 12),
  P("r-movil", "esp-movil", "Aplicaciones Móviles", "row", [[1304, 349], [1608, 336], [1608, 396], [1305, 400]], 12),
  P("r-ia", "esp-ia", "Soluciones con IA", "row", [[1305, 409], [1608, 405], [1608, 465], [1306, 460]], 12),
  P("r-saas", "esp-saas", "Plataformas SaaS", "row", [[1320, 472], [1608, 474], [1609, 534], [1320, 522]], 12),
  P("r-auto", "esp-auto", "Automatización", "row", [[1320, 531], [1609, 545], [1609, 608], [1322, 598]], 12),
];

export const hotspots: Hotspot[] = [...base, ...polys];

/** Silueta del avatar (cabeza, pelo, cuello): el brillo de las pantallas queda detrás. */
export const avatarMask: [number, number][] = [
  [1152, 314], [1200, 306], [1280, 306], [1280, 520], [1140, 520], [1130, 486], [1120, 477], [1117, 465],
  [1114, 452], [1106, 440], [1099, 411], [1110, 399], [1100, 395], [1090, 380], [1094, 360], [1101, 345],
  [1117, 332], [1132, 325],
];
