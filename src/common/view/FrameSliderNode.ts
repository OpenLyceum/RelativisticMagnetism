/**
 * FrameSliderNode.ts
 *
 * The control the sim is built around: a wide slider from the lab frame to the
 * test charge's frame, with the observer's speed above it. When the student lets
 * go, a screen reader hears what the new observer measures.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Dimension2, Range, roundSymmetric } from "scenerystack/dot";
import { HBox, RichText, VBox } from "scenerystack/scenery";
import { HSlider } from "scenerystack/sun";
import { StringManager } from "../../i18n/StringManager.js";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { FONTS, FRAME_SLIDER } from "../../RelativisticMagnetismConstants.js";
import type { FrameModel } from "../model/FrameModel.js";
import { ReadoutText } from "./ReadoutText.js";

/** Rounds to a whole number of the finest steps, so both ends are reached exactly. */
const toWholeStep = (value: number): number =>
  Math.min(1, Math.max(0, roundSymmetric(value / FRAME_SLIDER.SHIFT_STEP) * FRAME_SLIDER.SHIFT_STEP));

export class FrameSliderNode extends VBox {
  /**
   * @param config.speedTextProperty - the full "Observer's speed w = …" line
   * @param config.descriptionProperty - what this observer measures, spoken after each move
   * @param config.enabledProperty - omit if the observer can always move
   */
  public constructor(
    frame: FrameModel,
    config: {
      speedTextProperty: TReadOnlyProperty<string>;
      descriptionProperty: TReadOnlyProperty<string>;
      chargeFrameLabelProperty: TReadOnlyProperty<string>;
      accessibleHelpText: TReadOnlyProperty<string>;
      enabledProperty?: TReadOnlyProperty<boolean>;
    },
  ) {
    const { speedTextProperty, descriptionProperty } = config;
    const strings = StringManager.getInstance().getCommonStrings();
    const a11y = StringManager.getInstance().getA11yStrings().common;

    const endLabel = (labelProperty: TReadOnlyProperty<string>): RichText =>
      new RichText(labelProperty, {
        font: FONTS.READOUT_VALUE,
        fill: RelativisticMagnetismColors.textColorProperty,
        lineWrap: FRAME_SLIDER.LABEL_WRAP_WIDTH,
        align: "center",
      });

    const slider = new HSlider(frame.fractionProperty, new Range(0, 1), {
      trackSize: new Dimension2(FRAME_SLIDER.TRACK_WIDTH, FRAME_SLIDER.TRACK_HEIGHT),
      thumbSize: new Dimension2(FRAME_SLIDER.THUMB_WIDTH, FRAME_SLIDER.THUMB_HEIGHT),
      thumbFill: RelativisticMagnetismColors.accentColorProperty,
      constrainValue: toWholeStep,
      // constrainValue is skipped for shift + arrow, where rounding error would otherwise build
      // up and the slider could stop a hair short of either frame.
      pdomMapValue: toWholeStep,
      keyboardStep: FRAME_SLIDER.STEP,
      shiftKeyboardStep: FRAME_SLIDER.SHIFT_STEP,
      pageKeyboardStep: FRAME_SLIDER.PAGE_STEP,
      accessibleName: a11y.frameSliderStringProperty,
      accessibleHelpText: config.accessibleHelpText,
      ...(config.enabledProperty ? { enabledProperty: config.enabledProperty } : {}),
      pdomCreateAriaValueText: () => speedTextProperty.value,
      pdomDependencies: [speedTextProperty],
      pdomCreateContextResponseAlert: () => descriptionProperty.value,
    });

    super({
      // Lives as long as its screen.
      isDisposable: false,
      spacing: FRAME_SLIDER.VALUE_SPACING,
      children: [
        new ReadoutText(speedTextProperty, {
          font: FONTS.FRAME_LABEL,
          fill: RelativisticMagnetismColors.accentColorProperty,
          maxWidth: FRAME_SLIDER.TRACK_WIDTH,
        }),
        new HBox({
          spacing: FRAME_SLIDER.LABEL_SPACING,
          children: [endLabel(strings.labFrameStringProperty), slider, endLabel(config.chargeFrameLabelProperty)],
        }),
      ],
    });
  }
}
