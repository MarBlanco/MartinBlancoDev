/**
 * Datos de contacto del sitio.
 * Completá los valores acá o por variables de entorno (.env.local):
 *   NEXT_PUBLIC_WHATSAPP=5491122334455   (código de país + número, sólo dígitos)
 *   NEXT_PUBLIC_EMAIL, NEXT_PUBLIC_GITHUB, NEXT_PUBLIC_LINKEDIN, NEXT_PUBLIC_CV
 * Si un valor está vacío, su botón aparece deshabilitado ("próximamente").
 */
/** Sólo se aceptan URLs http(s); cualquier otra cosa se descarta. */
const safeUrl = (v?: string) => (v && /^https?:\/\//i.test(v) ? v : "");

export const SITE = {
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, ""),
  whatsappMessage: "Hola Martin, vi tu portafolio y me gustaría hablar de un proyecto.",
  email: process.env.NEXT_PUBLIC_EMAIL ?? "",
  github: safeUrl(process.env.NEXT_PUBLIC_GITHUB),
  linkedin: safeUrl(process.env.NEXT_PUBLIC_LINKEDIN),
  cv: safeUrl(process.env.NEXT_PUBLIC_CV),
};

export function whatsappUrl(): string | null {
  if (!SITE.whatsapp) return null;
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappMessage)}`;
}

export type ActionLink = {
  label: string;
  href: string | null;
  external?: boolean;
};

export const contactLinks: ActionLink[] = [
  { label: "WhatsApp", href: whatsappUrl(), external: true },
  { label: "Email", href: SITE.email ? `mailto:${SITE.email}` : null },
  { label: "LinkedIn", href: SITE.linkedin || null, external: true },
  { label: "GitHub", href: SITE.github || null, external: true },
  { label: "Descargar CV", href: SITE.cv || null, external: true },
];
