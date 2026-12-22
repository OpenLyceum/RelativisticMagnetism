/**
 * PredictionPanel.ts
 *
 * "What pulls it toward the wire?" Takes the place of the graph and run controls
 * while open. The answer can be changed: each choice gets its own response.
 */

import { DerivedProperty } from "scenerystack/axon";
import { Node, RichText, VBox } from "scenerystack/scenery";
import type { AquaRadioButtonGroup } from "scenerystack/sun";
import { RelativisticMagnetismPanel } from "../../common/RelativisticMagnetismPanel.js";
import { createPushButton, createRadioButtonGroup } from "../../common/view/controlHelpers.js";
import { StringManager } from "../../i18n/StringManager.js";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { CONTROLS, FONTS, TWO_FRAMES_VIEW as VIEW } from "../../RelativisticMagnetismConstants.js";
import type { PredictionChoice, TwoFramesModel } from "../model/TwoFramesModel.js";

export class PredictionPanel extends RelativisticMagnetismPanel {
  private readonly choices: AquaRadioButtonGroup<PredictionChoice | null>;

  /** @param width - overall width of the panel (px) */
  public constructor(model: TwoFramesModel, width: number) {
    const strings = StringManager.getInstance().getPredictionStrings();
    const a11y = StringManager.getInstance().getTwoFramesA11yStrings().controls;
    const contentWidth = width - 2 * CONTROLS.PANEL_X_MARGIN;

    const questionProperty = new DerivedProperty(
      [model.chargeSignProperty, strings.attractQuestionStringProperty, strings.repelQuestionStringProperty],
      (sign, attract, repel) => (sign > 0 ? attract : repel),
    );
    const feedbackProperty = new DerivedProperty(
      [
        model.predictionChoiceProperty,
        strings.nothingFeedbackStringProperty,
        strings.netChargeFeedbackStringProperty,
        strings.magneticFeedbackStringProperty,
      ],
      (choice, nothing, netCharge, magnetic) => (choice === null ? "" : { nothing, netCharge, magnetic }[choice]),
    );

    const question = new RichText(questionProperty, {
      font: FONTS.SECTION_HEADER,
      fill: RelativisticMagnetismColors.textColorProperty,
      lineWrap: contentWidth,
      accessibleParagraph: questionProperty,
    });
    const choices = createRadioButtonGroup<PredictionChoice | null>(
      model.predictionChoiceProperty,
      [
        { value: "nothing", labelProperty: strings.nothingStringProperty },
        { value: "netCharge", labelProperty: strings.netChargeStringProperty },
        { value: "magnetic", labelProperty: strings.magneticStringProperty },
      ],
      {
        accessibleName: a11y.predictionChoicesStringProperty,
        accessibleHelpText: questionProperty,
        width: contentWidth,
      },
    );
    const feedback = new RichText(feedbackProperty, {
      font: FONTS.READOUT_VALUE,
      fill: RelativisticMagnetismColors.textColorProperty,
      lineWrap: contentWidth - VIEW.RUN_COLUMN_SPACING * 10,
    });
    const closeButton = createPushButton(strings.closeStringProperty, {
      accessibleHelpText: a11y.closeHelpStringProperty,
      listener: () => model.closePrediction(),
    });

    model.predictionChoiceProperty.lazyLink((choice) => {
      feedback.fill =
        choice === "netCharge"
          ? RelativisticMagnetismColors.correctColorProperty
          : RelativisticMagnetismColors.textColorProperty;
      if (choice !== null) {
        choices.addAccessibleContextResponse(feedbackProperty.value);
      }
    });

    const content = new Node({
      children: [
        new VBox({ align: "left", spacing: VIEW.PREDICTION_SPACING, children: [question, choices, feedback] }),
        closeButton,
      ],
    });
    closeButton.boundsProperty.link(() => {
      closeButton.right = contentWidth;
      closeButton.bottom = VIEW.PREDICTION_HEIGHT - 2 * CONTROLS.PANEL_Y_MARGIN;
    });

    super(content, {
      isDisposable: false,
      align: "left",
      xMargin: CONTROLS.PANEL_X_MARGIN,
      yMargin: CONTROLS.PANEL_Y_MARGIN,
      minWidth: width,
      minHeight: VIEW.PREDICTION_HEIGHT,
      visibleProperty: model.predictionOpenProperty,
    });
    this.choices = choices;
  }

  /** Opening the panel hides the button that had keyboard focus, so move focus into the question. */
  public focusChoices(): void {
    this.choices.getButton("nothing").focus();
  }
}
