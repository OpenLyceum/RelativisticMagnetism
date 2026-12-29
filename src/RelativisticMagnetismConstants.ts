/**
 * RelativisticMagnetismConstants.ts
 *
 * Every named numeric constant in the sim, grouped by topic.
 *
 * Conventions
 * ───────────
 *  - Physics values use SI units unless the name says otherwise (…_CM, …_MM).
 *  - Speeds are β = v/c on the Two Frames screen and m/s on the Real Wire screen.
 *  - Layout / chrome values are in screen pixels.
 *  - Colour strings live in RelativisticMagnetismColors.ts, not here.
 */

import RelativisticMagnetismNamespace from "./RelativisticMagnetismNamespace.js";

// ── Layout / chrome (screen pixels) ───────────────────────────────────────────

/** Margin between the screen edge and edge-anchored controls (e.g. Reset All). */
export const SCREEN_VIEW_MARGIN = 20;

/** Corner radius shared by control panels and dialogs. */
export const PANEL_CORNER_RADIUS = 6;

/** Content width of every control panel. */
export const CONTROL_WIDTH = 220;

export const FONTS = {
  TICK_LABEL: "11px sans-serif",
  AXIS_LABEL: "12px sans-serif",
  READOUT: "13px sans-serif",
  READOUT_VALUE: "bold 13px sans-serif",
  SECTION_HEADER: "bold 14px sans-serif",
  FRAME_LABEL: "bold 15px sans-serif",
  CHARGE_SIGN: "bold 15px sans-serif",
  EQUATION_VALUE: "bold 18px sans-serif",
} as const;

// ── Physical constants (SI, CODATA 2022) ──────────────────────────────────────

export const PHYSICS = {
  /** Speed of light (m/s). */
  C: 299792458,
  /** Vacuum permeability (N/A²). */
  MU_0: 1.25663706127e-6,
  /** Elementary charge (C). */
  E: 1.602176634e-19,
  /** Electron mass (kg); the positron's is the same. */
  ELECTRON_MASS: 9.1093837139e-31,
  /** Avogadro constant (1/mol). */
  N_A: 6.02214076e23,
  /** Standard gravity (m/s²), for "force ÷ electron's weight". */
  G: 9.80665,
} as const;

/** Copper wire on the Real Wire screen: one conduction electron per atom. */
export const COPPER = {
  /** Density (kg/m³). */
  DENSITY: 8960,
  /** Molar mass (kg/mol). */
  MOLAR_MASS: 0.063546,
  /** Cross-section (m²): 1 mm². */
  AREA: 1e-6,
} as const;

// ── Two Frames screen ─────────────────────────────────────────────────────────

export const TWO_FRAMES = {
  /** Lab line density of each row (C/m): 1 µC/m. */
  ROW_DENSITY: 1e-6,
  /** Lab spacing of the drawn charges (m): 1 cm. */
  LAB_SPACING: 0.01,
  ROW_BETA_DEFAULT: 0.5,
  ROW_BETA_MAX: 0.9,
  TEST_BETA_DEFAULT: 0.6,
  TEST_BETA_MIN: 0.1,
  /** Above β ≈ 0.918 the magnetic force would rise before it falls; see doc/model.md. */
  TEST_BETA_MAX: 0.9,
  DISTANCE_CM_DEFAULT: 2,
  DISTANCE_CM_MIN: 1,
  DISTANCE_CM_MAX: 3,
} as const;

/** The released charge's motion. */
export const RUN = {
  /** A run ends when the distance from the wire has changed by this fraction… */
  MAX_DISTANCE_CHANGE: 0.4,
  /** …or when the charge has travelled this far in the lab (m). */
  MAX_LAB_TRAVEL: 0.08,
  /** Runge–Kutta steps in the stored table. */
  STEPS: 400,
  /** Bisections used to place the end of the run. */
  END_BISECTIONS: 50,
  /** Playback time of every run (s). */
  PLAYBACK_SECONDS: 6,
  /** Proper-time intervals marked by trail dots. */
  TRAIL_INTERVALS: 12,
  /** Playback seconds advanced by the step-forward button. */
  STEP_SECONDS: 0.25,
} as const;

// ── Real Wire screen ──────────────────────────────────────────────────────────

export const REAL_WIRE = {
  DRIFT_MM_PER_S_DEFAULT: 0.1,
  DRIFT_MM_PER_S_MIN: 0.01,
  DRIFT_MM_PER_S_MAX: 1,
  /** log₁₀ of the test-charge speed in m/s. */
  LOG_SPEED_DEFAULT: -4,
  LOG_SPEED_MIN: -4,
  LOG_SPEED_MAX: 8,
  DISTANCE_MM_DEFAULT: 10,
  DISTANCE_MM_MIN: 5,
  DISTANCE_MM_MAX: 50,
  /** log₁₀ of the exaggeration of the drawn spacing. */
  EXAGGERATION_MAX: 25,
  /** The drawn electron excess stops growing here (100 %). */
  DRAWN_EXCESS_MAX: 1,
} as const;

