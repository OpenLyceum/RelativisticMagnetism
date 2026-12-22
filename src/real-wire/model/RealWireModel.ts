/**
 * RealWireModel.ts
 *
 * A copper wire: ions at rest in the lab, electrons drifting at a fraction of a
 * millimetre per second. There is no clock on this screen, because drift speeds and
 * the speeds of a test charge differ by up to twelve orders of magnitude.
 */

import { DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { Range } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { FrameModel } from "../../common/model/FrameModel.js";
import {
  boostSource,
  boostVelocity,
  type Forces,
  fieldsAt,
  forcesOn,
  gammaOf,
  type WireFields,
  type WireSource,
} from "../../common/model/frameTransform.js";
import { PHYSICS, REAL_WIRE } from "../../RelativisticMagnetismConstants.js";
import { drawnExcess, electronExcess, MOBILE_CHARGE_PER_METRE } from "./copper.js";

/** Everything the observer measures. Velocities are signed, in m/s. */
export type WireState = {
  readonly frameSpeed: number;
  readonly frameGamma: number;
  readonly ionVelocity: number;
  readonly electronVelocity: number;
  readonly testVelocity: number;
  readonly source: WireSource;
  /** λ_net′/Λ. */
  readonly imbalance: number;
  readonly fields: WireFields;
  readonly forces: Forces;
  /** Total force in the charge's frame, which sets the scale of the arrows. */
  readonly largestForce: number;
};

/** What is drawn, as distinct from what is true. */
export type DrawnSpacing = {
  /** Spacing of the ions relative to their lab spacing. */
  readonly ion: number;
  readonly electron: number;
  readonly isOffScale: boolean;
};

export class RealWireModel implements TModel {
  /** Electron drift speed (mm/s). */
  public readonly driftMmPerSProperty = new NumberProperty(REAL_WIRE.DRIFT_MM_PER_S_DEFAULT, {
    range: new Range(REAL_WIRE.DRIFT_MM_PER_S_MIN, REAL_WIRE.DRIFT_MM_PER_S_MAX),
  });

  /** log₁₀ of the test charge's speed in m/s. */
  public readonly logSpeedProperty = new NumberProperty(REAL_WIRE.LOG_SPEED_DEFAULT, {
    range: new Range(REAL_WIRE.LOG_SPEED_MIN, REAL_WIRE.LOG_SPEED_MAX),
  });

  /** Distance from the wire's axis (mm). */
  public readonly distanceMmProperty = new NumberProperty(REAL_WIRE.DISTANCE_MM_DEFAULT, {
    range: new Range(REAL_WIRE.DISTANCE_MM_MIN, REAL_WIRE.DISTANCE_MM_MAX),
  });

  public readonly chargeSignProperty = new Property<1 | -1>(1);

  /** log₁₀ of the exaggeration of the drawn spacing. */
  public readonly exaggerationExponentProperty = new NumberProperty(0, {
    range: new Range(0, REAL_WIRE.EXAGGERATION_MAX),
    numberType: "Integer",
  });

  /** Test-charge speed u (m/s). */
  public readonly testSpeedProperty: TReadOnlyProperty<number>;

  public readonly frame: FrameModel;

  /** Current in the lab, I = Λv_d (A). */
  public readonly currentProperty: TReadOnlyProperty<number>;

  public readonly wireStateProperty: TReadOnlyProperty<WireState>;
  public readonly drawnSpacingProperty: TReadOnlyProperty<DrawnSpacing>;

  public constructor() {
    this.testSpeedProperty = new DerivedProperty([this.logSpeedProperty], (logSpeed) => 10 ** logSpeed);
    const testBetaProperty = new DerivedProperty([this.testSpeedProperty], (speed) => speed / PHYSICS.C);
    this.frame = new FrameModel(testBetaProperty);
    this.currentProperty = new DerivedProperty(
      [this.driftMmPerSProperty],
      (drift) => (MOBILE_CHARGE_PER_METRE * drift) / 1000,
    );

    this.wireStateProperty = new DerivedProperty(
      [
        this.currentProperty,
        this.driftMmPerSProperty,
        testBetaProperty,
        this.distanceMmProperty,
        this.chargeSignProperty,
        this.frame.betaProperty,
      ],
      (current, driftMmPerS, testBeta, distanceMm, sign, frameBeta) => {
        const distance = distanceMm / 1000;
        const charge = sign * PHYSICS.E;
        const lab: WireSource = { lambdaNet: 0, current };
        const source = boostSource(lab, frameBeta);
        const fields = fieldsAt(source, distance);
        const boostedTestBeta = boostVelocity(testBeta, frameBeta);
        return {
          frameSpeed: frameBeta * PHYSICS.C,
          frameGamma: gammaOf(frameBeta),
          ionVelocity: -frameBeta * PHYSICS.C,
          electronVelocity: boostVelocity(-driftMmPerS / 1000 / PHYSICS.C, frameBeta) * PHYSICS.C,
          testVelocity: boostedTestBeta * PHYSICS.C,
          source,
          imbalance: source.lambdaNet / MOBILE_CHARGE_PER_METRE,
          fields,
          forces: forcesOn(charge, boostedTestBeta, fields),
          largestForce: gammaOf(testBeta) * forcesOn(charge, testBeta, fieldsAt(lab, distance)).total,
        };
      },
    );

    this.drawnSpacingProperty = new DerivedProperty(
      [this.driftMmPerSProperty, this.frame.betaProperty, this.exaggerationExponentProperty],
      (driftMmPerS, frameBeta, exponent) => {
        const excess = electronExcess(driftMmPerS / 1000, frameBeta);
        const exaggeration = 10 ** exponent;
        const ion = 1 / gammaOf(frameBeta);
        return {
          ion,
          electron: ion / (1 + drawnExcess(excess, exaggeration)),
          isOffScale: excess * exaggeration > REAL_WIRE.DRAWN_EXCESS_MAX,
        };
      },
    );
  }

  /** Nothing on this screen changes with time. */
  public step(_dt: number): void {
    // Intentionally empty.
  }

  public reset(): void {
    this.driftMmPerSProperty.reset();
    this.logSpeedProperty.reset();
    this.distanceMmProperty.reset();
    this.chargeSignProperty.reset();
    this.exaggerationExponentProperty.reset();
    this.frame.reset();
  }
}
