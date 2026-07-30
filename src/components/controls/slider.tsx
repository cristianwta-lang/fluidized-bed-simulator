"use client";

import { useId } from "react";

interface SliderProps {
  label: string;
  symbol?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  digits?: number;
  onChange: (v: number) => void;
  /** Optional setpoint; the setpoint is shown as an amber notch on the track. */
  setpoint?: number;
  /** Highlight the live value in cyan or amber depending on meaning. */
  tone?: "cyan" | "amber";
}

/**
 * A scientific-instrument slider. A 1px track, a cyan live-value thumb, an
 * optional amber setpoint notch. The numeric readout is right-aligned in mono
 * and updates on every input event. There is no fill bar.
 */
export function Slider({ label, symbol, value, min, max, step, unit, digits = 3, onChange, setpoint, tone = "cyan" }: SliderProps) {
  const id = useId();
  const t = (v: number) => ((v - min) / (max - min)) * 100;
  return (
    <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 py-2">
      <div className="flex items-baseline gap-2">
        {symbol ? (
          <span className="text-mono text-[12px] text-ink-300">{symbol}</span>
        ) : null}
        <label htmlFor={id} className="text-[12px] tracking-wide text-ink-200">{label}</label>
      </div>
      <div className="flex items-baseline gap-1 text-mono tabular-nums">
        <span className={`text-[13px] ${tone === "amber" ? "text-amber-500" : "text-cyan-500"}`}>
          {value.toFixed(digits)}
        </span>
        <span className="text-[10px] text-ink-300">{unit}</span>
      </div>
      <div className="col-span-2 relative h-[18px] flex items-center">
        <div className="absolute left-0 right-0 h-px bg-ink-500" />
        {typeof setpoint === "number" ? (
          <div
            className="absolute h-2 w-px bg-amber-500"
            style={{ left: `calc(${t(setpoint)}% - 0.5px)` }}
            aria-hidden
          />
        ) : null}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full"
        />
      </div>
    </div>
  );
}
