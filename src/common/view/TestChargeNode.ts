/**
 * TestChargeNode.ts
 *
 * The test charge, centred on its own origin: a disc coloured and marked by sign.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Shape } from "scenerystack/kite";
import { Circle, Node, Path } from "scenerystack/scenery";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { CHARGE_ROW, TEST_CHARGE } from "../../RelativisticMagnetismConstants.js";
import { addSign, type RowSign } from "./ChargeRowNode.js";

export class TestChargeNode extends Node {
  public constructor(signProperty: TReadOnlyProperty<RowSign>) {
    super({ isDisposable: false });
    const disc = new Circle(TEST_CHARGE.RADIUS, { stroke: RelativisticMagnetismColors.textColorProperty });
    const mark = new Path(null, {
      stroke: RelativisticMagnetismColors.chargeSignColorProperty,
      lineWidth: 1.5 * CHARGE_ROW.SIGN_LINE_WIDTH,
    });
    signProperty.link((sign) => {
      disc.fill =
        sign > 0
          ? RelativisticMagnetismColors.positiveChargeColorProperty
          : RelativisticMagnetismColors.negativeChargeColorProperty;
      const shape = new Shape();
      addSign(shape, sign, 0, 0, TEST_CHARGE.RADIUS / 2);
      mark.shape = shape;
    });
    this.children = [disc, mark];
  }
}
