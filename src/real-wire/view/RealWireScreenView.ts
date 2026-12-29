/**
 * RealWireScreenView.ts
 *
 * Layout for the Real Wire screen:
 *
 *   top     the copper wire, the test charge and its forces, in the observer's frame
 *   middle  the frame slider
 *   bottom  fraction × mobile charge = net charge
 *   right   setup controls, readouts, Reset All
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { StringUtils } from "scenerystack/phetcommon";
import { Node } from "scenerystack/scenery";
import { ResetAllButton } from "scenerystack/scenery-phet";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { FLAT_RESET_ALL_BUTTON_OPTIONS } from "../../common/RelativisticMagnetismButtonOptions.js";
import {
  createColumnPanel,
  createLabeledSlider,
  createNumberControl,
  createRadioButtonGroup,
  createSectionHeader,
} from "../../common/view/controlHelpers.js";
import { FrameSliderNode } from "../../common/view/FrameSliderNode.js";
import { formatPowerOfTen, formatScientific } from "../../common/view/format.js";
import { StringManager } from "../../i18n/StringManager.js";
import {
  CONTROL_WIDTH,
  CONTROLS,
  SCREEN_VIEW_MARGIN,
  REAL_WIRE_VIEW as VIEW,
} from "../../RelativisticMagnetismConstants.js";
import type { RealWireModel } from "../model/RealWireModel.js";
import { CopperWireNode } from "./CopperWireNode.js";
import { ImbalanceEquationNode } from "./ImbalanceEquationNode.js";
import {
  createObserverSpeedProperty,
  createRealWireDescriptionProperty,
  createRealWireReadoutPanel,
  createSpacingNoteProperty,
} from "./RealWireReadouts.js";
import { RealWireScreenSummaryContent } from "./RealWireScreenSummaryContent.js";

export type RealWireScreenViewOptions = ScreenViewOptions;

export class RealWireScreenView extends ScreenView {
  public constructor(
    model: RealWireModel,
    fieldDirectionVisibleProperty: TReadOnlyProperty<boolean>,
    providedOptions?: RealWireScreenViewOptions,
  ) {
    const options = optionize<RealWireScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new RealWireScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const bounds = this.layoutBounds;
    const sm = StringManager.getInstance();
    const common = sm.getCommonStrings();
    const strings = sm.getRealWireStrings();
    const units = sm.getUnitStrings();
    const a11yCommon = sm.getA11yStrings().common;
    const a11y = sm.getRealWireA11yStrings().controls;
    const left = bounds.minX + SCREEN_VIEW_MARGIN;
    const playAreaWidth = bounds.width - 3 * SCREEN_VIEW_MARGIN - (CONTROL_WIDTH + 2 * CONTROLS.PANEL_X_MARGIN);

    // ── Play area, frame slider, equation ──────────────────────────────────────
    const wireNode = new CopperWireNode(
      model,
      createSpacingNoteProperty(model),
      fieldDirectionVisibleProperty,
      playAreaWidth,
    );
    wireNode.x = left;
    wireNode.y = bounds.minY + VIEW.TOP;

    const frameSlider = new FrameSliderNode(model.frame, {
      speedTextProperty: new PatternStringProperty(common.observerSpeedPatternStringProperty, {
        speed: createObserverSpeedProperty(model),
      }),
      descriptionProperty: createRealWireDescriptionProperty(model),
      chargeFrameLabelProperty: strings.chargeFrameStringProperty,
      accessibleHelpText: a11y.frameSliderHelpStringProperty,
    });
    frameSlider.boundsProperty.link(() => {
      frameSlider.centerX = left + playAreaWidth / 2;
      frameSlider.top = bounds.minY + VIEW.TOP + VIEW.HEIGHT + VIEW.SLIDER_TOP_GAP;
    });

    const equation = new ImbalanceEquationNode(model, playAreaWidth);
    equation.left = left;
    equation.top = bounds.minY + VIEW.EQUATION_TOP;

    // ── Setup controls ─────────────────────────────────────────────────────────
    const driftControl = createNumberControl(model.driftMmPerSProperty, model.driftMmPerSProperty.range, {
      titleProperty: strings.driftSpeedStringProperty,
      valuePatternProperty: units.millimetresPerSecondPatternStringProperty,
      accessibleHelpText: a11y.driftSpeedHelpStringProperty,
      decimalPlaces: 2,
      delta: 0.01,
      hasWideValue: true,
    });
    const testSpeedSlider = createLabeledSlider(model.logSpeedProperty, model.logSpeedProperty.range, {
      titleProperty: strings.testSpeedStringProperty,
      valueProperty: new DerivedProperty(
        [model.testSpeedProperty, units.metresPerSecondPatternStringProperty],
        (speed, pattern) => StringUtils.fillIn(pattern, { value: formatScientific(speed, 2) }),
      ),
      accessibleHelpText: a11y.testSpeedHelpStringProperty,
      fineStep: 0.1,
      keyboardStep: 1,
      pageStep: 3,
      ticks: [
        { value: -4, labelProperty: strings.driftLandmarkStringProperty },
        { value: 2.5, labelProperty: strings.soundLandmarkStringProperty },
        { value: 7, labelProperty: strings.beamLandmarkStringProperty },
      ],
    });
    const distanceControl = createNumberControl(model.distanceMmProperty, model.distanceMmProperty.range, {
      titleProperty: common.distanceStringProperty,
      valuePatternProperty: units.millimetresPatternStringProperty,
      accessibleHelpText: a11y.distanceHelpStringProperty,
      decimalPlaces: 0,
      delta: 1,
    });
    const chargeRadio = createRadioButtonGroup(
      model.chargeSignProperty,
      [
        { value: 1 as const, labelProperty: common.positronStringProperty },
        { value: -1 as const, labelProperty: common.electronStringProperty },
      ],
      {
        accessibleName: common.testChargeStringProperty,
        accessibleHelpText: a11yCommon.testChargeHelpStringProperty,
        orientation: "horizontal",
      },
    );
    const exaggerationSlider = createLabeledSlider(
      model.exaggerationExponentProperty,
      model.exaggerationExponentProperty.range,
      {
        titleProperty: strings.exaggerationStringProperty,
        valueProperty: new DerivedProperty(
          [model.exaggerationExponentProperty, strings.exaggerationPatternStringProperty],
          (exponent, pattern) => StringUtils.fillIn(pattern, { factor: formatPowerOfTen(exponent) }),
        ),
        accessibleHelpText: a11y.exaggerationHelpStringProperty,
        fineStep: 1,
        keyboardStep: 1,
        pageStep: 5,
      },
    );
    const controlPanel = createColumnPanel([
      driftControl,
      testSpeedSlider,
      distanceControl,
      createSectionHeader(common.testChargeStringProperty),
      chargeRadio,
      exaggerationSlider,
    ]);
    controlPanel.right = bounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = bounds.minY + VIEW.TOP;

    const readoutPanel = createRealWireReadoutPanel(model);
    readoutPanel.right = controlPanel.right;
    readoutPanel.top = controlPanel.bottom + CONTROLS.PANEL_GAP;

    const resetAllButton = new ResetAllButton({
      ...FLAT_RESET_ALL_BUTTON_OPTIONS,
      accessibleHelpText: a11yCommon.resetAllHelpStringProperty,
      accessibleContextResponse: a11yCommon.resetAllResponseStringProperty,
      listener: () => {
        this.interruptSubtreeInput();
        model.reset();
      },
      right: bounds.maxX - SCREEN_VIEW_MARGIN,
      bottom: bounds.maxY - VIEW.TOP,
    });

    this.children = [
      wireNode,
      frameSlider,
      equation,
      controlPanel,
      readoutPanel,
      resetAllButton,
      new Node({
        pdomOrder: [
          frameSlider,
          wireNode,
          equation,
          readoutPanel,
          driftControl,
          testSpeedSlider,
          distanceControl,
          chargeRadio,
          exaggerationSlider,
          resetAllButton,
        ],
      }),
    ];
  }
}
