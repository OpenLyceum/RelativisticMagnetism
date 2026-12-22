/**
 * copper.ts
 *
 * Pure physics of the copper wire: how much mobile charge it holds, how unequal the
 * two species become for a moving observer, and how that is drawn.
 */

import { COPPER, PHYSICS, REAL_WIRE } from "../../RelativisticMagnetismConstants.js";

/** Conduction electrons per cubic metre, one per atom. */
export const ELECTRON_NUMBER_DENSITY = (COPPER.DENSITY * PHYSICS.N_A) / COPPER.MOLAR_MASS;

/** Mobile charge per metre of wire, Λ = neA (C/m). */
export const MOBILE_CHARGE_PER_METRE = ELECTRON_NUMBER_DENSITY * PHYSICS.E * COPPER.AREA;

/**
 * Fraction by which the electrons outnumber the ions, per metre, for an observer moving at
 * frameBeta: w·v_d/c². Never add this to 1: at drift speeds the sum rounds to exactly 1.
 */
export const electronExcess = (driftSpeed: number, frameBeta: number): number => (frameBeta * driftSpeed) / PHYSICS.C;

/** Fraction by which the electrons' spacing in their own frame exceeds their lab spacing (γ − 1). */
export const ownSpacingExcess = (driftSpeed: number): number => driftSpeed ** 2 / (2 * PHYSICS.C ** 2);

/** The excess as drawn: multiplied by the exaggeration, and capped. */
export const drawnExcess = (excess: number, exaggeration: number): number =>
  Math.min(excess * exaggeration, REAL_WIRE.DRAWN_EXCESS_MAX);
