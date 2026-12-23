/**
 * controlHelpers.ts
 *
 * Factories for the controls and readouts that recur on both screens. Adapted
 * from the RelativisticDynamics sim's helpers of the same name.
 */

import { PatternStringProperty, type PhetioProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { Dimension2, type Range, roundToInterval } from "scenerystack/dot";
import { HBox, Node, RichText, Text, type TPaint, VBox } from "scenerystack/scenery";
import { type LayoutFunction, NumberControl } from "scenerystack/scenery-phet";
import { AquaRadioButtonGroup, Checkbox, HSlider, RectangularPushButton } from "scenerystack/sun";
import { StringManager } from "../../i18n/StringManager.js";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { CONTROL_WIDTH, CONTROLS, FONTS } from "../../RelativisticMagnetismConstants.js";
import {
  FLAT_PANEL_PUSH_BUTTON_OPTIONS,
  FLAT_RECTANGULAR_BUTTON_OPTIONS,
  LIGHT_SURFACE_TEXT_FILL,
} from "../RelativisticMagnetismButtonOptions.js";
import { RELATIVISTIC_MAGNETISM_CHECKBOX_OPTIONS } from "../RelativisticMagnetismControlOptions.js";
import { RelativisticMagnetismPanel } from "../RelativisticMagnetismPanel.js";
import { ReadoutText } from "./ReadoutText.js";

type StringSource = TReadOnlyProperty<string>;

const THUMB_SIZE = new Dimension2(CONTROLS.THUMB_WIDTH, CONTROLS.THUMB_HEIGHT);

/**
 * Sliders skip constrainValue for shift + arrow, so rounding error builds up over repeated steps
 * and a value can stop a hair short of 0. Used as pdomMapValue, this keeps every step on the grid.
 */
const toWholeSteps =
  (step: number) =>
  (value: number): number =>
    roundToInterval(value, step);

/** Title at the left edge, < value > at the right edge, slider centred below. */
const layOutNumberControl: LayoutFunction = (title, numberDisplay, slider, decrementButton, incrementButton) =>
  new VBox({
    spacing: CONTROLS.NUMBER_CONTROL_Y_SPACING,
    children: [
      new HBox({
        layoutOptions: { stretch: true, minContentWidth: CONTROL_WIDTH },
        justify: "spaceBetween",
        children: [
          title,
          new HBox({
            spacing: CONTROLS.NUMBER_CONTROL_BUTTON_SPACING,
            children: [decrementButton, numberDisplay, incrementButton].filter((node) => node !== null),
          }),
        ],
      }),
      slider,
    ],
  });

/** A themed NumberControl: title and value on one row, slider below. */
export const createNumberControl = (
  property: PhetioProperty<number>,
  range: Range,
  config: {
    titleProperty: StringSource;
    valuePatternProperty: StringSource;
    accessibleHelpText: StringSource;
    decimalPlaces: number;
    delta: number;
    /** Set when the value and its unit are long. */
    hasWideValue?: boolean;
  },
): NumberControl =>
  new NumberControl(config.titleProperty, property, range, {
    layoutFunction: layOutNumberControl,
    delta: config.delta,
    titleNodeOptions: {
      font: FONTS.READOUT,
      fill: RelativisticMagnetismColors.textColorProperty,
      maxWidth:
        CONTROL_WIDTH -
        (config.hasWideValue ? CONTROLS.WIDE_VALUE_TITLE_WIDTH_RESERVE : CONTROLS.NUMBER_CONTROL_TITLE_WIDTH_RESERVE),
    },
    numberDisplayOptions: {
      valuePattern: config.valuePatternProperty,
      decimalPlaces: config.decimalPlaces,
      textOptions: { font: FONTS.READOUT_VALUE, fill: LIGHT_SURFACE_TEXT_FILL },
      backgroundFill: RelativisticMagnetismColors.controlSurfaceColorProperty,
      backgroundStroke: RelativisticMagnetismColors.panelBorderColorProperty,
    },
    arrowButtonOptions: { ...FLAT_RECTANGULAR_BUTTON_OPTIONS, scale: CONTROLS.NUMBER_CONTROL_BUTTON_SCALE },
    sliderOptions: {
      trackSize: new Dimension2(CONTROLS.SLIDER_TRACK_WIDTH, CONTROLS.TRACK_HEIGHT),
      thumbSize: THUMB_SIZE,
      thumbFill: RelativisticMagnetismColors.accentColorProperty,
      pdomMapValue: toWholeSteps(config.delta),
    },
    accessibleName: config.titleProperty,
    accessibleHelpText: config.accessibleHelpText,
  });

/**
 * A slider whose value is written above it, for quantities a NumberControl cannot
 * show: logarithmic ones, and powers of ten.
 */
export const createLabeledSlider = (
  property: PhetioProperty<number>,
  range: Range,
  config: {
    titleProperty: StringSource;
    valueProperty: TReadOnlyProperty<string>;
    accessibleHelpText: StringSource;
    /** Smallest change by pointer or shift + arrow. */
    fineStep: number;
    keyboardStep: number;
    pageStep: number;
    ticks?: readonly { value: number; labelProperty: StringSource }[];
  },
): Node => {
  const slider = new HSlider(property, range, {
    trackSize: new Dimension2(CONTROLS.SLIDER_TRACK_WIDTH, CONTROLS.TRACK_HEIGHT),
    thumbSize: THUMB_SIZE,
    thumbFill: RelativisticMagnetismColors.accentColorProperty,
    majorTickLength: CONTROLS.THUMB_HEIGHT / 2 + 2,
    majorTickStroke: RelativisticMagnetismColors.chartAxisColorProperty,
    constrainValue: (value) => range.constrainValue(roundToInterval(value, config.fineStep)),
    pdomMapValue: toWholeSteps(config.fineStep),
    keyboardStep: config.keyboardStep,
    shiftKeyboardStep: config.fineStep,
    pageKeyboardStep: config.pageStep,
    accessibleName: config.titleProperty,
    accessibleHelpText: config.accessibleHelpText,
    pdomCreateAriaValueText: () => config.valueProperty.value,
    pdomDependencies: [config.valueProperty],
  });
  for (const tick of config.ticks ?? []) {
    slider.addMajorTick(
      tick.value,
      new Text(tick.labelProperty, {
        font: FONTS.TICK_LABEL,
        fill: RelativisticMagnetismColors.secondaryTextColorProperty,
        maxWidth: CONTROLS.SLIDER_TRACK_WIDTH / 3,
      }),
    );
  }
  return new VBox({
    spacing: CONTROLS.LABELED_SLIDER_Y_SPACING,
    children: [createReadoutRow(config.titleProperty, config.valueProperty), slider],
  });
};

/** A themed checkbox with its label. */
export const createCheckbox = (
  property: PhetioProperty<boolean>,
  labelProperty: StringSource,
  config: { accessibleHelpText: StringSource; checkedResponse: StringSource; uncheckedResponse: StringSource },
): Checkbox =>
  new Checkbox(
    property,
    new Text(labelProperty, {
      font: FONTS.READOUT,
      fill: RelativisticMagnetismColors.textColorProperty,
      maxWidth: CONTROL_WIDTH - CONTROLS.CHECKBOX_LABEL_WIDTH_RESERVE,
    }),
    {
      ...RELATIVISTIC_MAGNETISM_CHECKBOX_OPTIONS,
      accessibleName: labelProperty,
      accessibleHelpText: config.accessibleHelpText,
      accessibleContextResponseChecked: config.checkedResponse,
      accessibleContextResponseUnchecked: config.uncheckedResponse,
    },
  );

/** A themed flat push button carrying a text label. */
export const createPushButton = (
  labelProperty: StringSource,
  config: {
    accessibleHelpText: StringSource;
    listener: () => void;
    enabledProperty?: TReadOnlyProperty<boolean>;
  },
): RectangularPushButton =>
  new RectangularPushButton({
    ...FLAT_PANEL_PUSH_BUTTON_OPTIONS,
    content: new Text(labelProperty, {
      font: FONTS.READOUT_VALUE,
      fill: LIGHT_SURFACE_TEXT_FILL,
      maxWidth: CONTROL_WIDTH - CONTROLS.PUSH_BUTTON_LABEL_WIDTH_RESERVE,
    }),
    ...(config.enabledProperty ? { enabledProperty: config.enabledProperty } : {}),
    listener: config.listener,
    accessibleName: labelProperty,
    accessibleHelpText: config.accessibleHelpText,
  });

/** A themed group of radio buttons. */
export const createRadioButtonGroup = <T>(
  property: PhetioProperty<T>,
  items: readonly { value: T; labelProperty: StringSource }[],
  config: {
    accessibleName: StringSource;
    accessibleHelpText: StringSource;
    orientation?: "vertical" | "horizontal";
    /** Width available to the whole group. */
    width?: number;
  },
): AquaRadioButtonGroup<T> => {
  const isHorizontal = config.orientation === "horizontal";
  const width = (config.width ?? CONTROL_WIDTH) / (isHorizontal ? items.length : 1);
  return new AquaRadioButtonGroup<T>(
    property,
    items.map((item) => ({
      value: item.value,
      createNode: () =>
        new Text(item.labelProperty, {
          font: FONTS.READOUT,
          fill: RelativisticMagnetismColors.textColorProperty,
          maxWidth: width - CONTROLS.RADIO_LABEL_WIDTH_RESERVE,
        }),
      options: { accessibleName: item.labelProperty },
    })),
    {
      orientation: config.orientation ?? "vertical",
      spacing: isHorizontal ? CONTROLS.RADIO_BUTTON_SPACING_HORIZONTAL : CONTROLS.RADIO_BUTTON_SPACING,
      align: isHorizontal ? "center" : "left",
      radioButtonOptions: {
        radius: CONTROLS.RADIO_BUTTON_RADIUS,
        selectedColor: RelativisticMagnetismColors.accentColorProperty,
        deselectedColor: RelativisticMagnetismColors.controlSurfaceColorProperty,
        stroke: RelativisticMagnetismColors.chartAxisColorProperty,
      },
      accessibleName: config.accessibleName,
      accessibleHelpText: config.accessibleHelpText,
    },
  );
};

/**
 * A "label ......... value" row. The value's right edge is pinned to the row
 * width, so a column of rows lines up whatever each value's length.
 */
const createReadoutRow = (
  labelProperty: StringSource,
  valueProperty: TReadOnlyProperty<string>,
  valueFill: TPaint = RelativisticMagnetismColors.textColorProperty,
): Node => {
  const label = new RichText(labelProperty, {
    font: FONTS.READOUT,
    fill: RelativisticMagnetismColors.textColorProperty,
    maxWidth: CONTROL_WIDTH * CONTROLS.LABEL_MAX_WIDTH_FACTOR,
  });
  const value = new ReadoutText(valueProperty, {
    font: FONTS.READOUT_VALUE,
    fill: valueFill,
    maxWidth: CONTROL_WIDTH * CONTROLS.VALUE_MAX_WIDTH_FACTOR,
  });
  const row = new Node({ children: [label, value] });
  const place = (): void => {
    label.left = 0;
    label.centerY = 0;
    value.right = CONTROL_WIDTH;
    value.centerY = 0;
  };
  label.boundsProperty.lazyLink(place);
  value.boundsProperty.lazyLink(place);
  place();
  return row;
};

/**
 * A readout row that a screen reader can also read, as "label: value".
 * @param spokenValueProperty - what to say when it differs from what is drawn
 */
export const createDescribedReadoutRow = (
  labelProperty: StringSource,
  valueProperty: StringSource,
  valueFill?: TPaint,
  spokenValueProperty: StringSource = valueProperty,
): Node => {
  const row = createReadoutRow(labelProperty, valueProperty, valueFill);
  row.accessibleParagraph = new PatternStringProperty(
    StringManager.getInstance().getA11yStrings().common.readoutPatternStringProperty,
    { label: labelProperty, value: spokenValueProperty },
  );
  return row;
};

/** A bold section heading inside a panel. */
export const createSectionHeader = (labelProperty: StringSource): Node =>
  new Text(labelProperty, {
    font: FONTS.SECTION_HEADER,
    fill: RelativisticMagnetismColors.textColorProperty,
    maxWidth: CONTROL_WIDTH,
  });

/** A right-column panel: a stack of controls or readouts at the shared width. */
export const createColumnPanel = (children: Node[], spacing: number = CONTROLS.PANEL_SPACING): Node =>
  new RelativisticMagnetismPanel(new VBox({ align: "left", spacing, children }), {
    xMargin: CONTROLS.PANEL_X_MARGIN,
    yMargin: CONTROLS.PANEL_Y_MARGIN,
    minWidth: CONTROL_WIDTH + 2 * CONTROLS.PANEL_X_MARGIN,
  });
