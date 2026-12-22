"use client";

import { useEffect, useRef } from "react";
import { allSections, dockSections } from "@/lib/content";
import { contactLinks } from "@/lib/config";
import { useStore } from "@/lib/store";

const ORDER = dockSections.map((d) => d.id);

export default function Overlay() {
  const open = useStore((s) => s.open);
  const show = useStore((s) => s.show);
  const close = useStore((s) => s.close);
  const section = open ? allSections[open] : null;
  const modalRef = useRef<HTMLElement>(null);

  const go = show;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === "Escape") {
        // si el asistente está abierto, su propio Esc lo cierra primero
        if (document.querySelector(".ai-panel")) return;
        return close();
      }
      if (e.key >= "1" && e.key <= "4") return go(ORDER[Number(e.key) - 1]);
      const idx = open ? ORDER.indexOf(open) : -1;
      if (e.key === "ArrowRight") go(ORDER[(idx + 1) % ORDER.length]);
      if (e.key === "ArrowLeft") go(ORDER[(idx <= 0 ? ORDER.length : idx) - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go, open]);

  const idx = open ? ORDER.indexOf(open) : -1;

  useEffect(() => {
    if (open) modalRef.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div className="ui">
      {section && (
        <aside className="modal" role="dialog" aria-label={section.title} key={section.id} ref={modalRef} tabIndex={-1}>
          <button className="x" onClick={close} aria-label="Cerrar">
            ×
          </button>
          <h2>{section.title}</h2>
          {section.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {section.tags && (
            <div className="tags">
              {section.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          )}
          {section.links && (
            <div className="links">
              {contactLinks.map((l) =>
                l.href ? (
                  <a
                    key={l.label}
                    className="btn sm"
                    href={l.href}
                    {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {l.label}
                  </a>
                ) : (
                  <span key={l.label} className="btn sm off" aria-disabled="true" title="Próximamente">
                    {l.label}
                  </span>
                ),
              )}
            </div>
          )}
          {section.goto && (
            <div className="links">
              {section.goto.map((id) => (
                <button key={id} className="btn sm ghost" onClick={() => go(id)}>
                  {allSections[id].label} →
                </button>
              ))}
            </div>
          )}
          {idx >= 0 && (
            <div className="pager">
              <button onClick={() => go(ORDER[(idx + ORDER.length - 1) % ORDER.length])}>
                ← Anterior
              </button>
              <span>
                {idx + 1} / {ORDER.length}
              </span>
              <button onClick={() => go(ORDER[(idx + 1) % ORDER.length])}>
                Siguiente →
              </button>
            </div>
          )}
        </aside>
      )}

    </div>
  );
}
