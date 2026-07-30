"use client";

import { useSimulation } from "@/lib/hooks/use-simulation";
import { StageDrivers } from "@/components/controls/stage-drivers";
import { InstrumentHead } from "@/components/chrome/instrument-head";
import { ControlRail } from "@/components/controls/control-rail";
import { RegimePanel } from "@/components/controls/regime-panel";
import { RegimeStrip } from "@/components/controls/regime-strip";
import { PressureDropChart } from "@/components/charts/pressure-drop-chart";
import { TheoryPanel } from "@/components/theory/theory-panel";
import { SceneCanvas } from "@/components/scene/scene-canvas";

/**
 * The simulator-as-landing surface. The 3D reactor occupies the centre of
 * the viewport. The control rail sits on the left. The regime panel sits on
 * the right. The bottom strip carries the live pressure-drop chart, the
 * regime strip, and a compact theory block. There is no separate "hero"
 * section: the page is the simulator.
 *
 * THESIS: this is a scientific instrument, not a website.
 * OWN-WORLD: near-black ground, hairline rules, mono numerics, one accent.
 * STORY: open the page, see the reactor running, move a slider within 5 s.
 * FIRST VIEWPORT: reactor centred, control rail left, regime panel right.
 * FORM: dark scientific instrument panel (rank 1) + cinema-dark staging.
 */
export default function SimulatorPage() {
  const sim = useSimulation();
  return (
    <div className="min-h-screen flex flex-col">
      <StageDrivers />
      <InstrumentHead
        regime={sim.metrics.regime}
        uOverUmf={sim.metrics.uOverUmf}
        pressureDrop={sim.metrics.pressureDrop}
        umf={sim.metrics.umf}
      />

      <main className="grid grid-cols-1 lg:grid-cols-[300px_1fr_320px] flex-1 min-h-[640px]">
        <ControlRail
          parameters={sim.parameters}
          metrics={sim.metrics}
          onChange={sim.update}
        />
        <section className="relative min-h-[420px] lg:min-h-0">
          <SceneCanvas parameters={sim.parameters} metrics={sim.metrics} />
        </section>
        <RegimePanel metrics={sim.metrics} />
      </main>

      <section className="hairline-t grid grid-cols-1 lg:grid-cols-[300px_1fr_320px]">
        <div className="hairline-r px-5 py-3 hidden lg:block">
          <p className="text-[11px] uppercase tracking-[0.18em] text-ink-300 hairline-b pb-2 mb-2">Instrucciones</p>
          <p className="text-[12px] text-ink-200 leading-relaxed">
            Mueve el deslizador de velocidad del fluido más allá de <span className="text-cyan-500 text-mono">U_mf</span> para pasar de lecho fijo a fluidización.
            Súbelo más para observar el régimen burbujeante, slugging, turbulento y, finalmente, el transporte neumático.
            Los cambios se reflejan en las ecuaciones de diseño.
          </p>
          <p className="mt-3 text-[10px] text-ink-400 leading-relaxed">
            Basado en ecuaciones y correlaciones empíricas de ingeniería química, no en CFD genérico.
          </p>
        </div>
        <div className="px-5 py-3 hairline-r">
          <div className="flex items-baseline justify-between hairline-b pb-2 mb-2">
            <p className="text-[11px] uppercase tracking-[0.18em] text-ink-300">Caída de presión vs. Velocidad</p>
            <p className="text-mono text-[10px] text-ink-400">/ergun.curve</p>
          </div>
          <PressureDropChart parameters={sim.parameters} metrics={sim.metrics} />
        </div>
        <div>
          <RegimeStrip current={sim.metrics.regime} />
          <TheoryPanel />
        </div>
      </section>

      <footer className="hairline-t px-5 py-2 flex flex-wrap items-center justify-between gap-2 text-mono text-[10px] text-ink-400">
        <span>Ergun · Wen &amp; Yu · Grace · Richardson-Zaki</span>
        <span>Equation-driven. Cinematic 3D. PhET-class interactivity.</span>
      </footer>
    </div>
  );
}
