"use client";

import { Slider } from "./slider";
import { FLUID_PRESETS, type FluidPreset } from "@/lib/fluidization/fluids";
import { useId } from "react";
import type { SimulationParameters, SimulationMetrics } from "@/lib/physics/state";

interface ControlRailProps {
  parameters: SimulationParameters;
  metrics: SimulationMetrics;
  onChange: (patch: Partial<SimulationParameters>) => void;
}

const PARTICLE_DIAMETER_MIN = 0.00005; // 50 μm
const PARTICLE_DIAMETER_MAX = 0.002;   // 2 mm
const PARTICLE_DENSITY_MIN = 500;
const PARTICLE_DENSITY_MAX = 6000;
const BED_HEIGHT_MIN = 0.05;
const BED_HEIGHT_MAX = 0.6;
const COLUMN_DIAMETER_MIN = 0.04;
const COLUMN_DIAMETER_MAX = 0.30;
const VELOCITY_MIN = 0.0;
const VELOCITY_MAX = 1.5;

const FLUID_OPTIONS: FluidPreset[] = Object.values(FLUID_PRESETS);

export function ControlRail({ parameters, metrics, onChange }: ControlRailProps) {
  const fluidId = useId();
  return (
    <aside className="hairline-r h-full px-5 pt-5 pb-4 flex flex-col gap-3">
      <header className="flex items-baseline justify-between hairline-b pb-3">
        <h2 className="text-[11px] uppercase tracking-[0.18em] text-ink-300">Parámetros</h2>
        <span className="text-mono text-[10px] text-ink-400">/control.rail</span>
      </header>

      <Slider
        label="Velocidad Superficial"
        symbol="u"
        value={parameters.superficialVelocity}
        min={VELOCITY_MIN}
        max={VELOCITY_MAX}
        step={0.001}
        unit="m/s"
        digits={3}
        tone="cyan"
        setpoint={metrics.umf}
        onChange={(v) => onChange({ superficialVelocity: v })}
      />
      <Slider
        label="Diámetro de Partícula"
        symbol="d_p"
        value={parameters.particleDiameter * 1000}
        min={PARTICLE_DIAMETER_MIN * 1000}
        max={PARTICLE_DIAMETER_MAX * 1000}
        step={1}
        unit="mm"
        digits={3}
        tone="cyan"
        onChange={(v) => onChange({ particleDiameter: v / 1000 })}
      />
      <Slider
        label="Densidad de Partícula"
        symbol="ρ_p"
        value={parameters.particleDensity}
        min={PARTICLE_DENSITY_MIN}
        max={PARTICLE_DENSITY_MAX}
        step={10}
        unit="kg/m³"
        digits={0}
        tone="cyan"
        onChange={(v) => onChange({ particleDensity: v })}
      />
      <Slider
        label="Altura Inicial del Lecho"
        symbol="H₀"
        value={parameters.bedHeight * 100}
        min={BED_HEIGHT_MIN * 100}
        max={BED_HEIGHT_MAX * 100}
        step={0.5}
        unit="cm"
        digits={1}
        tone="cyan"
        onChange={(v) => onChange({ bedHeight: v / 100 })}
      />
      <Slider
        label="Diámetro de la Columna"
        symbol="D"
        value={parameters.columnDiameter * 100}
        min={COLUMN_DIAMETER_MIN * 100}
        max={COLUMN_DIAMETER_MAX * 100}
        step={0.5}
        unit="cm"
        digits={1}
        tone="cyan"
        onChange={(v) => onChange({ columnDiameter: v / 100 })}
      />

      <div className="hairline-t pt-3 mt-1">
        <p className="text-[11px] uppercase tracking-[0.18em] text-ink-300 mb-2">Condiciones Ambientales</p>
      </div>
      <Slider
        label="Temperatura"
        symbol="T"
        value={parameters.temperature}
        min={0}
        max={500}
        step={1}
        unit="°C"
        digits={0}
        tone="cyan"
        onChange={(v) => onChange({ temperature: v })}
      />
      <Slider
        label="Presión"
        symbol="P"
        value={parameters.pressure}
        min={0.5}
        max={10}
        step={0.1}
        unit="atm"
        digits={1}
        tone="cyan"
        onChange={(v) => onChange({ pressure: v })}
      />

      <div className="mt-2">
        <label htmlFor={fluidId} className="text-[11px] uppercase tracking-[0.18em] text-ink-300">Fluido</label>
        <select
          id={fluidId}
          value={parameters.fluid.symbol}
          onChange={(e) => {
            const next = FLUID_OPTIONS.find(f => f.symbol === e.target.value);
            if (next) onChange({ fluid: next });
          }}
          className="mt-1 w-full bg-ground-800 text-ink-100 text-mono text-[13px] py-2 px-2 border border-ink-500 focus:border-cyan-500 focus:outline-none"
        >
          {FLUID_OPTIONS.map(f => (
            <option key={f.symbol} value={f.symbol} className="bg-ground-800">{f.name}</option>
          ))}
        </select>
        <p className="mt-1 text-[11px] text-ink-400 leading-snug">{parameters.fluid.description}</p>
      </div>

      <div className="mt-auto hairline-t pt-3 grid grid-cols-2 gap-y-1 text-mono text-[11px]">
        <span className="text-ink-300">Porosidad (ε)</span>
        <span className="text-right text-ink-100 tabular-nums">{metrics.voidFraction.toFixed(3)}</span>
        <span className="text-ink-300">ΔP</span>
        <span className="text-right text-ink-100 tabular-nums">{metrics.pressureDrop.toFixed(0)} Pa</span>
        <span className="text-ink-300">H / H₀</span>
        <span className="text-right text-ink-100 tabular-nums">{metrics.bedExpansion.toFixed(2)}</span>
        <span className="text-ink-300">Reynolds (Re)</span>
        <span className="text-right text-cyan-500 tabular-nums">{metrics.Re.toFixed(2)}</span>
        <span className="text-ink-300">Archimedes (Ar)</span>
        <span className="text-right text-cyan-500 tabular-nums">{metrics.Ar.toFixed(0)}</span>
      </div>
    </aside>
  );
}
