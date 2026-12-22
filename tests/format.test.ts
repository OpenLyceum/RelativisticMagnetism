import { describe, expect, it } from "vitest";
import {
  formatFixed,
  formatPowerOfTen,
  formatScientific,
  formatSigned,
  superscriptsToMarkup,
} from "../src/common/view/format.js";

describe("format", () => {
  it("writes signs without a negative zero", () => {
    expect(formatFixed(-0, 1)).toBe("0.0");
    expect(formatFixed(-0.001, 2)).toBe("0.00");
    expect(formatFixed(-86.4, 1)).toBe("−86.4");
    expect(formatSigned(0.875, 3)).toBe("+0.875");
    expect(formatSigned(0, 3)).toBe("0.000");
  });

  it("switches to scientific notation outside 0.01 to 9999", () => {
    expect(formatScientific(-1.113e-25, 2)).toBe("−1.1 × 10⁻²⁵");
    expect(formatScientific(13604, 3)).toBe("1.36 × 10⁴");
    expect(formatScientific(1.36, 3)).toBe("1.36");
    expect(formatScientific(48.8, 2)).toBe("49");
    expect(formatScientific(9.99e-5, 2)).toBe("1.0 × 10⁻⁴");
    expect(formatScientific(0, 2)).toBe("0");
    expect(formatPowerOfTen(25)).toBe("10²⁵");
    expect(superscriptsToMarkup("−1.1 × 10⁻²⁵ m²")).toBe("−1.1 × 10<sup>−25</sup> m<sup>2</sup>");
  });
});