// ── Shared view geometry (px) ─────────────────────────────────────────────────

export const FRAME_SLIDER = {
  TRACK_WIDTH: 380,
  TRACK_HEIGHT: 6,
  THUMB_WIDTH: 20,
  THUMB_HEIGHT: 34,
  LABEL_WRAP_WIDTH: 150,
  LABEL_SPACING: 14,
  VALUE_SPACING: 4,
  STEP: 0.05,
  SHIFT_STEP: 0.01,
  PAGE_STEP: 0.25,
} as const;

export const CHARGE_ROW = {
  RADIUS: 6,
  SIGN_HALF_LENGTH: 3.2,
  SIGN_LINE_WIDTH: 1.6,
  /** Distance of each row's centre line from the wire's axis. */
  OFFSET: 9,
  /** Half the thickness of the wire drawn behind the rows. */
  WIRE_HALF_THICKNESS: 18,
} as const;

export const TEST_CHARGE = {
  RADIUS: 11,
  GHOST_LINE_WIDTH: 1.5,
} as const;

export const FORCE_ARROWS = {
  HEAD_WIDTH: 13,
  HEAD_HEIGHT: 10,
  TAIL_WIDTH: 5,
  TOTAL_TAIL_WIDTH: 8,
  /** Below this length an arrow is hidden: ArrowNode cannot draw a zero vector. */
  MIN_LENGTH: 0.5,
  /** Horizontal offsets from the charge, so the three arrows sit side by side. */
  ELECTRIC_X: -26,
  MAGNETIC_X: -52,
  LABEL_GAP: 3,
} as const;

export const VELOCITY_ARROW = {
  HEAD_WIDTH: 10,
  HEAD_HEIGHT: 8,
  TAIL_WIDTH: 3,
  ROW_LENGTH: 26,
} as const;

export const CHART = {
  AXIS_LABEL_TOP_OFFSET: 20,
  Y_LABEL_RIGHT: -34,
  DIVISIONS: 5,
  TICK_LENGTH: 5,
  TICK_LABEL_GAP: 6,
  CURVE_LINE_WIDTH: 2.5,
  MARKER_RADIUS: 5,
} as const;

/** Shared control-helper layout (px); factors are dimensionless. */
export const CONTROLS = {
  NUMBER_CONTROL_Y_SPACING: 5,
  LABELED_SLIDER_Y_SPACING: 8,
  NUMBER_CONTROL_BUTTON_SCALE: 0.62,
  NUMBER_CONTROL_BUTTON_SPACING: 5,
  /** Width kept for < value >; the wide one fits "0.10 mm/s". */
  NUMBER_CONTROL_TITLE_WIDTH_RESERVE: 108,
  WIDE_VALUE_TITLE_WIDTH_RESERVE: 136,
  SLIDER_TRACK_WIDTH: 200,
  TRACK_HEIGHT: 4,
  THUMB_WIDTH: 12,
  THUMB_HEIGHT: 22,
  CHECKBOX_LABEL_WIDTH_RESERVE: 30,
  PUSH_BUTTON_LABEL_WIDTH_RESERVE: 24,
  RADIO_LABEL_WIDTH_RESERVE: 30,
  RADIO_BUTTON_RADIUS: 7,
  RADIO_BUTTON_SPACING: 7,
  RADIO_BUTTON_SPACING_HORIZONTAL: 16,
  LABEL_MAX_WIDTH_FACTOR: 0.52,
  VALUE_MAX_WIDTH_FACTOR: 0.46,
  PANEL_SPACING: 9,
  READOUT_SPACING: 4,
  PANEL_X_MARGIN: 12,
  PANEL_Y_MARGIN: 8,
  PANEL_GAP: 8,
} as const;

/** The mark for the direction of the magnetic field, at the left end of the wire (px). */
export const FIELD_DIRECTION = {
  RADIUS: 10,
  DOT_RADIUS: 3,
  LINE_WIDTH: 1.5,
  LABEL_SPACING: 5,
  LEFT: 2,
  /** Gap between the mark and the wire. */
  WIRE_GAP: 12,
} as const;

