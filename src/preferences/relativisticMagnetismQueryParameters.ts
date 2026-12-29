/**
 * relativisticMagnetismQueryParameters.ts
 *
 * Sim-specific startup query parameters. Each is the initial value of a preference in
 * RelativisticMagnetismPreferencesModel. Usage: append e.g. `?fieldDirection=true` to the URL.
 */
import { logGlobal } from "scenerystack/phet-core";
import { QueryStringMachine } from "scenerystack/query-string-machine";
import RelativisticMagnetismNamespace from "../RelativisticMagnetismNamespace.js";

const relativisticMagnetismQueryParameters = QueryStringMachine.getAll({
  /**
   * Whether both screens mark the direction of the magnetic field beside the wire:
   * a dot in a circle for a field out of the screen, a cross for one into it. Off
   * by default, so students can work it out with the right-hand rule. Turn it on for
   * a lesson that uses F = qv × B. Also in Preferences → Simulation, since the play
   * area has no control for it.
   */
  fieldDirection: {
    type: "boolean",
    defaultValue: false,
    public: true,
  },
});

RelativisticMagnetismNamespace.register("relativisticMagnetismQueryParameters", relativisticMagnetismQueryParameters);

logGlobal("phet.chipper.queryParameters");

export default relativisticMagnetismQueryParameters;
