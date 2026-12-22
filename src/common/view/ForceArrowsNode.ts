/**
 * ForceArrowsNode.ts
 *
 * Electric, magnetic and total force side by side, starting level with the test
 * charge (this node's origin). The electric arrow is solid and the magnetic one
 * hollow and dashed, so they differ by more than colour. Lengths arrive in pixels:
 * the screen chooses the scale, which must not depend on the observer.
 */

import { Node, RichText, type TPaint } from "scenerystack/scenery";
import { ArrowNode, type ArrowNodeOptions } from "scenerystack/scenery-phet";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { FONTS, FORCE_ARROWS, TEST_CHARGE } from "../../RelativisticMagnetismConstants.js";

class LabeledArrow extends Node {
  private readonly arrow: ArrowNode;
  private readonly label: RichText;
  private readonly labelGap: number;

  public constructor(symbol: string, color: TPaint, labelGap: number, options: ArrowNodeOptions) {
    super({ isDisposable: false });
    this.labelGap = labelGap;
    this.arrow = new ArrowNode(0, 0, 0, FORCE_ARROWS.HEAD_HEIGHT * 2, {
      headWidth: FORCE_ARROWS.HEAD_WIDTH,
      headHeight: FORCE_ARROWS.HEAD_HEIGHT,
      tailWidth: FORCE_ARROWS.TAIL_WIDTH,
      isHeadDynamic: true,
      fill: color,
      stroke: color,
      ...options,
    });
    this.label = new RichText(symbol, { font: FONTS.READOUT_VALUE, fill: color });
    this.children = [this.arrow, this.label];
  }

  /** @param length - px, positive upward (away from the wire) */
  public setLength(length: number): void {
    // ArrowNode cannot draw a zero vector.
    this.visible = Math.abs(length) >= FORCE_ARROWS.MIN_LENGTH;
    if (this.visible) {
      this.arrow.setTailAndTip(0, 0, 0, -length);
      this.label.centerX = 0;
      // At the tail, on the side away from the arrow, clear of the wire.
      if (length > 0) {
        this.label.top = this.labelGap;
      } else {
        this.label.bottom = -this.labelGap;
      }
    }
  }
}

export class ForceArrowsNode extends Node {
  private readonly electric = new LabeledArrow(
    "F<sub>E</sub>",
    RelativisticMagnetismColors.electricForceColorProperty,
    FORCE_ARROWS.LABEL_GAP,
    {},
  );
  private readonly magnetic = new LabeledArrow(
    "F<sub>B</sub>",
    RelativisticMagnetismColors.magneticForceColorProperty,
    FORCE_ARROWS.LABEL_GAP,
    { fill: RelativisticMagnetismColors.backgroundColorProperty, lineDash: [4, 2], lineWidth: 1.5 },
  );
  private readonly total = new LabeledArrow(
    "F",
    RelativisticMagnetismColors.totalForceColorProperty,
    TEST_CHARGE.RADIUS + FORCE_ARROWS.LABEL_GAP,
    {
      tailWidth: FORCE_ARROWS.TOTAL_TAIL_WIDTH,
    },
  );

  public constructor() {
    super({ isDisposable: false });
    this.electric.x = FORCE_ARROWS.ELECTRIC_X;
    this.magnetic.x = FORCE_ARROWS.MAGNETIC_X;
    this.children = [this.total, this.electric, this.magnetic];
  }

  /** Lengths in px, positive away from the wire. The total is their sum. */
  public setForces(electric: number, magnetic: number): void {
    this.electric.setLength(electric);
    this.magnetic.setLength(magnetic);
    this.total.setLength(electric + magnetic);
  }
}
