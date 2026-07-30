"use client";

import { useMemo, useState, useCallback, useRef } from "react";
import { computeMetrics, DEFAULT_PARAMETERS, type SimulationParameters, type SimulationMetrics } from "../physics/state";

/**
 * Single source of truth for the simulator. The hook returns the current
 * parameters, the current metrics, the history of metrics for the live chart,
 * and setters that update parameters. The history is sampled at a fixed
 * cadence (4 Hz) so the chart is readable, not noisy.
 *
 * A ref-based mechanism suppresses redundant identical updates so the slider
 * does not spam the state on every pointer event.
 */
export interface SimulationSnapshot {
  t: number;            // seconds since session start
  metrics: SimulationMetrics;
  parameters: SimulationParameters;
}

const HISTORY_HZ = 4;
const HISTORY_DURATION_S = 60;

export function useSimulation() {
  const [parameters, setParameters] = useState<SimulationParameters>(DEFAULT_PARAMETERS);
  const startRef = useRef<number | null>(null);
  const lastSampleRef = useRef<number>(0);
  const [history, setHistory] = useState<SimulationSnapshot[]>([]);
  const [now, setNow] = useState<number>(0);

  const metrics = useMemo(() => computeMetrics(parameters), [parameters]);

  const update = useCallback((patch: Partial<SimulationParameters>) => {
    setParameters(prev => {
      const next = { ...prev, ...patch };
      // Skip if the merged state is identical to the previous one.
      let same = true;
      for (const k of Object.keys(patch) as (keyof SimulationParameters)[]) {
        if (next[k] !== prev[k]) { same = false; break; }
      }
      return same ? prev : next;
    });
  }, []);

  // Sample history at a fixed cadence. The sampling is driven by a single
  // requestAnimationFrame loop; React's setState keeps re-renders batched.
  const tick = useCallback((timestamp: number) => {
    if (startRef.current === null) startRef.current = timestamp;
    const t = (timestamp - startRef.current) / 1000;
    setNow(t);
    if (timestamp - lastSampleRef.current >= 1000 / HISTORY_HZ) {
      lastSampleRef.current = timestamp;
      const m = computeMetrics(parameters);
      setHistory(prev => {
        const next = [...prev, { t, metrics: m, parameters }];
        const cutoff = t - HISTORY_DURATION_S;
        return next.length > 0 && next[0].t < cutoff ? next.filter(s => s.t >= cutoff) : next;
      });
    }
  }, [parameters]);

  return {
    parameters,
    metrics,
    history,
    elapsed: now,
    update,
    tick
  };
}
