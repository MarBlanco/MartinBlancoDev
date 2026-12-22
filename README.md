<div align="center">

# Martin Blanco

**Full Stack Developer · AI Engineer**

Creo soluciones digitales que conectan tecnología, IA y negocio.

<img src="public/portfolio-bg.png" alt="Portafolio holográfico interactivo" width="860" />

</div>

## Perfil

Desarrollo aplicaciones web y móviles, plataformas SaaS y soluciones con IA que convierten ideas en productos reales y escalables, de principio a fin: del diseño y el backend al despliegue.

| Área | Qué hago |
| --- | --- |
| **Aplicaciones web** | Frontends rápidos y backends sólidos, pensados para crecer. |
| **Aplicaciones móviles** | Apps multiplataforma con buena experiencia de usuario. |
| **Soluciones con IA** | LLMs, agentes y automatización integrados en productos reales. |
| **Plataformas SaaS** | Del MVP a producción: auth, pagos, multi-tenant y despliegue. |
| **Automatización** | Flujos que eliminan trabajo manual y conectan sistemas. |

## Stack

`React` · `Next.js` · `TypeScript` · `Node.js` · `Python` · `PostgreSQL` · `React Native` · `LLMs / Agentes / RAG` · `Cloud & DevOps`

## Este repositorio

Mi portafolio personal: una escena futurista e interactiva. La imagen es el fondo y encima hay zonas clicables (menú, pantallas de código, arquitectura e IA, panel de Especialidades, robot asistente) que abren cada sección.

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- Zonas interactivas definidas en [`src/lib/hotspots.ts`](src/lib/hotspots.ts), con contornos SVG que siguen la forma de cada elemento
- Contenido de las secciones en [`src/lib/content.ts`](src/lib/content.ts)
- Asistente flotante con acceso a WhatsApp
- Accesible: cada zona tiene etiqueta, navegación por teclado (`1`–`4`, `←` `→`, `Esc`) y contenido en HTML para lectores de pantalla

> `src/components/Scene.tsx`, `Room.tsx`, `Hologram.tsx` y `Avatar.tsx` guardan una versión anterior en 3D (Three.js / React Three Fiber) que hoy no se muestra.

### Ejecutar en local

```bash
npm install
npm run dev
```

Abrir <http://localhost:3000>.

### Configuración opcional

Los datos de contacto se leen de variables públicas (crear `.env.local`, que no se versiona):

```
NEXT_PUBLIC_WHATSAPP=
NEXT_PUBLIC_EMAIL=
NEXT_PUBLIC_GITHUB=
NEXT_PUBLIC_LINKEDIN=
NEXT_PUBLIC_CV=
```

## Contacto

GitHub: [@MarBlanco](https://github.com/MarBlanco)
