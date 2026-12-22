"use client";

import { useEffect, useRef, useState } from "react";
import { whatsappUrl } from "@/lib/config";
import { useStore } from "@/lib/store";

/** Robot asistente flotante con acceso directo a WhatsApp. */
export default function AiAssistant() {
  const panel = useStore((s) => s.assistant);
  const setPanel = useStore((s) => s.setAssistant);
  const [bubble, setBubble] = useState(false);
  const show = useStore((s) => s.show);
  const wa = whatsappUrl();
  const panelRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const show = setTimeout(() => setBubble(true), 2500);
    const hide = setTimeout(() => setBubble(false), 11000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  useEffect(() => {
    if (!panel) return;
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanel(false);
      btnRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, setPanel]);

  const goContact = () => {
    show("contacto");
  };

  return (
    <div className="ai">
      {panel && (
        <div className="ai-panel" role="dialog" aria-label="Asistente" ref={panelRef} tabIndex={-1}>
          <button className="x" onClick={() => setPanel(false)} aria-label="Cerrar asistente">
            ×
          </button>
          <p className="ai-name">MB-Bot</p>
          <p>¡Hola! Soy el asistente de Martin. ¿Querés charlar sobre un proyecto?</p>
          {wa ? (
            <a className="btn wa" href={wa} target="_blank" rel="noopener noreferrer">
              <WaIcon /> Escribir por WhatsApp
            </a>
          ) : (
            <span className="btn wa off" aria-disabled="true" title="Número pendiente de configurar">
              <WaIcon /> WhatsApp (próximamente)
            </span>
          )}
          <button className="btn ghost sm" onClick={goContact}>
            Otras formas de contacto
          </button>
        </div>
      )}
      {!panel && bubble && (
        <button className="ai-bubble" onClick={() => { setBubble(false); setPanel(true); }}>
          ¿Hablamos? 👋
        </button>
      )}
      <button
        ref={btnRef}
        className="ai-btn"
        onClick={() => {
          setBubble(false);
          setPanel(!panel);
        }}
        aria-label="Abrir asistente y WhatsApp"
        aria-expanded={panel}
      >
        <svg viewBox="0 0 96 96" width="64" height="64" aria-hidden="true">
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#1b2b4a" />
              <stop offset="1" stopColor="#0b1426" />
            </linearGradient>
          </defs>
          <line x1="48" y1="10" x2="48" y2="22" stroke="#22d3ee" strokeWidth="3" />
          <circle className="ai-ant" cx="48" cy="9" r="4.5" fill="#22d3ee" />
          <rect x="14" y="40" width="7" height="18" rx="3" fill="#22d3ee" />
          <rect x="75" y="40" width="7" height="18" rx="3" fill="#22d3ee" />
          <rect x="20" y="22" width="56" height="54" rx="18" fill="url(#g)" stroke="#22d3ee" strokeWidth="3" />
          <rect x="28" y="36" width="40" height="24" rx="11" fill="#04101c" />
          <g className="ai-eyes">
            <circle cx="40" cy="48" r="5" fill="#22d3ee" />
            <circle cx="56" cy="48" r="5" fill="#22d3ee" />
          </g>
          <path d="M40 66 Q48 71 56 66" stroke="#a855f7" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
        <span className="ai-wa" aria-hidden="true">
          <WaIcon />
        </span>
      </button>
    </div>
  );
}

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8 0-1.3.7-1.9.9-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.2 1.5Z" />
    </svg>
  );
}
