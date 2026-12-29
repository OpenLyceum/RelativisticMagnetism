/**
 * TwoFramesScreenView.ts
 *
 * Layout for the Two Frames screen:
 *
 *   top     the wire, the test charge and its forces, in the observer's frame
 *   middle  the frame slider
 *   bottom  distance graph and run controls, or the prediction prompt
 *   right   setup controls, readouts, Reset All
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { StringUtils } from "scenerystack/phetcommon";
import { HBox, Node, VBox } from "scenerystack/scenery";
import { ResetAllButton, RestartButton, TimeControlNode } from "scenerystack/scenery-phet";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import {
  FLAT_PANEL_PUSH_BUTTON_OPTIONS,
  FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
  FLAT_RESET_ALL_BUTTON_OPTIONS,
} from "../../common/RelativisticMagnetismButtonOptions.js";
import {
  createCheckbox,
  createColumnPanel,
  createNumberControl,
  createPushButton,
  createRadioButtonGroup,
  createSectionHeader,
} from "../../common/view/controlHelpers.js";
import { FrameSliderNode } from "../../common/view/FrameSliderNode.js";
import { formatFixed } from "../../common/view/format.js";
import { StringManager } from "../../i18n/StringManager.js";
import {
  CONTROLS,
  PHYSICS,
  RUN,
  SCREEN_VIEW_MARGIN,
  TWO_FRAMES_VIEW as VIEW,
} from "../../RelativisticMagnetismConstants.js";
import type { TwoFramesModel } from "../model/TwoFramesModel.js";
import { eventAt } from "../model/trajectory.js";
import { DistanceGraphNode } from "./DistanceGraphNode.js";
import { PredictionPanel } from "./PredictionPanel.js";
import {
  createObserverSpeedProperty,
  createOwnSpacingProperty,
  createTwoFramesDescriptionProperty,
  createTwoFramesReadoutPanel,
} from "./TwoFramesReadouts.js";
import { TwoFramesScreenSummaryContent } from "./TwoFramesScreenSummaryContent.js";
import { WireViewNode } from "./WireViewNode.js";

export type TwoFramesScreenViewOptions = ScreenViewOptions;

const PLAY_AREA_WIDTH = (VIEW.X_MAX - VIEW.X_MIN) * VIEW.PX_PER_M;

export class TwoFramesScreenView extends ScreenView {
  public constructor(
    model: TwoFramesModel,
    fieldDirectionVisibleProperty: TReadOnlyProperty<boolean>,
    providedOptions?: TwoFramesScreenViewOptions,
  ) {
    const options = optionize<TwoFramesScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new TwoFramesScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const bounds = this.layoutBounds;
    const sm = StringManager.getInstance();
    const common = sm.getCommonStrings();
    const strings = sm.getTwoFramesStrings();
    const units = sm.getUnitStrings();
    const a11yCommon = sm.getA11yStrings().common;
    const a11y = sm.getTwoFramesA11yStrings().controls;
    const responses = sm.getTwoFramesA11yStrings().responses;
    const left = bounds.minX + SCREEN_VIEW_MARGIN;

    // ── Play area and frame slider ─────────────────────────────────────────────
    const wireView = new WireViewNode(model, fieldDirectionVisibleProperty);
    wireView.x = left;
    wireView.y = bounds.minY + VIEW.TOP;

    const frameDescriptionProperty = createTwoFramesDescriptionProperty(model);
    const frameSlider = new FrameSliderNode(model.frame, {
      speedTextProperty: new PatternStringProperty(common.observerSpeedPatternStringProperty, {
        speed: createObserverSpeedProperty(model),
      }),
      descriptionProperty: frameDescriptionProperty,
      chargeFrameLabelProperty: strings.chargeFrameStringProperty,
      accessibleHelpText: a11y.frameSliderHelpStringProperty,
      enabledProperty: model.canMoveObserverProperty,
    });
    frameSlider.boundsProperty.link(() => {
      frameSlider.centerX = left + PLAY_AREA_WIDTH / 2;
      frameSlider.top = bounds.minY + VIEW.TOP + VIEW.HEIGHT + VIEW.ROW_LABELS_SPACING + VIEW.SLIDER_TOP_GAP;
    });

    // ── Graph and run controls ─────────────────────────────────────────────────
    const graph = new DistanceGraphNode(model);
    graph.x = left + VIEW.GRAPH_LEFT_INSET;
    graph.y = bounds.minY + VIEW.BOTTOM_STRIP_TOP;

    const timeControl = new TimeControlNode(model.timer.isPlayingProperty, {
      playPauseStepButtonOptions: {
        ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
        stepForwardButtonOptions: {
          ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS.stepForwardButtonOptions,
          enabledProperty: new DerivedProperty(
            [model.timer.isPlayingProperty, model.runFractionProperty],
            (isPlaying, fraction) => !isPlaying && fraction < 1,
          ),
          listener: () => model.stepRun(RUN.STEP_SECONDS),
        },
      },
    });
    const restartButton = new RestartButton({
      ...FLAT_PANEL_PUSH_BUTTON_OPTIONS,
      listener: () => model.returnToRelease(),
      accessibleName: a11y.restartStringProperty,
      accessibleHelpText: a11y.restartHelpStringProperty,
      accessibleContextResponse: responses.restartedStringProperty,
    });
    const graphClockRadio = createRadioButtonGroup(
      model.graphClockProperty,
      [
        { value: "charge" as const, labelProperty: strings.chargeClockStringProperty },
        { value: "observer" as const, labelProperty: strings.observerClockStringProperty },
      ],
      {
        accessibleName: strings.graphClockHeadingStringProperty,
        accessibleHelpText: a11y.graphClockHelpStringProperty,
      },
    );
    const predictButton = createPushButton(strings.predictStringProperty, {
      accessibleHelpText: a11y.predictHelpStringProperty,
      enabledProperty: model.hasForceProperty,
      listener: () => {
        model.openPrediction();
        predictionPanel.focusChoices();
      },
    });
    const runColumn = new VBox({
      align: "left",
      spacing: VIEW.RUN_COLUMN_SPACING,
      children: [
        createSectionHeader(strings.releaseHeadingStringProperty),
        new HBox({ spacing: VIEW.TIME_ROW_SPACING, children: [restartButton, timeControl, predictButton] }),
        createSectionHeader(strings.graphClockHeadingStringProperty),
        graphClockRadio,
      ],
      left: left + PLAY_AREA_WIDTH - VIEW.RUN_COLUMN_WIDTH,
      top: graph.y,
    });
    const runArea = new Node({
      children: [graph, runColumn],
      visibleProperty: DerivedProperty.not(model.predictionOpenProperty),
    });

    const predictionPanel = new PredictionPanel(model, PLAY_AREA_WIDTH, () => {
      // Closing hides the button that had focus. Go back to where the prompt was opened, and say
      // what was hidden.
      predictButton.focus();
      predictButton.addAccessibleContextResponse(frameDescriptionProperty.value);
    });
    predictionPanel.left = left;
    predictionPanel.top = graph.y;

    // ── Setup controls ─────────────────────────────────────────────────────────
    const rowSpeedControl = createNumberControl(model.rowBetaProperty, model.rowBetaProperty.range, {
      titleProperty: strings.rowSpeedStringProperty,
      valuePatternProperty: units.speedOfLightPatternStringProperty,
      accessibleHelpText: a11y.rowSpeedHelpStringProperty,
      decimalPlaces: 2,
      delta: 0.01,
    });
    const testSpeedControl = createNumberControl(model.testBetaProperty, model.testBetaProperty.range, {
      titleProperty: strings.testSpeedStringProperty,
      valuePatternProperty: units.speedOfLightPatternStringProperty,
      accessibleHelpText: a11y.testSpeedHelpStringProperty,
      decimalPlaces: 2,
      delta: 0.01,
    });
    const distanceControl = createNumberControl(model.distanceCmProperty, model.distanceCmProperty.range, {
      titleProperty: common.distanceStringProperty,
      valuePatternProperty: units.centimetresPatternStringProperty,
      accessibleHelpText: a11y.distanceHelpStringProperty,
      decimalPlaces: 1,
      delta: 0.1,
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
    const ownSpacingCheckbox = createCheckbox(model.showOwnSpacingProperty, strings.showOwnSpacingStringProperty, {
      accessibleHelpText: a11y.showOwnSpacingHelpStringProperty,
      checkedResponse: new PatternStringProperty(responses.ownSpacingShownPatternStringProperty, {
        spacing: createOwnSpacingProperty(model),
      }),
      uncheckedResponse: responses.ownSpacingHiddenStringProperty,
    });
    const controlPanel = createColumnPanel([
      rowSpeedControl,
      testSpeedControl,
      distanceControl,
      createSectionHeader(common.testChargeStringProperty),
      chargeRadio,
      ownSpacingCheckbox,
    ]);
    controlPanel.right = bounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = bounds.minY + VIEW.TOP;

    const readoutPanel = createTwoFramesReadoutPanel(model);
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

    // ── Announce the end of a run ──────────────────────────────────────────────
    // Listens to the run rather than to the play button, so that stepping to the end counts too.
    model.runFractionProperty.lazyLink((fraction) => {
      if (fraction >= 1) {
        // Neither the distance nor the charge's own time depends on the observer.
        const event = eventAt(model.trajectoryProperty.value, fraction, 0);
        timeControl.addAccessibleContextResponse(
          StringUtils.fillIn(responses.runFinishedPatternStringProperty.value, {
            distance: StringUtils.fillIn(units.centimetresPatternStringProperty.value, {
              value: formatFixed(100 * event.y, 2),
            }),
            time: StringUtils.fillIn(units.nanosecondsPatternStringProperty.value, {
              value: formatFixed((event.cTau / PHYSICS.C) * 1e9, 3),
            }),
          }),
        );
      }
    });

    this.children = [
      wireView,
      frameSlider,
      runArea,
      predictionPanel,
      controlPanel,
      readoutPanel,
      resetAllButton,
      new Node({
        pdomOrder: [
          predictionPanel,
          frameSlider,
          wireView,
          readoutPanel,
          timeControl,
          restartButton,
          predictButton,
          graphClockRadio,
          rowSpeedControl,
          testSpeedControl,
          distanceControl,
          chargeRadio,
          ownSpacingCheckbox,
          resetAllButton,
        ],
      }),
    ];
  }
}
