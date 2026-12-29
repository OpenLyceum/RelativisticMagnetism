/**
 * TwoFramesScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createTwoFramesIcon() in src/common/RelativisticMagnetismScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createTwoFramesIcon } from "../common/RelativisticMagnetismScreenIcons.js";
import type { RelativisticMagnetismPreferencesModel } from "../preferences/RelativisticMagnetismPreferencesModel.js";
import RelativisticMagnetismColors from "../RelativisticMagnetismColors.js";
import { TwoFramesModel } from "./model/TwoFramesModel.js";
import { TwoFramesKeyboardHelpContent } from "./view/TwoFramesKeyboardHelpContent.js";
import { TwoFramesScreenView } from "./view/TwoFramesScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type TwoFramesScreenOptions = ScreenOptions & { tandem: Tandem };

export class TwoFramesScreen extends Screen<TwoFramesModel, TwoFramesScreenView> {
  public constructor(preferences: RelativisticMagnetismPreferencesModel, options: TwoFramesScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new TwoFramesModel(),
      // View factory — receives the model instance
      (model) =>
        new TwoFramesScreenView(model, preferences.fieldDirectionVisibleProperty, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<TwoFramesScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: RelativisticMagnetismColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new TwoFramesKeyboardHelpContent(),
          homeScreenIcon: createTwoFramesIcon(),
          navigationBarIcon: createTwoFramesIcon(),
        },
        options,
      ),
    );
  }
}
