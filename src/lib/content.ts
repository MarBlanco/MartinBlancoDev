import * as THREE from "three";

export type Section = {
  id: string;
  label: string;
  icon: string;
  title: string;
  body: string[];
  tags?: string[];
  /** botones que llevan a otras secciones */
  goto?: string[];
  /** muestra los links de contacto */
  links?: boolean;
};

/** Botones del dock holográfico (al alcance del avatar). */
export const dockSections: Section[] = [
  {
    id: "sobre-mi",
    label: "Sobre mí",
    icon: "◉",
    title: "Sobre mí",
    body: [
      "Soy Martin Blanco, Full Stack Developer y AI Engineer.",
      "Convierto ideas en productos reales y escalables: aplicaciones web y móviles, plataformas SaaS y soluciones con IA integrada.",
      "[Texto provisorio: reemplazalo con tu historia, experiencia y lo que te diferencia.]",
    ],
    goto: ["tecnologias", "contacto"],
  },
  {
    id: "tecnologias",
    label: "Tecnologías",
    icon: "</>",
    title: "Tecnologías",
    body: ["El stack con el que construyo productos de principio a fin."],
    tags: [
      "React",
      "TypeScript",
      "Node.js",
      "Python",
      "PostgreSQL",
      "LLMs / IA",
      "Cloud & DevOps",
      "Three.js",
    ],
    goto: ["proyectos"],
  },
  {
    id: "proyectos",
    label: "Proyectos",
    icon: "▦",
    title: "Proyectos",
    body: [
      "[Proyecto 1] — descripción corta, stack y resultado.",
      "[Proyecto 2] — descripción corta, stack y resultado.",
      "[Proyecto 3] — descripción corta, stack y resultado.",
    ],
    goto: ["contacto"],
  },
  {
    id: "contacto",
    label: "Contacto",
    icon: "✉",
    title: "Contacto",
    body: [
      "¿Tenés una idea o un proyecto? Hablemos.",
      "Elegí cómo preferís contactarme:",
    ],
    links: true,
  },
];

/** Paneles holográficos grandes (especialidades). */
export const specialties: Section[] = [
  {
    id: "esp-web",
    label: "Aplicaciones Web",
    icon: "▭",
    title: "Aplicaciones Web",
    body: ["Frontends rápidos y backends sólidos, pensados para crecer."],
    tags: ["React", "Next.js", "Node.js", "APIs"],
    goto: ["proyectos", "contacto"],
  },
  {
    id: "esp-movil",
    label: "Aplicaciones Móviles",
    icon: "▯",
    title: "Aplicaciones Móviles",
    body: ["Apps multiplataforma con buena experiencia de usuario."],
    tags: ["React Native", "Expo"],
    goto: ["proyectos", "contacto"],
  },
  {
    id: "esp-ia",
    label: "Soluciones con IA",
    icon: "✦",
    title: "Soluciones con IA",
    body: ["LLMs, agentes y automatización integrados en productos reales."],
    tags: ["LLMs", "Agentes", "RAG", "Python"],
    goto: ["proyectos", "contacto"],
  },
  {
    id: "esp-saas",
    label: "Plataformas SaaS",
    icon: "◈",
    title: "Plataformas SaaS",
    body: ["Del MVP a producción: auth, pagos, multi-tenant y despliegue."],
    tags: ["SaaS", "PostgreSQL", "Cloud"],
    goto: ["proyectos", "contacto"],
  },
  {
    id: "esp-auto",
    label: "Automatización",
    icon: "⚙",
    title: "Automatización",
    body: ["Flujos que eliminan trabajo manual y conectan sistemas."],
    tags: ["Workflows", "Integraciones"],
    goto: ["proyectos", "contacto"],
  },
];

export const allSections: Record<string, Section> = Object.fromEntries(
  [...dockSections, ...specialties].map((s) => [s.id, s]),
);

export const stats = [
  ["+10", "Proyectos reales"],
  ["5", "Áreas de especialidad"],
  ["IA", "Integrada en productos"],
  ["SaaS", "De principio a fin"],
];

/* ---------- Geometría compartida (coordenadas del mundo) ---------- */

export const DOCK_POS = new THREE.Vector3(0, 1.14, -0.62);
export const DOCK_ROT_X = -0.5;
const DOCK_LOCAL_X = [-0.52, -0.17, 0.17, 0.52];

export const dockItems = dockSections.map((s, i) => {
  const o = new THREE.Object3D();
  o.position.copy(DOCK_POS);
  o.rotation.x = DOCK_ROT_X;
  o.updateMatrixWorld(true);
  const local = new THREE.Vector3(DOCK_LOCAL_X[i], 0, 0.02);
  return { ...s, localX: DOCK_LOCAL_X[i], pos: o.localToWorld(local.clone()) };
});

/** Panel "Especialidades" (un solo panel inclinado con 5 filas). */
export const SPEC_POS = new THREE.Vector3(2.15, 1.95, -1.55);
export const SPEC_ROT = new THREE.Euler(0, -0.62, 0.07);
export const SPEC_SIZE = { w: 1.9, h: 2.2 };
export const SPEC_ROW_Y = [0.5, 0.2, -0.1, -0.4, -0.7];

export const specialtyItems = specialties.map((s, i) => {
  const o = new THREE.Object3D();
  o.position.copy(SPEC_POS);
  o.rotation.copy(SPEC_ROT);
  o.updateMatrixWorld(true);
  return {
    ...s,
    rowY: SPEC_ROW_Y[i],
    pos: o.localToWorld(new THREE.Vector3(0, SPEC_ROW_Y[i], 0.02)),
  };
});

/** Posición 3D del botón/panel de cada sección (a donde apunta el avatar). */
export const posById: Record<string, THREE.Vector3> = Object.fromEntries(
  [...dockItems, ...specialtyItems].map((i) => [i.id, i.pos]),
);
