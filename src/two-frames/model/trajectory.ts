/**
 * trajectory.ts
 *
 * The released charge's exact motion. In the lab the wire is neutral, so the only
 * force is magnetic and γ is constant. The path is integrated once in the lab,
 * against the charge's proper time, and every other observer sees the
 * Lorentz-transformed events. All lengths, including cτ and ct, are in metres.
 */

import { gammaOf } from "../../common/model/frameTransform.js";
import { PHYSICS, RUN } from "../../RelativisticMagnetismConstants.js";

/** Position and spatial four-velocity U = γu/c in the lab. */
type State = { readonly x: number; readonly y: number; readonly ux: number; readonly uy: number };

/** One event on the worldline, in some observer's coordinates. */
export type WorldlineEvent = { readonly x: number; readonly y: number; readonly ct: number; readonly cTau: number };

export type Trajectory = {
  /** Coupling κ = qμ₀I/(2πmc), dimensionless; positive when the charge is attracted. */
  readonly kappa: number;
  /** Lorentz factor in the lab, constant throughout. */
  readonly gamma: number;
  /** Proper time at the end of the run (m of cτ). The same for every observer. */
  readonly cTauEnd: number;
  /** States at equal steps of proper time from release to the end. */
  readonly states: readonly State[];
};

const derivative = (state: State, kappa: number): State => ({
  x: state.ux,
  y: state.uy,
  ux: (kappa * state.uy) / state.y,
  uy: (-kappa * state.ux) / state.y,
});

const plus = (state: State, rate: State, h: number): State => ({
  x: state.x + h * rate.x,
  y: state.y + h * rate.y,
  ux: state.ux + h * rate.ux,
  uy: state.uy + h * rate.uy,
});

/** One fourth-order Runge–Kutta step of length `step` in cτ. */
const rungeKuttaStep = (state: State, step: number, kappa: number): State => {
  const k1 = derivative(state, kappa);
  const k2 = derivative(plus(state, k1, step / 2), kappa);
  const k3 = derivative(plus(state, k2, step / 2), kappa);
  const k4 = derivative(plus(state, k3, step), kappa);
  return plus(plus(plus(plus(state, k1, step / 6), k2, step / 3), k3, step / 3), k4, step / 6);
};

/**
 * @param current - lab current (A)
 * @param testBeta - lab speed of the charge at release
 * @param distance - distance from the wire at release (m)
 * @param charge - test charge (C); its mass is the electron's
 */
export const computeTrajectory = (current: number, testBeta: number, distance: number, charge: number): Trajectory => {
  const kappa = (charge * PHYSICS.MU_0 * current) / (2 * Math.PI * PHYSICS.ELECTRON_MASS * PHYSICS.C);
  const gamma = gammaOf(testBeta);
  const start: State = { x: 0, y: distance, ux: gamma * testBeta, uy: 0 };
  const isOver = ({ x, y }: State): boolean =>
    x >= RUN.MAX_LAB_TRAVEL || Math.abs(y / distance - 1) >= RUN.MAX_DISTANCE_CHANGE;

  // First pass: find the end of the run. The step is set by the straight-line crossing time.
  const h = RUN.MAX_LAB_TRAVEL / start.ux / RUN.STEPS;
  let before = start;
  let cTauBefore = 0;
  let next = rungeKuttaStep(before, h, kappa);
  while (!isOver(next)) {
    before = next;
    cTauBefore += h;
    next = rungeKuttaStep(before, h, kappa);
  }
  let low = 0;
  let high = h;
  for (let i = 0; i < RUN.END_BISECTIONS; i++) {
    const middle = (low + high) / 2;
    if (isOver(rungeKuttaStep(before, middle, kappa))) {
      high = middle;
    } else {
      low = middle;
    }
  }
  const cTauEnd = cTauBefore + high;

  // Second pass: an evenly spaced table.
  const states: State[] = [start];
  let state = start;
  for (let i = 0; i < RUN.STEPS; i++) {
    state = rungeKuttaStep(state, cTauEnd / RUN.STEPS, kappa);
    states.push(state);
  }
  return { kappa, gamma, cTauEnd, states };
};

/** The event at a fraction (0 to 1) of the run, as recorded by an observer moving at frameBeta. */
export const eventAt = (trajectory: Trajectory, fraction: number, frameBeta: number): WorldlineEvent => {
  const steps = trajectory.states.length - 1;
  const position = Math.min(1, Math.max(0, fraction)) * steps;
  const index = Math.min(steps, Math.floor(position));
  const tabulated = trajectory.states[index];
  if (!tabulated) {
    throw new Error("eventAt: empty trajectory");
  }
  // A partial step from the table, so interpolation is as accurate as the integration.
  const state = rungeKuttaStep(tabulated, ((position - index) * trajectory.cTauEnd) / steps, trajectory.kappa);
  const cTau = (position / steps) * trajectory.cTauEnd;
  const ct = trajectory.gamma * cTau;
  const frameGamma = gammaOf(frameBeta);
  return {
    x: frameGamma * (state.x - frameBeta * ct),
    y: state.y,
    ct: frameGamma * (ct - frameBeta * state.x),
    cTau,
  };
};
