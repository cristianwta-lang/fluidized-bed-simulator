"use client";

import { useEffect, useState } from "react";

interface InstrumentHeadProps {
  regime: string;
  uOverUmf: number;
  pressureDrop: number;
  umf: number;
}

/**
 * The instrument head at the top of the page. Holds the product name, a
 * short tagline, the live regime, and a single status LED. No marketing.
 */
export function InstrumentHead({ regime, uOverUmf, pressureDrop, umf }: InstrumentHeadProps) {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      const ss = String(d.getSeconds()).padStart(2, "0");
      setNow(`${hh}:${mm}:${ss}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="hairline-b grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-2.5">
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-[14px] font-semibold tracking-tightest text-ink-100">FLUJO A TRAVÉS DE LECHOS SÓLIDOS</span>
        <span className="text-mono text-[10px] text-ink-400 hidden md:inline tracking-[0.15em]">INTERACTIVE SIMULATOR</span>
      </div>
      <div className="flex items-center gap-3 text-mono text-[11px] text-ink-300">
        <span className="text-ink-400">SESSION</span>
        <span className="text-ink-100 tabular-nums">{now}</span>
      </div>
      <div className="flex items-center justify-end gap-4 text-mono text-[10px] text-ink-300">
        <span><span className="text-ink-400">REGIME</span> <span className="text-cyan-500">{regime.toUpperCase()}</span></span>
        <span className="hidden md:inline"><span className="text-ink-400">u/u_mf</span> <span className="text-ink-100 tabular-nums">{uOverUmf.toFixed(2)}</span></span>
        <span className="hidden md:inline"><span className="text-ink-400">ΔP</span> <span className="text-ink-100 tabular-nums">{pressureDrop.toFixed(0)} Pa</span></span>
        <span className="hidden lg:inline"><span className="text-ink-400">u_mf</span> <span className="text-ink-100 tabular-nums">{umf.toFixed(3)} m/s</span></span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" aria-hidden />
          <span className="tracking-[0.18em]">LIVE</span>
        </span>
      </div>
    </header>
  );
}
