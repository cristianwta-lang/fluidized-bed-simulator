"use client";

import { useEffect } from "react";
import { useSimulation } from "@/lib/hooks/use-simulation";

/**
 * Hooks the simulation tick into a single requestAnimationFrame loop.
 * Mounted once at the top of the surface.
 */
export function StageDrivers() {
  const { tick } = useSimulation();
  useEffect(() => {
    let raf = 0;
    const loop = (t: number) => {
      tick(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tick]);
  return null;
}
