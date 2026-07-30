/**
 * Ergun equation for pressure drop across a fixed bed of particles.
 *
 *   ΔP/L = 150 * μ * (1 - ε)^2 / (ε^3 * d_p^2) * u_s
 *        + 1.75 * ρ_g * (1 - ε) / (ε^3 * d_p) * u_s^2
 *
 * The two terms are the viscous and inertial contributions, respectively.
 * Returns Pa/m.
 */
export interface ErgunInputs {
  /** Superficial gas velocity, m/s. */
  superficialVelocity: number;
  /** Particle diameter, m. */
  particleDiameter: number;
  /** Gas density, kg/m^3. */
  gasDensity: number;
  /** Gas dynamic viscosity, Pa·s. */
  gasViscosity: number;
  /** Bed void fraction (1 - ε_s). 0.4 for random packing of spheres. */
  voidFraction: number;
}

export function ergunPressureDropPerMeter(inputs: ErgunInputs): number {
  const { superficialVelocity: u, particleDiameter: d, gasDensity: rho, gasViscosity: mu, voidFraction: eps } = inputs;
  if (d <= 0 || eps <= 0 || eps >= 1) return 0;
  const viscous = (150 * mu * Math.pow(1 - eps, 2)) / (Math.pow(eps, 3) * d * d) * u;
  const inertial = (1.75 * rho * (1 - eps)) / (Math.pow(eps, 3) * d) * u * u;
  return viscous + inertial;
}
