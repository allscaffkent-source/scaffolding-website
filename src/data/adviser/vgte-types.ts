/**
 * Visual Gesture Transit Engine (VGTE) — Type Definitions
 *
 * The VGTE enables a simple three-step user journey:
 *   FIND PROPERTY → SELECT ELEVATION → MEASURE
 *
 * The user sees a simple interface. The system maintains a strict,
 * auditable construction data record internally.
 *
 * DESIGN PRINCIPLE: Simple on the outside. Strict on the inside.
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

// ─── ELEVATION ────────────────────────────────────────────────────────────────

/**
 * The four cardinal elevations of a property, plus OTHER and UNKNOWN.
 *
 * UNKNOWN is used internally when the system cannot determine the elevation
 * from a tap. The UI must never expose UNKNOWN to the user — it must fall
 * back to the explicit selection buttons.
 */
export type VGTEElevation =
  | 'FRONT'
  | 'REAR'
  | 'LEFT'
  | 'RIGHT'
  | 'OTHER'
  | 'UNKNOWN';

// ─── MEASUREMENT CONFIDENCE ───────────────────────────────────────────────────

/**
 * The confidence level of a measurement.
 *
 * These levels form a strict hierarchy. A measurement may only be promoted
 * upward — never automatically, always explicitly.
 *
 * IMAGE_ESTIMATE:
 *   Derived from image pixel distances without physical calibration.
 *   The system must never claim this is a physically accurate measurement.
 *
 * USER_CALIBRATED_MEASUREMENT:
 *   The user has supplied a known reference dimension (e.g. "the door is 2.1m").
 *   The system has calculated the measurement from that reference.
 *
 * TRADE_VERIFIED:
 *   A competent trade person has checked and confirmed the measurement.
 *
 * PHYSICALLY_SURVEYED:
 *   The measurement was physically obtained on site using appropriate
 *   measuring equipment (e.g. laser measure, tape measure).
 *   A "laser site measure update" must be classified as PHYSICALLY_SURVEYED,
 *   not USER_CALIBRATED_MEASUREMENT.
 */
export type MeasurementConfidence =
  | 'IMAGE_ESTIMATE'
  | 'USER_CALIBRATED_MEASUREMENT'
  | 'TRADE_VERIFIED'
  | 'PHYSICALLY_SURVEYED';

/**
 * The numeric rank of each confidence level.
 * Higher = more authoritative.
 * Used to enforce that confidence can only be promoted, never demoted
 * (except by explicit correction with a reason).
 */
export const CONFIDENCE_RANK: Record<MeasurementConfidence, number> = {
  IMAGE_ESTIMATE: 0,
  USER_CALIBRATED_MEASUREMENT: 1,
  TRADE_VERIFIED: 2,
  PHYSICALLY_SURVEYED: 3,
};

// ─── SCALE SOURCE ─────────────────────────────────────────────────────────────

/**
 * How the pixel-to-metres scale was established.
 *
 * NONE:
 *   No scale information available. The measurement is a pixel distance only.
 *   The system must present this as an estimate requiring calibration.
 *
 * USER_REFERENCE:
 *   The user supplied a known reference dimension (e.g. door height = 2.1m).
 *   The system calculated scale from that reference.
 *
 * PHYSICAL_SURVEY:
 *   Scale was established by a physical site measurement.
 */
export type VGTEScaleSource =
  | 'NONE'
  | 'USER_REFERENCE'
  | 'PHYSICAL_SURVEY';

// ─── SCREEN / IMAGE COORDINATES ───────────────────────────────────────────────

/**
 * A point in screen (CSS pixel) coordinates.
 * Origin is top-left of the canvas element.
 */
export interface ScreenPoint {
  x: number;
  y: number;
}

/**
 * A point in image coordinates.
 * Origin is top-left of the source image.
 * These are stored in the measurement record for reproducibility.
 */
export interface ImagePoint {
  x: number;
  y: number;
}

// ─── SCALE CALIBRATION ────────────────────────────────────────────────────────

