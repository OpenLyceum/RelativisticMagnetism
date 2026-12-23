import { type NumberProperty, StringProperty } from "scenerystack/axon";
import { describe, expect, it } from "vitest";
import { createNumberControl } from "../src/common/view/controlHelpers.js";
import { TWO_FRAMES } from "../src/RelativisticMagnetismConstants.js";
import { TwoFramesModel } from "../src/two-frames/model/TwoFramesModel.js";

const text = new StringProperty("");

/** What Slider does on shift + arrow: pdomMapValue, but no constrainValue. */
const shiftStep = (property: NumberProperty, delta: number, change: number): void => {
  const { slider } = createNumberControl(property, property.range, {
    titleProperty: text,
    valuePatternProperty: new StringProperty("{{value}}"),
    accessibleHelpText: text,
    decimalPlaces: 2,
    delta,
  });
  property.value = property.range.constrainValue(slider.pdomMapValue(property.value + change, property.value));
};

describe("fine keyboard steps", () => {
  it("bring the row speed back to exactly 0", () => {
    for (let start = 1; start <= 15; start++) {
      const model = new TwoFramesModel();
      model.rowBetaProperty.value = start / 100;
      for (let i = 0; i < start; i++) {
        expect(model.hasForceProperty.value).toBe(true);
        shiftStep(model.rowBetaProperty, 0.01, -0.01);
      }
      expect(model.rowBetaProperty.value).toBe(0);
      expect(model.hasForceProperty.value).toBe(false);
    }
  });

  it("reach the maximum exactly", () => {
    const { rowBetaProperty } = new TwoFramesModel();
    rowBetaProperty.value = 0.85;
    for (let i = 0; i < 5; i++) {
      shiftStep(rowBetaProperty, 0.01, 0.01);
    }
    expect(rowBetaProperty.value).toBe(TWO_FRAMES.ROW_BETA_MAX);
  });
});
