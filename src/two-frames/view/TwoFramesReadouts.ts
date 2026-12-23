/**
 * TwoFramesReadouts.ts
 *
 * Every number the observer measures at the moment of release, formatted once:
 * the readout panel shows them, and the descriptions speak them.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import type { Node, TPaint } from "scenerystack/scenery";
import { createColumnPanel, createDescribedReadoutRow, createSectionHeader } from "../../common/view/controlHelpers.js";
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

/** Spacing of either row in its own rest frame, with its unit. */
export const createOwnSpacingProperty = (model: TwoFramesModel): StringSource =>
  new PatternStringProperty(StringManager.getInstance().getUnitStrings().centimetresPatternStringProperty, {
    value: new DerivedProperty([model.ownSpacingProperty], (spacing) => formatFixed(100 * spacing, 2)),
  });

export const createTwoFramesReadoutPanel = (model: TwoFramesModel): Node => {
  const sm = StringManager.getInstance();
  const common = sm.getCommonStrings();
  const strings = sm.getTwoFramesStrings();
  const units = sm.getUnitStrings();
  const hiddenValueProperty = sm.getPredictionStrings().hiddenValueStringProperty;
  const spokenHiddenValueProperty = sm.getA11yStrings().common.hiddenValueStringProperty;

  /** A readout whatever the state of the prediction. */
  const openRow = (
    labelProperty: StringSource,
    patternProperty: StringSource,
    format: (state: ReleaseState) => string,
    fill?: TPaint,
  ): Node =>
    createDescribedReadoutRow(
      labelProperty,
      new DerivedProperty([model.releaseStateProperty, patternProperty], (state, pattern) =>
        StringUtils.fillIn(pattern, { value: format(state) }),
      ),
      fill,
    );

  /** A readout that gives the answer away: hidden, on screen and in speech, while a prediction is pending. */
  const answerRow = (
    labelProperty: StringSource,
    patternProperty: StringSource,
    values: (state: ReleaseState) => Record<string, string>,
    fill?: TPaint,
  ): Node => {
    const value = (hiddenProperty: StringSource): StringSource =>
      new DerivedProperty(
        [model.releaseStateProperty, model.answerHiddenProperty, patternProperty, hiddenProperty],
        (state, isHidden, pattern, hidden) => (isHidden ? hidden : StringUtils.fillIn(pattern, values(state))),
      );
    return createDescribedReadoutRow(labelProperty, value(hiddenValueProperty), fill, value(spokenHiddenValueProperty));
  };
  const density = units.microcoulombsPerMetrePatternStringProperty;
  const force = units.femtonewtonsPatternStringProperty;
  const colors = RelativisticMagnetismColors;

  const panel = createColumnPanel(
    [
      createSectionHeader(strings.readoutsHeadingStringProperty),
      answerRow(
        strings.positiveDensityStringProperty,
        density,
        (state) => ({ value: formatDensity(state.positiveRow.density) }),
        colors.positiveChargeColorProperty,
      ),
      answerRow(
        strings.negativeDensityStringProperty,
        density,
        (state) => ({ value: formatDensity(state.negativeRow.density) }),
        colors.negativeChargeColorProperty,
      ),
      answerRow(common.netDensityStringProperty, density, (state) => ({
        value: formatDensity(state.source.lambdaNet),
      })),
      answerRow(strings.spacingStringProperty, strings.spacingValuePatternStringProperty, (state) => ({
        positive: formatFixed(100 * state.positiveRow.spacing, 2),
        negative: formatFixed(100 * state.negativeRow.spacing, 2),
      })),
      answerRow(common.electricFieldStringProperty, units.kilovoltsPerMetrePatternStringProperty, (state) => ({
        value: formatFixed(state.fields.electric / 1e3, 0),
      })),
      openRow(common.magneticFieldStringProperty, units.milliteslaPatternStringProperty, (state) =>
        formatFixed(state.fields.magnetic * 1e3, 2),
      ),
      answerRow(
        common.electricForceStringProperty,
        force,
        (state) => ({ value: formatForce(state.forces.electric) }),
        colors.electricForceColorProperty,
      ),
      openRow(
        common.magneticForceStringProperty,
        force,
        (state) => formatForce(state.forces.magnetic),
        colors.magneticForceColorProperty,
      ),
      answerRow(
        common.totalForceStringProperty,
        force,
        (state) => ({ value: formatForce(state.forces.total) }),
        colors.totalForceColorProperty,
      ),
    ],
    CONTROLS.READOUT_SPACING,
  );
  panel.accessibleHeading = strings.readoutsHeadingStringProperty;
  return panel;
};
