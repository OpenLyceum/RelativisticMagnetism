/**
 * ChargeRowNode.ts
 *
 * One row of identical charges at a given spacing. The whole row is two Paths, so
 * changing the spacing or position costs two shapes, not dozens of nodes.
 */

import { Shape } from "scenerystack/kite";
import { Node, Path } from "scenerystack/scenery";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { CHARGE_ROW } from "../../RelativisticMagnetismConstants.js";

export type RowSign = 1 | -1;

/** Appends the stroke of a + or − centred at (x, y). */
export const addSign = (shape: Shape, sign: RowSign, x: number, y: number, halfLength: number): void => {
  shape.moveTo(x - halfLength, y).lineTo(x + halfLength, y);
  if (sign > 0) {
    shape.moveTo(x, y - halfLength).lineTo(x, y + halfLength);
  }
};

export class ChargeRowNode extends Node {
  private readonly circles: Path;
  private readonly signs: Path;
  private readonly rowSign: RowSign;
  private readonly rowWidth: number;

  /** @param isOutline - draws hollow charges, for the own-frame comparison rows */
  public constructor(rowSign: RowSign, width: number, isOutline = false) {
    super({ isDisposable: false });
    this.rowSign = rowSign;
    this.rowWidth = width;
    const color =
      rowSign > 0
        ? RelativisticMagnetismColors.positiveChargeColorProperty
        : RelativisticMagnetismColors.negativeChargeColorProperty;
    this.circles = new Path(null, isOutline ? { stroke: color } : { fill: color });
    this.signs = new Path(null, {
      stroke: isOutline ? color : RelativisticMagnetismColors.chargeSignColorProperty,
      lineWidth: CHARGE_ROW.SIGN_LINE_WIDTH,
    });
    this.children = [this.circles, this.signs];
  }

  /**
   * @param spacing - distance between neighbours (px)
   * @param anchorX - position of any one charge (px); the rest follow from it
   */
  public setCharges(spacing: number, anchorX: number): void {
    const circles = new Shape();
    const signs = new Shape();
    const radius = CHARGE_ROW.RADIUS;
    const first = Math.ceil((-radius - anchorX) / spacing);
    const last = Math.floor((this.rowWidth + radius - anchorX) / spacing);
    for (let n = first; n <= last; n++) {
      const x = anchorX + n * spacing;
      circles.moveTo(x + radius, 0).circle(x, 0, radius);
      addSign(signs, this.rowSign, x, 0, CHARGE_ROW.SIGN_HALF_LENGTH);
    }
    this.circles.shape = circles;
    this.signs.shape = signs;
  }
}
