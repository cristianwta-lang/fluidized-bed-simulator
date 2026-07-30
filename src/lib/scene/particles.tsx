"use client";

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SimulationParameters, SimulationMetrics } from "../physics/state";

interface ParticleBedProps {
  parameters: SimulationParameters;
  metrics: SimulationMetrics;
}

// Simple Linear Congruential Generator (LCG) for stable seeded randomness
class LCG {
  private seed: number;
  constructor(seed: number) {
    this.seed = seed;
  }
  next() {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }
}

function particleColor(density: number): string {
  if (density < 1500) return "#ffb300"; // amber
  if (density < 2500) return "#c2b280"; // sand
  return "#808080"; // grey
}

export function ParticleBed({ parameters, metrics }: ParticleBedProps) {
  const particleMeshRef = useRef<THREE.InstancedMesh>(null);
  const bubbleMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bubbleDummy = useMemo(() => new THREE.Object3D(), []);

  // Compute target particle count based on bed volume and void fraction, clamped
  const particleCount = useMemo(() => {
    const radius = parameters.columnDiameter / 2;
    const bedVolume = Math.PI * radius * radius * parameters.bedHeight;
    const pr = parameters.particleDiameter / 2;
    const partVolume = (4 / 3) * Math.PI * pr * pr * pr;
    const rawCount = Math.floor((bedVolume * (1 - metrics.voidFraction)) / (partVolume || 0.0001));
    return Math.max(200, Math.min(2000, isNaN(rawCount) ? 500 : rawCount));
  }, [parameters.columnDiameter, parameters.bedHeight, parameters.particleDiameter, metrics.voidFraction]);

  const maxBubbles = 8;
  const maxParticles = 2000;

  // Initialize particle properties via seeded PRNG to prevent jumping on re-renders
  const particles = useMemo(() => {
    const lcg = new LCG(42);
    const data = [];
    const r = parameters.columnDiameter / 2;
    
    for (let i = 0; i < maxParticles; i++) {
      // Uniform distribution inside circle
      const radius = r * Math.sqrt(lcg.next());
      const theta = lcg.next() * Math.PI * 2;
      const x = radius * Math.cos(theta);
      const z = radius * Math.sin(theta);
      const yBase = lcg.next(); // 0 to 1, scaled by bedHeight later
      
      data.push({ x, yBase, z, phase: lcg.next() * Math.PI * 2, type: lcg.next() });
    }
    return data;
  }, [parameters.columnDiameter]);

  // Initialize bubble state
  const bubbles = useMemo(() => {
    const lcg = new LCG(123);
    const data = [];
    for (let i = 0; i < maxBubbles; i++) {
      data.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        phase: lcg.next() * Math.PI * 2,
        speed: 1,
        radius: 0.1
      });
    }
    return data;
  }, []);

  const color = useMemo(() => new THREE.Color(particleColor(parameters.particleDensity)), [parameters.particleDensity]);
  const particleVisualScale = Math.max(0.005, parameters.particleDiameter / 2);

  // Per-frame physics simulation and matrix updates
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const { regime, bedExpansion, currentBedHeight } = metrics;
    const { bedHeight, columnDiameter, superficialVelocity } = parameters;
    
    // --- 1. UPDATE BUBBLES ---
    let activeBubbles = 0;
    if (regime === "bubbling") activeBubbles = 4;
    else if (regime === "slugging") activeBubbles = 2;
    else if (regime === "turbulent") activeBubbles = 6;
    
    for (let i = 0; i < maxBubbles; i++) {
      const b = bubbles[i];
      if (i < activeBubbles) {
        b.active = true;
        
        // Setup bubble properties per regime
        if (regime === "bubbling") {
          b.speed = 0.5 + b.phase * 0.1;
          b.radius = columnDiameter * (0.08 + (b.phase % 0.07));
        } else if (regime === "slugging") {
          b.speed = 1.0;
          b.radius = columnDiameter * 0.35;
        } else if (regime === "turbulent") {
          b.speed = 1.5 + b.phase * 0.2;
          b.radius = columnDiameter * 0.1;
        }
        
        // Cyclic rise
        b.y = (time * b.speed + b.phase) % (currentBedHeight * 1.1);
        const riseFrac = Math.min(1, Math.max(0, b.y / currentBedHeight));
        
        // Horizontal wobble
        const wobbleAmp = regime === "slugging" ? 0 : columnDiameter * 0.1;
        b.x = Math.sin(time * 2 + b.phase) * wobbleAmp;
        b.z = Math.cos(time * 2 + b.phase) * wobbleAmp;
        
        // Volume expansion (growth as it rises)
        const currentRadius = b.radius * (1 + riseFrac * 0.3);
        
        bubbleDummy.position.set(b.x, b.y, b.z);
        bubbleDummy.scale.setScalar(currentRadius);
        bubbleDummy.updateMatrix();
        bubbleMeshRef.current?.setMatrixAt(i, bubbleDummy.matrix);
      } else {
        b.active = false;
        bubbleDummy.position.set(0, -10, 0); // Hide below distributor
        bubbleDummy.scale.setScalar(0.001);
        bubbleDummy.updateMatrix();
        bubbleMeshRef.current?.setMatrixAt(i, bubbleDummy.matrix);
      }
    }
    if (bubbleMeshRef.current) bubbleMeshRef.current.instanceMatrix.needsUpdate = true;

    // --- 2. UPDATE PARTICLES ---
    for (let i = 0; i < particleCount; i++) {
      const p = particles[i];
      let x = p.x;
      let y = p.yBase * bedHeight;
      let z = p.z;
      
      if (regime === "fixed") {
        // Tiny vibration
        y += Math.sin(time * 15 + p.phase) * 0.0001;
        
      } else if (regime === "minimum") {
        y *= bedExpansion;
        // Small random jitter
        x += Math.sin(time * 20 + p.phase) * 0.0003;
        y += Math.cos(time * 20 + p.phase) * 0.0003;
        z += Math.sin(time * 20 + p.phase + 1) * 0.0003;
        // Slow drift
        y += Math.sin(time * 2 + p.phase) * 0.002;
        
      } else if (regime === "bubbling") {
        y *= bedExpansion;
        // Medium jitter
        x += Math.sin(time * 15 + p.phase) * 0.001;
        y += Math.cos(time * 15 + p.phase) * 0.001;
        z += Math.sin(time * 15 + p.phase + 1) * 0.001;
        
        // Circulation pattern
        const rDist = Math.sqrt(x*x + z*z);
        if (rDist < columnDiameter * 0.25) {
          y += Math.sin(time + p.phase) * 0.02; // Upward in center
        } else {
          y -= Math.sin(time + p.phase) * 0.01; // Downward near walls
        }
        
        // Push aside by bubbles
        for (let bIdx = 0; bIdx < activeBubbles; bIdx++) {
           const b = bubbles[bIdx];
           const dx = x - b.x;
           const dy = y - b.y;
           const dz = z - b.z;
           const distSq = dx*dx + dy*dy + dz*dz;
           const pushRad = b.radius * 1.5;
           if (distSq < pushRad * pushRad) {
              const dist = Math.sqrt(distSq);
              const push = (pushRad - dist) * 0.1;
              x += (dx / dist) * push;
              z += (dz / dist) * push;
           }
        }
        
      } else if (regime === "slugging") {
        y *= bedExpansion;
        const rDist = Math.sqrt(x*x + z*z);
        const centerFactor = Math.max(0, 1 - (rDist / (columnDiameter / 2)));
        // Strong periodic heaving
        const heave = Math.sin(time * 4) * bedHeight * 0.3 * centerFactor;
        y += heave;
        
      } else if (regime === "turbulent") {
        y *= bedExpansion;
        // High amplitude jitter
        x += Math.sin(time * 30 + p.phase) * 0.003;
        y += Math.cos(time * 30 + p.phase) * 0.003;
        z += Math.sin(time * 30 + p.phase + 1) * 0.003;
        
        // Rapid mixing / continuous swapping
        y = (y + time * (p.phase % 2 ? 0.3 : -0.3)) % (currentBedHeight * 1.1);
        if (y < 0) y += currentBedHeight * 1.1;
        
      } else if (regime === "pneumatic") {
        // 80% entrained, 20% near base
        if (p.type < 0.8) {
          // Rise at speed proportional to superficial velocity
          y = (y + time * superficialVelocity * 0.5 + p.phase) % (bedHeight * 4);
        } else {
          y = (y * 0.1) + Math.sin(time * 10 + p.phase) * 0.001; 
        }
      }
      
      // Clamp to column boundaries
      const rDist = Math.sqrt(x*x + z*z);
      const maxR = (columnDiameter / 2) - particleVisualScale;
      if (rDist > maxR) {
         x = x * (maxR / rDist);
         z = z * (maxR / rDist);
      }
      if (y < particleVisualScale) y = particleVisualScale;
      
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(particleVisualScale);
      dummy.updateMatrix();
      particleMeshRef.current?.setMatrixAt(i, dummy.matrix);
    }
    
    if (particleMeshRef.current) particleMeshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh 
        ref={particleMeshRef} 
        args={[undefined, undefined, particleCount]} 
        castShadow 
        receiveShadow
      >
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial 
          color={color} 
          roughness={0.6} 
          metalness={0.05} 
        />
      </instancedMesh>

      <instancedMesh 
        ref={bubbleMeshRef} 
        args={[undefined, undefined, maxBubbles]}
      >
        <sphereGeometry args={[1, 16, 16]} />
        <meshPhysicalMaterial 
          transmission={0.95} 
          ior={1.0} 
          roughness={0} 
          metalness={0.05} 
          transparent={true} 
          opacity={0.3} 
          side={THREE.DoubleSide} 
        />
      </instancedMesh>
    </group>
  );
}
