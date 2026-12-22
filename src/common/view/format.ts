/**
 * format.ts
 *
 * Number formatting for readouts. Numbers and units are joined by the `units`
 * string patterns, never here.
 */

import { roundSymmetric, toFixed } from "scenerystack/dot";

const MINUS = "−";
const SUPERSCRIPTS: Readonly<Record<string, string>> = {
  "-": "⁻",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

/** Powers of ten written out in full rather than in scientific notation: 0.01 up to 9999. */
const PLAIN_MIN_EXPONENT = -2;
const PLAIN_MAX_EXPONENT = 3;

/** Fixed decimals with a true minus sign, and never "−0". */
export const formatFixed = (value: number, decimals: number): string => {
  const text = toFixed(Math.abs(value), decimals);
  return value < 0 && Number(text) !== 0 ? `${MINUS}${text}` : text;
};

/** {@link formatFixed} with an explicit plus sign, for charge densities. */
export const formatSigned = (value: number, decimals: number): string => {
  const text = formatFixed(value, decimals);
  return value > 0 && Number(text) !== 0 ? `+${text}` : text;
};

/** 10ⁿ in Unicode superscripts, which screen readers can read. Draw it with ReadoutText. */
export const formatPowerOfTen = (exponent: number): string =>
  exponent === 0 ? "1" : `10${[...String(exponent)].map((character) => SUPERSCRIPTS[character] ?? character).join("")}`;

/** Turns Unicode superscripts into RichText markup: many fonts draw ⁴ to ⁹ unevenly, or not at all. */
export const superscriptsToMarkup = (text: string): string =>
  text.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => {
    const plain = [...run].map(
      (character) => Object.entries(SUPERSCRIPTS).find(([, superscript]) => superscript === character)?.[0] ?? "",
    );
    return `<sup>${plain.join("").split("-").join(MINUS)}</sup>`;
  });

/** `digits` significant figures, in scientific notation when very large or very small. */
export const formatScientific = (value: number, digits: number): string => {
  if (value === 0) {
    return "0";
  }
  const magnitude = Math.abs(value);
  let exponent = Math.floor(Math.log10(magnitude));
  let mantissa = magnitude / 10 ** exponent;
  const scale = 10 ** (digits - 1);
  mantissa = roundSymmetric(mantissa * scale) / scale;
  if (mantissa >= 10) {
    mantissa /= 10;
    exponent += 1;
  }
  const sign = value < 0 ? MINUS : "";
  if (exponent >= PLAIN_MIN_EXPONENT && exponent <= PLAIN_MAX_EXPONENT) {
    return `${sign}${toFixed(mantissa * 10 ** exponent, Math.max(0, digits - 1 - exponent))}`;
  }
  return `${sign}${toFixed(mantissa, digits - 1)} × ${formatPowerOfTen(exponent)}`;
};
