/**
 * TwoFramesScreenSummaryContent.ts
 *
 * Screen summary for the Two Frames screen. "Current details" states the setup and
 * what the present observer measures.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatFixed } from "../../common/view/format.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { TwoFramesModel } from "../model/TwoFramesModel.js";
import { createTwoFramesDescriptionProperty } from "./TwoFramesReadouts.js";

export class TwoFramesScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: TwoFramesModel) {
    const a11y = StringManager.getInstance().getTwoFramesA11yStrings();
    const units = StringManager.getInstance().getUnitStrings();
    const speed = (betaProperty: typeof model.rowBetaProperty) =>
      new PatternStringProperty(units.speedOfLightPatternStringProperty, {
        value: new DerivedProperty([betaProperty], (beta) => formatFixed(beta, 2)),
      });

    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        rowSpeed: speed(model.rowBetaProperty),
        testSpeed: speed(model.testBetaProperty),
        distance: new PatternStringProperty(units.centimetresPatternStringProperty, {
          value: new DerivedProperty([model.distanceCmProperty], (distance) => formatFixed(distance, 1)),
        }),
        frame: createTwoFramesDescriptionProperty(model),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
