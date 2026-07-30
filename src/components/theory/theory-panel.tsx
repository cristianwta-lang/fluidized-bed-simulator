"use client";

import { useState } from "react";

const SECTIONS = [
  {
    id: "ergun",
    title: "Ergun equation",
    body: "Pressure drop across a fixed bed of particles has two contributions: a viscous term proportional to gas velocity, and an inertial term proportional to its square. Together, the Ergun equation predicts how the bed resists flow before fluidization begins.",
    eq: "ΔP/L = (150 μ (1-ε)² / ε³ d_p²) u + (1.75 ρ_g (1-ε) / ε³ d_p) u²"
  },
  {
    id: "wen-yu",
    title: "Wen & Yu (1966)",
    body: "At the point of minimum fluidization, the bed weight per unit area equals the pressure drop. The Wen & Yu correlation expresses the minimum fluidization velocity in terms of the Archimedes number, valid for both Geldart B and D particles.",
    eq: "Re_mf = √(33.7² + 0.0408 Ar) − 33.7"
  },
  {
    id: "grace",
    title: "Grace regime map",
    body: "Plotted in dimensionless (d*, u*) coordinates, the Grace map partitions fluidization into five regimes: fixed bed, minimum fluidization, bubbling, slugging, and pneumatic transport. The current operating point sits where your controls place it.",
    eq: "d* = d_p [ρ_g(ρ_p-ρ_g)g / μ²]^(1/3)"
  },
  {
    id: "richardson-zaki",
    title: "Richardson-Zaki",
    body: "Above minimum fluidization, the bed expands. The void fraction follows a power law in the ratio of superficial to terminal velocity, with an exponent that depends on the particle Reynolds number.",
    eq: "u / u_t = ε^n"
  }
] as const;

export function TheoryPanel() {
  const [active, setActive] = useState<string>("ergun");
  const current = SECTIONS.find(s => s.id === active) ?? SECTIONS[0];
  return (
    <div className="px-5 pt-4 pb-5 hairline-t">
      <header className="flex items-baseline justify-between hairline-b pb-3 mb-3">
        <h2 className="text-[11px] uppercase tracking-[0.18em] text-ink-300">Theory</h2>
        <span className="text-mono text-[10px] text-ink-400">/correlations</span>
      </header>
      <div className="flex flex-wrap gap-x-3 gap-y-1 hairline-b pb-3 mb-3">
        {SECTIONS.map(s => (
          <button
            key={s.id}
            onClick={() => setActive(s.id)}
            className={`text-[11px] tracking-wide ${active === s.id ? "text-cyan-500" : "text-ink-300 hover:text-ink-100"}`}
          >
            {s.title}
          </button>
        ))}
      </div>
      <p className="text-[12px] leading-relaxed text-ink-200">{current.body}</p>
      <p className="mt-2 text-mono text-[12px] text-ink-100">{current.eq}</p>
    </div>
  );
}
