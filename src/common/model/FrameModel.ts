/**
 * FrameModel.ts
 *
 * The observer. The slider stores the fraction of the way from the lab frame to
 * the test charge's frame, not a speed, so it stays at the charge's frame when the
 * student changes how fast the charge moves.
 */

import { DerivedProperty, NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { Range } from "scenerystack/dot";

export class FrameModel {
  /** 0 = lab frame, 1 = the frame in which the charge is at rest when released. */
  public readonly fractionProperty = new NumberProperty(0, { range: new Range(0, 1) });

  /** The observer's speed w/c. */
  public readonly betaProperty: TReadOnlyProperty<number>;

  /** @param testBetaProperty - the test charge's lab speed u/c */
  public constructor(testBetaProperty: TReadOnlyProperty<number>) {
    this.betaProperty = new DerivedProperty(
      [this.fractionProperty, testBetaProperty],
      (fraction, testBeta) => fraction * testBeta,
    );
  }

  public reset(): void {
    this.fractionProperty.reset();
  }
}
