"use client";

import Image from "next/image";
import { useState } from "react";
import AiAssistant from "./AiAssistant";
import Overlay from "./Overlay";
import { dockSections, specialties } from "@/lib/content";
import { avatarMask, BG, hotspots, roundedPath } from "@/lib/hotspots";
import { useStore } from "@/lib/store";

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

export default function Experience() {
  const open = useStore((s) => s.open);
  const show = useStore((s) => s.show);
  const close = useStore((s) => s.close);
  const setAssistant = useStore((s) => s.setAssistant);

  const [hot, setHot] = useState<string | null>(null);

  const act = (target: string) => {
    if (target === "inicio") {
      close();
      setAssistant(false);
    } else if (target === "asistente") {
      close();
      setAssistant(true);
    } else show(target);
  };

  return (
    <div className="stage">
      <div className="scene">
        <Image
          className="bg"
          src={BG.src}
          width={BG.w}
          height={BG.h}
          alt="Escritorio holográfico: pantallas de código, arquitectura e IA, cubo del stack, robot asistente y panel de especialidades"
          priority
          draggable={false}
        />
        <svg className="glow" viewBox={`0 0 ${BG.w} ${BG.h}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id="soft" x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation="1.6" />
            </filter>
            <mask id="behindAvatar" maskUnits="userSpaceOnUse" x="0" y="0" width={BG.w} height={BG.h}>
              <rect width={BG.w} height={BG.h} fill="#fff" />
              <polygon points={avatarMask.map((q) => q.join(",")).join(" ")} fill="#000" filter="url(#soft)" />
            </mask>
          </defs>
          <g mask="url(#behindAvatar)">
          {hotspots.filter((h) => h.glow !== false).map((h) => {
            const on = hot === h.id || open === h.target;
            const [x, y, w, hh] = h.box;
            return h.poly ? (
              <path key={h.id} className={on ? "on" : ""} d={roundedPath(h.poly, h.radius ?? 6)} />
            ) : (
              <rect key={h.id} className={on ? "on" : ""} x={x} y={y} width={w} height={hh} rx={h.kind === "btn" ? hh / 2 : 14} />
            );
          })}
          </g>
        </svg>
        {hotspots.map((h) => {
          const [x, y, w, hh] = h.box;
          return (
            <span key={h.id}>
              <button
                className="hs"
                style={{
                  left: pct(x, BG.w),
                  top: pct(y, BG.h),
                  width: pct(w, BG.w),
                  height: pct(hh, BG.h),
                  clipPath: h.poly
                    ? `polygon(${h.poly.map((q) => `${((q[0] - x) / w) * 100}% ${((q[1] - y) / hh) * 100}%`).join(",")})`
                    : undefined,
                }}
                aria-label={h.label}
                aria-current={open === h.target ? "page" : undefined}
                onClick={() => act(h.target)}
                onMouseEnter={() => setHot(h.id)}
                onMouseLeave={() => setHot(null)}
                onFocus={() => setHot(h.id)}
                onBlur={() => setHot(null)}
              />
            </span>
          );
        })}
      </div>

      {/* Atajos en HTML real: móvil (la imagen es horizontal) y accesibilidad */}
      <nav className="quick" aria-label="Secciones">
        {[...dockSections, ...specialties].map((s) => (
          <button key={s.id} className={open === s.id ? "on" : ""} onClick={() => show(s.id)}>
            {s.label}
          </button>
        ))}
      </nav>

      <Overlay />
      <AiAssistant />
    </div>
  );
}
