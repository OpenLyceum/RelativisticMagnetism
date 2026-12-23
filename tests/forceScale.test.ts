import { describe, expect, it } from "vitest";
import { TWO_FRAMES_VIEW as VIEW } from "../src/RelativisticMagnetismConstants.js";
import { TwoFramesModel } from "../src/two-frames/model/TwoFramesModel.js";
import { forceScale, scaleBarForce } from "../src/two-frames/view/forceScale.js";

const scaleOf = (model: TwoFramesModel): number =>
  forceScale(model.releaseStateProperty.value.largestForce, model.distanceCmProperty.value / 100);

describe("forceScale", () => {
  it("ignores the observer", () => {
    const model = new TwoFramesModel();
    const inLab = scaleOf(model);
    for (const fraction of [0.25, 0.5, 1]) {
      model.frame.fractionProperty.value = fraction;
      expect(scaleOf(model)).toBe(inLab);
    }
    model.distanceCmProperty.value = 1;
    expect(scaleOf(model)).not.toBe(inLab);
  });

  it("fits the largest force between the charge and the wire", () => {
    const model = new TwoFramesModel();
    for (const rowBeta of [0.01, 0.5, 0.9]) {
      for (const distanceCm of [1, 2, 3]) {
        for (const sign of [1, -1] as const) {
          model.rowBetaProperty.value = rowBeta;
          model.distanceCmProperty.value = distanceCm;
          model.chargeSignProperty.value = sign;
          const length = Math.abs(model.releaseStateProperty.value.largestForce) * scaleOf(model);
          const available = Math.min(
            VIEW.ARROW_MAX_LENGTH,
            VIEW.ARROW_MAX_DISTANCE_FRACTION * (distanceCm / 100) * VIEW.PX_PER_M,
          );
          expect(length).toBeLessThanOrEqual(available * (1 + 1e-12));
          expect(length).toBeGreaterThan(available / 2);
        }
      }
    }
  });

  it("is 0 when there is no force", () => {
    expect(forceScale(0, 0.02)).toBe(0);
    expect(scaleBarForce(0)).toBe(0);
  });
});

describe("scaleBarForce", () => {
  it("is a round force whose bar fits", () => {
    const force = scaleBarForce(5e14);
    expect(force / 5e-14).toBeCloseTo(1, 12);
    expect(force * 5e14).toBeLessThanOrEqual(VIEW.SCALE_BAR_MAX_LENGTH);
  });
});
