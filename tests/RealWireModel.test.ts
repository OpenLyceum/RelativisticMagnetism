/** Copper-wire numbers from doc/model.md, including the ones double precision would lose. */

import { describe, expect, it } from "vitest";
import { PHYSICS } from "../src/RelativisticMagnetismConstants.js";
import { MOBILE_CHARGE_PER_METRE, ownSpacingExcess } from "../src/real-wire/model/copper.js";
import { RealWireModel } from "../src/real-wire/model/RealWireModel.js";

const ratio = (value: number, expected: number): void => expect(value / expected).toBeCloseTo(1, 3);

describe("copper", () => {
  it("holds 1.36 × 10⁴ C of mobile charge per metre", () => {
    expect(MOBILE_CHARGE_PER_METRE / 1e4).toBeCloseTo(1.36, 2);
    ratio(ownSpacingExcess(1e-4), 5.563e-26);
  });
});

describe("RealWireModel", () => {
  it("reproduces the table in doc/model.md, to one more digit", () => {
    const weight = PHYSICS.ELECTRON_MASS * PHYSICS.G;
    const rows = [
      { log: -4, imbalance: 1.1127e-25, perMetre: 0.0094478, force: 4.3593e-28, weights: 48.799 },
      { log: 3, imbalance: 1.1127e-18, perMetre: 9.4478e4, force: 4.3593e-21, weights: 4.8799e8 },
      { log: 6, imbalance: 1.1127e-15, perMetre: 9.4478e7, force: 4.3593e-18, weights: 4.8799e11 },
      { log: 8, imbalance: 1.1802e-13, perMetre: 1.0022e10, force: 4.3593e-16, weights: 4.8799e13 },
    ];
    for (const row of rows) {
      const model = new RealWireModel();
      model.logSpeedProperty.value = row.log;
      const labForce = Math.abs(model.wireStateProperty.value.forces.total);
      ratio(labForce, row.force);
      ratio(labForce / weight, row.weights);
      model.frame.fractionProperty.value = 1;
      const state = model.wireStateProperty.value;
      ratio(-state.imbalance, row.imbalance);
      ratio(-state.source.lambdaNet / PHYSICS.E, row.perMetre);
      expect(Math.abs(state.forces.magnetic)).toBe(0);
      ratio(state.forces.total, state.largestForce);
    }
  });

  it("exaggeration changes the drawing only, and is capped", () => {
    const model = new RealWireModel();
    model.frame.fractionProperty.value = 1;
    const before = model.wireStateProperty.value;
    const drawn = model.drawnSpacingProperty;
    expect(drawn.value.ion / drawn.value.electron).toBe(1);
    model.exaggerationExponentProperty.value = 24;
    expect(drawn.value.ion / drawn.value.electron).toBeCloseTo(1.111, 3);
    expect(drawn.value.isOffScale).toBe(false);
    model.exaggerationExponentProperty.value = 25;
    expect(drawn.value.ion / drawn.value.electron).toBeCloseTo(2, 10);
    expect(drawn.value.isOffScale).toBe(true);
    expect(model.wireStateProperty.value).toBe(before);
  });

  it("is neutral in the lab whatever the exaggeration", () => {
    const model = new RealWireModel();
    model.exaggerationExponentProperty.value = 25;
    expect(model.drawnSpacingProperty.value).toEqual({ ion: 1, electron: 1, isOffScale: false });
    expect(Math.abs(model.wireStateProperty.value.source.lambdaNet)).toBe(0);
  });

  it("reset restores the defaults", () => {
    const model = new RealWireModel();
    const initial = model.wireStateProperty.value;
    model.driftMmPerSProperty.value = 1;
    model.logSpeedProperty.value = 7;
    model.distanceMmProperty.value = 50;
    model.chargeSignProperty.value = -1;
    model.exaggerationExponentProperty.value = 9;
    model.frame.fractionProperty.value = 0.5;
    model.reset();
    expect(model.wireStateProperty.value).toEqual(initial);
    expect(model.exaggerationExponentProperty.value).toBe(0);
  });
});
