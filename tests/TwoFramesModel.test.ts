import { describe, expect, it } from "vitest";
import { RUN } from "../src/RelativisticMagnetismConstants.js";
import { TwoFramesModel } from "../src/two-frames/model/TwoFramesModel.js";
import { settleBeta } from "../src/two-frames/view/settleBeta.js";

describe("TwoFramesModel", () => {
  it("stays in the charge's frame when u changes", () => {
    const model = new TwoFramesModel();
    model.frame.fractionProperty.value = 1;
    model.testBetaProperty.value = 0.83;
    expect(model.releaseStateProperty.value.testBeta).toBe(0);
    expect(Math.abs(model.releaseStateProperty.value.forces.magnetic)).toBe(0);
  });

  it("largestForce is the total force in the charge's frame", () => {
    const model = new TwoFramesModel();
    model.frame.fractionProperty.value = 1;
    const { forces, largestForce } = model.releaseStateProperty.value;
    expect(forces.total / largestForce).toBeCloseTo(1, 12);
  });

  it("moving the frame slider mid-run keeps the event; changing the setup restarts", () => {
    const model = new TwoFramesModel();
    model.stepRun(2);
    const before = model.currentEventProperty.value;
    model.frame.fractionProperty.value = 1;
    expect(model.currentEventProperty.value.cTau).toBe(before.cTau);
    expect(model.currentEventProperty.value.y).toBe(before.y);
    expect(model.currentEventProperty.value.x).not.toBe(before.x);
    model.chargeSignProperty.value = -1;
    expect(model.timer.timeProperty.value).toBe(0);
  });

  it("stops at the end of a run and replays from release", () => {
    const model = new TwoFramesModel();
    model.step(1);
    expect(model.timer.timeProperty.value).toBe(0);
    model.timer.isPlayingProperty.value = true;
    for (let i = 0; i < 100; i++) {
      model.step(0.1);
    }
    expect(model.timer.isPlayingProperty.value).toBe(false);
    expect(model.timer.timeProperty.value).toBeCloseTo(RUN.PLAYBACK_SECONDS, 10);
    expect(model.runFractionProperty.value).toBeCloseTo(1, 10);
    model.timer.timeProperty.value = RUN.PLAYBACK_SECONDS;
    model.timer.isPlayingProperty.value = true;
    expect(model.timer.timeProperty.value).toBe(0);
  });

  it("asks the prediction in the charge's frame and hides the answer until one is chosen", () => {
    const model = new TwoFramesModel();
    model.openPrediction();
    expect(model.frame.fractionProperty.value).toBe(1);
    expect(model.answerHiddenProperty.value).toBe(true);
    model.predictionChoiceProperty.value = "netCharge";
    expect(model.answerHiddenProperty.value).toBe(false);
    model.openPrediction();
    model.rowBetaProperty.value = 0;
    expect(model.predictionOpenProperty.value).toBe(false);
  });

  it("keeps the observer in the charge's frame for as long as the prompt is open", () => {
    const model = new TwoFramesModel();
    expect(model.canMoveObserverProperty.value).toBe(true);
    model.openPrediction();
    expect(model.canMoveObserverProperty.value).toBe(false);
    // The feedback is about the same frame as the question.
    model.predictionChoiceProperty.value = "netCharge";
    expect(model.canMoveObserverProperty.value).toBe(false);
    model.testBetaProperty.value = 0.3;
    expect(model.releaseStateProperty.value.testBeta).toBe(0);
    model.closePrediction();
    expect(model.canMoveObserverProperty.value).toBe(true);
  });

  it("shows the positive row at rest for an observer who rides with it", () => {
    const model = new TwoFramesModel();
    model.rowBetaProperty.value = 0.42;
    model.testBetaProperty.value = 0.6;
    model.frame.fractionProperty.value = 70 * 0.01; // what the slider stores for 70 %
    expect(model.releaseStateProperty.value.positiveRow.beta).not.toBe(0);
    expect(settleBeta(model.releaseStateProperty.value.positiveRow.beta)).toBe(0);
    model.frame.fractionProperty.value = 0.69;
    expect(settleBeta(model.releaseStateProperty.value.positiveRow.beta)).toBeGreaterThan(0);
  });

  it("reset stops a run and returns to the lab", () => {
    const model = new TwoFramesModel();
    model.frame.fractionProperty.value = 0.4;
    model.timer.isPlayingProperty.value = true;
    model.step(1);
    model.reset();
    expect(model.timer.isPlayingProperty.value).toBe(false);
    expect(model.runFractionProperty.value).toBe(0);
    expect(model.frame.fractionProperty.value).toBe(0);
  });

  it("reset restores the defaults", () => {
    const model = new TwoFramesModel();
    const initial = model.releaseStateProperty.value;
    model.rowBetaProperty.value = 0.8;
    model.testBetaProperty.value = 0.2;
    model.distanceCmProperty.value = 3;
    model.chargeSignProperty.value = -1;
    model.graphClockProperty.value = "observer";
    model.showOwnSpacingProperty.value = true;
    model.openPrediction();
    model.stepRun(1);
    model.reset();
    expect(model.releaseStateProperty.value).toEqual(initial);
    expect(model.runFractionProperty.value).toBe(0);
    expect(model.graphClockProperty.value).toBe("charge");
    expect(model.showOwnSpacingProperty.value).toBe(false);
    expect(model.predictionOpenProperty.value).toBe(false);
  });
});
