/**
 * RelativisticMagnetismPanel.ts
 *
 * A pre-themed Panel that automatically uses RelativisticMagnetismColors for background and
 * border. Use this for all control panels and info boxes in the sim so that
 * default / projector mode switching is handled automatically.
 *
 * ── Basic usage ───────────────────────────────────────────────────────────────
 *
 *   import { RelativisticMagnetismPanel } from "../../common/RelativisticMagnetismPanel.js";
 *   import { VBox, Text } from "scenerystack/scenery";
 *
 *   const content = new VBox({
 *     children: [ new Text("label"), slider ],
 *     spacing: 8,
 *   });
 *   const panel = new RelativisticMagnetismPanel(content);
 *
 * ── Overriding defaults ───────────────────────────────────────────────────────
 *
 *   // Wider margins, sharper corners, custom stroke
 *   const panel = new RelativisticMagnetismPanel(content, { xMargin: 20, cornerRadius: 0 });
 *
 *   // Transparent background (decorative border only)
 *   const panel = new RelativisticMagnetismPanel(content, { fill: "transparent" });
 */

import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { Node } from "scenerystack/scenery";
import { Panel, type PanelOptions } from "scenerystack/sun";
import RelativisticMagnetismColors from "../RelativisticMagnetismColors.js";
import { PANEL_CORNER_RADIUS } from "../RelativisticMagnetismConstants.js";

/** @public */
export type RelativisticMagnetismPanelOptions = PanelOptions;

/** Pre-themed Panel wrapper for control panels and info boxes. @public */
export class RelativisticMagnetismPanel extends Panel {
  public constructor(content: Node, providedOptions?: RelativisticMagnetismPanelOptions) {
    const options = optionize<RelativisticMagnetismPanelOptions, EmptySelfOptions, PanelOptions>()(
      {
        fill: RelativisticMagnetismColors.panelBackgroundColorProperty,
        stroke: RelativisticMagnetismColors.panelBorderColorProperty,
        cornerRadius: PANEL_CORNER_RADIUS,
        xMargin: 12,
        yMargin: 10,
      },
      providedOptions,
    );
    super(content, options);
  }
}
