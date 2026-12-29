/**
 * RealWireScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createRealWireIcon() in src/common/RelativisticMagnetismScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createRealWireIcon } from "../common/RelativisticMagnetismScreenIcons.js";
import type { RelativisticMagnetismPreferencesModel } from "../preferences/RelativisticMagnetismPreferencesModel.js";
import RelativisticMagnetismColors from "../RelativisticMagnetismColors.js";
import { RealWireModel } from "./model/RealWireModel.js";
import { RealWireKeyboardHelpContent } from "./view/RealWireKeyboardHelpContent.js";
import { RealWireScreenView } from "./view/RealWireScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type RealWireScreenOptions = ScreenOptions & { tandem: Tandem };

export class RealWireScreen extends Screen<RealWireModel, RealWireScreenView> {
  public constructor(preferences: RelativisticMagnetismPreferencesModel, options: RealWireScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new RealWireModel(),
      // View factory — receives the model instance
      (model) =>
        new RealWireScreenView(model, preferences.fieldDirectionVisibleProperty, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<RealWireScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: RelativisticMagnetismColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new RealWireKeyboardHelpContent(),
          homeScreenIcon: createRealWireIcon(),
          navigationBarIcon: createRealWireIcon(),
        },
        options,
      ),
    );
  }
}
