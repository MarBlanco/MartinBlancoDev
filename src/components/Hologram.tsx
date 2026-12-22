"use client";

import { Line } from "@react-three/drei";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  DOCK_POS,
  DOCK_ROT_X,
  SPEC_POS,
  SPEC_ROT,
  SPEC_SIZE,
  dockItems,
  specialtyItems,
} from "@/lib/content";
import {
  drawArchitecture,
  drawBrain,
  drawCodeEditor,
  drawRow,
  drawSpecPlate,
  glassFrame,
} from "@/lib/screens";
import { useStore } from "@/lib/store";
import { CYAN, VIOLET, canvasTexture, drawDockButton, glow } from "@/lib/textures";

const WHITE = new THREE.Color(1, 1, 1);
const BRIGHT = new THREE.Color(2.2, 2.2, 2.2);
const HOVER = new THREE.Color(1.5, 1.5, 1.5);

function useCursor(id: string) {
  const hover = useStore((s) => s.hover);
  return {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      hover(id);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      hover(null);
      document.body.style.cursor = "";
    },
  };
}

/* ---------------- Botones del dock (los presiona el avatar) --------------- */
function DockButton({ item }: { item: (typeof dockItems)[number] }) {
  const select = useStore((s) => s.select);
  const hovered = useStore((s) => s.hovered === item.id);
  const ref = useRef<THREE.Mesh>(null);
  const tex = useMemo(
    () => canvasTexture(512, 512, (c, w, h) => drawDockButton(c, w, h, item.icon, item.label)),
    [item],
  );
  const cursor = useCursor(item.id);

  useFrame((_, dt) => {
    const { pressing, activeId } = useStore.getState();
    const pressed = pressing && activeId === item.id;
    const m = ref.current;
    if (!m) return;
    const targetZ = pressed ? -0.025 : hovered ? 0.02 : 0.0;
    m.position.z += (targetZ - m.position.z) * (1 - Math.exp(-dt * 25));
    const s = pressed ? 0.92 : 1;
    m.scale.x += (s - m.scale.x) * 0.3;
    m.scale.y = m.scale.x;
    (m.material as THREE.MeshBasicMaterial).color.copy(pressed ? BRIGHT : hovered ? HOVER : WHITE);
  });

  return (
    <mesh
      ref={ref}
      position={[item.localX, 0, 0.02]}
      onClick={(e) => {
        e.stopPropagation();
        select(item.id, item.pos);
      }}
      {...cursor}
    >
      <planeGeometry args={[0.3, 0.3]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

const DOCK_OUTLINE = new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.35, 0.46));

export function Dock() {
  return (
    <group position={DOCK_POS} rotation={[DOCK_ROT_X, 0, 0]}>
      <mesh>
        <planeGeometry args={[1.35, 0.46]} />
        <meshBasicMaterial color={glow(CYAN, 0.35)} transparent opacity={0.22} toneMapped={false} depthWrite={false} />
      </mesh>
      <lineSegments geometry={DOCK_OUTLINE}>
        <lineBasicMaterial color={glow(CYAN, 2)} toneMapped={false} />
      </lineSegments>
      {dockItems.map((it) => (
        <DockButton key={it.id} item={it} />
      ))}
    </group>
  );
}

/* ---------------- Panel "Especialidades" (una placa, 5 filas) ------------- */
function SpecRow({ item }: { item: (typeof specialtyItems)[number] }) {
  const select = useStore((s) => s.select);
  const hovered = useStore((s) => s.hovered === item.id);
  const ref = useRef<THREE.Mesh>(null);
  const tex = useMemo(
    () => canvasTexture(1200, 200, (c, w, h) => drawRow(c, w, h, item.icon, item.label)),
    [item],
  );
  const cursor = useCursor(item.id);

  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    const s = hovered ? 1.05 : 1;
    m.scale.x += (s - m.scale.x) * (1 - Math.exp(-dt * 12));
    m.scale.y = m.scale.x;
    m.position.z += ((hovered ? 0.05 : 0.02) - m.position.z) * (1 - Math.exp(-dt * 12));
    (m.material as THREE.MeshBasicMaterial).color.copy(hovered ? BRIGHT : WHITE);
  });

  return (
    <mesh
      ref={ref}
      position={[0, item.rowY, 0.02]}
      onClick={(e) => {
        e.stopPropagation();
        select(item.id, item.pos);
      }}
      {...cursor}
    >
      <planeGeometry args={[1.62, 0.27]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

export function SpecialtiesPanel() {
  const g = useRef<THREE.Group>(null);
  const tex = useMemo(() => canvasTexture(864, 1000, drawSpecPlate), []);
  useFrame((s) => {
    if (g.current) g.current.position.y = SPEC_POS.y + Math.sin(s.clock.elapsedTime * 0.8) * 0.03;
  });
  return (
    <group ref={g} position={SPEC_POS.toArray()} rotation={SPEC_ROT.toArray().slice(0, 3) as [number, number, number]}>
      <mesh>
        <planeGeometry args={[SPEC_SIZE.w, SPEC_SIZE.h]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {specialtyItems.map((it) => (
        <SpecRow key={it.id} item={it} />
      ))}
    </group>
  );
}

/* ---------------- Pantallas curvas (código, arquitectura, IA) ------------- */
function CurvedScreen({
  draw,
  pos,
  rotY,
  w,
  h,
  curve = 3.2,
  seed = 0,
}: {
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void;
  pos: [number, number, number];
  rotY: number;
  w: number;
  h: number;
  curve?: number;
  seed?: number;
}) {
  const g = useRef<THREE.Group>(null);
  const tex = useMemo(() => canvasTexture(1024, Math.round((1024 * h) / w), draw), [draw, w, h]);
  const geo = useMemo(() => {
    const geom = new THREE.PlaneGeometry(w, h, 40, 1);
    const p = geom.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const ang = p.getX(i) / curve;
      p.setXYZ(i, Math.sin(ang) * curve, p.getY(i), curve * (1 - Math.cos(ang)));
    }
    geom.computeVertexNormals();
    return geom;
  }, [w, h, curve]);
  useFrame((s) => {
    if (g.current) g.current.position.y = pos[1] + Math.sin(s.clock.elapsedTime * 0.7 + seed) * 0.035;
  });
  return (
    <group ref={g} position={pos} rotation={[0, rotY, 0]}>
      <mesh geometry={geo}>
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function CurvedScreens() {
  return (
    <>
      <CurvedScreen draw={drawCodeEditor} pos={[-2.1, 1.75, -1.25]} rotY={0.7} w={2.1} h={1.4} seed={0} />
      <CurvedScreen draw={drawArchitecture} pos={[-0.3, 1.95, -2.35]} rotY={0.35} w={1.8} h={1.2} seed={1.5} />
      <CurvedScreen draw={drawBrain} pos={[0.95, 1.8, -2.25]} rotY={0.1} w={1.9} h={1.3} seed={3} />
    </>
  );
}

/* ---------------- Cubo central con satélites ------------------------------ */
const SATS: [string, string, [number, number, number]][] = [
  ["Backend", "≣", [0.05, 0.68, 0]],
  ["Frontend", "</>", [-0.95, 0.1, 0.1]],
  ["Database", "◍", [0.95, 0.1, 0.1]],
  ["IA", "✦", [-0.72, -0.42, 0.15]],
  ["Cloud", "☁", [0.72, -0.42, 0.15]],
];

function Satellite({ label, icon, pos }: { label: string; icon: string; pos: [number, number, number] }) {
  const tex = useMemo(
    () =>
      canvasTexture(420, 140, (ctx, w, h) => {
        ctx.fillStyle = "rgba(6,28,48,0.88)";
        ctx.beginPath();
        ctx.roundRect(6, 6, w - 12, h - 12, 62);
        ctx.fill();
        ctx.strokeStyle = label === "IA" ? VIOLET : CYAN;
        ctx.lineWidth = 6;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 16;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = label === "IA" ? "#d9a7ff" : CYAN;
        ctx.font = "700 50px system-ui, 'Segoe UI Symbol', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(icon, 70, h / 2 + 2);
        ctx.fillStyle = "#e6f1ff";
        ctx.font = "600 46px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(label, 124, h / 2 + 3);
      }),
    [label, icon],
  );
  return (
    <group position={pos}>
      <mesh>
        <planeGeometry args={[0.42, 0.14]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      <Line
        points={[[0, 0, 0], [-pos[0], -pos[1], -pos[2]]]}
        color={glow(CYAN, 1.6)}
        lineWidth={1}
        transparent
        opacity={0.55}
        toneMapped={false}
      />
    </group>
  );
}

export function CoreCube() {
  const cube = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (cube.current) {
      cube.current.rotation.y += dt * 0.5;
      cube.current.position.y = 0.035 * Math.sin(state.clock.elapsedTime * 1.2);
    }
    if (rings.current) rings.current.rotation.z += dt * 0.4;
  });
  return (
    <group position={[-0.3, 1.45, -1.15]}>
      <group ref={cube}>
        <mesh>
          <boxGeometry args={[0.34, 0.34, 0.34]} />
          <meshBasicMaterial color={glow(CYAN, 1.2)} transparent opacity={0.35} toneMapped={false} depthWrite={false} />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(0.34, 0.34, 0.34)]} />
          <lineBasicMaterial color={glow("#8df1ff", 2.4)} toneMapped={false} />
        </lineSegments>
        <mesh>
          <boxGeometry args={[0.17, 0.17, 0.17]} />
          <meshBasicMaterial color={glow("#4cc9ff", 3)} toneMapped={false} />
        </mesh>
      </group>
      {/* anillos sobre el escritorio */}
      <group ref={rings} position={[0, -0.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <ringGeometry args={[0.42, 0.435, 64]} />
          <meshBasicMaterial color={glow(CYAN, 2.4)} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <mesh>
          <ringGeometry args={[0.6, 0.612, 64, 1, 0, 4.4]} />
          <meshBasicMaterial color={glow(CYAN, 1.6)} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <mesh>
          <ringGeometry args={[0.8, 0.808, 64]} />
          <meshBasicMaterial color={glow(CYAN, 1.1)} transparent opacity={0.6} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>
      {/* haz vertical */}
      <mesh position={[0, -0.28, 0]}>
        <cylinderGeometry args={[0.1, 0.22, 0.55, 24, 1, true]} />
        <meshBasicMaterial color={glow(CYAN, 1)} transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <pointLight color={CYAN} intensity={7} distance={5} />
      {SATS.map(([l, i, p]) => (
        <Satellite key={l} label={l} icon={i} pos={p} />
      ))}
    </group>
  );
}

/* ---------------- Cartel PORTFOLIO con aros -------------------------------- */
export const SIGN_POS = new THREE.Vector3(-0.35, 3.15, -3.0);

export function Sign() {
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const tex = useMemo(
    () =>
      canvasTexture(1400, 340, (ctx, w, h) => {
        glassFrame(ctx, w, h, 70, 0.85);
        ctx.fillStyle = "#e6f1ff";
        ctx.font = "700 150px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        (ctx as unknown as { letterSpacing: string }).letterSpacing = "34px";
        ctx.fillText("PORTFOLIO", w / 2 + 17, h / 2 + 8);
      }),
    [],
  );
  useFrame((_, dt) => {
    if (ringA.current) ringA.current.rotation.z += dt * 0.25;
    if (ringB.current) ringB.current.rotation.z -= dt * 0.18;
  });
  return (
    <group position={SIGN_POS.toArray()} rotation={[0, 0.3, 0]}>
      <mesh ref={ringA} position={[0, 0, -0.05]}>
        <ringGeometry args={[1.0, 1.03, 80, 1, 0, 5.2]} />
        <meshBasicMaterial color={glow(CYAN, 2.2)} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh ref={ringB} position={[0, 0, -0.06]}>
        <ringGeometry args={[1.2, 1.215, 80, 1, 0.8, 4.8]} />
        <meshBasicMaterial color={glow(CYAN, 1.5)} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.07]}>
        <ringGeometry args={[1.45, 1.46, 80]} />
        <meshBasicMaterial color={glow(CYAN, 1)} transparent opacity={0.5} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh>
        <planeGeometry args={[2.9, 0.7]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ---------------- MB-Bot (droide original) + haz de luz ------------------- */
const ROBOT_POS = new THREE.Vector3(-2.2, 2.95, -2.6);
const ROBOT_SCALE = 1.7;

export function Robot() {
  const eyes = useRef<THREE.Group>(null);
  const bot = useRef<THREE.Group>(null);
  const beam = useMemo(() => {
    const to = SIGN_POS.clone().add(new THREE.Vector3(-0.4, -0.1, 0));
    const from = ROBOT_POS.clone().add(new THREE.Vector3(0.3, 0.55, 0.1));
    const v = to.clone().sub(from);
    const len = v.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
    return { pos: from.clone().add(to).multiplyScalar(0.5), q, len };
  }, []);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (bot.current) bot.current.position.y = ROBOT_POS.y + Math.sin(t * 1.6) * 0.03; // flota
    if (eyes.current) eyes.current.scale.y = Math.sin(t * 0.9) > 0.97 ? 0.15 : 1; // parpadeo
  });
  const hull = "#3a5086";
  return (
    <>
      {/* repisa */}
      <mesh position={[ROBOT_POS.x, ROBOT_POS.y - 0.38, ROBOT_POS.z]}>
        <boxGeometry args={[1.4, 0.07, 0.6]} />
        <meshStandardMaterial color="#10192b" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[ROBOT_POS.x, ROBOT_POS.y - 0.42, ROBOT_POS.z + 0.3]}>
        <boxGeometry args={[1.4, 0.014, 0.014]} />
        <meshBasicMaterial color={glow("#ff9a2e", 2.4)} toneMapped={false} />
      </mesh>
      <group ref={bot} position={ROBOT_POS.toArray()} rotation={[0, 1.2, 0]} scale={ROBOT_SCALE}>
        {/* cuerpo */}
        <mesh position={[0, 0, 0]}>
          <capsuleGeometry args={[0.13, 0.2, 8, 20]} />
          <meshStandardMaterial color={hull} metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.132, 0.008, 8, 32]} />
          <meshBasicMaterial color={glow(CYAN, 2.4)} toneMapped={false} />
        </mesh>
        {/* cabeza redonda con visor */}
        <mesh position={[0, 0.33, 0]}>
          <sphereGeometry args={[0.17, 28, 24]} />
          <meshStandardMaterial color={hull} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.33, 0.07]} scale={[1, 0.62, 0.7]}>
          <sphereGeometry args={[0.15, 24, 20]} />
          <meshStandardMaterial color="#04101c" metalness={0.9} roughness={0.1} />
        </mesh>
        <group ref={eyes} position={[0, 0.34, 0.16]}>
          {[-0.05, 0.05].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <circleGeometry args={[0.028, 16]} />
              <meshBasicMaterial color={glow(CYAN, 3)} toneMapped={false} />
            </mesh>
          ))}
        </group>
        {/* auriculares laterales */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.17, 0.33, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.05, 0.012, 8, 24]} />
            <meshBasicMaterial color={glow(VIOLET, 2.2)} toneMapped={false} />
          </mesh>
        ))}
        {/* antena */}
        <mesh position={[0, 0.54, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.12, 8]} />
          <meshStandardMaterial color="#8aa0c0" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.61, 0]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshBasicMaterial color={glow(VIOLET, 3)} toneMapped={false} />
        </mesh>
        {/* brazos cortos */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.19, -0.02, 0.02]} rotation={[0, 0, s * 0.5]}>
            <capsuleGeometry args={[0.03, 0.12, 4, 10]} />
            <meshStandardMaterial color={hull} metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
        {/* propulsor flotante */}
        <mesh position={[0, -0.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.07, 0.1, 32]} />
          <meshBasicMaterial color={glow(CYAN, 2.4)} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <pointLight color="#9fd8ff" intensity={4} distance={3} position={[0.3, 0.4, 0.5]} />
      </group>
      {/* haz proyectado hacia el cartel */}
      <mesh position={beam.pos} quaternion={beam.q}>
        <cylinderGeometry args={[0.55, 0.025, beam.len, 32, 1, true]} />
        <meshBasicMaterial color={glow(CYAN, 1.3)} transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </>
  );
}
