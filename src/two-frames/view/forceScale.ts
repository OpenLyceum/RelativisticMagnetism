/**
 * forceScale.ts
 *
 * Pixels per newton for the Two Frames force arrows. Chosen from the largest force any
 * observer measures, so it changes with the setup but never with the frame slider:
 * otherwise the growth of the total by γ_u would be scaled away.
 */

import { TWO_FRAMES_VIEW } from "../../RelativisticMagnetismConstants.js";

/** Steps within a decade: fine enough that arrows use the room they have. */
const SCALE_STEPS = [1, 1.5, 2, 3, 5, 7] as const;
const ROUND_STEPS = [1, 2, 5] as const;

/** The largest of `steps` × 10ⁿ that does not exceed `value`. */
const roundDown = (value: number, steps: readonly number[]): number => {
  const decade = 10 ** Math.floor(Math.log10(value));
  return decade * steps.reduce((best, step) => (step * decade <= value ? step : best), 1);
};

/** @returns the largest stepped scale at which `largestForce` fits between the charge and the wire */
export const forceScale = (largestForce: number, distance: number): number => {
  const available = Math.min(
    TWO_FRAMES_VIEW.ARROW_MAX_LENGTH,
    TWO_FRAMES_VIEW.ARROW_MAX_DISTANCE_FRACTION * distance * TWO_FRAMES_VIEW.PX_PER_M,
  );
  if (largestForce === 0) {
    return 0;
  }
  return roundDown(available / Math.abs(largestForce), SCALE_STEPS);
};

/** The round force (N) the scale bar stands for. */
export const scaleBarForce = (scale: number): number =>
  scale === 0 ? 0 : roundDown(TWO_FRAMES_VIEW.SCALE_BAR_MAX_LENGTH / scale, ROUND_STEPS);
