/**
 * TwoFramesReadouts.ts
 *
 * Every number the observer measures at the moment of release, formatted once:
 * the readout panel shows them, and the descriptions speak them.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import type { Node } from "scenerystack/scenery";
import { createColumnPanel, createReadoutRow, createSectionHeader } from "../../common/view/controlHelpers.js";
import { createFrameDescriptionProperty } from "../../common/view/createFrameDescriptionProperty.js";
import { formatFixed, formatSigned } from "../../common/view/format.js";
import { StringManager } from "../../i18n/StringManager.js";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { CONTROLS } from "../../RelativisticMagnetismConstants.js";
import type { ReleaseState, TwoFramesModel } from "../model/TwoFramesModel.js";

type StringSource = TReadOnlyProperty<string>;

const formatForce = (force: number): string => formatFixed(force * 1e15, 1);
const formatDensity = (density: number): string => formatSigned(density * 1e6, 3);

/** "w = 0.30c", without the lead-in. */
export const createObserverSpeedProperty = (model: TwoFramesModel): StringSource =>
  new PatternStringProperty(StringManager.getInstance().getUnitStrings().speedOfLightPatternStringProperty, {
    value: new DerivedProperty([model.frame.betaProperty], (beta) => formatFixed(beta, 2)),
  });

/** What this observer measures, in words. */
export const createTwoFramesDescriptionProperty = (model: TwoFramesModel): StringSource => {
  const units = StringManager.getInstance().getUnitStrings();
  const measurementsProperty = new DerivedProperty(
    [
      model.releaseStateProperty,
      createObserverSpeedProperty(model),
      units.microcoulombsPerMetrePatternStringProperty,
      units.femtonewtonsPatternStringProperty,
    ],
    (state, speed, densityPattern, forcePattern) => {
      const force = (value: number): string =>
        StringUtils.fillIn(forcePattern, { value: formatForce(Math.abs(value)) });
      return {
        speed,
        netCharge: StringUtils.fillIn(densityPattern, { value: formatDensity(state.source.lambdaNet) }),
        electric: force(state.forces.electric),
        magnetic: force(state.forces.magnetic),
        total: force(state.forces.total),
        isAttracted: state.forces.total < 0,
      };
    },
  );
  return createFrameDescriptionProperty(
    model.frame.fractionProperty,
    measurementsProperty,
    model.hasForceProperty,
    model.answerHiddenProperty,
  );
};

export const createTwoFramesReadoutPanel = (model: TwoFramesModel): Node => {
  const sm = StringManager.getInstance();
  const common = sm.getCommonStrings();
  const strings = sm.getTwoFramesStrings();
  const units = sm.getUnitStrings();
  const hiddenValueProperty = sm.getPredictionStrings().hiddenValueStringProperty;

  /** @param givesAnswer - shown as "?" while a prediction is pending */
  const value = (patternProperty: StringSource, format: (state: ReleaseState) => string, givesAnswer: boolean) =>
    new DerivedProperty(
      [model.releaseStateProperty, model.answerHiddenProperty, patternProperty, hiddenValueProperty],
      (state, isHidden, pattern, hidden) =>
        isHidden && givesAnswer ? hidden : StringUtils.fillIn(pattern, { value: format(state) }),
    );
  const density = units.microcoulombsPerMetrePatternStringProperty;
  const force = units.femtonewtonsPatternStringProperty;
  const colors = RelativisticMagnetismColors;

  return createColumnPanel(
    [
      createSectionHeader(common.readoutsHeadingStringProperty),
      createReadoutRow(
        strings.positiveDensityStringProperty,
        value(density, (state) => formatDensity(state.positiveRow.density), true),
        colors.positiveChargeColorProperty,
      ),
      createReadoutRow(
        strings.negativeDensityStringProperty,
        value(density, (state) => formatDensity(state.negativeRow.density), true),
        colors.negativeChargeColorProperty,
      ),
      createReadoutRow(
        common.netDensityStringProperty,
        value(density, (state) => formatDensity(state.source.lambdaNet), true),
      ),
      createReadoutRow(
        strings.spacingStringProperty,
        new DerivedProperty(
          [
            model.releaseStateProperty,
            model.answerHiddenProperty,
            strings.spacingValuePatternStringProperty,
            hiddenValueProperty,
          ],
          (state, isHidden, pattern, hidden) =>
            isHidden
              ? hidden
              : StringUtils.fillIn(pattern, {
                  positive: formatFixed(100 * state.positiveRow.spacing, 2),
                  negative: formatFixed(100 * state.negativeRow.spacing, 2),
                }),
        ),
      ),
      createReadoutRow(
        common.electricFieldStringProperty,
        value(
          units.kilovoltsPerMetrePatternStringProperty,
          (state) => formatFixed(state.fields.electric / 1e3, 0),
          true,
        ),
      ),
      createReadoutRow(
        common.magneticFieldStringProperty,
        value(units.milliteslaPatternStringProperty, (state) => formatFixed(state.fields.magnetic * 1e3, 2), false),
      ),
      createReadoutRow(
        common.electricForceStringProperty,
        value(force, (state) => formatForce(state.forces.electric), true),
        colors.electricForceColorProperty,
      ),
      createReadoutRow(
        common.magneticForceStringProperty,
        value(force, (state) => formatForce(state.forces.magnetic), false),
        colors.magneticForceColorProperty,
      ),
      createReadoutRow(
        common.totalForceStringProperty,
        value(force, (state) => formatForce(state.forces.total), true),
        colors.totalForceColorProperty,
      ),
    ],
    CONTROLS.READOUT_SPACING,
  );
};
