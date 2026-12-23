/**
 * RealWireScreenSummaryContent.ts
 *
 * Screen summary for the Real Wire screen. "Current details" states the setup, what
 * the present observer measures, and whether the drawn spacing is exaggerated.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatFixed, formatScientific } from "../../common/view/format.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { RealWireModel } from "../model/RealWireModel.js";
import { createRealWireDescriptionProperty, createSpacingNoteProperty } from "./RealWireReadouts.js";

export class RealWireScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: RealWireModel) {
    const a11y = StringManager.getInstance().getRealWireA11yStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const units = StringManager.getInstance().getUnitStrings();

    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        driftSpeed: new PatternStringProperty(units.millimetresPerSecondPatternStringProperty, {
          value: new DerivedProperty([model.driftMmPerSProperty], (drift) => formatFixed(drift, 2)),
        }),
        current: new PatternStringProperty(units.amperesPatternStringProperty, {
          value: new DerivedProperty([model.currentProperty], (current) => formatScientific(current, 3)),
        }),
        testSpeed: new PatternStringProperty(units.metresPerSecondPatternStringProperty, {
          value: new DerivedProperty([model.testSpeedProperty], (speed) => formatScientific(speed, 2)),
        }),
        distance: new PatternStringProperty(units.millimetresPatternStringProperty, {
          value: new DerivedProperty([model.distanceMmProperty], (distance) => formatFixed(distance, 0)),
        }),
        charge: new DerivedProperty(
          [model.chargeSignProperty, common.positronStringProperty, common.electronStringProperty],
          (sign, positron, electron) => (sign > 0 ? positron : electron),
        ),
        frame: createRealWireDescriptionProperty(model),
        note: createSpacingNoteProperty(model),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
