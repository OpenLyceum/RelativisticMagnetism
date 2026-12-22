/** The released charge's motion: conserved quantities, and agreement between observers. */

import { describe, expect, it } from "vitest";
import { gammaOf } from "../src/common/model/frameTransform.js";
import { PHYSICS, RUN } from "../src/RelativisticMagnetismConstants.js";
import { computeTrajectory, eventAt } from "../src/two-frames/model/trajectory.js";

const { C, E } = PHYSICS;
const currentOf = (v: number): number => 2e-6 * v * C;
const nanoseconds = (metres: number): number => (metres / C) * 1e9;

describe("trajectory", () => {
  it("matches the default run in doc/model.md", () => {
    const run = computeTrajectory(currentOf(0.5), 0.6, 0.02, E);
    expect(run.kappa).toBeCloseTo(0.0352, 4);
    expect(nanoseconds(run.cTauEnd)).toBeCloseTo(0.355, 3);
    expect(nanoseconds(eventAt(run, 1, 0).ct)).toBeCloseTo(0.443, 3);
  });

  it("conserves speed and U_x − κ ln(y/s)", () => {
    for (const v of [0.1, 0.5, 0.9]) {
      for (const u of [0.1, 0.5, 0.9]) {
        for (const q of [E, -E]) {
          const run = computeTrajectory(currentOf(v), u, 0.01, q);
          const start = gammaOf(u) * u;
          for (const { ux, uy, y } of run.states) {
            expect(Math.hypot(ux, uy) / start).toBeCloseTo(1, 9);
            expect(ux - run.kappa * Math.log(y / 0.01)).toBeCloseTo(start, 9);
          }
        }
      }
    }
  });

  it("ends when the distance has changed by 40 % or the charge has gone 8 cm", () => {
    for (const v of [0, 0.05, 0.5, 0.9]) {
      for (const u of [0.1, 0.5, 0.9]) {
        for (const s of [0.01, 0.03]) {
          for (const q of [E, -E]) {
            const end = eventAt(computeTrajectory(currentOf(v), u, s, q), 1, 0);
            const change = Math.abs(end.y / s - 1) / RUN.MAX_DISTANCE_CHANGE;
            const travel = end.x / RUN.MAX_LAB_TRAVEL;
            expect(Math.max(change, travel)).toBeCloseTo(1, 6);
          }
        }
      }
    }
  });

  it("gives every observer the same distance at the same proper time", () => {
    const run = computeTrajectory(currentOf(0.5), 0.6, 0.02, E);
    for (const fraction of [0, 0.31, 0.77, 1]) {
      const lab = eventAt(run, fraction, 0);
      const rest = eventAt(run, fraction, 0.6);
      expect(rest.y).toBe(lab.y);
      expect(rest.cTau).toBe(lab.cTau);
      expect(rest.ct ** 2 - rest.x ** 2).toBeCloseTo(lab.ct ** 2 - lab.x ** 2, 12);
    }
  });

  it("agrees with integrating E′ and B′ directly in the charge's frame", () => {
    const w = 0.6;
    const run = computeTrajectory(currentOf(0.5), w, 0.02, E);
    const g = gammaOf(w);
    type S = [number, number, number, number, number]; // x′, y, U_x′, U_y, ct′
    const rate = ([, y, ux, uy]: S): S => {
      const g0 = Math.sqrt(1 + ux * ux + uy * uy);
      const magnetic = (g * run.kappa) / y;
      const electric = (-g * w * run.kappa) / y;
      return [ux, uy, uy * magnetic, g0 * electric - ux * magnetic, g0];
    };
    const move = (a: S, b: S, step: number): S => a.map((value, j) => value + step * (b[j] ?? 0)) as S;
    let state: S = [0, 0.02, 0, 0, 0];
    const n = 2000;
    const h = run.cTauEnd / n;
    for (let i = 0; i < n; i++) {
      const k1 = rate(state);
      const k2 = rate(move(state, k1, h / 2));
      const k3 = rate(move(state, k2, h / 2));
      const k4 = rate(move(state, k3, h));
      state = move(move(move(move(state, k1, h / 6), k2, h / 3), k3, h / 3), k4, h / 6);
    }
    const end = eventAt(run, 1, w);
    expect(state[0]).toBeCloseTo(end.x, 11);
    expect(state[1]).toBeCloseTo(end.y, 11);
    expect(state[4]).toBeCloseTo(end.ct, 11);
  });
});
