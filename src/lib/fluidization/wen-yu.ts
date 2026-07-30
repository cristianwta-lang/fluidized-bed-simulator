/**
 * Wen & Yu correlation for minimum fluidization velocity.
 *
 * Re_mf = sqrt(33.7^2 + 0.0408 * Ar) - 33.7
 * Ar     = ρ_g * (ρ_p - ρ_g) * g * d_p^3 / μ^2
 *
 * Returns superficial gas velocity at minimum fluidization, m/s.
 *
 * Reference: Wen & Yu, "Mechanics of Fluidization", Chem. Eng. Prog. Symp.
 * Ser. 62, 100–111 (1966).
 */
export interface WenYuInputs {
  /** Particle diameter, m. */
  particleDiameter: number;
  /** Particle density, kg/m^3. */
  particleDensity: number;
  /** Gas density, kg/m^3. */
  gasDensity: number;
  /** Gas dynamic viscosity, Pa·s. */
  gasViscosity: number;
  /** Gravity, m/s^2. */
  gravity?: number;
}

export function archimedesNumber(inputs: WenYuInputs): number {
  const g = inputs.gravity ?? 9.81;
  const { particleDiameter: d, particleDensity: rhoP, gasDensity: rhoG, gasViscosity: mu } = inputs;
  if (mu <= 0 || d <= 0) return 0;
  return (rhoG * (rhoP - rhoG) * g * Math.pow(d, 3)) / (mu * mu);
}

export function minimumFluidizationVelocity(inputs: WenYuInputs): number {
  const { particleDiameter: d, gasDensity: rhoG, gasViscosity: mu } = inputs;
  if (mu <= 0 || d <= 0) return 0;
  const Ar = archimedesNumber(inputs);
  const ReMF = Math.sqrt(33.7 * 33.7 + 0.0408 * Ar) - 33.7;
  return (ReMF * mu) / (rhoG * d);
}