/**
 * A user-supplied scale reference.
 *
 * The user identifies two points on the image that correspond to a known
 * real-world dimension (e.g. the top and bottom of a door = 2.1m).
 */
export interface VGTEScaleReference {
  /** The two image points that define the reference dimension */
  pointA: ImagePoint;
  pointB: ImagePoint;
  /** The pixel distance between pointA and pointB */
  pixelDistance: number;
  /** The real-world dimension the user supplied (metres) */
  knownMetres: number;
  /** Pixels per metre, derived from pixelDistance / knownMetres */
  pixelsPerMetre: number;
  /** When this reference was set */
  setAt: string; // ISO 8601
  /** Free-text description of the reference (e.g. "front door height") */
  description: string | null;
}

// ─── MEASUREMENT REVISION ─────────────────────────────────────────────────────

/**
 * An immutable record of a previous measurement value.
 *
 * When a measurement is updated, the old value is NEVER destroyed.
 * It is moved to the revision history with a reason and timestamp.
 *
 * Example:
 *   Original image estimate: 8.7m
 *   Later physical site measurement: 9.1m
 *
 * The system retains:
 *   - Original: 8.7m (IMAGE_ESTIMATE)
 *   - Updated: 9.1m (PHYSICALLY_SURVEYED)
 *   - Reason: Physical site measurement
 *   - Operator / timestamp
 */
export interface MeasurementRevision {
  /** The previous measurement value in metres (null if no scale was available) */
  previousMetres: number | null;
  /** The previous pixel distance */
  previousPixelDistance: number;
  /** The previous confidence level */
  previousConfidence: MeasurementConfidence;
  /** The previous scale source */
  previousScaleSource: VGTEScaleSource;
  /** Why this measurement was superseded */
  reason: string;
  /** Who made the change (operator identifier, or 'user' for the customer) */
  operator: string;
  /** When the revision was made */
  revisedAt: string; // ISO 8601
}

// ─── MEASUREMENT FACT ─────────────────────────────────────────────────────────

/**
 * A single measurement of a property elevation dimension.
 *
 * This is the core construction data record produced by the VGTE.
 * It integrates with the existing Project-State via declareFact().
 *
 * The user sees only the measurement result.
 * The audit machinery (revision history, image coordinates, scale source,
 * confidence level) remains invisible during normal use.
 */
export interface VGTEMeasurement {
  /** Stable identifier — uses the makeVGTEId() pattern */
  id: string;

  /** The property address this measurement belongs to */
  address: string;

  /** Which elevation was measured */
  elevation: VGTEElevation;

  /**
   * What is being measured (e.g. 'elevation-width', 'working-height',
   * 'scaffold-area', 'return', 'gable', 'chimney-height', 'access-width')
   */
  dimensionType: VGTEDimensionType;

  /** Human-readable label for this measurement (e.g. "Front elevation width") */
  label: string;

  // ── Current active measurement ──

  /** The pixel distance between the two measurement points */
  pixelDistance: number;

  /**
   * The measurement result in metres.
   * null when no scale is available (IMAGE_ESTIMATE with no calibration).
   */
  metres: number | null;

  /** How the scale was established */
  scaleSource: VGTEScaleSource;

  /** The confidence level of this measurement */
  confidence: MeasurementConfidence;

  // ── Image evidence ──

  /** The source image URL or identifier */
  imageSource: string | null;

  /** The two measurement points in image coordinates */
  pointA: ImagePoint;
  pointB: ImagePoint;

  /** The scale reference used, if any */
  scaleReference: VGTEScaleReference | null;

  // ── Provenance ──

  /** Who created this measurement */
  operator: string;

  /** When this measurement was first created */
  createdAt: string; // ISO 8601

  /** When this measurement was last updated */
  updatedAt: string; // ISO 8601

  /** The conversation turn index at which this was created */
  turnIndex: number;

  // ── Immutable history ──

  /**
   * All previous values of this measurement, in chronological order.
   * The most recent superseded value is last.
   * This array is append-only — values are never removed.
   */
  revisionHistory: MeasurementRevision[];

  // ── Verification ──

