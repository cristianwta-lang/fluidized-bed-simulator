/**
 * Central simulation state. The architecture is deliberately simple:
 *
 *   - `useSimulation` is the single source of truth.
 *   - Physics functions are pure and read from this state.
 *   - The scene reads from this state to render particles.
 *   - Controls write to this state.
 *   - Charts read from this state for telemetry.
 *
 * No global singletons; no event bus. The state object is a stable identity
 * that React can subscribe to.
 */
import { ergunPressureDropPerMeter } from "../fluidization/ergun";
import { minimumFluidizationVelocity } from "../fluidization/wen-yu";
import { richardsonZakiVoidFraction, terminalSettlingVelocity } from "../fluidization/richardson-zaki";
import { classifyRegime, dimensionlessFrame, type Regime } from "../regime/grace";
import { DEFAULT_FLUID, type FluidPreset } from "../fluidization/fluids";

export interface SimulationParameters {
  /** Superficial gas velocity, m/s. */
  superficialVelocity: number;
  /** Particle diameter, m. */
  particleDiameter: number;
  /** Particle density, kg/m^3. */
  particleDensity: number;
  /** Packed bed height, m. */
  bedHeight: number;
  /** Column diameter, m. */
  columnDiameter: number;
  /** Fluid preset. */
  fluid: FluidPreset;
  /** Ambient temperature, °C. */
  temperature: number;
  /** Ambient pressure, atm. */
  pressure: number;
}

export interface SimulationMetrics {
  /** Pressure drop across the bed, Pa. */
  pressureDrop: number;
  /** Bed weight per unit area, Pa. */
  bedWeightPerArea: number;
  /** Bed void fraction (1 - ε_s) at the current state, dimensionless. */
  voidFraction: number;
  /** Bed expansion, dimensionless. H/H_0. */
  bedExpansion: number;
  /** Current regime. */
  regime: Regime;
  /** Minimum fluidization velocity, m/s. */
  umf: number;
  /** Terminal settling velocity, m/s. */
  ut: number;
  /** Grace dimensionless frame. */
  dStar: number;
  uStar: number;
  /** Reynolds number (particle based). */
  Re: number;
  /** Archimedes number. */
  Ar: number;
  /** Useful velocity ratios. */
  uOverUmf: number;
  uOverUt: number;
  /** Bed height, m. */
  currentBedHeight: number;
}

export const DEFAULT_PARAMETERS: SimulationParameters = {
  superficialVelocity: 0.20,
  particleDiameter: 0.00018, // 180 μm — Geldart B (sand-like catalyst)
  particleDensity: 2500,     // kg/m^3 (typical FCC catalyst or sand)
  bedHeight: 0.30,           // m
  columnDiameter: 0.10,      // m
  fluid: DEFAULT_FLUID,
  temperature: 20,           // °C
  pressure: 1.0              // atm
};

/** Compute the metrics for a given set of parameters. Pure function. */
export function computeMetrics(p: SimulationParameters): SimulationMetrics {
  const fluid = p.fluid;
  const gravity = 9.81;
  const epsPacked = 0.4; // random close packing of spheres
  
  // Correct gas density and viscosity for T and P using ideal gas law
  // ρ ∝ P/T (absolute), μ ∝ T^0.7 (Sutherland approximation)
  const T_ref = 293.15; // 20 °C in K (reference)
  const P_ref = 1.0;    // 1 atm (reference)
  const T_abs = p.temperature + 273.15; // Convert °C to K
  const densityCorrection = (p.pressure / P_ref) * (T_ref / T_abs);
  const viscosityCorrection = Math.pow(T_abs / T_ref, 0.7);
  const gasDensity = fluid.gasDensity * densityCorrection;
  const gasViscosity = fluid.gasViscosity * viscosityCorrection;
  const umf = minimumFluidizationVelocity({
    particleDiameter: p.particleDiameter,
    particleDensity: p.particleDensity,
    gasDensity,
    gasViscosity
  });
  const uT = terminalSettlingVelocity({
    particleDiameter: p.particleDiameter,
    particleDensity: p.particleDensity,
    gasDensity,
    gasViscosity
  });
  const ReT = (gasDensity * p.particleDiameter * uT) / gasViscosity;
  // Pressure drop: combine Ergun (fixed bed) with the bed-weight line.
  const dPPerMeterFixed = ergunPressureDropPerMeter({
    superficialVelocity: p.superficialVelocity,
    particleDiameter: p.particleDiameter,
    gasDensity,
    gasViscosity,
    voidFraction: epsPacked
  });
  const dPFixed = dPPerMeterFixed * p.bedHeight;
  // Bed weight per unit area
  const bedWeightPerArea = (1 - epsPacked) * (p.particleDensity - gasDensity) * gravity * p.bedHeight;
  // In a bubbling / slugging bed the pressure drop settles to the bed weight.
  const regime = classifyRegime({
    particleDiameter: p.particleDiameter,
    particleDensity: p.particleDensity,
    gasDensity,
    gasViscosity,
    superficialVelocity: p.superficialVelocity,
    columnDiameter: p.columnDiameter
  });
  // Pressure drop: rise linearly up to umf, plateau at bed weight, then decline slightly past uT.
  const pressureDrop = p.superficialVelocity <= umf
    ? dPFixed
    : bedWeightPerArea * Math.max(0.4, 1 - 0.5 * Math.max(0, (p.superficialVelocity - umf) / Math.max(0.001, uT - umf)));
  // Void fraction: from Richardson-Zaki when above umf
  const voidFraction = p.superficialVelocity <= umf
    ? epsPacked
    : richardsonZakiVoidFraction({
        superficialVelocity: p.superficialVelocity,
        terminalVelocity: uT,
        particleReynolds: ReT
      });
  // Bed expansion: H/H_0 = (1 - ε_packed) / (1 - ε)
  const bedExpansion = (1 - epsPacked) / (1 - voidFraction);
  const { dStar, uStar, Ar } = dimensionlessFrame({
    particleDiameter: p.particleDiameter,
    particleDensity: p.particleDensity,
    gasDensity,
    gasViscosity,
    superficialVelocity: p.superficialVelocity,
    columnDiameter: p.columnDiameter
  });
  const Re = (gasDensity * p.superficialVelocity * p.particleDiameter) / gasViscosity;
  
  return {
    pressureDrop,
    bedWeightPerArea,
    voidFraction,
    bedExpansion,
    regime,
    umf,
    ut: uT,
    dStar,
    uStar,
    Re,
    Ar,
    uOverUmf: umf > 0 ? p.superficialVelocity / umf : 0,
    uOverUt: uT > 0 ? p.superficialVelocity / uT : 0,
    currentBedHeight: p.bedHeight * bedExpansion
  };
}
