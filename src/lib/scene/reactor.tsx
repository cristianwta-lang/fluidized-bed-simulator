"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Cylinder } from "@react-three/drei";
import * as THREE from "three";
import type { SimulationParameters } from "../physics/state";

interface ReactorProps {
  parameters: SimulationParameters;
}

/**
 * Reactor component renders the 3D geometry of the fluidized bed column,
 * including the glass walls, distributor plate, gas jets, and base.
 */
export function Reactor({ parameters }: ReactorProps) {
  const { columnDiameter, bedHeight, superficialVelocity } = parameters;
  
  const radius = columnDiameter / 2;
  // Give ample headroom for pneumatic transport
  const cylinderHeight = bedHeight * 3.0;
  
  // Ref for the gas jets instanced mesh
  const jetsRef = useRef<THREE.InstancedMesh>(null);
  
  // Pre-calculate positions for the 60 holes on the distributor plate using concentric rings
  const numHoles = 60;
  const holePositions = useMemo(() => {
    const positions: THREE.Vector3[] = [];
    const rings = [1, 6, 11, 18, 24]; // 60 holes total
    const ringSpacing = (radius * 0.9) / rings.length;
    
    rings.forEach((count, ringIndex) => {
      const ringRadius = ringIndex === 0 ? 0 : ringIndex * ringSpacing;
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2;
        positions.push(
          new THREE.Vector3(
            Math.cos(theta) * ringRadius,
            0.001, // slightly above the plate
            Math.sin(theta) * ringRadius
          )
        );
      }
    });
    return positions;
  }, [radius]);

  // Temporary object for updating instanced mesh matrix
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Shared material for jets
  const jetMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: "#22d3ee",
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
  }, []);

  useFrame(({ clock }) => {
    if (!jetsRef.current) return;
    
    const time = clock.getElapsedTime();
    const velocityScale = Math.min(Math.max(superficialVelocity / 0.1, 0), 1);
    
    // Update opacity based on superficial velocity
    jetMaterial.opacity = velocityScale * 0.8; // Bright at high velocity, invisible at 0
    
    // Max height for jets is ~20% of bed height
    const maxJetHeight = bedHeight * 0.2;
    const jetStretch = 1 + velocityScale * 3; // Stretch up to 4x based on velocity

    for (let i = 0; i < numHoles; i++) {
      const pos = holePositions[i];
      
      // Use pseudo-random seeded values based on index to offset oscillation phases
      const seed = (i * 137.5) % Math.PI;
      const oscillation = Math.sin(time * 15 + seed) * 0.5 + 0.5; // 0 to 1
      
      // Calculate dynamic scale and position
      const currentScaleY = jetStretch * (0.5 + 0.5 * oscillation);
      const baseHeight = 0.015;
      const actualHeight = baseHeight * currentScaleY;
      
      dummy.position.set(pos.x, actualHeight / 2, pos.z);
      dummy.scale.set(1, currentScaleY, 1);
      dummy.updateMatrix();
      jetsRef.current.setMatrixAt(i, dummy.matrix);
    }
    
    jetsRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* GLASS CYLINDER */}
      <group position={[0, cylinderHeight / 2, 0]}>
        <Cylinder args={[radius, radius, cylinderHeight, 64, 1, true]}>
          <meshPhysicalMaterial
            transmission={0.92}
            ior={1.45}
            roughness={0.05}
            metalness={0.1}
            thickness={0.04}
            clearcoat={1.0}
            transparent={true}
            opacity={1}
            side={THREE.DoubleSide}
            envMapIntensity={1.5}
            color="#ffffff"
          />
        </Cylinder>
        
        {/* Top Metallic Rim */}
        <mesh position={[0, cylinderHeight / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, 0.005, 16, 64]} />
          <meshStandardMaterial color="#8892b0" metalness={0.9} roughness={0.2} />
        </mesh>
        
        {/* Bottom Metallic Rim */}
        <mesh position={[0, -cylinderHeight / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, 0.005, 16, 64]} />
          <meshStandardMaterial color="#8892b0" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* METALLIC BASE */}
      <mesh position={[0, -0.0175, 0]}>
        <cylinderGeometry args={[radius * 1.3, radius * 1.3, 0.035, 64]} />
        <meshStandardMaterial color="#0d1117" metalness={0.95} roughness={0.15} />
      </mesh>

      {/* GROUND PLANE */}
      <mesh position={[0, -0.036, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius * 4, 64]} />
        <meshStandardMaterial color="#080b10" roughness={1.0} metalness={0.1} />
      </mesh>

      {/* DISTRIBUTOR PLATE */}
      <mesh position={[0, -0.002, 0]}>
        <cylinderGeometry args={[radius, radius, 0.004, 64]} />
        <meshStandardMaterial color="#1a2233" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* HOLES ON DISTRIBUTOR PLATE */}
      <group>
        {holePositions.map((pos, idx) => (
          <mesh key={`hole-${idx}`} position={[pos.x, 0.0005, pos.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.002, 16]} />
            <meshBasicMaterial color="#22d3ee" />
          </mesh>
        ))}
      </group>

      {/* GAS JETS INSTANCED MESH */}
      <instancedMesh ref={jetsRef} args={[undefined, jetMaterial, numHoles]}>
        <cylinderGeometry args={[0.001, 0.001, 0.015, 8]} />
      </instancedMesh>
    </group>
  );
}
