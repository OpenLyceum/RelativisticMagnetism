/**
 * ImbalanceEquationNode.ts
 *
 * fraction × mobile charge = net charge: why an imbalance too small to draw still
 * matters. Below it, the electrons' own-frame spacing, which answers "shouldn't
 * the moving electrons make the wire charged in the lab?"
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { HBox, type Node, Text, type TPaint, VBox } from "scenerystack/scenery";
import { RelativisticMagnetismPanel } from "../../common/RelativisticMagnetismPanel.js";
import { formatScientific } from "../../common/view/format.js";
import { ReadoutText } from "../../common/view/ReadoutText.js";
import { StringManager } from "../../i18n/StringManager.js";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { CONTROLS, FONTS, REAL_WIRE_VIEW as VIEW } from "../../RelativisticMagnetismConstants.js";
import { MOBILE_CHARGE_PER_METRE, ownSpacingExcess } from "../model/copper.js";
import type { RealWireModel } from "../model/RealWireModel.js";

export class ImbalanceEquationNode extends RelativisticMagnetismPanel {
  public constructor(model: RealWireModel, width: number) {
    const strings = StringManager.getInstance().getRealWireStrings();
    const a11y = StringManager.getInstance().getRealWireA11yStrings();
    const units = StringManager.getInstance().getUnitStrings();
    const contentWidth = width - 2 * CONTROLS.PANEL_X_MARGIN;

    const term = (labelProperty: TReadOnlyProperty<string>, valueProperty: TReadOnlyProperty<string>): Node =>
      new VBox({
        spacing: CONTROLS.READOUT_SPACING,
        children: [
          new ReadoutText(valueProperty, {
            font: FONTS.EQUATION_VALUE,
            fill: RelativisticMagnetismColors.accentColorProperty,
            maxWidth: VIEW.EQUATION_TERM_MAX_WIDTH,
          }),
          new Text(labelProperty, {
            font: FONTS.READOUT,
            fill: RelativisticMagnetismColors.secondaryTextColorProperty,
            maxWidth: VIEW.EQUATION_TERM_MAX_WIDTH,
          }),
        ],
      });
    const operator = (symbol: string, fill: TPaint = RelativisticMagnetismColors.textColorProperty): Node =>
      new Text(symbol, { font: FONTS.EQUATION_VALUE, fill });
    const fractionProperty = new DerivedProperty([model.wireStateProperty], (state) =>
      formatScientific(state.imbalance, 2),
    );
    const mobileProperty = new DerivedProperty([units.coulombsPerMetrePatternStringProperty], (pattern) =>
      StringUtils.fillIn(pattern, { value: formatScientific(MOBILE_CHARGE_PER_METRE, 3) }),
    );
    const netProperty = new DerivedProperty(
      [model.wireStateProperty, units.coulombsPerMetrePatternStringProperty],
      (state, pattern) => StringUtils.fillIn(pattern, { value: formatScientific(state.source.lambdaNet, 2) }),
    );
    const ownSpacingProperty = new PatternStringProperty(strings.ownSpacingPatternStringProperty, {
      fraction: new DerivedProperty([model.driftMmPerSProperty], (drift) =>
        formatScientific(ownSpacingExcess(drift / 1000), 2),
      ),
    });

    super(
      new VBox({
        align: "left",
        spacing: VIEW.EQUATION_ROW_SPACING,
        children: [
          new Text(strings.equationHeadingStringProperty, {
            font: FONTS.SECTION_HEADER,
            fill: RelativisticMagnetismColors.textColorProperty,
            maxWidth: contentWidth,
          }),
          new HBox({
            align: "top",
            accessibleParagraph: new PatternStringProperty(a11y.equationPatternStringProperty, {
              fraction: fractionProperty,
              mobile: mobileProperty,
              net: netProperty,
            }),
            spacing: VIEW.EQUATION_SPACING,
            children: [
              term(strings.fractionTermStringProperty, fractionProperty),
              operator("×"),
              term(strings.mobileTermStringProperty, mobileProperty),
              operator("="),
              term(strings.netTermStringProperty, netProperty),
            ],
          }),
          new ReadoutText(ownSpacingProperty, {
            accessibleParagraph: ownSpacingProperty,
            font: FONTS.READOUT,
            fill: RelativisticMagnetismColors.textColorProperty,
            lineWrap: contentWidth,
          }),
        ],
      }),
      {
        isDisposable: false,
        accessibleHeading: strings.equationHeadingStringProperty,
        align: "left",
        xMargin: CONTROLS.PANEL_X_MARGIN,
        yMargin: CONTROLS.PANEL_Y_MARGIN,
        minWidth: width,
      },
    );
  }
}
