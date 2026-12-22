/**
 * RelativisticMagnetismPreferencesNode.ts
 *
 * Custom preferences UI shown in Preferences → Simulation. Add controls here
 * when the sim gains sim-specific preferences. The empty shell still wraps content
 * in RelativisticMagnetismPanel so the shared panel toolkit stays reachable.
 */
import { VBox } from "scenerystack/scenery";
import type { Tandem } from "scenerystack/tandem";
import { RELATIVISTIC_MAGNETISM_CHECKBOX_OPTIONS } from "../common/RelativisticMagnetismControlOptions.js";
import { RelativisticMagnetismPanel } from "../common/RelativisticMagnetismPanel.js";
import RelativisticMagnetismNamespace from "../RelativisticMagnetismNamespace.js";
import type { RelativisticMagnetismPreferencesModel } from "./RelativisticMagnetismPreferencesModel.js";

export class RelativisticMagnetismPreferencesNode extends VBox {
  public constructor(_preferencesModel: RelativisticMagnetismPreferencesModel, _tandem?: Tandem) {
    // Pattern for a preference control (skill: scenerystack-preferences). The dialog is
    // always white, so use the controlSurface colors, not textColorProperty.
    //
    //   const prefStrings = StringManager.getInstance().getPreferences();
    //   const showGridCheckbox = new Checkbox(
    //     preferencesModel.showGridProperty,
    //     new Text(prefStrings.showGridStringProperty, {
    //       font: new PhetFont(14),
    //       fill: RelativisticMagnetismColors.controlSurfaceTextColorProperty,
    //     }),
    //     {
    //       ...RELATIVISTIC_MAGNETISM_CHECKBOX_OPTIONS,
    //       checkboxColor: RelativisticMagnetismColors.controlSurfaceTextColorProperty,
    //       checkboxColorBackground: RelativisticMagnetismColors.controlSurfaceColorProperty,
    //       ...(tandem && { tandem: tandem.createTandem("showGridCheckbox") }),
    //     },
    //   );
    //
    // Add showGridCheckbox to the content children below.
    const content = new VBox({
      align: "left",
      spacing: RELATIVISTIC_MAGNETISM_CHECKBOX_OPTIONS.spacing,
      children: [],
    });
    // Transparent / borderless so the Preferences dialog stays visually empty.
    const panel = new RelativisticMagnetismPanel(content, {
      fill: "transparent",
      stroke: null,
      xMargin: 0,
      yMargin: 0,
    });
    super({
      align: "left",
      spacing: 12,
      children: [panel],
    });
  }
}

RelativisticMagnetismNamespace.register("RelativisticMagnetismPreferencesNode", RelativisticMagnetismPreferencesNode);
