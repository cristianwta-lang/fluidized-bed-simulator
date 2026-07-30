/**
 * Grace regime map for gas-solid fluidization.
 *
 * The map is plotted in the (d*, u*) dimensionless frame used by Grace:
 *
 *   d* = d_p * [ρ_g * (ρ_p - ρ_g) * g / μ^2]^(1/3)
 *   u* = u * [ρ_g^2 / (μ * (ρ_p - ρ_g) * g)]^(1/3)
 *
 * where d* is the dimensionless particle diameter and u* the dimensionless
 * superficial gas velocity. The map partitions the (d*, u*) plane into the
 * five operating regimes this simulator teaches:
 *
 *   1. Fixed bed        — gas passes through the bed with no motion.
 *   2. Minimum fluidization — onset of bed motion.
 *   3. Bubbling fluidization — bubbles form and rise through the bed.
 *   4. Slugging fluidization — single bubbles span the column.
 *   5. Pneumatic transport — particles are entrained by the gas.
 *
 * The boundary between (3) and (4) is approximated by the slugging onset
 * criterion u_s ≈ 0.35 * sqrt(g * D) for Geldart B and D particles in
 * columns of diameter D.
 */
import { archimedesNumber } from "../fluidization/wen-yu";

export type Regime = "fixed" | "minimum" | "bubbling" | "slugging" | "turbulent" | "pneumatic";

export interface GraceMapInputs {
  /** Particle diameter, m. */
  particleDiameter: number;
  /** Particle density, kg/m^3. */
  particleDensity: number;
  /** Gas density, kg/m^3. */
  gasDensity: number;
  /** Gas dynamic viscosity, Pa·s. */
  gasViscosity: number;
  /** Superficial gas velocity, m/s. */
  superficialVelocity: number;
  /** Column diameter, m. */
  columnDiameter: number;
  /** Gravity, m/s^2. */
  gravity?: number;
}

export function dimensionlessFrame(inputs: GraceMapInputs): { dStar: number; uStar: number; Ar: number } {
  const g = inputs.gravity ?? 9.81;
  const { particleDiameter: d, particleDensity: rhoP, gasDensity: rhoG, gasViscosity: mu, superficialVelocity: u } = inputs;
  const Ar = archimedesNumber(inputs);
  const dStar = d * Math.cbrt(rhoG * (rhoP - rhoG) * g / (mu * mu));
  const uStar = u * Math.cbrt((rhoG * rhoG) / (mu * (rhoP - rhoG) * g));
  return { dStar, uStar, Ar };
}

/** Minimum-fluidization velocity in dimensionless u* frame. */
export function umfDimensionless(inputs: GraceMapInputs): number {
  const g = inputs.gravity ?? 9.81;
  const { particleDiameter: d, particleDensity: rhoP, gasDensity: rhoG, gasViscosity: mu, superficialVelocity: u } = inputs;
  const Ar = archimedesNumber(inputs);
  const ReMF = Math.sqrt(33.7 * 33.7 + 0.0408 * Ar) - 33.7;
  const uMF = (ReMF * mu) / (rhoG * d);
  return uMF * Math.cbrt((rhoG * rhoG) / (mu * (rhoP - rhoG) * g));
}

/** Terminal velocity in dimensionless u* frame. */
export function utDimensionless(inputs: GraceMapInputs): number {
  const g = inputs.gravity ?? 9.81;
  const { particleDiameter: d, particleDensity: rhoP, gasDensity: rhoG, gasViscosity: mu } = inputs;
  const Ar = archimedesNumber(inputs);
  // Iterative solve on the terminal Reynolds number using the Schiller-Naumann
  // drag curve; see richardson-zaki.ts for the dimensional counterpart.
  let Re = 0.5;
  for (let i = 0; i < 50; i++) {
    const Cd = Re < 1000 ? 24 / Re * (1 + 0.15 * Math.pow(Re, 0.687)) : 0.44;
    const ReNext = Math.sqrt((4 * Ar) / (3 * Cd));
    if (Math.abs(ReNext - Re) < 1e-5) {
      Re = ReNext;
      break;
    }
    Re = 0.5 * (Re + ReNext);
  }
  const uT = (Re * mu) / (rhoG * d);
  return uT * Math.cbrt((rhoG * rhoG) / (mu * (rhoP - rhoG) * g));
}

/** Slugging onset velocity in m/s. */
export function sluggingVelocity(inputs: GraceMapInputs): number {
  const g = inputs.gravity ?? 9.81;
  return 0.35 * Math.sqrt(g * inputs.columnDiameter);
}

export function classifyRegime(inputs: GraceMapInputs): Regime {
  const { particleDiameter: d, particleDiameter: _d, particleDensity: rhoP, gasDensity: rhoG, gasViscosity: mu, superficialVelocity: u, columnDiameter: D } = inputs;
  const _ = _d; void _;
  const g = 9.81;
  if (d <= 0) return "fixed";
  // Minimum fluidization velocity (Wen & Yu)
  const Ar = archimedesNumber(inputs);
  const ReMF = Math.sqrt(33.7 * 33.7 + 0.0408 * Ar) - 33.7;
  const uMF = (ReMF * mu) / (rhoG * d);
  if (u < uMF * 0.97) return "fixed";
  if (u < uMF * 1.03) return "minimum";
  // Pneumatic transport: gas velocity > terminal velocity
  let Re = 0.5;
  for (let i = 0; i < 50; i++) {
    const Cd = Re < 1000 ? 24 / Re * (1 + 0.15 * Math.pow(Re, 0.687)) : 0.44;
    const ReNext = Math.sqrt((4 * Ar) / (3 * Cd));
    if (Math.abs(ReNext - Re) < 1e-5) {
      Re = ReNext;
      break;
    }
    Re = 0.5 * (Re + ReNext);
  }
  const uT = (Re * mu) / (rhoG * d);
  if (u > uT * 0.9) return "pneumatic";
  if (u > uT * 0.5) return "turbulent";
  // Slugging: Geldart B/D with column not too wide
  const uSlug = 0.35 * Math.sqrt(g * D);
  if (u >= uSlug) return "slugging";
  return "bubbling";
}

export const REGIME_ORDER: Regime[] = ["fixed", "minimum", "bubbling", "slugging", "turbulent", "pneumatic"];

export const REGIME_LABELS: Record<Regime, { short: string; long: string; description: string }> = {
  fixed: {
    short: "Fijo",
    long: "Lecho Fijo",
    description: "El fluido atraviesa los huecos del lecho sin mover las partículas. ΔP sube con la velocidad."
  },
  minimum: {
    short: "U_mf",
    long: "Fluidización Mínima",
    description: "Inicio de la fluidización: el empuje y arrastre equilibran el peso. ΔP alcanza su máximo."
  },
  bubbling: {
    short: "Burbujeante",
    long: "Lecho Burbujeante",
    description: "El exceso de fluido forma bolsas (burbujas) que ascienden mezclando vigorosamente los sólidos."
  },
  slugging: {
    short: "Slugging",
    long: "Régimen de Slugging",
    description: "Las burbujas crecen hasta abarcar el diámetro de la columna. El lecho sube y colapsa violentamente."
  },
  turbulent: {
    short: "Turbulento",
    long: "Lecho Turbulento",
    description: "Las burbujas se rompen. Se forman clústers de partículas en un movimiento caótico muy rápido."
  },
  pneumatic: {
    short: "Neumático",
    long: "Transporte Neumático",
    description: "La velocidad supera la velocidad terminal (U_t). Las partículas son arrastradas por completo."
  }
};
