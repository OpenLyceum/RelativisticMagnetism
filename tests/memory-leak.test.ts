/**
 * Memory-leak regression suite (fleet standard).
 *
 * List every model/view object that links Properties, adds listeners, or owns child
 * nodes, with a factory that builds a fresh instance. The shared harness in
 * tests/helpers/memoryLeak.ts (template-owned) checks that each one is garbage
 * collected after dispose() and leaves no survivors across repeated cycles
 * (idempotentDispose: true also checks a second dispose()). Add sim-specific leak
 * tests below using forceGC().
 *
 * This sim creates nothing at runtime: models and views live as long as their screen,
 * and views are marked isDisposable: false. TimeModel is the only disposable class. What
 * could still leak is a listener added on every interaction, so the models are exercised
 * and their listener counts must not grow.
 */

import { describe, it } from "vitest";
import { TimeModel } from "../src/common/TimeModel.js";
import { RealWireModel } from "../src/real-wire/model/RealWireModel.js";
import { TwoFramesModel } from "../src/two-frames/model/TwoFramesModel.js";
import { describeDisposalLeaks, expectNoListenerGrowth } from "./helpers/memoryLeak.js";

describeDisposalLeaks([{ name: "TimeModel", create: () => new TimeModel(), idempotentDispose: true }]);

describe("screen models add no listeners while in use", () => {
  it("TwoFramesModel", async () => {
    const model = new TwoFramesModel();
    await expectNoListenerGrowth(
      [
        model.rowBetaProperty,
        model.testBetaProperty,
        model.distanceCmProperty,
        model.chargeSignProperty,
        model.frame.fractionProperty,
        model.frame.betaProperty,
        model.timer.isPlayingProperty,
        model.timer.timeProperty,
        model.releaseStateProperty,
      ],
      () => {
        model.rowBetaProperty.value = 0.7;
        model.frame.fractionProperty.value = 0.5;
        model.timer.isPlayingProperty.value = true;
        model.step(1);
        model.openPrediction();
        model.predictionChoiceProperty.value = "magnetic";
        model.reset();
      },
    );
  });

  it("RealWireModel", async () => {
    const model = new RealWireModel();
    await expectNoListenerGrowth(
      [
        model.driftMmPerSProperty,
        model.logSpeedProperty,
        model.frame.fractionProperty,
        model.frame.betaProperty,
        model.wireStateProperty,
      ],
      () => {
        model.driftMmPerSProperty.value = 0.5;
        model.logSpeedProperty.value = 6;
        model.frame.fractionProperty.value = 1;
        model.exaggerationExponentProperty.value = 12;
        model.reset();
      },
    );
  });
});
