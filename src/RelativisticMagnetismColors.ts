/**
 * RelativisticMagnetismColors.ts
 *
 * Defines all dynamic colors for the simulation using ProfileColorProperty.
 *
 * Each color has two profiles:
 *   - "default"   — used in standard (dark) mode
 *   - "projector" — used when the user enables Projector Mode in Preferences
 *
 * SceneryStack switches profiles automatically; no manual toggling is needed.
 *
 * ── Usage ─────────────────────────────────────────────────────────────────────
 * Import RelativisticMagnetismColors and pass properties directly to Node's fillProperty or
 * strokeProperty options:
 *
 *   import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
 *
 *   new Rectangle( 0, 0, 100, 50, {
 *     fillProperty: RelativisticMagnetismColors.backgroundColorProperty,
 *   });
 *
 * ── How to add a color ────────────────────────────────────────────────────────
 * Add a new ProfileColorProperty entry to the RelativisticMagnetismColors object below.
 * Always provide both "default" and "projector" values.
 */
import { ProfileColorProperty } from "scenerystack/scenery";
import RelativisticMagnetismNamespace from "./RelativisticMagnetismNamespace.js";

const RelativisticMagnetismColors = {
  /**
   * Background color for the simulation screen.
   * Deep navy in default mode; white in projector mode.
   */
  backgroundColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "background", {
    default: "#1a1a2e",
    projector: "#ffffff",
  }),

  /**
   * Primary accent color for highlights, selected items, and key UI elements.
   * Sky blue in default mode; dark navy in projector mode.
   */
  accentColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "accent", {
    default: "#4fc3f7",
    projector: "#1a1a2e",
  }),

  /**
   * Background fill for control panels and dialogs.
   * Deep blue in default mode; light gray in projector mode.
   */
  panelBackgroundColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "panelBackground", {
    default: "#16213e",
    projector: "#f5f5f5",
  }),

  /**
   * Border/stroke color for control panels and dialogs.
   * Teal-navy in default mode; medium gray in projector mode.
   */
  panelBorderColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "panelBorder", {
    default: "#0f3460",
    projector: "#999999",
  }),

  /**
   * Text color for labels, readouts, and general UI text.
   * Near-white in default mode; near-black in projector mode.
   */
  textColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "text", {
    default: "#e0e0e0",
    projector: "#1a1a1a",
  }),

  // ── Light control surfaces ───────────────────────────────────────────────────
  // White chrome (combo boxes, flat push buttons, editable input fields) stays light
  // in both profiles; its text stays dark. Same values in default and projector mode,
  // but defined here so every color lives in one themeable place.

  /** Fill of light control surfaces: combo-box button/list, editable input fields. */
  controlSurfaceColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "controlSurface", {
    default: "#ffffff",
    projector: "#ffffff",
  }),

  /** Fill of a disabled control surface (grayed-out editable input field). */
  controlSurfaceDisabledColorProperty: new ProfileColorProperty(
    RelativisticMagnetismNamespace,
    "controlSurfaceDisabled",
    {
      default: "#cccccc",
      projector: "#cccccc",
    },
  ),

  /** Text on light control surfaces: combo items, flat-button labels, field values, preferences. */
  controlSurfaceTextColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "controlSurfaceText", {
    default: "#1a1a1a",
    projector: "#1a1a1a",
  }),

  // ── Physics ──────────────────────────────────────────────────────────────────

  /** Row labels and axis titles, quieter than the main text. */
  secondaryTextColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "secondaryText", {
    default: "#a9b4c8",
    projector: "#555555",
  }),

  /** Positive charges. */
  positiveChargeColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "positiveCharge", {
    default: "#ff7b72",
    projector: "#b3261e",
  }),

  /** Negative charges. */
  negativeChargeColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "negativeCharge", {
    default: "#6cb6ff",
    projector: "#0b57a4",
  }),

  /** The + and − drawn on a charge. */
  chargeSignColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "chargeSign", {
    default: "#10131f",
    projector: "#ffffff",
  }),

  /** The wire's body, behind the rows of charge. */
  wireColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "wire", {
    default: "#3a4264",
    projector: "#dfe3ec",
  }),

  /** Electric force: arrow and readouts. */
  electricForceColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "electricForce", {
    default: "#ffd54f",
    projector: "#8a5a00",
  }),

  /** Magnetic force: arrow and readouts. */
  magneticForceColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "magneticForce", {
    default: "#d6a4f0",
    projector: "#7a1fa2",
  }),

  /** Total force: arrow and readout. */
  totalForceColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "totalForce", {
    default: "#f5f5f5",
    projector: "#1a1a1a",
  }),

  /** Velocity arrows. */
  velocityColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "velocity", {
    default: "#81c784",
    projector: "#1b6e3c",
  }),

  /** The charge's path and its proper-time dots. */
  trailColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "trail", {
    default: "#4fc3f7",
    projector: "#0b6e99",
  }),

  /** Feedback on a correct prediction. */
  correctColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "correct", {
    default: "#8be28f",
    projector: "#1b6e3c",
  }),

  /** Plotting area. */
  chartBackgroundColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "chartBackground", {
    default: "#101426",
    projector: "#ffffff",
  }),

  /** Gridlines. */
  chartGridColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "chartGrid", {
    default: "#2c3556",
    projector: "#dddddd",
  }),

  /** Chart frame, ticks and the ruler. */
  chartAxisColorProperty: new ProfileColorProperty(RelativisticMagnetismNamespace, "chartAxis", {
    default: "#8a94ad",
    projector: "#555555",
  }),
};

export default RelativisticMagnetismColors;
