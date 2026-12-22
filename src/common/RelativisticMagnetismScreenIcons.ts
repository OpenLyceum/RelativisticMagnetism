/**
 * RelativisticMagnetismScreenIcons.ts
 *
 * Home-screen and navigation-bar icons:
 *
 *   Two Frames  the charge's frame: unequal rows of charge and an electric force
 *   Real Wire   a copper wire whose rows look perfectly matched, and the force anyway
 */

import { Shape } from "scenerystack/kite";
import { Circle, Node, Path, Rectangle, type TPaint } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import { ScreenIcon } from "scenerystack/sim";
import RelativisticMagnetismColors from "../RelativisticMagnetismColors.js";
import { SCREEN_ICONS as ICON } from "../RelativisticMagnetismConstants.js";

const W = 548;
const H = 373;

const row = (sign: 1 | -1, spacing: number, y: number): Node => {
  const circles = new Shape();
  const signs = new Shape();
  const reach = Math.ceil(W / 2 / spacing);
  for (let n = -reach; n <= reach; n++) {
    const x = W / 2 + n * spacing;
    circles.moveTo(x + ICON.CHARGE_RADIUS, y).circle(x, y, ICON.CHARGE_RADIUS);
    signs.moveTo(x - ICON.SIGN_HALF_LENGTH, y).lineTo(x + ICON.SIGN_HALF_LENGTH, y);
    if (sign > 0) {
      signs.moveTo(x, y - ICON.SIGN_HALF_LENGTH).lineTo(x, y + ICON.SIGN_HALF_LENGTH);
    }
  }
  return new Node({
    children: [
      new Path(circles, {
        fill:
          sign > 0
            ? RelativisticMagnetismColors.positiveChargeColorProperty
            : RelativisticMagnetismColors.negativeChargeColorProperty,
      }),
      new Path(signs, {
        stroke: RelativisticMagnetismColors.chargeSignColorProperty,
        lineWidth: ICON.SIGN_LINE_WIDTH,
      }),
    ],
  });
};

const createIcon = (positiveSpacing: number, negativeSpacing: number, forceColor: TPaint): ScreenIcon =>
  new ScreenIcon(
    new Node({
      clipArea: Shape.rectangle(0, 0, W, H),
      children: [
        new Rectangle(0, 0, W, H, { fill: RelativisticMagnetismColors.backgroundColorProperty }),
        new Rectangle(0, ICON.WIRE_Y - ICON.WIRE_HALF_THICKNESS, W, 2 * ICON.WIRE_HALF_THICKNESS, {
          fill: RelativisticMagnetismColors.wireColorProperty,
        }),
        row(1, positiveSpacing, ICON.WIRE_Y - ICON.ROW_OFFSET),
        row(-1, negativeSpacing, ICON.WIRE_Y + ICON.ROW_OFFSET),
        new ArrowNode(ICON.TEST_CHARGE_X, ICON.TEST_CHARGE_Y, ICON.TEST_CHARGE_X, ICON.ARROW_BOTTOM, {
          headWidth: ICON.ARROW_HEAD_WIDTH,
          headHeight: ICON.ARROW_HEAD_HEIGHT,
          tailWidth: ICON.ARROW_TAIL_WIDTH,
          fill: forceColor,
          stroke: null,
        }),
        new Circle(ICON.TEST_CHARGE_RADIUS, {
          centerX: ICON.TEST_CHARGE_X,
          centerY: ICON.TEST_CHARGE_Y,
          fill: RelativisticMagnetismColors.positiveChargeColorProperty,
        }),
      ],
    }),
    {
      maxIconWidthProportion: 1,
      maxIconHeightProportion: 1,
      fill: RelativisticMagnetismColors.backgroundColorProperty,
    },
  );

export const createTwoFramesIcon = (): ScreenIcon =>
  createIcon(ICON.WIDE_SPACING, ICON.NARROW_SPACING, RelativisticMagnetismColors.electricForceColorProperty);

export const createRealWireIcon = (): ScreenIcon =>
  createIcon(ICON.EVEN_SPACING, ICON.EVEN_SPACING, RelativisticMagnetismColors.totalForceColorProperty);
