/**
 * By-hand headless soak: npm run test:soak:headless (never in CI).
 *
 * List the screens exactly as main.ts builds them. The harness in
 * tests/helpers/headlessSoak.ts (template-owned) presses every control, sets every slider,
 * steps, switches screens, flips the color profile and locale, presses Reset All, and
 * fails when listener counts, node counts or retained heap rise after every round.
 *
 * Add `actions` for what only this sim can do (record/clear, add/remove objects) and
 * `exclude` for controls that must not be pressed headless.
 */

import { StringProperty } from "scenerystack/axon";
import { Tandem } from "scenerystack/tandem";
import { RelativisticMagnetismPreferencesModel } from "../../src/preferences/RelativisticMagnetismPreferencesModel.js";
import RelativisticMagnetismColors from "../../src/RelativisticMagnetismColors.js";
import { RealWireScreen } from "../../src/real-wire/RealWireScreen.js";
import { TwoFramesScreen } from "../../src/two-frames/TwoFramesScreen.js";
import { describeHeadlessSoak } from "../helpers/headlessSoak.js";

const simPreferences = new RelativisticMagnetismPreferencesModel();

describeHeadlessSoak({
  screens: () => [
    new TwoFramesScreen(simPreferences, { name: new StringProperty("Two Frames"), tandem: Tandem.OPT_OUT }),
    new RealWireScreen(simPreferences, { name: new StringProperty("Real Wire"), tandem: Tandem.OPT_OUT }),
  ],
  tracked: () => ({ RelativisticMagnetismColors, simPreferences }),
});
