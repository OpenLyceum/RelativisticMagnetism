/** Physics shared by both screens, checked against the worked example in doc/model.md. */

import { describe, expect, it } from "vitest";
import {
  boostRowDensity,
  boostRowSpacing,
  boostSource,
  boostVelocity,
  fieldsAt,
  forcesOn,
  gammaOf,
} from "../src/common/model/frameTransform.js";
import { PHYSICS } from "../src/RelativisticMagnetismConstants.js";

const LAMBDA = 1e-6;
const { C, E } = PHYSICS;

const observe = (v: number, u: number, w: number, s = 0.02, q: number = E) => {
  const source = boostSource({ lambdaNet: 0, current: 2 * LAMBDA * v * C }, w);
  const fields = fieldsAt(source, s);
  const beta = boostVelocity(u, w);
  return { source, fields, beta, forces: forcesOn(q, beta, fields) };
};

const speeds = [0.1, 0.3, 0.5, 0.7, 0.9];
const fractions = [0, 0.25, 0.5, 0.75, 1];
const grid = speeds.flatMap((v) => speeds.flatMap((u) => fractions.map((f) => ({ v, u, w: f * u }))));

describe("worked example (v = 0.5c, u = 0.6c, s = 2 cm)", () => {
  it("lab frame", () => {
    const { source, fields, forces } = observe(0.5, 0.6, 0);
    expect(source.lambdaNet).toBeCloseTo(0, 20);
    expect(source.current).toBeCloseTo(299.8, 1);
    expect(fields.electric).toBeCloseTo(0, 6);
    expect(fields.magnetic * 1e3).toBeCloseTo(3.0, 2);
    expect(forces.electric).toBeCloseTo(0, 25);
    expect(forces.total * 1e15).toBeCloseTo(-86.4, 1);
  });

  it("charge's frame", () => {
    const { source, fields, forces } = observe(0.5, 0.6, 0.6);
    expect(boostRowDensity(LAMBDA, 0.5, 0.6) * 1e6).toBeCloseTo(0.875, 10);
    expect(boostRowDensity(-LAMBDA, -0.5, 0.6) * 1e6).toBeCloseTo(-1.625, 10);
    expect(source.lambdaNet * 1e6).toBeCloseTo(-0.75, 10);
    expect(source.current).toBeCloseTo(374.7, 1);
    expect(boostRowSpacing(1, 0.5, 0.6)).toBeCloseTo(1.143, 3);
    expect(boostRowSpacing(1, -0.5, 0.6)).toBeCloseTo(0.615, 3);
    expect(fields.electric / 1e3).toBeCloseTo(-674.1, 1);
    expect(fields.magnetic * 1e3).toBeCloseTo(3.75, 2);
    expect(forces.magnetic).toBeCloseTo(0, 30);
    expect(forces.total * 1e15).toBeCloseTo(-108.0, 1);
  });
});

describe("in every frame", () => {
  it("each row's density is its own-frame density contracted by its speed there", () => {
    for (const { v, w } of grid) {
      const own = LAMBDA / gammaOf(v);
      for (const sign of [1, -1]) {
        expect(boostRowDensity(LAMBDA, sign * v, w) / (gammaOf(boostVelocity(sign * v, w)) * own)).toBeCloseTo(1, 10);
      }
    }
  });

  it("the rows add up to the transformed net density", () => {
    for (const { v, u, w } of grid) {
      const sum = boostRowDensity(LAMBDA, v, w) + boostRowDensity(-LAMBDA, -v, w);
      expect(sum / LAMBDA).toBeCloseTo(observe(v, u, w).source.lambdaNet / LAMBDA, 10);
    }
  });

  it("total force is F_lab / [γ_w(1 − uw/c²)], and dp/dτ is invariant", () => {
    for (const { v, u, w } of grid) {
      const lab = observe(v, u, 0).forces.total;
      const { forces, beta } = observe(v, u, w);
      expect(forces.total / lab).toBeCloseTo(1 / (gammaOf(w) * (1 - u * w)), 10);
      expect((gammaOf(beta) * forces.total) / (gammaOf(u) * lab)).toBeCloseTo(1, 10);
    }
  });

  it("the magnetic force only falls and the electric force only grows along the slider", () => {
    for (const u of [...speeds, 0.8, 0.85]) {
      let previous = observe(0.5, u, 0).forces;
      for (let i = 1; i <= 500; i++) {
        const { forces } = observe(0.5, u, (i / 500) * u);
        expect(Math.abs(forces.magnetic)).toBeLessThan(Math.abs(previous.magnetic));
        expect(Math.abs(forces.electric)).toBeGreaterThan(Math.abs(previous.electric));
        previous = forces;
      }
    }
  });
});

describe("signs", () => {
  it("a positive charge moving along the current is attracted, a negative one repelled", () => {
    for (const w of [0, 0.3, 0.6]) {
      expect(observe(0.5, 0.6, w, 0.02, E).forces.total).toBeLessThan(0);
      expect(observe(0.5, 0.6, w, 0.02, -E).forces.total).toBeGreaterThan(0);
    }
  });

  it("no current, no force", () => {
    for (const q of [E, -E]) {
      expect(Math.abs(observe(0, 0.6, 0.3, 0.02, q).forces.total)).toBe(0);
    }
  });
});
