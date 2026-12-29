/**
 * WireViewNode.ts
 *
 * The play area of the Two Frames screen, drawn in the observer's coordinates:
 * the two rows of charge, the test charge with its trail and force arrows, and a
 * ruler at rest with the observer. The release event is at x′ = 0, t′ = 0 for
 * every observer, so everything pivots about it as the frame slider moves.
 *
 * The rows are placed by the exact transform, x′ = n·a′ + v′t′, with no stored
 * phase, so any combination of frame and time can be drawn directly.
 */

import { DerivedProperty, Multilink, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { roundSymmetric } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Circle, HBox, Line, Node, Path, Rectangle, Text } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import { ChargeRowNode } from "../../common/view/ChargeRowNode.js";
import { FieldDirectionNode } from "../../common/view/FieldDirectionNode.js";
import { ForceArrowsNode } from "../../common/view/ForceArrowsNode.js";
import { formatFixed, formatScientific } from "../../common/view/format.js";
import { TestChargeNode } from "../../common/view/TestChargeNode.js";
import { VelocityLabelNode } from "../../common/view/VelocityLabelNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import {
  CHARGE_ROW,
  FIELD_DIRECTION,
  FONTS,
  RUN,
  TEST_CHARGE,
  VELOCITY_ARROW,
  TWO_FRAMES_VIEW as VIEW,
} from "../../RelativisticMagnetismConstants.js";
import type { TwoFramesModel } from "../model/TwoFramesModel.js";
import { eventAt } from "../model/trajectory.js";
import { forceScale, scaleBarForce } from "./forceScale.js";
import { settleBeta } from "./settleBeta.js";
import { createOwnSpacingProperty } from "./TwoFramesReadouts.js";

const WIDTH = (VIEW.X_MAX - VIEW.X_MIN) * VIEW.PX_PER_M;
const RELEASE_X = -VIEW.X_MIN * VIEW.PX_PER_M;

const toViewX = (x: number): number => RELEASE_X + x * VIEW.PX_PER_M;
const toViewY = (y: number): number => VIEW.WIRE_Y - y * VIEW.PX_PER_M;

