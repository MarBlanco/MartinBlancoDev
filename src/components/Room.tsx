"use client";

import { Line, MeshReflectorMaterial, Sparkles } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { drawDeskHud } from "@/lib/screens";
import { CYAN, ORANGE, canvasTexture, glow } from "@/lib/textures";

function Strip({
  pos,
  size,
  color,
  k = 2.2,
  rot = [0, 0, 0],
}: {
  pos: [number, number, number];
  size: [number, number, number];
  color: string;
  k?: number;
  rot?: [number, number, number];
}) {
  return (
    <mesh position={pos} rotation={rot}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={glow(color, k)} toneMapped={false} />
    </mesh>
  );
}

/** Contorno del escritorio (x, z) — trapecio ancho adelante, angosto atrás. */
const DESK: [number, number][] = [
  [-3.0, -0.25],
  [2.3, -0.25],
  [1.7, -1.75],
  [-2.4, -1.75],
];
const DESK_Y = 0.84;

function Desk() {
  const hud = useMemo(() => canvasTexture(1024, 512, drawDeskHud), []);
  const kb = useMemo(
    () =>
      canvasTexture(1024, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = CYAN;
        ctx.lineWidth = 3;
        ctx.shadowColor = CYAN;
        ctx.shadowBlur = 10;
        const rows = 4;
        const cols = 14;
        const kw = (w - 40) / cols;
        const kh = (h - 30) / rows;
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            ctx.beginPath();
            ctx.roundRect(20 + c * kw + 4, 15 + r * kh + 4, kw - 8, kh - 8, 8);
            ctx.stroke();
          }
      }),
    [],
  );
  const geo = useMemo(() => {
    const shape = new THREE.Shape();
    DESK.forEach(([x, z], i) => (i ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  }, []);
  const inner = useMemo(
    () =>
      [...DESK, DESK[0]].map(([x, z]) => {
        const cx = -0.35, cz = -1.0, f = 0.93;
        return [cx + (x - cx) * f, DESK_Y + 0.089, cz + (z - cz) * f] as [number, number, number];
      }),
    [],
  );
  const outline = useMemo(
    () => [...DESK, DESK[0]].map(([x, z]) => [x, DESK_Y + 0.088, z] as [number, number, number]),
    [],
  );
  return (
    <group>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, DESK_Y, 0]}>
        <meshStandardMaterial color="#12365a" metalness={1} roughness={0.05} envMapIntensity={2.4} transparent opacity={0.9} />
      </mesh>
      <Line points={outline} color={glow(CYAN, 2.4)} lineWidth={2} toneMapped={false} />
      <Line points={inner} color={glow(CYAN, 1.2)} lineWidth={1} transparent opacity={0.55} toneMapped={false} />
      {/* brillo inferior del vidrio */}
      <Strip pos={[-0.35, DESK_Y - 0.02, -0.28]} size={[5.2, 0.012, 0.012]} color={ORANGE} k={2.2} />
      <Strip pos={[-0.35, DESK_Y - 0.02, -1.72]} size={[4.0, 0.012, 0.012]} color={CYAN} k={1.8} />
      {/* borde frontal luminoso */}
      <Strip pos={[-0.35, DESK_Y + 0.035, -0.25]} size={[5.3, 0.025, 0.025]} color={CYAN} k={2.4} />
      {/* HUD */}
      <mesh position={[-0.3, DESK_Y + 0.091, -1.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.6, 1.8]} />
        <meshBasicMaterial map={hud} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      {/* base luminosa del teclado y trackpad */}
      <mesh position={[0, DESK_Y + 0.09, -0.52]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.0, 0.32]} />
        <meshBasicMaterial color={glow(CYAN, 0.35)} transparent opacity={0.22} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh position={[0.72, DESK_Y + 0.091, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.07, 0.085, 32]} />
        <meshBasicMaterial color={glow(CYAN, 2)} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {/* teclado holográfico */}
      <mesh position={[0, DESK_Y + 0.093, -0.52]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.9, 0.225]} />
        <meshBasicMaterial map={kb} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      {/* patas / base */}
      {[-1.9, 1.3].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.42, -1.05]}>
            <boxGeometry args={[0.35, 0.84, 0.7]} />
            <meshStandardMaterial color="#070f1c" metalness={0.9} roughness={0.3} envMapIntensity={1.2} />
          </mesh>
          <Strip pos={[x + 0.18, 0.42, -0.7]} size={[0.02, 0.8, 0.02]} color={CYAN} k={1.8} />
        </group>
      ))}
      <mesh position={[-0.3, 0.5, -1.4]}>
        <boxGeometry args={[3.2, 0.8, 0.2]} />
        <meshStandardMaterial color="#060d18" metalness={0.8} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Chair() {
  return (
    <group position={[0, 0, 0.05]}>
      <mesh position={[0, 0.6, -0.05]}>
        <boxGeometry args={[0.6, 0.08, 0.55]} />
        <meshStandardMaterial color="#0e1626" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.05, 0.29]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[0.5, 0.7, 0.06]} />
        <meshStandardMaterial color="#0e1626" metalness={0.5} roughness={0.5} />
      </mesh>
      <Strip pos={[0.26, 1.05, 0.27]} size={[0.012, 0.65, 0.02]} color={CYAN} />
      <Strip pos={[-0.26, 1.05, 0.27]} size={[0.012, 0.65, 0.02]} color={CYAN} />
      <mesh position={[0, 0.3, 0.05]}>
        <cylinderGeometry args={[0.04, 0.04, 0.6, 12]} />
        <meshStandardMaterial color="#1a2438" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.03, 0.05]}>
        <cylinderGeometry args={[0.32, 0.32, 0.04, 5]} />
        <meshStandardMaterial color="#1a2438" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}

