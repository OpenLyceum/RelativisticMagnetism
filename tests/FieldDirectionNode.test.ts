/** The mark for the direction of B, checked against the force the model gives. */

import { BooleanProperty, DerivedProperty, NumberProperty } from "scenerystack/axon";
import { Vector3 } from "scenerystack/dot";
import type { Node } from "scenerystack/scenery";
import { describe, expect, it } from "vitest";
import { FieldDirectionNode } from "../src/common/view/FieldDirectionNode.js";
import { RelativisticMagnetismPreferencesModel } from "../src/preferences/RelativisticMagnetismPreferencesModel.js";
import { RealWireModel } from "../src/real-wire/model/RealWireModel.js";
import { TwoFramesModel } from "../src/two-frames/model/TwoFramesModel.js";

const symbol = (mark: Node): string => {
  const [, dot, cross] = (mark.children[0] as Node).children;
  return `${dot?.visible ? "dot" : ""}${cross?.visible ? "cross" : ""}`;
};

/** +1 out of the screen, −1 into it. */
const drawnDirection = (mark: Node): number => (symbol(mark) === "dot" ? 1 : -1);

describe("FieldDirectionNode", () => {
  it("shows a dot or a cross, says which, and hides without a field or when turned off", () => {
    const field = new NumberProperty(1);
    const { fieldDirectionVisibleProperty } = new RelativisticMagnetismPreferencesModel();
    const mark = new FieldDirectionNode(field, fieldDirectionVisibleProperty);
    expect(mark.visible).toBe(false);
    fieldDirectionVisibleProperty.value = true;
    expect(mark.visible).toBe(true);
    expect(symbol(mark)).toBe("dot");
    expect(mark.accessibleParagraph).toContain("out of the screen");
    field.value = -1;
    expect(symbol(mark)).toBe("cross");
    expect(mark.accessibleParagraph).toContain("into the screen");
    field.value = 0;
    expect(mark.visible).toBe(false);
  });

  it("agrees with F = qv × B on both screens, for either charge and any observer", () => {
    const shown = new BooleanProperty(true);
    const twoFrames = new TwoFramesModel();
    const realWire = new RealWireModel();
    const cases = [
      {
        model: twoFrames,
        state: () => twoFrames.releaseStateProperty.value,
        velocity: () => twoFrames.releaseStateProperty.value.testBeta,
      },
      {
        model: realWire,
        state: () => realWire.wireStateProperty.value,
        velocity: () => realWire.wireStateProperty.value.testVelocity,
      },
    ];
    const marks = [
      new FieldDirectionNode(new DerivedProperty([twoFrames.releaseStateProperty], (s) => s.fields.magnetic), shown),
      new FieldDirectionNode(new DerivedProperty([realWire.wireStateProperty], (s) => s.fields.magnetic), shown),
    ];
    cases.forEach(({ model, state, velocity }, i) => {
      for (const sign of [1, -1] as const) {
        for (const fraction of [0, 0.5]) {
          model.chargeSignProperty.value = sign;
          model.frame.fractionProperty.value = fraction;
          // x along the wire, y away from it, z out of the screen.
          const force = new Vector3(sign * velocity(), 0, 0).cross(new Vector3(0, 0, drawnDirection(marks[i] as Node)));
          expect(Math.sign(force.y)).toBe(Math.sign(state().forces.magnetic));
        }
      }
    });
  });
});
