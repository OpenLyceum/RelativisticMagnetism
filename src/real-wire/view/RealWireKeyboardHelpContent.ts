/**
 * RealWireKeyboardHelpContent.ts
 *
 * Keyboard help for the Real Wire screen: radio buttons and Reset All on the left,
 * the frame slider and the other sliders on the right. Nothing here plays.
 */

import {
  BasicActionsKeyboardHelpSection,
  SliderControlsKeyboardHelpSection,
  TwoColumnKeyboardHelpContent,
} from "scenerystack/scenery-phet";

export class RealWireKeyboardHelpContent extends TwoColumnKeyboardHelpContent {
  public constructor() {
    super([new BasicActionsKeyboardHelpSection()], [new SliderControlsKeyboardHelpSection()]);
  }
}