const GLOWS: [number, number, number, number, "o" | "c"][] = [
  [-3.2, 4.6, -3.2, 3.2, "o"],
  [3.6, 4.6, -3.2, 3.2, "o"],
  [-6, 2.2, -7, 2.8, "o"],
  [6, 2.4, -7, 2.8, "o"],
  [0, 1.2, -6.5, 4, "c"],
  [4.6, 1.2, -1, 2.4, "c"],
];

function radial(color: string) {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, color + "ff");
    g.addColorStop(0.35, color + "66");
    g.addColorStop(1, color + "00");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function windowTexture() {
  return canvasTexture(1024, 400, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#071427");
    g.addColorStop(1, "#0a2238");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    let seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // luces de ciudad lejanas
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = rnd() > 0.6 ? "rgba(255,170,80,0.8)" : "rgba(120,220,255,0.7)";
      ctx.fillRect(rnd() * w, h * 0.55 + rnd() * h * 0.4, 2 + rnd() * 3, 2 + rnd() * 3);
    }
    // siluetas de edificios
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = "rgba(5,14,28,0.85)";
      const bw = 20 + rnd() * 50;
      const bh = 40 + rnd() * 130;
      ctx.fillRect(i * 26 + rnd() * 10, h - bh, bw, bh);
    }
    // montantes verticales
    ctx.strokeStyle = "rgba(34,211,238,0.55)";
    ctx.lineWidth = 3;
    for (let x = 0; x <= w; x += w / 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
  });
}

export default function Room() {
  const glowO = useMemo(() => radial("#ff9a2e"), []);
  const glowC = useMemo(() => radial("#22d3ee"), []);
  const windows = useMemo(() => windowTexture(), []);
  return (
    <group>
      {/* piso reflectante */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
        <planeGeometry args={[40, 30]} />
        <MeshReflectorMaterial
          blur={[300, 100]}
          resolution={512}
          mixBlur={1}
          mixStrength={60}
          roughness={0.6}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0a1322"
          metalness={0.8}
          mirror={0.8}
        />
      </mesh>
      {/* ventanal del fondo con luces de ciudad */}
      <mesh position={[0, 3.2, -7.45]}>
        <planeGeometry args={[18, 7]} />
        <meshBasicMaterial map={windows} toneMapped={false} />
      </mesh>
      {/* paredes laterales */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 8.5, 3, -2]} rotation={[0, -s * Math.PI / 2, 0]}>
            <planeGeometry args={[14, 8]} />
            <meshStandardMaterial color="#070e1b" metalness={0.6} roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* tiras naranjas diagonales del techo (izquierda y derecha) */}
      <Strip pos={[-3.2, 4.6, -3.2]} size={[0.09, 0.09, 6.5]} color={ORANGE} k={2.8} rot={[0, 0.5, 0]} />
      <Strip pos={[-2.4, 4.1, -4.6]} size={[0.06, 0.06, 5]} color={ORANGE} k={2} rot={[0, 0.5, 0]} />
      <Strip pos={[3.6, 4.6, -3.2]} size={[0.09, 0.09, 6.5]} color={ORANGE} k={2.8} rot={[0, -0.5, 0]} />
      <Strip pos={[4.6, 3.9, -4.5]} size={[0.06, 0.06, 5]} color={ORANGE} k={2} rot={[0, -0.5, 0]} />
      {/* barras verticales de luz al fondo */}
      {[-7, -5.4, -3.8, 3.8, 5.4, 7].map((x, i) => (
        <Strip key={x} pos={[x, 2.4, -7.3]} size={[0.07, 5, 0.05]} color={i % 2 ? ORANGE : CYAN} k={1.8} />
      ))}
      <Strip pos={[0, 0.03, -7.3]} size={[18, 0.04, 0.04]} color={CYAN} k={1.8} />
      {/* brillos suaves (bokeh) */}
      {GLOWS.map(([x, y, z, s, c], i) => (
        <sprite key={i} position={[x, y, z]} scale={[s, s, 1]}>
          <spriteMaterial map={c === "o" ? glowO : glowC} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.55} toneMapped={false} />
        </sprite>
      ))}
      <Desk />
      <Chair />
      <Sparkles count={90} scale={[10, 4, 8]} position={[0, 2, -2]} size={2.4} speed={0.25} color={CYAN} />
      <Sparkles count={35} scale={[9, 3, 7]} position={[0, 2, -2]} size={1.8} speed={0.2} color={ORANGE} />
    </group>
  );
}
