"use client";

import { useMemo } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine, Tooltip } from "recharts";
import type { SimulationMetrics, SimulationParameters } from "@/lib/physics/state";
import { ergunPressureDropPerMeter } from "@/lib/fluidization/ergun";

interface PressureDropChartProps {
  parameters: SimulationParameters;
  metrics: SimulationMetrics;
}

/**
 * Pressure-drop vs. superficial-velocity curve (Ergun) for the current
 * particle, fluid, and bed. The bed-weight line is drawn as a horizontal
 * reference. The current operating point is plotted as a single cyan dot.
 */
export function PressureDropChart({ parameters, metrics }: PressureDropChartProps) {
  const data = useMemo(() => {
    const points: { u: number; dP: number; bedWeight: number }[] = [];
    const uMax = Math.max(0.8, parameters.superficialVelocity * 1.5, metrics.ut * 1.1);
    const N = 120;
    for (let i = 0; i < N; i++) {
      const u = (i / (N - 1)) * uMax;
      const dP = ergunPressureDropPerMeter({
        superficialVelocity: u,
        particleDiameter: parameters.particleDiameter,
        gasDensity: parameters.fluid.gasDensity,
        gasViscosity: parameters.fluid.gasViscosity,
        voidFraction: 0.4
      }) * parameters.bedHeight;
      points.push({ u: +u.toFixed(4), dP: +dP.toFixed(2), bedWeight: +metrics.bedWeightPerArea.toFixed(2) });
    }
    return points;
  }, [parameters, metrics.bedWeightPerArea, metrics.ut]);

  return (
    <div className="h-[140px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 18, left: 8 }}>
          <CartesianGrid stroke="#1f2630" strokeDasharray="0" vertical={false} />
          <XAxis
            dataKey="u"
            type="number"
            domain={[0, "dataMax"]}
            tick={{ fill: "#525c66", fontFamily: "var(--font-mono)", fontSize: 10 }}
            stroke="#363e47"
            tickLine={false}
            label={{ value: "u  [m/s]", position: "insideBottom", offset: -6, fill: "#7d8893", fontFamily: "var(--font-mono)", fontSize: 10 }}
          />
          <YAxis
            tick={{ fill: "#525c66", fontFamily: "var(--font-mono)", fontSize: 10 }}
            stroke="#363e47"
            tickLine={false}
            width={48}
            label={{ value: "ΔP  [Pa]", angle: -90, position: "insideLeft", fill: "#7d8893", fontFamily: "var(--font-mono)", fontSize: 10 }}
          />
          <ReferenceLine y={metrics.bedWeightPerArea} stroke="#f59f0a" strokeDasharray="2 2" label={{ value: "W/A", fill: "#f59f0a", fontSize: 9, position: "right" }} />
          <ReferenceLine x={metrics.umf} stroke="#3dd9eb" strokeDasharray="1 3" />
          <Tooltip
            contentStyle={{ background: "#0a0d12", border: "1px solid #363e47", fontFamily: "var(--font-mono)", fontSize: 11 }}
            labelStyle={{ color: "#7d8893" }}
            itemStyle={{ color: "#3dd9eb" }}
            formatter={(v: number) => `${v.toFixed(1)} Pa`}
            labelFormatter={(v: number) => `u = ${(+v).toFixed(3)} m/s`}
          />
          <Line type="monotone" dataKey="dP" stroke="#3dd9eb" strokeWidth={1.2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