export const TWO_FRAMES_VIEW = {
  /** Scale of the play area: 60 px per cm. */
  PX_PER_M: 6000,
  /** Observer coordinates x′ shown (m). */
  X_MIN: -0.02,
  X_MAX: 0.1,
  TOP: 12,
  /** Wire axis, below the top of the play area. */
  WIRE_Y: 254,
  HEIGHT: 334,
  /** How far a strongly repelled charge may rise above the play area. */
  CLIP_ABOVE: 12,
  OWN_SPACING_Y: 35,
  RULER_Y: 53,
  RULER_TICK: 6,
  RULER_LABEL_GAP: 2,
  ROW_LABELS_TOP: 6,
  ROW_LABELS_SPACING: 28,
  ROW_LABEL_MAX_WIDTH: 210,
  /** Force arrows may be at most this fraction of s long, so they stop short of the wire… */
  ARROW_MAX_DISTANCE_FRACTION: 0.85,
  /** …and at most this long (px), so a repelled charge's arrows stay on screen. */
  ARROW_MAX_LENGTH: 84,
  TRAIL_DOT_RADIUS: 3,
  TRAIL_LINE_WIDTH: 1.5,
  TRAIL_OUTLINE_WIDTH: 1,
  TRAIL_SAMPLES: 60,
  /** Length of the test charge's velocity arrow at β = 1. */
  VELOCITY_ARROW_AT_C: 80,
  /** The scale bar stands for a round force and is at most this long. */
  SCALE_BAR_MAX_LENGTH: 45,
  SCALE_BAR_LINE_WIDTH: 3,
  SCALE_LABEL_MAX_WIDTH: 190,
  OWN_SPACING_LABEL_MAX_WIDTH: 420,
  SLIDER_TOP_GAP: 6,
  BOTTOM_STRIP_TOP: 450,
  GRAPH_WIDTH: 330,
  GRAPH_HEIGHT: 112,
  GRAPH_LEFT_INSET: 52,
  /** Graph's distance axis, as fractions of s, for an attracted / a repelled charge. */
  GRAPH_LOW_FRACTION: 0.55,
  GRAPH_HIGH_FRACTION: 1.45,
  GRAPH_MARGIN_FRACTION: 0.08,
  RUN_COLUMN_WIDTH: 280,
  RUN_COLUMN_SPACING: 10,
  TIME_ROW_SPACING: 12,
  PREDICTION_HEIGHT: 160,
  PREDICTION_SPACING: 11,
} as const;

export const REAL_WIRE_VIEW = {
  TOP: 12,
  HEIGHT: 342,
  WIRE_Y: 262,
  /** Drawn spacing of the ions in the lab. */
  LAB_SPACING: 36,
  /** The charge's drawn distance from the wire at the ends of the distance range. */
  NEAR_Y: 80,
  FAR_Y: 200,
  /** Length of the total force arrow in the charge's frame. */
  FULL_ARROW_LENGTH: 58,
  VELOCITY_ARROW_LENGTH: 46,
  NOTE_Y: 62,
  LABEL_MAX_WIDTH: 230,
  LABEL_SPACING: 14,
  SLIDER_TOP_GAP: 24,
  EQUATION_TOP: 462,
  EQUATION_SPACING: 16,
  EQUATION_TERM_MAX_WIDTH: 190,
  EQUATION_ROW_SPACING: 10,
} as const;

/** Home-screen icon geometry, on the 548 × 373 icon canvas. */
export const SCREEN_ICONS = {
  WIRE_Y: 260,
  WIRE_HALF_THICKNESS: 62,
  ROW_OFFSET: 30,
  CHARGE_RADIUS: 22,
  SIGN_HALF_LENGTH: 12,
  SIGN_LINE_WIDTH: 6,
  WIDE_SPACING: 118,
  NARROW_SPACING: 58,
  EVEN_SPACING: 84,
  TEST_CHARGE_X: 274,
  TEST_CHARGE_Y: 70,
  TEST_CHARGE_RADIUS: 34,
  ARROW_BOTTOM: 186,
  ARROW_HEAD_WIDTH: 44,
  ARROW_HEAD_HEIGHT: 36,
  ARROW_TAIL_WIDTH: 16,
} as const;

RelativisticMagnetismNamespace.register("RelativisticMagnetismConstants", {
  SCREEN_VIEW_MARGIN,
  PANEL_CORNER_RADIUS,
  CONTROL_WIDTH,
  PHYSICS,
  COPPER,
  TWO_FRAMES,
  RUN,
  REAL_WIRE,
});

/** Settings for preferences/RelativisticMagnetismPreferencesNode.ts (px). */
export const RELATIVISTIC_MAGNETISM_PREFERENCES_NODE_SETTINGS = {
  /** Control label font size (px). */
  LABEL_FONT_SIZE: 14,
  /** Font size (px) and line width (px) of the sentence that explains the control. */
  DESCRIPTION_FONT_SIZE: 12,
  DESCRIPTION_LINE_WRAP: 440,
  HEADER_FONT_SIZE: 18,
  /** VBox spacing between preference rows. */
  SPACING: 12,
};
