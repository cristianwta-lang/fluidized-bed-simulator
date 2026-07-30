/**
 * Preset fluids and particles so the simulator opens to a sane default and the
 * student can see fluidization within five seconds without typing numbers.
 */
export interface FluidPreset {
  name: string;
  symbol: string;
  gasDensity: number;     // kg/m^3
  gasViscosity: number;   // Pa·s
  description: string;
}

export const FLUID_PRESETS: Record<string, FluidPreset> = {
  air: {
    name: "Air (20 °C, 1 atm)",
    symbol: "air",
    gasDensity: 1.204,
    gasViscosity: 1.81e-5,
    description: "Air at standard conditions. The default for Geldart B catalyst particles."
  },
  co2: {
    name: "CO₂ (20 °C, 1 atm)",
    symbol: "CO₂",
    gasDensity: 1.842,
    gasViscosity: 1.48e-5,
    description: "Carbon dioxide. Denser than air; useful to see how the regime map shifts."
  },
  n2: {
    name: "Nitrogen (20 °C, 1 atm)",
    symbol: "N₂",
    gasDensity: 1.165,
    gasViscosity: 1.76e-5,
    description: "Nitrogen. A common fluidization gas for oxygen-sensitive catalysis."
  },
  steam: {
    name: "Steam (200 °C, 1 atm)",
    symbol: "H₂O",
    gasDensity: 0.746,
    gasViscosity: 1.62e-5,
    description: "Steam at 200 °C. Lower density, similar viscosity."
  }
};

export const DEFAULT_FLUID = FLUID_PRESETS.air;