export class WireViewNode extends Node {
  public constructor(model: TwoFramesModel, fieldDirectionVisibleProperty: TReadOnlyProperty<boolean>) {
    super({ isDisposable: false });
    const strings = StringManager.getInstance().getTwoFramesStrings();
    const units = StringManager.getInstance().getUnitStrings();
    const shownProperty = DerivedProperty.not(model.answerHiddenProperty);

    // ── Wire and rows of charge ────────────────────────────────────────────────
    const wire = new Rectangle(
      0,
      VIEW.WIRE_Y - CHARGE_ROW.WIRE_HALF_THICKNESS,
      WIDTH,
      2 * CHARGE_ROW.WIRE_HALF_THICKNESS,
      { fill: RelativisticMagnetismColors.wireColorProperty },
    );
    const positiveRow = new ChargeRowNode(1, WIDTH);
    const negativeRow = new ChargeRowNode(-1, WIDTH);
    positiveRow.y = VIEW.WIRE_Y - CHARGE_ROW.OFFSET;
    negativeRow.y = VIEW.WIRE_Y + CHARGE_ROW.OFFSET;
    const rows = new Node({ children: [positiveRow, negativeRow], visibleProperty: shownProperty });
    Multilink.multilink([model.releaseStateProperty, model.currentEventProperty], (state, event) => {
      for (const [node, row] of [
        [positiveRow, state.positiveRow],
        [negativeRow, state.negativeRow],
      ] as const) {
        node.setCharges(row.spacing * VIEW.PX_PER_M, toViewX(row.beta * event.ct));
      }
    });

    // ── Own-frame spacing, for comparison ──────────────────────────────────────
    const ownRow = new ChargeRowNode(1, WIDTH, true);
    const ownSpacingTextProperty = new PatternStringProperty(strings.ownSpacingPatternStringProperty, {
      spacing: createOwnSpacingProperty(model),
    });
    const ownLabel = new Text(ownSpacingTextProperty, {
      font: FONTS.READOUT,
      fill: RelativisticMagnetismColors.secondaryTextColorProperty,
      maxWidth: VIEW.OWN_SPACING_LABEL_MAX_WIDTH,
      accessibleParagraph: ownSpacingTextProperty,
    });
    model.ownSpacingProperty.link((spacing) => ownRow.setCharges(spacing * VIEW.PX_PER_M, RELEASE_X));
    ownRow.y = VIEW.WIRE_Y + VIEW.OWN_SPACING_Y;
    const ownSpacing = new Node({ children: [ownRow], visibleProperty: model.showOwnSpacingProperty });

    // ── Ruler, at rest with the observer ───────────────────────────────────────
    const rulerY = VIEW.WIRE_Y + VIEW.RULER_Y;
    const rulerShape = new Shape().moveTo(0, rulerY).lineTo(WIDTH, rulerY);
    const rulerLabels = new Node();
    const lastCentimetre = roundSymmetric(100 * VIEW.X_MAX);
    for (let cm = Math.ceil(100 * VIEW.X_MIN); cm <= lastCentimetre; cm++) {
      const x = toViewX(cm / 100);
      rulerShape.moveTo(x, rulerY).lineTo(x, rulerY + VIEW.RULER_TICK);
      if (cm % 2 === 0 && x > 0 && x < WIDTH) {
        rulerLabels.addChild(
          new Text(formatFixed(cm, 0), {
            font: FONTS.TICK_LABEL,
            fill: RelativisticMagnetismColors.secondaryTextColorProperty,
            centerX: x,
            top: rulerY + VIEW.RULER_TICK + VIEW.RULER_LABEL_GAP,
          }),
        );
      }
    }
    const rulerTitle = new Text(strings.rulerLabelStringProperty, {
      font: FONTS.TICK_LABEL,
      fill: RelativisticMagnetismColors.secondaryTextColorProperty,
    });
    rulerTitle.boundsProperty.link(() => {
      rulerTitle.right = WIDTH;
      rulerTitle.top = rulerY + VIEW.RULER_TICK + VIEW.RULER_LABEL_GAP;
    });
    const ruler = new Path(rulerShape, { stroke: RelativisticMagnetismColors.chartAxisColorProperty });

    // ── Trail: the charge's path, with a dot per equal interval of proper time ─
    // In the charge's frame it runs along the total-force arrow, so it is drawn over the
    // arrow, with an outline in the background colour.
    const trailOutline = new Path(null, {
      stroke: RelativisticMagnetismColors.backgroundColorProperty,
      lineWidth: VIEW.TRAIL_LINE_WIDTH + 2 * VIEW.TRAIL_OUTLINE_WIDTH,
    });
    const trailPath = new Path(null, {
      stroke: RelativisticMagnetismColors.trailColorProperty,
      lineWidth: VIEW.TRAIL_LINE_WIDTH,
    });
    const trailDots = new Path(null, {
      fill: RelativisticMagnetismColors.trailColorProperty,
      stroke: RelativisticMagnetismColors.backgroundColorProperty,
      lineWidth: VIEW.TRAIL_OUTLINE_WIDTH,
    });
    const releaseMark = new Circle(TEST_CHARGE.RADIUS, {
      stroke: RelativisticMagnetismColors.secondaryTextColorProperty,
      lineWidth: TEST_CHARGE.GHOST_LINE_WIDTH,
      lineDash: [3, 3],
      x: RELEASE_X,
    });
    Multilink.multilink(
      [model.trajectoryProperty, model.runFractionProperty, model.frame.betaProperty],
      (trajectory, fraction, frameBeta) => {
        const path = new Shape();
        const dots = new Shape();
        const samples = Math.ceil(fraction * VIEW.TRAIL_SAMPLES);
        for (let i = 0; i <= samples; i++) {
          const event = eventAt(trajectory, Math.min(fraction, i / VIEW.TRAIL_SAMPLES), frameBeta);
          const [x, y] = [toViewX(event.x), toViewY(event.y)];
          if (i === 0) {
            path.moveTo(x, y);
          } else {
            path.lineTo(x, y);
          }
        }
        for (let i = 1; i / RUN.TRAIL_INTERVALS <= fraction; i++) {
          const event = eventAt(trajectory, i / RUN.TRAIL_INTERVALS, frameBeta);
          const [x, y] = [toViewX(event.x), toViewY(event.y)];
          dots.moveTo(x + VIEW.TRAIL_DOT_RADIUS, y).circle(x, y, VIEW.TRAIL_DOT_RADIUS);
        }
        trailOutline.shape = path;
        trailPath.shape = path;
        trailDots.shape = dots;
        releaseMark.visible = fraction > 0;
      },
    );

    // ── Test charge, velocity and forces ───────────────────────────────────────
    const testCharge = new TestChargeNode(model.chargeSignProperty);
    model.currentEventProperty.link((event) => {
      testCharge.x = toViewX(event.x);
      testCharge.y = toViewY(event.y);
    });

    // Velocity and force arrows stay at the release point: they describe that instant.
    const velocityArrow = new ArrowNode(0, 0, VIEW.VELOCITY_ARROW_AT_C, 0, {
      headWidth: VELOCITY_ARROW.HEAD_WIDTH,
      headHeight: VELOCITY_ARROW.HEAD_HEIGHT,
      tailWidth: VELOCITY_ARROW.TAIL_WIDTH,
      isHeadDynamic: true,
      fill: RelativisticMagnetismColors.velocityColorProperty,
      stroke: null,
    });
    const forceArrows = new ForceArrowsNode();
    forceArrows.visibleProperty = shownProperty;
    velocityArrow.x = RELEASE_X;
    forceArrows.x = RELEASE_X;

    const scaleProperty = new DerivedProperty(
      [model.trajectoryProperty, model.distanceCmProperty, model.releaseStateProperty],
      (_trajectory, distanceCm, state) => forceScale(state.largestForce, distanceCm / 100),
    );
    model.distanceCmProperty.link((distanceCm) => {
      const y = toViewY(distanceCm / 100);
      velocityArrow.y = y;
      forceArrows.y = y;
      releaseMark.y = y;
    });
    Multilink.multilink([model.releaseStateProperty, scaleProperty], (state, scale) => {
      forceArrows.setForces(state.forces.electric * scale, state.forces.magnetic * scale);
      const length = state.testBeta * VIEW.VELOCITY_ARROW_AT_C;
      velocityArrow.visible = length > 1;
      if (velocityArrow.visible) {
        velocityArrow.setTailAndTip(TEST_CHARGE.RADIUS, 0, TEST_CHARGE.RADIUS + length, 0);
      }
    });

    const bar = new Line(0, 0, VIEW.SCALE_BAR_MAX_LENGTH, 0, {
      stroke: RelativisticMagnetismColors.totalForceColorProperty,
      lineWidth: VIEW.SCALE_BAR_LINE_WIDTH,
    });
    scaleProperty.link((scale) => {
      if (scale > 0) {
        bar.x2 = scaleBarForce(scale) * scale;
      }
    });
    const scaleBar = new HBox({
      spacing: VIEW.TRAIL_DOT_RADIUS * 2,
      visibleProperty: new DerivedProperty(
        [model.hasForceProperty, shownProperty],
        (hasForce, isShown) => hasForce && isShown,
      ),
      children: [
        bar,
        new Text(
          new PatternStringProperty(strings.forceScalePatternStringProperty, {
            force: new PatternStringProperty(units.femtonewtonsPatternStringProperty, {
              value: new DerivedProperty([scaleProperty], (scale) => formatScientific(scaleBarForce(scale) * 1e15, 1)),
            }),
          }),
          {
            font: FONTS.READOUT,
            fill: RelativisticMagnetismColors.secondaryTextColorProperty,
            maxWidth: VIEW.SCALE_LABEL_MAX_WIDTH,
          },
        ),
      ],
    });
    scaleBar.boundsProperty.link(() => {
      scaleBar.right = WIDTH;
      scaleBar.top = 0;
    });

    // ── Velocities, in the observer's frame ────────────────────────────────────
    const speedText = (velocityProperty: TReadOnlyProperty<number>) =>
      new PatternStringProperty(units.speedOfLightPatternStringProperty, {
        value: new DerivedProperty([velocityProperty], (beta) => formatFixed(Math.abs(beta), 2)),
      });
    const positiveBetaProperty = new DerivedProperty([model.releaseStateProperty], (state) =>
      settleBeta(state.positiveRow.beta),
    );
    const negativeBetaProperty = new DerivedProperty([model.releaseStateProperty], (state) =>
      settleBeta(state.negativeRow.beta),
    );
    const testBetaProperty = new DerivedProperty([model.releaseStateProperty], (state) => settleBeta(state.testBeta));
    const velocities = new HBox({
      spacing: VIEW.ROW_LABELS_SPACING,
      left: 0,
      top: rulerY + VIEW.RULER_TICK + VIEW.ROW_LABELS_TOP + VIEW.ROW_LABELS_SPACING / 2,
      children: [
        new VelocityLabelNode(
          new PatternStringProperty(strings.positiveRowSpeedPatternStringProperty, {
            speed: speedText(positiveBetaProperty),
          }),
          positiveBetaProperty,
          RelativisticMagnetismColors.positiveChargeColorProperty,
          VIEW.ROW_LABEL_MAX_WIDTH,
        ),
        new VelocityLabelNode(
          new PatternStringProperty(strings.negativeRowSpeedPatternStringProperty, {
            speed: speedText(negativeBetaProperty),
          }),
          negativeBetaProperty,
          RelativisticMagnetismColors.negativeChargeColorProperty,
          VIEW.ROW_LABEL_MAX_WIDTH,
        ),
        new VelocityLabelNode(
          new PatternStringProperty(strings.chargeSpeedPatternStringProperty, { speed: speedText(testBetaProperty) }),
          testBetaProperty,
          RelativisticMagnetismColors.textColorProperty,
          VIEW.ROW_LABEL_MAX_WIDTH,
        ),
      ],
    });
    ownLabel.boundsProperty.link(() => {
      ownLabel.right = WIDTH;
      ownLabel.top = scaleBar.bottom + VIEW.ROW_LABELS_TOP;
    });
    ownLabel.visibleProperty = model.showOwnSpacingProperty;

    const fieldDirection = new FieldDirectionNode(
      new DerivedProperty([model.releaseStateProperty], (state) => state.fields.magnetic),
      fieldDirectionVisibleProperty,
    );
    fieldDirection.left = FIELD_DIRECTION.LEFT;
    fieldDirection.bottom = VIEW.WIRE_Y - CHARGE_ROW.WIRE_HALF_THICKNESS - FIELD_DIRECTION.WIRE_GAP;

    this.children = [
      new Node({
        clipArea: Shape.rectangle(0, -VIEW.CLIP_ABOVE, WIDTH, VIEW.CLIP_ABOVE + VIEW.HEIGHT),
        children: [
          wire,
          rows,
          ownSpacing,
          ruler,
          releaseMark,
          forceArrows,
          trailOutline,
          trailPath,
          trailDots,
          velocityArrow,
          testCharge,
        ],
      }),
      rulerLabels,
      rulerTitle,
      velocities,
      scaleBar,
      ownLabel,
      fieldDirection,
    ];
  }
}
