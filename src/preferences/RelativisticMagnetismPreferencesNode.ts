/**
 * RelativisticMagnetismPreferencesNode.ts
 *
 * Custom preferences UI shown in Preferences → Simulation. Controls are bound to
 * RelativisticMagnetismPreferencesModel Properties (initial values from query parameters).
 */

import { RichText, Text, VBox } from "scenerystack/scenery";
import { PhetFont } from "scenerystack/scenery-phet";
import { Checkbox } from "scenerystack/sun";
import type { Tandem } from "scenerystack/tandem";
import { StringManager } from "../i18n/StringManager.js";
import RelativisticMagnetismColors from "../RelativisticMagnetismColors.js";
import { RELATIVISTIC_MAGNETISM_PREFERENCES_NODE_SETTINGS } from "../RelativisticMagnetismConstants.js";
import RelativisticMagnetismNamespace from "../RelativisticMagnetismNamespace.js";
import type { RelativisticMagnetismPreferencesModel } from "./RelativisticMagnetismPreferencesModel.js";

const SETTINGS = RELATIVISTIC_MAGNETISM_PREFERENCES_NODE_SETTINGS;

/** Preferences dialog content sits on a light background regardless of color profile. */
const PREFERENCES_TEXT_FILL = RelativisticMagnetismColors.controlSurfaceTextColorProperty;

export class RelativisticMagnetismPreferencesNode extends VBox {
  public constructor(preferencesModel: RelativisticMagnetismPreferencesModel, tandem?: Tandem) {
    const prefStrings = StringManager.getInstance().getPreferences();

    const header = new Text(prefStrings.titleStringProperty, {
      font: new PhetFont({ size: SETTINGS.HEADER_FONT_SIZE, weight: "bold" }),
      fill: PREFERENCES_TEXT_FILL,
    });

    const checkbox = new Checkbox(
      preferencesModel.fieldDirectionVisibleProperty,
      new Text(prefStrings.fieldDirectionStringProperty, {
        font: new PhetFont(SETTINGS.LABEL_FONT_SIZE),
        fill: PREFERENCES_TEXT_FILL,
        maxWidth: SETTINGS.DESCRIPTION_LINE_WRAP,
      }),
      {
        checkboxColor: PREFERENCES_TEXT_FILL,
        checkboxColorBackground: RelativisticMagnetismColors.controlSurfaceColorProperty,
        accessibleName: prefStrings.fieldDirectionStringProperty,
        accessibleHelpText: prefStrings.fieldDirectionDescriptionStringProperty,
        ...(tandem && { tandem: tandem.createTandem("fieldDirectionCheckbox") }),
      },
    );

    const description = new RichText(prefStrings.fieldDirectionDescriptionStringProperty, {
      font: new PhetFont(SETTINGS.DESCRIPTION_FONT_SIZE),
      fill: PREFERENCES_TEXT_FILL,
      lineWrap: SETTINGS.DESCRIPTION_LINE_WRAP,
    });

    super({
      align: "left",
      spacing: SETTINGS.SPACING,
      children: [header, checkbox, description],
    });
  }
}

RelativisticMagnetismNamespace.register("RelativisticMagnetismPreferencesNode", RelativisticMagnetismPreferencesNode);
