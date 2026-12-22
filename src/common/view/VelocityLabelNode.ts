/**
 * VelocityLabelNode.ts
 *
 * "Positive row: 0.50c →": a named velocity with an arrow for its direction only.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { HBox, type TPaint } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { FONTS, VELOCITY_ARROW } from "../../RelativisticMagnetismConstants.js";
import { ReadoutText } from "./ReadoutText.js";

export class VelocityLabelNode extends HBox {
  /**
   * @param directionProperty - only its sign is used; 0 hides the arrow
   */
  public constructor(
    textProperty: TReadOnlyProperty<string>,
    directionProperty: TReadOnlyProperty<number>,
    fill: TPaint,
    maxWidth: number,
  ) {
    const arrow = new ArrowNode(0, 0, VELOCITY_ARROW.ROW_LENGTH, 0, {
      headWidth: VELOCITY_ARROW.HEAD_WIDTH,
      headHeight: VELOCITY_ARROW.HEAD_HEIGHT,
      tailWidth: VELOCITY_ARROW.TAIL_WIDTH,
      fill: RelativisticMagnetismColors.velocityColorProperty,
      stroke: null,
    });
    directionProperty.link((direction) => {
      // Kept in the layout when hidden, so labels do not jump as a row comes to rest.
      arrow.opacity = direction === 0 ? 0 : 1;
      if (direction !== 0) {
        const tip = Math.sign(direction) * VELOCITY_ARROW.ROW_LENGTH;
        arrow.setTailAndTip(-tip / 2, 0, tip / 2, 0);
      }
    });
    super({
      isDisposable: false,
      spacing: VELOCITY_ARROW.HEAD_WIDTH / 2,
      children: [
        new ReadoutText(textProperty, {
          font: FONTS.READOUT,
          fill,
          maxWidth: maxWidth - VELOCITY_ARROW.ROW_LENGTH - VELOCITY_ARROW.HEAD_WIDTH,
        }),
        arrow,
      ],
    });
  }
}
