/**
 * FieldDirectionNode.ts
 *
 * The direction of the magnetic field at the test charge: a circle with a dot (out of the
 * screen) or a cross (into the screen), labelled B. The charge is above the wire, so a
 * current to the right gives a field out of the screen there. Hidden when there is no field.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { Shape } from "scenerystack/kite";
import { Circle, HBox, Node, Path, Text } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { FIELD_DIRECTION, FONTS } from "../../RelativisticMagnetismConstants.js";

/** Not translated: the same symbol as in the readouts. */
const FIELD_SYMBOL = "B";

export class FieldDirectionNode extends HBox {
  /**
   * @param magneticFieldProperty - field at the test charge (T), positive for a current to the right
   * @param fieldDirectionVisibleProperty - the preference
   */
  public constructor(
    magneticFieldProperty: TReadOnlyProperty<number>,
    fieldDirectionVisibleProperty: TReadOnlyProperty<boolean>,
  ) {
    const a11y = StringManager.getInstance().getA11yStrings().common;
    const color = RelativisticMagnetismColors.magneticForceColorProperty;
    const reach = FIELD_DIRECTION.RADIUS * Math.SQRT1_2;
    const dot = new Circle(FIELD_DIRECTION.DOT_RADIUS, { fill: color });
    const cross = new Path(
      new Shape().moveTo(-reach, -reach).lineTo(reach, reach).moveTo(-reach, reach).lineTo(reach, -reach),
      { stroke: color, lineWidth: FIELD_DIRECTION.LINE_WIDTH },
    );
    magneticFieldProperty.link((field) => {
      dot.visible = field > 0;
      cross.visible = field < 0;
    });
    super({
      isDisposable: false,
      spacing: FIELD_DIRECTION.LABEL_SPACING,
      children: [
        new Node({
          children: [
            new Circle(FIELD_DIRECTION.RADIUS, { stroke: color, lineWidth: FIELD_DIRECTION.LINE_WIDTH }),
            dot,
            cross,
          ],
        }),
        new Text(FIELD_SYMBOL, { font: FONTS.READOUT_VALUE, fill: color }),
      ],
      visibleProperty: new DerivedProperty(
        [fieldDirectionVisibleProperty, magneticFieldProperty],
        (isShown, field) => isShown && field !== 0,
      ),
      accessibleParagraph: new DerivedProperty(
        [magneticFieldProperty, a11y.fieldOutStringProperty, a11y.fieldInStringProperty],
        (field, out, into) => (field < 0 ? into : out),
      ),
    });
  }
}
