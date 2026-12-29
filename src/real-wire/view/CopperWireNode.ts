/**
 * CopperWireNode.ts
 *
 * The play area of the Real Wire screen: ions, electrons, the test charge and its
 * forces. Spacing is drawn at true scale or exaggerated, and always says which.
 * Nothing moves: arrows show directions only.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { linear } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { StringUtils } from "scenerystack/phetcommon";
import { HBox, Node, Rectangle } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import { ChargeRowNode } from "../../common/view/ChargeRowNode.js";
import { FieldDirectionNode } from "../../common/view/FieldDirectionNode.js";
import { ForceArrowsNode } from "../../common/view/ForceArrowsNode.js";
import { formatScientific } from "../../common/view/format.js";
import { ReadoutText } from "../../common/view/ReadoutText.js";
import { TestChargeNode } from "../../common/view/TestChargeNode.js";
import { VelocityLabelNode } from "../../common/view/VelocityLabelNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import {
  CHARGE_ROW,
  FIELD_DIRECTION,
  FONTS,
  REAL_WIRE,
  TEST_CHARGE,
  VELOCITY_ARROW,
  REAL_WIRE_VIEW as VIEW,
} from "../../RelativisticMagnetismConstants.js";
import type { RealWireModel, WireState } from "../model/RealWireModel.js";

export class CopperWireNode extends Node {
  /**
   * @param spacingNoteProperty - how the spacing is drawn: to scale, exaggerated, or off scale
   * @param fieldDirectionVisibleProperty - whether to mark the direction of the magnetic field
   */
  public constructor(
    model: RealWireModel,
    spacingNoteProperty: TReadOnlyProperty<string>,
    fieldDirectionVisibleProperty: TReadOnlyProperty<boolean>,
    width: number,
  ) {
    super({ isDisposable: false });
    const strings = StringManager.getInstance().getRealWireStrings();
    const units = StringManager.getInstance().getUnitStrings();
    const centerX = width / 2;

    const wire = new Rectangle(
      0,
      VIEW.WIRE_Y - CHARGE_ROW.WIRE_HALF_THICKNESS,
      width,
      2 * CHARGE_ROW.WIRE_HALF_THICKNESS,
      {
        fill: RelativisticMagnetismColors.wireColorProperty,
      },
    );
    const ions = new ChargeRowNode(1, width);
    const electrons = new ChargeRowNode(-1, width);
    ions.y = VIEW.WIRE_Y - CHARGE_ROW.OFFSET;
    electrons.y = VIEW.WIRE_Y + CHARGE_ROW.OFFSET;
    model.drawnSpacingProperty.link((spacing) => {
      ions.setCharges(spacing.ion * VIEW.LAB_SPACING, centerX);
      electrons.setCharges(spacing.electron * VIEW.LAB_SPACING, centerX);
    });

    const note = new ReadoutText(spacingNoteProperty, {
      font: FONTS.READOUT_VALUE,
      fill: RelativisticMagnetismColors.textColorProperty,
      maxWidth: width,
    });
    note.boundsProperty.link(() => {
      note.centerX = centerX;
      note.top = VIEW.WIRE_Y + VIEW.NOTE_Y / 2;
    });

    // ── Test charge ────────────────────────────────────────────────────────────
    const forceArrows = new ForceArrowsNode();
    const velocityArrow = new ArrowNode(TEST_CHARGE.RADIUS, 0, TEST_CHARGE.RADIUS + VIEW.VELOCITY_ARROW_LENGTH, 0, {
      headWidth: VELOCITY_ARROW.HEAD_WIDTH,
      headHeight: VELOCITY_ARROW.HEAD_HEIGHT,
      tailWidth: VELOCITY_ARROW.TAIL_WIDTH,
      fill: RelativisticMagnetismColors.velocityColorProperty,
      stroke: null,
    });
    const testCharge = new Node({
      x: centerX,
      children: [velocityArrow, forceArrows, new TestChargeNode(model.chargeSignProperty)],
    });
    model.distanceMmProperty.link((distance) => {
      testCharge.y =
        VIEW.WIRE_Y - linear(REAL_WIRE.DISTANCE_MM_MIN, REAL_WIRE.DISTANCE_MM_MAX, VIEW.NEAR_Y, VIEW.FAR_Y, distance);
    });
    model.wireStateProperty.link((state) => {
      // Forces span some twenty decades, so the arrows are scaled to the largest force
      // any observer sees for this setup. The readouts carry the magnitude.
      const scale = VIEW.FULL_ARROW_LENGTH / Math.abs(state.largestForce);
      forceArrows.setForces(state.forces.electric * scale, state.forces.magnetic * scale);
      velocityArrow.visible = state.testVelocity !== 0;
    });

    // ── Velocities, in the observer's frame ────────────────────────────────────
    const velocityOf = (select: (state: WireState) => number) => new DerivedProperty([model.wireStateProperty], select);
    const label = (
      patternProperty: TReadOnlyProperty<string>,
      velocityProperty: TReadOnlyProperty<number>,
      fill: typeof RelativisticMagnetismColors.textColorProperty,
    ): Node =>
      new VelocityLabelNode(
        new PatternStringProperty(patternProperty, {
          speed: new DerivedProperty(
            [velocityProperty, units.metresPerSecondPatternStringProperty],
            (velocity, pattern) => StringUtils.fillIn(pattern, { value: formatScientific(Math.abs(velocity), 2) }),
          ),
        }),
        velocityProperty,
        fill,
        VIEW.LABEL_MAX_WIDTH,
      );
    const velocities = new HBox({
      spacing: VIEW.LABEL_SPACING,
      top: VIEW.WIRE_Y + VIEW.NOTE_Y,
      children: [
        label(
          strings.ionSpeedPatternStringProperty,
          velocityOf((state) => state.ionVelocity),
          RelativisticMagnetismColors.positiveChargeColorProperty,
        ),
        label(
          strings.electronSpeedPatternStringProperty,
          velocityOf((state) => state.electronVelocity),
          RelativisticMagnetismColors.negativeChargeColorProperty,
        ),
        label(
          strings.chargeSpeedPatternStringProperty,
          velocityOf((state) => state.testVelocity),
          RelativisticMagnetismColors.textColorProperty,
        ),
      ],
    });

    const fieldDirection = new FieldDirectionNode(
      new DerivedProperty([model.wireStateProperty], (state) => state.fields.magnetic),
      fieldDirectionVisibleProperty,
    );
    fieldDirection.left = FIELD_DIRECTION.LEFT;
    fieldDirection.bottom = VIEW.WIRE_Y - CHARGE_ROW.WIRE_HALF_THICKNESS - FIELD_DIRECTION.WIRE_GAP;

    this.children = [
      new Node({ clipArea: Shape.rectangle(0, 0, width, VIEW.HEIGHT), children: [wire, ions, electrons, testCharge] }),
      note,
      velocities,
      fieldDirection,
    ];
    velocities.boundsProperty.link(() => {
      velocities.centerX = centerX;
    });
  }
}
