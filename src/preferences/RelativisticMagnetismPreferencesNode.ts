/**
 * RelativisticMagnetismPreferencesNode.ts
 *
 * Controls for Preferences → Simulation. There are none yet, and joist shows the tab
 * only when this list has an entry: an empty tab is a dead end, and moving focus into
 * its empty panel fails an assertion.
 */
import type { Node } from "scenerystack/scenery";
import type { Tandem } from "scenerystack/tandem";
import type { RelativisticMagnetismPreferencesModel } from "./RelativisticMagnetismPreferencesModel.js";

type CustomPreference = { createContent: (tandem: Tandem) => Node };

/** @returns one entry per block of controls; see the scenerystack-preferences skill for the pattern */
export const createSimulationPreferences = (
  _preferencesModel: RelativisticMagnetismPreferencesModel,
): CustomPreference[] => [];
