import Experience from "@/components/Experience";
import { dockSections, specialties } from "@/lib/content";

export default function Home() {
  return (
    <>
      <Experience />
      {/* Contenido accesible / SEO (la experiencia 3D lo duplica visualmente) */}
      <main className="sr-only">
        <p>Martin Blanco — Full Stack Developer &amp; AI Engineer</p>
        {[...dockSections, ...specialties].map((s) => (
          <section key={s.id}>
            <h2>{s.title}</h2>
            {s.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        ))}
      </main>
    </>
  );
}
