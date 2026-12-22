/**
 * frameTransform.ts
 *
 * Pure physics shared by both screens: how charge density, current, fields and
 * forces beside a long straight wire change with the observer's frame.
 *
 * Conventions (doc/model.md): the wire and every velocity lie along x, speeds are
 * β = v/c, everything else is SI. Force components are along y, measured away from
 * the wire, so a negative force pulls the charge toward it.
 */

import { PHYSICS } from "../../RelativisticMagnetismConstants.js";

/** Net line charge density (C/m) and current (A) of the wire in one frame. */
export type WireSource = { readonly lambdaNet: number; readonly current: number };

/** Fields at the test charge: electric (V/m, away from the wire) and magnetic (T). */
export type WireFields = { readonly electric: number; readonly magnetic: number };

/** Force on the test charge (N), split as this observer splits it. */
export type Forces = { readonly electric: number; readonly magnetic: number; readonly total: number };

export const gammaOf = (beta: number): number => 1 / Math.sqrt((1 - beta) * (1 + beta));

/** A velocity along x as seen by an observer moving at frameBeta. */
export const boostVelocity = (beta: number, frameBeta: number): number => (beta - frameBeta) / (1 - beta * frameBeta);

/**
 * The wire's net charge and current for an observer moving at frameBeta.
 *
 * The net density is transformed directly, never found by subtracting the two
 * species: in a real wire they agree to 1 part in 10²⁵, and the difference would
 * be lost to rounding.
 */
export const boostSource = (lab: WireSource, frameBeta: number): WireSource => {
  const gamma = gammaOf(frameBeta);
  return {
    lambdaNet: gamma * (lab.lambdaNet - (frameBeta * lab.current) / PHYSICS.C),
    current: gamma * (lab.current - frameBeta * PHYSICS.C * lab.lambdaNet),
  };
};

/** Density of one row of charge that moves at rowBeta in the lab. */
export const boostRowDensity = (labDensity: number, rowBeta: number, frameBeta: number): number =>
  gammaOf(frameBeta) * labDensity * (1 - rowBeta * frameBeta);

/** Spacing of the charges in one row: density up, spacing down. */
export const boostRowSpacing = (labSpacing: number, rowBeta: number, frameBeta: number): number =>
  labSpacing / (gammaOf(frameBeta) * (1 - rowBeta * frameBeta));

/** Fields a distance `distance` (m) from the wire. */
export const fieldsAt = (source: WireSource, distance: number): WireFields => {
  const magneticPerAmpere = PHYSICS.MU_0 / (2 * Math.PI * distance);
  return {
    // 1/(2πε₀s) = μ₀c²/(2πs)
    electric: source.lambdaNet * magneticPerAmpere * PHYSICS.C ** 2,
    magnetic: source.current * magneticPerAmpere,
  };
};

/** Force on a charge (C) moving at `beta` parallel to the wire. */
export const forcesOn = (charge: number, beta: number, fields: WireFields): Forces => {
  const electric = charge * fields.electric;
  // The sign makes a positive charge moving along the current attracted.
  const magnetic = -charge * beta * PHYSICS.C * fields.magnetic;
  return { electric, magnetic, total: electric + magnetic };
};
