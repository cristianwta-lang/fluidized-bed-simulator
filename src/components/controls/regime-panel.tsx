"use client";

import { REGIME_LABELS, type Regime } from "@/lib/regime/grace";
import type { SimulationMetrics } from "@/lib/physics/state";

interface RegimePanelProps {
  metrics: SimulationMetrics;
}

/**
 * The Grace regime map rendered as a 2D plot in dimensionless (d*, u*) space.
 * The current operating point is plotted as a cyan dot. The five regime
 * boundaries are simplified to a small set of curves.
 */
export function RegimePanel({ metrics }: RegimePanelProps) {
  const { dStar, uStar, regime, uOverUmf, voidFraction, pressureDrop, currentBedHeight } = metrics;
  const label = REGIME_LABELS[regime];

  return (
    <aside className="hairline-l h-full px-5 pt-5 pb-4 flex flex-col gap-4">
      <header className="flex items-baseline justify-between hairline-b pb-3">
        <h2 className="text-[11px] uppercase tracking-[0.18em] text-ink-300">Regime</h2>
        <span className="text-mono text-[10px] text-ink-400">/grace.map</span>
      </header>

      <div className="grid grid-cols-1 gap-1">
        <span className="text-[10px] uppercase tracking-[0.15em] text-ink-400">Current</span>
        <span className="text-cyan-500 text-mono text-[20px] leading-tight tracking-tightest">{label.long}</span>
        <span className="text-[11px] text-ink-300 leading-snug">{label.description}</span>
      </div>

      <GraceMap dStar={dStar} uStar={uStar} regime={regime} />

      <div className="mt-2 grid grid-cols-2 gap-y-1.5 gap-x-4 text-mono text-[11px]">
        <span className="text-ink-300">d*</span>
        <span className="text-right text-ink-100 tabular-nums">{dStar.toFixed(3)}</span>
        <span className="text-ink-300">u*</span>
        <span className="text-right text-ink-100 tabular-nums">{uStar.toFixed(3)}</span>
        <span className="text-ink-300">u / u_mf</span>
        <span className="text-right text-cyan-500 tabular-nums">{uOverUmf.toFixed(2)}</span>
        <span className="text-ink-300">ΔP</span>
        <span className="text-right text-ink-100 tabular-nums">{pressureDrop.toFixed(0)} Pa</span>
        <span className="text-ink-300">ε</span>
        <span className="text-right text-ink-100 tabular-nums">{voidFraction.toFixed(3)}</span>
        <span className="text-ink-300">H / H₀</span>
        <span className="text-right text-ink-100 tabular-nums">{(currentBedHeight / Math.max(0.001, metrics.currentBedHeight) * (voidFraction ? (1 - 0.4) / (1 - voidFraction) : 1)).toFixed(2)}</span>
      </div>
    </aside>
  );
}

function GraceMap({ dStar, uStar, regime }: { dStar: number; uStar: number; regime: Regime }) {
  // Log-log scale window. d* in [0.01, 100], u* in [0.001, 50]
  const W = 240, H = 120;
  const padX = 18, padY = 14;
  const x0 = Math.log10(0.01), x1 = Math.log10(100);
  const y0 = Math.log10(0.001), y1 = Math.log10(50);
  const px = (d: number) => padX + ((Math.log10(Math.max(0.01, d)) - x0) / (x1 - x0)) * (W - padX * 2);
  const py = (u: number) => H - padY - ((Math.log10(Math.max(0.001, u)) - y0) / (y1 - y0)) * (H - padY * 2);

  // Approximate regime boundaries in (d*, u*) — simplified for visualization.
  // Fixed-to-fluidization: a horizontal line that dips at small d* and rises at large d*.
  const fluidization = [0.01, 0.1, 0.5, 1, 5, 10, 50, 100].map(d => ({ d, u: 0.06 + 0.005 * Math.sqrt(d * 1000) }));
  // Bubbling-vs-pneumatic: a line through the upper-right.
  const pneumaticBoundary = [0.01, 0.05, 0.2, 1, 5, 50, 100].map(d => ({ d, u: 0.3 * Math.pow(d, 0.5) }));
  // Slugging: an upper region above a curve.
  const sluggingBoundary = [0.01, 0.1, 1, 10, 100].map(d => ({ d, u: 0.15 * Math.pow(d, 0.4) }));

  return (
    <div className="bg-ground-800 hairline-t hairline-b hairline-l hairline-r">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[120px] block" role="img" aria-label="Grace regime map">
        {/* axis frame */}
        <rect x={padX} y={padY - 2} width={W - padX * 2} height={H - padY * 2 - 2} fill="transparent" stroke="#1f2630" strokeWidth={1} />
        {/* grid */}
        {[0.1, 1, 10].map(d => (
          <line key={`vx${d}`} x1={px(d)} x2={px(d)} y1={padY - 2} y2={H - padY - 2} stroke="#161b24" strokeWidth={1} />
        ))}
        {[0.01, 0.1, 1, 10].map(u => (
          <line key={`hy${u}`} x1={padX} x2={W - padX} y1={py(u)} y2={py(u)} stroke="#161b24" strokeWidth={1} />
        ))}
        {/* regime regions as faint fills */}
        <polygon points={`${padX},${py(0.001)} ${W - padX},${py(0.001)} ${W - padX},${H - padY} ${padX},${H - padY}`} fill="#0a0d12" />
        {/* bubbling area below pneumatic, above fluidization */}
        <path
          d={`M ${fluidization.map(p => `${px(p.d)},${py(p.u)}`).join(" L ")} L ${pneumaticBoundary.slice().reverse().map(p => `${px(p.d)},${py(p.u)}`).join(" L ")} Z`}
          fill="rgba(0, 188, 212, 0.06)"
        />
        {/* pneumatic area */}
        <path
          d={`M ${pneumaticBoundary.map(p => `${px(p.d)},${py(p.u)}`).join(" L ")} L ${pneumaticBoundary[0].d > 0 ? px(100) : ""} ${H - padY} L ${px(0.01)} ${H - padY} Z`}
          fill="rgba(239, 61, 82, 0.05)"
        />
        {/* boundary lines */}
        <polyline points={fluidization.map(p => `${px(p.d)},${py(p.u)}`).join(" ")} fill="none" stroke="#3dd9eb" strokeWidth={1} />
        <polyline points={pneumaticBoundary.map(p => `${px(p.d)},${py(p.u)}`).join(" ")} fill="none" stroke="#ef3d52" strokeWidth={1} strokeDasharray="2 2" />
        <polyline points={sluggingBoundary.map(p => `${px(p.d)},${py(p.u)}`).join(" ")} fill="none" stroke="#f59f0a" strokeWidth={1} strokeDasharray="1 3" />
        {/* axis labels */}
        <text x={W - padX} y={H - 2} fontSize="8" fill="#525c66" textAnchor="end" fontFamily="var(--font-mono)">d*</text>
        <text x={padX + 2} y={padY + 8} fontSize="8" fill="#525c66" fontFamily="var(--font-mono)">u*</text>
        {/* operating point */}
        <g transform={`translate(${px(dStar)}, ${py(uStar)})`}>
          <circle r={6} fill="rgba(0, 188, 212, 0.15)" />
          <circle r={3} fill="#3dd9eb" stroke="#0a0d12" strokeWidth={1} />
        </g>
        {/* active marker label */}
        <g transform={`translate(${px(dStar) + 8}, ${py(uStar) - 6})`}>
          <text fontSize="8" fill="#3dd9eb" fontFamily="var(--font-mono)">{regime.toUpperCase()}</text>
        </g>
      </svg>
    </div>
  );
}
