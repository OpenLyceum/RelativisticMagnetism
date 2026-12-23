/**
 * TwoFramesModel.ts
 *
 * Two rows of charge ±λ moving at ±v, a test charge moving at u, and an observer
 * anywhere between the lab and the charge's frame. Only the student's inputs are
 * stored; every physical quantity is derived from them.
 *
 * The run's clock maps to the charge's proper time, never to an observer's time,
 * so pausing a run and moving the frame slider shows the same event to a different
 * observer.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { BooleanProperty, DerivedProperty, Multilink, NumberProperty, Property } from "scenerystack/axon";
import { Range } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { FrameModel } from "../../common/model/FrameModel.js";
import {
  boostRowDensity,
  boostRowSpacing,
  boostSource,
  boostVelocity,
  type Forces,
  fieldsAt,
  forcesOn,
  gammaOf,
  type WireFields,
  type WireSource,
} from "../../common/model/frameTransform.js";
import { TimeModel } from "../../common/TimeModel.js";
import { PHYSICS, RUN, TWO_FRAMES } from "../../RelativisticMagnetismConstants.js";
import { computeTrajectory, eventAt, type Trajectory, type WorldlineEvent } from "./trajectory.js";

/** The sign of the test charge: a positron or an electron. */
export type ChargeSign = 1 | -1;

/** Which clock the distance graph uses. */
export type GraphClock = "charge" | "observer";

export type PredictionChoice = "nothing" | "netCharge" | "magnetic";

/** One row of charge as the observer sees it. */
type RowState = {
  readonly beta: number;
  /** Signed density (C/m). */
  readonly density: number;
  /** Spacing of the drawn charges (m). */
  readonly spacing: number;
};

/** Everything the observer measures at the moment of release. */
export type ReleaseState = {
  readonly frameBeta: number;
  readonly positiveRow: RowState;
  readonly negativeRow: RowState;
  readonly source: WireSource;
  readonly testBeta: number;
  readonly fields: WireFields;
  readonly forces: Forces;
  /** Total force in the charge's frame, γ_u F_lab: the largest any observer measures. */
  readonly largestForce: number;
};

export class TwoFramesModel implements TModel {
  /** Speed v/c of each row in the lab. */
  public readonly rowBetaProperty = new NumberProperty(TWO_FRAMES.ROW_BETA_DEFAULT, {
    range: new Range(0, TWO_FRAMES.ROW_BETA_MAX),
  });

  /** Speed u/c of the test charge in the lab. */
  public readonly testBetaProperty = new NumberProperty(TWO_FRAMES.TEST_BETA_DEFAULT, {
    range: new Range(TWO_FRAMES.TEST_BETA_MIN, TWO_FRAMES.TEST_BETA_MAX),
  });

  /** Distance s from the wire at release (cm). */
  public readonly distanceCmProperty = new NumberProperty(TWO_FRAMES.DISTANCE_CM_DEFAULT, {
    range: new Range(TWO_FRAMES.DISTANCE_CM_MIN, TWO_FRAMES.DISTANCE_CM_MAX),
  });

  public readonly chargeSignProperty = new Property<ChargeSign>(1);
  public readonly frame = new FrameModel(this.testBetaProperty);

  /** Playback seconds; {@link runFractionProperty} converts them to proper time. */
  public readonly timer = new TimeModel();

  public readonly graphClockProperty = new Property<GraphClock>("charge");
  public readonly showOwnSpacingProperty = new BooleanProperty(false);

  public readonly predictionOpenProperty = new BooleanProperty(false);
  public readonly predictionChoiceProperty = new Property<PredictionChoice | null>(null);

  /** True while a prediction is pending: the view must not give the answer away. */
  public readonly answerHiddenProperty: TReadOnlyProperty<boolean>;

  /**
   * False while the prediction prompt is open. Its question and feedback are true only in the
   * charge's frame, so the observer must stay there until it closes.
   */
  public readonly canMoveObserverProperty: TReadOnlyProperty<boolean>;

  /** With no current there is no force, and nothing to predict. */
  public readonly hasForceProperty: TReadOnlyProperty<boolean>;

  /** Spacing of either row in its own rest frame (m). */
  public readonly ownSpacingProperty: TReadOnlyProperty<number>;

  public readonly releaseStateProperty: TReadOnlyProperty<ReleaseState>;
  public readonly trajectoryProperty: TReadOnlyProperty<Trajectory>;

  /** Fraction of the run completed, 0 to 1. */
  public readonly runFractionProperty: TReadOnlyProperty<number>;

  /** Where and when the charge is now, for the observer. */
  public readonly currentEventProperty: TReadOnlyProperty<WorldlineEvent>;

