/**
 * RelativisticMagnetismPreferencesModel.ts
 *
 * Model for the simulation-specific preferences shown in Preferences →
 * Simulation. Each preference Property takes its initial value from the
 * corresponding query parameter in relativisticMagnetismQueryParameters. Reset All leaves
 * preferences alone.
 */

import { BooleanProperty } from "scenerystack/axon";
import type { Tandem } from "scenerystack/tandem";
import RelativisticMagnetismNamespace from "../RelativisticMagnetismNamespace.js";
import relativisticMagnetismQueryParameters from "./relativisticMagnetismQueryParameters.js";

export class RelativisticMagnetismPreferencesModel {
  /** Whether the direction of the magnetic field is marked beside the wire. */
  public readonly fieldDirectionVisibleProperty: BooleanProperty;

  public constructor(tandem?: Tandem) {
    this.fieldDirectionVisibleProperty = new BooleanProperty(relativisticMagnetismQueryParameters.fieldDirection, {
      ...(tandem && { tandem: tandem.createTandem("fieldDirectionVisibleProperty") }),
    });
  }

  public reset(): void {
    this.fieldDirectionVisibleProperty.reset();
  }
}

RelativisticMagnetismNamespace.register("RelativisticMagnetismPreferencesModel", RelativisticMagnetismPreferencesModel);
