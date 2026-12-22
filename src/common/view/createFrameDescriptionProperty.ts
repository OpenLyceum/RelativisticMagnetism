/**
 * createFrameDescriptionProperty.ts
 *
 * One or two sentences saying what the current observer measures. The frame slider
 * speaks it after each move and the screen summary includes it, so the two never
 * disagree. It must not reveal the answer while a prediction is pending.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";

/** Formatted values; forces are magnitudes, with the direction given separately. */
export type FrameMeasurements = {
  readonly speed: string;
  readonly netCharge: string;
  readonly electric: string;
  readonly magnetic: string;
  readonly total: string;
  readonly isAttracted: boolean;
};

export const createFrameDescriptionProperty = (
  fractionProperty: TReadOnlyProperty<number>,
  measurementsProperty: TReadOnlyProperty<FrameMeasurements>,
  hasForceProperty: TReadOnlyProperty<boolean>,
  answerHiddenProperty: TReadOnlyProperty<boolean>,
): TReadOnlyProperty<string> => {
  const a11y = StringManager.getInstance().getA11yStrings().common;
  return new DerivedProperty(
    [
      fractionProperty,
      measurementsProperty,
      hasForceProperty,
      answerHiddenProperty,
      a11y.labPatternStringProperty,
      a11y.betweenPatternStringProperty,
      a11y.chargePatternStringProperty,
      a11y.noForceStringProperty,
      a11y.answerHiddenStringProperty,
      a11y.towardWireStringProperty,
      a11y.awayFromWireStringProperty,
    ],
    (fraction, measured, hasForce, answerHidden, lab, between, charge, noForce, hidden, toward, away) => {
      if (answerHidden) {
        return hidden;
      }
      if (!hasForce) {
        return noForce;
      }
      const direction = measured.isAttracted ? toward : away;
      const { speed, netCharge, electric, magnetic, total } = measured;
      if (fraction === 0) {
        return StringUtils.fillIn(lab, { total, direction });
      }
      if (fraction === 1) {
        return StringUtils.fillIn(charge, { netCharge, total, direction });
      }
      return StringUtils.fillIn(between, { speed, netCharge, electric, magnetic, total, direction });
    },
  );
};