  public constructor() {
    this.answerHiddenProperty = new DerivedProperty(
      [this.predictionOpenProperty, this.predictionChoiceProperty],
      (isOpen, choice) => isOpen && choice === null,
    );
    this.canMoveObserverProperty = DerivedProperty.not(this.predictionOpenProperty);
    this.hasForceProperty = new DerivedProperty([this.rowBetaProperty], (rowBeta) => rowBeta > 0);
    this.ownSpacingProperty = new DerivedProperty(
      [this.rowBetaProperty],
      (rowBeta) => gammaOf(rowBeta) * TWO_FRAMES.LAB_SPACING,
    );

    this.releaseStateProperty = new DerivedProperty(
      [
        this.rowBetaProperty,
        this.testBetaProperty,
        this.distanceCmProperty,
        this.chargeSignProperty,
        this.frame.betaProperty,
      ],
      (rowBeta, testBeta, distanceCm, sign, frameBeta) => {
        const row = (beta: number, labDensity: number): RowState => ({
          beta: boostVelocity(beta, frameBeta),
          density: boostRowDensity(labDensity, beta, frameBeta),
          spacing: boostRowSpacing(TWO_FRAMES.LAB_SPACING, beta, frameBeta),
        });
        const distance = distanceCm / 100;
        const charge = sign * PHYSICS.E;
        const lab: WireSource = { lambdaNet: 0, current: labCurrent(rowBeta) };
        const source = boostSource(lab, frameBeta);
        const fields = fieldsAt(source, distance);
        const boostedTestBeta = boostVelocity(testBeta, frameBeta);
        return {
          frameBeta,
          positiveRow: row(rowBeta, TWO_FRAMES.ROW_DENSITY),
          negativeRow: row(-rowBeta, -TWO_FRAMES.ROW_DENSITY),
          source,
          testBeta: boostedTestBeta,
          fields,
          forces: forcesOn(charge, boostedTestBeta, fields),
          largestForce: gammaOf(testBeta) * forcesOn(charge, testBeta, fieldsAt(lab, distance)).total,
        };
      },
    );

    this.trajectoryProperty = new DerivedProperty(
      [this.rowBetaProperty, this.testBetaProperty, this.distanceCmProperty, this.chargeSignProperty],
      (rowBeta, testBeta, distanceCm, sign) =>
        computeTrajectory(labCurrent(rowBeta), testBeta, distanceCm / 100, sign * PHYSICS.E),
    );

    this.runFractionProperty = new DerivedProperty([this.timer.timeProperty], (seconds) =>
      Math.min(1, seconds / RUN.PLAYBACK_SECONDS),
    );
    this.currentEventProperty = new DerivedProperty(
      [this.trajectoryProperty, this.runFractionProperty, this.frame.betaProperty],
      (trajectory, fraction, frameBeta) => eventAt(trajectory, fraction, frameBeta),
    );

    // A different setup is a different run. The frame slider is deliberately absent here.
    Multilink.lazyMultilink(
      [this.rowBetaProperty, this.testBetaProperty, this.distanceCmProperty, this.chargeSignProperty],
      () => this.returnToRelease(),
    );

    // Pressing play at the end of a run starts it again.
    this.timer.isPlayingProperty.lazyLink((isPlaying) => {
      if (isPlaying && this.runFractionProperty.value >= 1) {
        this.timer.timeProperty.reset();
      }
    });

    this.hasForceProperty.lazyLink((hasForce) => {
      if (!hasForce) {
        this.closePrediction();
      }
    });
  }

  /** Puts the charge back at the point of release, paused. */
  public returnToRelease(): void {
    this.timer.isPlayingProperty.value = false;
    this.timer.timeProperty.reset();
  }

  /** Asks the prediction question, posed in the charge's frame at the moment of release. */
  public openPrediction(): void {
    this.returnToRelease();
    this.predictionChoiceProperty.reset();
    this.predictionOpenProperty.value = true;
    this.frame.fractionProperty.value = 1;
  }

  public closePrediction(): void {
    this.predictionOpenProperty.value = false;
    this.predictionChoiceProperty.reset();
  }

  /** Advances the run by playback seconds, whether or not it is playing. */
  public stepRun(seconds: number): void {
    this.timer.advance(Math.min(seconds, RUN.PLAYBACK_SECONDS - this.timer.timeProperty.value));
    if (this.timer.timeProperty.value >= RUN.PLAYBACK_SECONDS) {
      this.timer.isPlayingProperty.value = false;
    }
  }

  public step(dt: number): void {
    if (this.timer.isPlayingProperty.value) {
      this.stepRun(dt);
    }
  }

  public reset(): void {
    this.closePrediction();
    this.rowBetaProperty.reset();
    this.testBetaProperty.reset();
    this.distanceCmProperty.reset();
    this.chargeSignProperty.reset();
    this.frame.reset();
    this.graphClockProperty.reset();
    this.showOwnSpacingProperty.reset();
    this.timer.reset();
  }
}

/** I = 2λv: both rows carry current the same way (A). */
const labCurrent = (rowBeta: number): number => 2 * TWO_FRAMES.ROW_DENSITY * rowBeta * PHYSICS.C;
