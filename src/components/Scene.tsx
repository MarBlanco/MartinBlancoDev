"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { useStore } from "@/lib/store";
import Avatar from "./Avatar";
import { CoreCube, CurvedScreens, Dock, Robot, Sign, SpecialtiesPanel } from "./Hologram";
import Room from "./Room";

const LOOK = new THREE.Vector3(-1.9, 1.5, -1.5);
const LOOK_PORTRAIT = new THREE.Vector3(0.4, 0.55, -1.5);
const BASE = new THREE.Vector3(3.2, 2.0, 4.9);
const BASE_PORTRAIT = new THREE.Vector3(2.2, 2.0, 7.6);
const GOAL = new THREE.Vector3();

function CameraRig() {
  useFrame((state, dt) => {
    const k = 1 - Math.exp(-dt * 2.2);
    const portrait = state.size.width < state.size.height;
    const base = portrait ? BASE_PORTRAIT : BASE;
    GOAL.set(base.x + state.pointer.x * 0.35, base.y + state.pointer.y * 0.18, base.z);
    state.camera.position.lerp(GOAL, k);
    state.camera.lookAt(portrait ? LOOK_PORTRAIT : LOOK);
  });
  return null;
}

export default function Scene() {
  const close = useStore((s) => s.close);
  return (
    <Canvas
      camera={{ position: [4.2, 2.6, 6.4], fov: 42, near: 0.1, far: 60 }}
      dpr={[1, 1.75]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      onPointerMissed={close}
    >
      <color attach="background" args={["#050d1a"]} />
      <fog attach="fog" args={["#06101f", 10, 26]} />
      <ambientLight intensity={0.9} color="#6a8fc0" />
      <hemisphereLight args={["#7fb8ff", "#40200a", 0.7]} />
      <directionalLight position={[3, 5, 3]} intensity={1.1} color="#a8dcff" />
      {/* luces cálidas del techo (izquierda y derecha) */}
      <pointLight position={[-3.5, 4, -2]} intensity={28} distance={12} color="#ff9a2e" />
      <pointLight position={[4, 4, -2.5]} intensity={26} distance={12} color="#ff9a2e" />
      <pointLight position={[0, 3.5, -5]} intensity={14} distance={10} color="#ff7a3d" />
      {/* relleno cian sobre el avatar */}
      <pointLight position={[1.5, 2, 1.2]} intensity={9} distance={7} color="#22d3ee" />
      <pointLight position={[-1.5, 2, 1.5]} intensity={6} distance={7} color="#ffb066" />

      {/* entorno procedural: reflejos cálidos y fríos en vidrio y metal */}
      <Environment resolution={256} frames={1} background={false}>
        <Lightformer form="rect" intensity={4} color="#ff9a2e" position={[-6, 4, -2]} rotation={[0, Math.PI / 2, 0]} scale={[10, 1.2, 1]} />
        <Lightformer form="rect" intensity={4} color="#ff9a2e" position={[6, 4, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[10, 1.2, 1]} />
        <Lightformer form="rect" intensity={3} color="#22d3ee" position={[0, 6, -4]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={2.5} color="#5aa9ff" position={[0, 2, 6]} rotation={[0, Math.PI, 0]} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#ff7a3d" position={[0, 3, -8]} scale={4} />
      </Environment>

      <CameraRig />
      <Room />
      <Avatar />
      <Dock />
      <SpecialtiesPanel />
      <CurvedScreens />
      <CoreCube />
      <Sign />
      <Robot />

      <EffectComposer multisampling={2}>
        <Bloom intensity={1.15} luminanceThreshold={0.62} luminanceSmoothing={0.2} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette eskil={false} offset={0.2} darkness={0.7} />
      </EffectComposer>
    </Canvas>
  );
}
