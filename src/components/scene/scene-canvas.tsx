"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import * as THREE from "three";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import { SceneEnvironment } from "@/lib/scene/environment";
import { ParticleBed } from "@/lib/scene/particles";
import { Reactor } from "@/lib/scene/reactor";
import type { SimulationParameters, SimulationMetrics } from "@/lib/physics/state";

interface SceneCanvasProps {
  parameters: SimulationParameters;
  metrics: SimulationMetrics;
}

/**
 * The 3D scene wrapper. Renders the reactor, particle bed, and overlays.
 * Uses pure InstancedMesh (no Rapier physics) for maximum performance.
 */
export function SceneCanvas({ parameters, metrics }: SceneCanvasProps) {
  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        camera={{ position: [0.4, 0.25, 0.5], fov: 32, near: 0.01, far: 50 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
        }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(new THREE.Color(0x080b10), 1);
          scene.fog = new THREE.Fog(0x080b10, 1.5, 4.0);
        }}
      >
        <SceneEnvironment />
        <Suspense fallback={null}>
          <Reactor parameters={parameters} />
          <ParticleBed parameters={parameters} metrics={metrics} />
          <Floor />
        </Suspense>
        <OrbitControls
          target={[0, 0.15, 0]}
          makeDefault
          autoRotate
          autoRotateSpeed={0.3}
          enableDamping
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 1.7}
          minDistance={0.25}
          maxDistance={1.5}
        />
      </Canvas>
      <SceneOverlay metrics={metrics} />
    </div>
  );
}

/** Dark floor with contact shadows beneath the reactor. */
function Floor() {
  return (
    <group position={[0, -0.04, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[6, 6]} />
        <meshStandardMaterial color="#080b10" roughness={0.9} metalness={0.1} />
      </mesh>
      <ContactShadows
        resolution={1024}
        scale={2}
        blur={2.5}
        opacity={0.6}
        far={0.8}
        color="#000000"
        position={[0, 0, 0]}
      />
    </group>
  );
}

/** HUD overlay showing reactor metrics and a height scale ruler. */
function SceneOverlay({ metrics }: { metrics: SimulationMetrics }) {
  return (
    <div className="pointer-events-none absolute inset-0 p-5">
      {/* Top-left: Reactor metrics */}
      <div className="absolute top-5 left-5 flex flex-col gap-1">
        <span className="text-mono text-[10px] text-ink-400 tracking-[0.15em]">REACTOR</span>
        <span className="text-mono text-[12px] text-ink-200">
          ε = {metrics.voidFraction.toFixed(3)} &nbsp;&nbsp;&nbsp; H/H₀ = {metrics.bedExpansion.toFixed(2)}
        </span>
      </div>

      {/* Right side: Height ruler */}
      <div className="absolute top-1/2 right-6 -translate-y-1/2 flex flex-col items-end h-[65%]">
        <span className="text-mono text-[10px] text-ink-400 tracking-[0.15em] mb-3">ALTURA (cm)</span>
        <div className="relative h-full w-14 border-r border-ink-600/40">
          {[0, 6, 15, 30, 45, 60, 75].map((val) => (
            <div
              key={val}
              className="absolute right-0 flex items-center gap-2"
              style={{ bottom: `${(val / 75) * 100}%`, transform: "translateY(50%)" }}
            >
              <span className="text-mono text-[10px] text-ink-300 tabular-nums">{val}</span>
              <div className="w-2 h-px bg-ink-500" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
