/**
 * Richardson-Zaki correlation for bed expansion in a liquid- or gas-fluidized bed.
 *
 *   u / u_t = ε^n
 *
 * where u is the superficial velocity, u_t is the terminal settling velocity of
 * a single particle, ε is the bed void fraction at that velocity, and n is the
 * Richardson-Zaki exponent. For gas systems with Re_t < 0.2, n ≈ 4.65; we
 * interpolate the standard table for the Reynolds range present in the
 * simulator.
 */
export interface RichardsonZakiInputs {
  /** Superficial velocity, m/s. */
  superficialVelocity: number;
  /** Terminal settling velocity of a single particle, m/s. */
  terminalVelocity: number;
  /** Particle Reynolds number at terminal velocity. */
  particleReynolds: number;
}

/** Richardson-Zaki exponent as a function of the particle Reynolds number. */
export function richardsonZakiExponent(re: number): number {
  if (re <= 0) return 4.65;
  if (re < 0.2) return 4.65;
  if (re < 1) return 4.4 * Math.pow(re, -0.03);
  if (re < 10) return 4.4 * Math.pow(re, -0.1);
  if (re < 100) return 4.4 * Math.pow(re, -0.18);
  if (re < 500) return 4.4 * Math.pow(re, -0.27);
  return 2.4;
}

/** Terminal settling velocity of a single particle in still fluid, m/s. */
export function terminalSettlingVelocity(opts: {
  particleDiameter: number;
  particleDensity: number;
  gasDensity: number;
  gasViscosity: number;
  gravity?: number;
}): number {
  const g = opts.gravity ?? 9.81;
  const { particleDiameter: d, particleDensity: rhoP, gasDensity: rhoG, gasViscosity: mu } = opts;
  if (d <= 0 || mu <= 0) return 0;
  // Iterative solve: start from Stokes' law, refine with the standard drag curve.
  let u = (rhoP - rhoG) * g * d * d / (18 * mu);
  for (let i = 0; i < 24; i++) {
    const Re = (rhoG * d * u) / mu;
    // Drag coefficient (Schiller-Naumann, valid for Re < 1000)
    const Cd = Re < 1000 ? 24 / Re * (1 + 0.15 * Math.pow(Re, 0.687)) : 0.44;
    const uNext = Math.sqrt((4 * (rhoP - rhoG) * g * d) / (3 * rhoG * Cd));
    if (Math.abs(uNext - u) < 1e-6) {
      u = uNext;
      break;
    }
    u = 0.5 * (u + uNext);
  }
  return u;
}

export function richardsonZakiVoidFraction(inputs: RichardsonZakiInputs): number {
  const { superficialVelocity: u, terminalVelocity: uT, particleReynolds: reT } = inputs;
  if (uT <= 0) return 0.4;
  // u/u_t = ε^n  →  ε = (u/u_t)^(1/n), clamped to [0.4, 0.999]
  const n = richardsonZakiExponent(reT);
  const ratio = Math.max(1e-6, Math.min(1, u / uT));
  return Math.max(0.4, Math.min(0.999, Math.pow(ratio, 1 / n)));
}
