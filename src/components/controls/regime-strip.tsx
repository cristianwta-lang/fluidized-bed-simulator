"use client";

import { REGIME_LABELS, REGIME_ORDER, type Regime } from "@/lib/regime/grace";

interface RegimeStripProps {
  current: Regime;
}

/**
 * The six regimes as a horizontal strip of hairline cells. The active cell
 * is filled with a single color.
 */
export function RegimeStrip({ current }: RegimeStripProps) {
  return (
    <div className="grid grid-cols-6 gap-px bg-ink-500">
      {REGIME_ORDER.map((r) => {
        const isActive = r === current;
        const label = REGIME_LABELS[r];
        return (
          <div
            key={r}
            className={`relative h-14 px-3 py-2 flex flex-col justify-between transition-colors duration-500 ${
              isActive ? "bg-cyan-500" : "bg-ground-900"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-mono text-[10px] tracking-[0.15em] ${isActive ? "text-ground-900" : "text-ink-300"}`}>
                {label.short}
              </span>
              {isActive ? (
                <span className="text-mono text-[10px] text-ground-900/80">●</span>
              ) : null}
            </div>
            <span className={`text-[10px] ${isActive ? "text-ground-900" : "text-ink-400"}`}>
              {label.long}
            </span>
          </div>
        );
      })}
    </div>
  );
}
