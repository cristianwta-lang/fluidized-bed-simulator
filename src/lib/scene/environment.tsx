"use client";

import React from "react";
import { Environment as DreiEnvironment } from "@react-three/drei";

export function SceneEnvironment() {
  return (
    <>
      {/* Base ambient lighting */}
      <ambientLight intensity={0.25} color="#1a2230" />

      {/* Hemisphere light for natural sky/ground gradient */}
      <hemisphereLight skyColor="#b1e1ff" groundColor="#1a1a2e" intensity={0.4} />

      {/* Key directional light to simulate main light source and cast shadows */}
      <directionalLight
        position={[-2, 3, 1.5]}
        intensity={1.0}
        color="#cfe0ff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0001}
        shadow-camera-left={-0.3}
        shadow-camera-right={0.3}
        shadow-camera-top={0.3}
        shadow-camera-bottom={-0.3}
      />

      {/* Rim light to highlight edges and provide depth */}
      <directionalLight position={[1.5, 1.0, -1.5]} intensity={0.4} color="#ffb84d" />

      {/* Fill point light located near the center bottom for internal glow */}
      <pointLight position={[0, 0.15, 0.3]} intensity={0.3} color="#22d3ee" distance={2} decay={2} />

      {/* Image-based lighting from HDRI */}
      <DreiEnvironment preset="city" environmentIntensity={0.5} />
    </>
  );
}