  /** Whether this measurement has been verified by a competent person */
  verified: boolean;

  /** Notes about this measurement (e.g. "measured to eaves, not ridge") */
  notes: string | null;
}

// ─── DIMENSION TYPES ──────────────────────────────────────────────────────────

/**
 * The type of construction dimension being measured.
 *
 * These map to the scaffolding quantities that the VGTE feeds into
 * the Project-State and quote calculation.
 */
export type VGTEDimensionType =
  | 'elevation-width'
  | 'working-height'
  | 'scaffold-area'
  | 'return-width'
  | 'gable-height'
  | 'chimney-height'
  | 'chimney-width'
  | 'access-width'
  | 'roof-pitch-length'
  | 'other';

// ─── MEASUREMENT STORE ────────────────────────────────────────────────────────

/**
 * The complete set of VGTE measurements for a project.
 *
 * Keyed by measurement ID for O(1) lookup.
 * The order array preserves insertion order for display.
 */
export interface VGTEMeasurementStore {
  /** All measurements, keyed by ID */
  measurements: Record<string, VGTEMeasurement>;
  /** Measurement IDs in insertion order */
  order: string[];
  /** The address this store belongs to */
  address: string | null;
  /** When this store was created */
  createdAt: string; // ISO 8601
}

// ─── DELTA RECORD ─────────────────────────────────────────────────────────────

/**
 * A record of a measurement change that may affect downstream project values.
 *
 * When a measurement changes, the Delta Engine must determine which
 * downstream values are affected (scaffold area, quantities, quote, etc.)
 * and record them here for review — never silently overwriting them.
 */
export interface VGTEDelta {
  /** The measurement that changed */
  measurementId: string;
  /** The previous value in metres (null if no scale was available) */
  previousMetres: number | null;
  /** The new value in metres (null if no scale is available) */
  newMetres: number | null;
  /** The previous confidence level */
  previousConfidence: MeasurementConfidence;
  /** The new confidence level */
  newConfidence: MeasurementConfidence;
  /** Which downstream fields may be affected */
  affectedFields: VGTEAffectedField[];
  /** When this delta was recorded */
  recordedAt: string; // ISO 8601
}

/**
 * A downstream field that may be affected by a measurement change.
 */
export interface VGTEAffectedField {
  /** The field name (e.g. 'scaffold-area', 'lift-count', 'quote-total') */
  field: string;
  /** Human-readable description of the dependency */
  description: string;
  /** Whether this field requires manual review before the project proceeds */
  requiresReview: boolean;
}

// ─── ELEVATION TAP RESULT ─────────────────────────────────────────────────────

/**
 * The result of a user tapping on a property image to select an elevation.
 *
 * If the system can reliably determine the elevation from the tap position,
 * it returns a confident result. Otherwise it returns UNKNOWN and the UI
 * must show the explicit selection buttons.
 */
export interface ElevationTapResult {
  /** The elevation determined from the tap, or UNKNOWN if uncertain */
  elevation: VGTEElevation;
  /** Whether the system is confident in this determination */
  confident: boolean;
  /** The tap position in image coordinates */
  tapPoint: ImagePoint;
}

// ─── VIEW STATE ───────────────────────────────────────────────────────────────

/**
 * The three views of the VGTE user journey.
 */
export type VGTEView =
  | 'find-property'
  | 'select-elevation'
  | 'measure';

/**
 * The complete UI state of the VGTE.
 * This is managed by VGTEView.tsx and is not persisted to the Project-State
 * (the Project-State receives only the completed measurement facts).
 */
export interface VGTEUIState {
  /** Which view is currently shown */
  currentView: VGTEView;
  /** The address entered by the user */
  address: string;
  /** The elevation selected by the user */
  selectedElevation: VGTEElevation | null;
  /** The image URL for the selected elevation */
  imageUrl: string | null;
  /** Whether the elevation selection fallback buttons are shown */
  showElevationFallback: boolean;
  /** The measurement store for this session */
  store: VGTEMeasurementStore;
  /** Any pending delta records awaiting review */
  pendingDeltas: VGTEDelta[];
}
