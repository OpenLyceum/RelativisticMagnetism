/**
 * RealWireReadouts.ts
 *
 * Formatted values for the Real Wire screen, shared by the readout panel, the
 * drawing's caption and the descriptions.
 */

import { BooleanProperty, DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import type { Node } from "scenerystack/scenery";
import { createColumnPanel, createDescribedReadoutRow, createSectionHeader } from "../../common/view/controlHelpers.js";
import { createFrameDescriptionProperty } from "../../common/view/createFrameDescriptionProperty.js";
import { formatPowerOfTen, formatScientific } from "../../common/view/format.js";
import { StringManager } from "../../i18n/StringManager.js";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { CONTROLS, PHYSICS } from "../../RelativisticMagnetismConstants.js";
import type { RealWireModel, WireState } from "../model/RealWireModel.js";

type StringSource = TReadOnlyProperty<string>;

const ELECTRON_WEIGHT = PHYSICS.ELECTRON_MASS * PHYSICS.G;

export const createObserverSpeedProperty = (model: RealWireModel): StringSource =>
  new DerivedProperty(
    [model.wireStateProperty, StringManager.getInstance().getUnitStrings().metresPerSecondPatternStringProperty],
    (state, pattern) => StringUtils.fillIn(pattern, { value: formatScientific(state.frameSpeed, 2) }),
  );

/** How the spacing is drawn: to scale, exaggerated by a stated factor, or off scale. */
export const createSpacingNoteProperty = (model: RealWireModel): StringSource => {
  const strings = StringManager.getInstance().getRealWireStrings();
  return new DerivedProperty(
    [
      model.exaggerationExponentProperty,
      model.drawnSpacingProperty,
      strings.trueScaleNoteStringProperty,
      strings.exaggeratedNotePatternStringProperty,
      strings.offScaleNotePatternStringProperty,
    ],
    (exponent, spacing, trueScale, exaggerated, offScale) =>
      exponent === 0
        ? trueScale
        : StringUtils.fillIn(spacing.isOffScale ? offScale : exaggerated, { factor: formatPowerOfTen(exponent) }),
  );
};

/** What this observer measures, in words. */
export const createRealWireDescriptionProperty = (model: RealWireModel): StringSource => {
  const units = StringManager.getInstance().getUnitStrings();
  const measurementsProperty = new DerivedProperty(
    [
      model.wireStateProperty,
      createObserverSpeedProperty(model),
      units.coulombsPerMetrePatternStringProperty,
      units.newtonsPatternStringProperty,
    ],
    (state, speed, densityPattern, forcePattern) => {
      const force = (value: number): string =>
        StringUtils.fillIn(forcePattern, { value: formatScientific(Math.abs(value), 2) });
      return {
        speed,
        netCharge: StringUtils.fillIn(densityPattern, { value: formatScientific(state.source.lambdaNet, 2) }),
        electric: force(state.forces.electric),
        magnetic: force(state.forces.magnetic),
        total: force(state.forces.total),
        isAttracted: state.forces.total < 0,
      };
    },
  );
  // The current is never zero here, and there is no prediction prompt.
  return createFrameDescriptionProperty(
    model.frame.fractionProperty,
    measurementsProperty,
    new BooleanProperty(true),
    new BooleanProperty(false),
  );
};

export const createRealWireReadoutPanel = (model: RealWireModel): Node => {
  const sm = StringManager.getInstance();
  const common = sm.getCommonStrings();
  const strings = sm.getRealWireStrings();
  const units = sm.getUnitStrings();
  const colors = RelativisticMagnetismColors;

  const value = (patternProperty: StringSource, select: (state: WireState) => number) =>
    new DerivedProperty([model.wireStateProperty, patternProperty], (state, pattern) =>
      StringUtils.fillIn(pattern, { value: formatScientific(select(state), 2) }),
    );

  const panel = createColumnPanel(
    [
      createSectionHeader(strings.readoutsHeadingStringProperty),
      createDescribedReadoutRow(
        strings.currentStringProperty,
        new PatternStringProperty(units.amperesPatternStringProperty, {
          value: new DerivedProperty([model.currentProperty], (current) => formatScientific(current, 3)),
        }),
      ),
      createDescribedReadoutRow(
        common.netDensityStringProperty,
        value(units.coulombsPerMetrePatternStringProperty, (state) => state.source.lambdaNet),
      ),
      createDescribedReadoutRow(
        strings.netChargesStringProperty,
        value(units.chargesPerMetrePatternStringProperty, (state) => state.source.lambdaNet / PHYSICS.E),
      ),
      createDescribedReadoutRow(
        common.electricFieldStringProperty,
        value(units.voltsPerMetrePatternStringProperty, (state) => state.fields.electric),
      ),
      createDescribedReadoutRow(
        common.magneticFieldStringProperty,
        value(units.teslaPatternStringProperty, (state) => state.fields.magnetic),
      ),
      createDescribedReadoutRow(
        common.electricForceStringProperty,
        value(units.newtonsPatternStringProperty, (state) => state.forces.electric),
        colors.electricForceColorProperty,
      ),
      createDescribedReadoutRow(
        common.magneticForceStringProperty,
        value(units.newtonsPatternStringProperty, (state) => state.forces.magnetic),
        colors.magneticForceColorProperty,
      ),
      createDescribedReadoutRow(
        common.totalForceStringProperty,
        value(units.newtonsPatternStringProperty, (state) => state.forces.total),
        colors.totalForceColorProperty,
      ),
      createDescribedReadoutRow(
        strings.weightRatioStringProperty,
        new DerivedProperty([model.wireStateProperty], (state) =>
          formatScientific(Math.abs(state.forces.total) / ELECTRON_WEIGHT, 2),
        ),
      ),
    ],
    CONTROLS.READOUT_SPACING,
  );
  panel.accessibleHeading = strings.readoutsHeadingStringProperty;
  return panel;
};
