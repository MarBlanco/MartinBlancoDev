"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useStore } from "@/lib/store";
import { CYAN, canvasTexture, glow } from "@/lib/textures";

const L1 = 0.46; // brazo
const L2 = 0.44; // antebrazo
const MAX_REACH = (L1 + L2) * 0.97;
const DOWN = new THREE.Vector3(0, -1, 0);

const SKIN = "#d9a47c";
const HOODIE = "#232d4a";
const HAIR = "#2a1a12";

/** IK de dos huesos: devuelve el codo para llegar a T desde S. */
function solveElbow(
  S: THREE.Vector3,
  T: THREE.Vector3,
  pole: THREE.Vector3,
  out: THREE.Vector3,
) {
  const d = T.clone().sub(S);
  const dist = Math.min(Math.max(d.length(), 0.18), L1 + L2 - 0.001);
  const dir = d.normalize();
  const a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(L1 * L1 - a * a, 0));
  const p = pole
    .clone()
    .sub(dir.clone().multiplyScalar(pole.dot(dir)))
    .normalize();
  return out.copy(S).addScaledVector(dir, a).addScaledVector(p, h);
}

function Arm({ side }: { side: 1 | -1 }) {
  const upper = useRef<THREE.Group>(null);
  const fore = useRef<THREE.Group>(null);
  const hand = useRef<THREE.Group>(null);

  const S = useMemo(() => new THREE.Vector3(side * 0.26, 1.3, 0), [side]);
  const rest = useMemo(() => new THREE.Vector3(side * 0.2, 0.93, -0.46), [side]);
  const pole = useMemo(
    () => new THREE.Vector3(side * 0.55, -1, 0.3).normalize(),
    [side],
  );
  const cur = useRef(rest.clone());
  const goal = useRef(new THREE.Vector3());
  const elbow = useRef(new THREE.Vector3());
  const tmp = useRef(new THREE.Vector3());

  useFrame((state, dt) => {
    const { target, pressing } = useStore.getState();
    const mine = !!target && (side === 1 ? target.x >= 0 : target.x < 0);
    const g = goal.current;

    if (mine && target) {
      g.copy(target);
      if (pressing) g.z -= 0.035; // empuja el botón
      // limitar al alcance del brazo (señala si está lejos)
      const v = tmp.current.copy(g).sub(S);
      if (v.length() > MAX_REACH) g.copy(S).addScaledVector(v.normalize(), MAX_REACH);
    } else {
      g.copy(rest);
      const t = state.clock.elapsedTime;
      g.y += Math.sin(t * (10 + side)) * 0.003; // tipeo suave
      g.z += Math.sin(t * 7.3 + side) * 0.004;
    }
    cur.current.lerp(g, 1 - Math.exp(-dt * (mine ? 9 : 6)));

    const T = cur.current;
    const E = solveElbow(S, T, pole, elbow.current);

    upper.current?.position.copy(S);
    upper.current?.quaternion.setFromUnitVectors(
      DOWN,
      tmp.current.copy(E).sub(S).normalize(),
    );
    fore.current?.position.copy(E);
    fore.current?.quaternion.setFromUnitVectors(
      DOWN,
      tmp.current.copy(T).sub(E).normalize(),
    );
    hand.current?.position.copy(T);
  });

  const rU = 0.065;
  const rF = 0.052;
  return (
    <>
      <group ref={upper}>
        <mesh position={[0, -L1 / 2, 0]}>
          <capsuleGeometry args={[rU, L1 - rU * 2, 6, 14]} />
          <meshStandardMaterial color={HOODIE} roughness={0.8} />
        </mesh>
      </group>
      <group ref={fore}>
        <mesh position={[0, -L2 / 2, 0]}>
          <capsuleGeometry args={[rF, L2 - rF * 2, 6, 14]} />
          <meshStandardMaterial color={HOODIE} roughness={0.8} />
        </mesh>
        {/* puño del buzo */}
        <mesh position={[0, -L2 + 0.04, 0]}>
          <cylinderGeometry args={[0.058, 0.058, 0.05, 14]} />
          <meshStandardMaterial color="#0c1020" roughness={0.9} />
        </mesh>
      </group>
      <group ref={hand}>
        <mesh>
          <sphereGeometry args={[0.058, 16, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.7} />
        </mesh>
        {/* dedo índice extendido */}
        <mesh position={[0, 0.0, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.014, 0.05, 4, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.7} />
        </mesh>
      </group>
    </>
  );
}

function Head() {
  const ref = useRef<THREE.Group>(null);
  const tmp = useRef(new THREE.Vector3());
  const hairBalls = useMemo(() => {
    const pts: [number, number, number, number][] = [];
    for (let i = 0; i < 26; i++) {
      const phi = Math.acos(1 - (i + 0.5) / 26 * 0.85); // sólo mitad superior
      const th = i * 2.399963;
      const r = 0.165;
      pts.push([
        Math.sin(phi) * Math.cos(th) * r,
        Math.cos(phi) * r * 0.95,
        Math.sin(phi) * Math.sin(th) * r + 0.015,
        0.06 + ((i * 7) % 5) * 0.005,
      ]);
    }
    return pts;
  }, []);

  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const { target } = useStore.getState();
    let yaw: number;
    let pitch: number;
    if (target) {
      const v = tmp.current.copy(target).sub(g.position);
      yaw = -Math.atan2(v.x, -v.z);
      pitch = Math.atan2(v.y, Math.hypot(v.x, v.z));
    } else {
      yaw = -state.pointer.x * 0.4;
      pitch = state.pointer.y * 0.2 + Math.sin(state.clock.elapsedTime * 0.6) * 0.03;
    }
    yaw = THREE.MathUtils.clamp(yaw, -0.7, 0.7);
    pitch = THREE.MathUtils.clamp(pitch, -0.3, 0.4);
    const k = 1 - Math.exp(-dt * 5);
    g.rotation.y += (yaw - g.rotation.y) * k;
    g.rotation.x += (pitch - g.rotation.x) * k;
  });

  const cyanGlow = useMemo(() => glow(CYAN, 2.5), []);
  return (
    <group ref={ref} position={[0, 1.5, 0.02]}>
      {/* cuello */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.055, 0.065, 0.1, 14]} />
        <meshStandardMaterial color={SKIN} roughness={0.7} />
      </mesh>
      <group position={[0, 0.17, 0]}>
        {/* cabeza */}
        <mesh scale={[0.95, 1.05, 1]}>
          <sphereGeometry args={[0.15, 32, 32]} />
          <meshStandardMaterial color={SKIN} roughness={0.65} />
        </mesh>
        {/* pelo rizado */}
        {hairBalls.map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y + 0.01, z]}>
            <sphereGeometry args={[r, 10, 10]} />
            <meshStandardMaterial color={HAIR} roughness={0.95} />
          </mesh>
        ))}
        {/* barba */}
        <mesh position={[0, -0.075, -0.045]} scale={[1, 0.62, 0.82]}>
          <sphereGeometry args={[0.145, 24, 24]} />
          <meshStandardMaterial color={HAIR} roughness={1} />
        </mesh>
        {/* cara (frente = -z) */}
        <mesh position={[0, -0.01, -0.135]} scale={[0.9, 0.75, 0.5]}>
          <sphereGeometry args={[0.1, 20, 20]} />
          <meshStandardMaterial color={SKIN} roughness={0.65} />
        </mesh>
        {/* nariz */}
        <mesh position={[0, -0.03, -0.155]}>
          <sphereGeometry args={[0.018, 12, 12]} />
          <meshStandardMaterial color={SKIN} roughness={0.7} />
        </mesh>
        {/* ojos */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.055, 0.02, -0.142]}>
            <sphereGeometry args={[0.014, 10, 10]} />
            <meshStandardMaterial color="#10141c" />
          </mesh>
        ))}
        {/* lentes */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.058, 0.02, -0.148]}>
            <torusGeometry args={[0.04, 0.006, 8, 28]} />
            <meshStandardMaterial color="#0d1018" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        <mesh position={[0, 0.025, -0.15]}>
          <boxGeometry args={[0.03, 0.006, 0.006]} />
          <meshStandardMaterial color="#0d1018" />
        </mesh>
        {/* auriculares */}
        <mesh position={[0, 0, 0]}>
          <torusGeometry args={[0.185, 0.012, 10, 40, Math.PI]} />
          <meshStandardMaterial color="#10141f" metalness={0.7} roughness={0.35} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.18, -0.005, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.06, 0.06, 0.05, 24]} />
              <meshStandardMaterial color="#10141f" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, s * 0.027, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.006, 24]} />
              <meshBasicMaterial color={cyanGlow} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export default function Avatar() {
  const body = useRef<THREE.Group>(null);
  const backTex = useMemo(
    () =>
      canvasTexture(256, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#e6f1ff";
        ctx.font = "800 120px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("MB", w / 2, h / 2);
      }),
    [],
  );

  useFrame((state) => {
    if (!body.current) return;
    const t = state.clock.elapsedTime;
    body.current.scale.y = 1 + Math.sin(t * 1.6) * 0.006; // respiración
  });

  return (
    <group>
      <group ref={body}>
        {/* torso */}
        <mesh position={[0, 1.1, 0]} scale={[1.18, 1, 0.78]}>
          <capsuleGeometry args={[0.17, 0.34, 8, 20]} />
          <meshStandardMaterial color={HOODIE} roughness={0.85} />
        </mesh>
        {/* capucha */}
        <mesh position={[0, 1.4, 0.07]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[0.1, 0.045, 10, 24]} />
          <meshStandardMaterial color={HOODIE} roughness={0.9} />
        </mesh>
        {/* logo MB en la espalda */}
        <mesh position={[0, 1.15, 0.136]}>
          <planeGeometry args={[0.2, 0.2]} />
          <meshBasicMaterial map={backTex} transparent toneMapped={false} />
        </mesh>
        {/* hombros */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.26, 1.3, 0]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color={HOODIE} roughness={0.85} />
          </mesh>
        ))}
        {/* cadera */}
        <mesh position={[0, 0.78, -0.02]}>
          <boxGeometry args={[0.4, 0.14, 0.3]} />
          <meshStandardMaterial color="#0c1018" roughness={0.9} />
        </mesh>
        {/* piernas sentado */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.1, 0.74, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.085, 0.3, 6, 14]} />
              <meshStandardMaterial color="#0c1018" roughness={0.9} />
            </mesh>
            <mesh position={[s * 0.1, 0.42, -0.4]}>
              <capsuleGeometry args={[0.07, 0.36, 6, 14]} />
              <meshStandardMaterial color="#0c1018" roughness={0.9} />
            </mesh>
            <mesh position={[s * 0.1, 0.1, -0.45]}>
              <boxGeometry args={[0.13, 0.09, 0.28]} />
              <meshStandardMaterial color="#cfd6e4" roughness={0.5} />
            </mesh>
            <mesh position={[s * 0.1, 0.06, -0.45]}>
              <boxGeometry args={[0.135, 0.02, 0.285]} />
              <meshBasicMaterial color={glow(CYAN, 2)} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
      <Head />
      <Arm side={1} />
      <Arm side={-1} />
    </group>
  );
}
