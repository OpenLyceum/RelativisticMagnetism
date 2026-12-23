/**
 * TwoFramesScreenSummaryContent.ts
 *
 * Screen summary for the Two Frames screen. "Current details" states the setup and
 * what the present observer measures.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatFixed } from "../../common/view/format.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { TwoFramesModel } from "../model/TwoFramesModel.js";
import { createTwoFramesDescriptionProperty } from "./TwoFramesReadouts.js";

export class TwoFramesScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: TwoFramesModel) {
    const a11y = StringManager.getInstance().getTwoFramesA11yStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const units = StringManager.getInstance().getUnitStrings();
    const speed = (betaProperty: typeof model.rowBetaProperty) =>
      new PatternStringProperty(units.speedOfLightPatternStringProperty, {
        value: new DerivedProperty([betaProperty], (beta) => formatFixed(beta, 2)),
      });

    // Empty at the point of release, where the distance is already given.
    const runProperty = new DerivedProperty(
      [
        model.runFractionProperty,
        model.currentEventProperty,
        a11y.currentDistancePatternStringProperty,
        units.centimetresPatternStringProperty,
      ],
      (fraction, event, pattern, centimetres) =>
        fraction === 0
          ? ""
          : StringUtils.fillIn(pattern, {
              distance: StringUtils.fillIn(centimetres, { value: formatFixed(100 * event.y, 2) }),
            }),
    );

    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        rowSpeed: speed(model.rowBetaProperty),
        testSpeed: speed(model.testBetaProperty),
        distance: new PatternStringProperty(units.centimetresPatternStringProperty, {
          value: new DerivedProperty([model.distanceCmProperty], (distance) => formatFixed(distance, 1)),
        }),
        charge: new DerivedProperty(
          [model.chargeSignProperty, common.positronStringProperty, common.electronStringProperty],
          (sign, positron, electron) => (sign > 0 ? positron : electron),
        ),
        run: runProperty,
        frame: createTwoFramesDescriptionProperty(model),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
