/**
 * Universal Visual & Document Intelligence Layer — Type Definitions
 *
 * Defines the data structures for the format-agnostic document/visual
 * intelligence layer. No runtime logic here — pure types only.
 *
 * PRINCIPLES:
 * - One universal layer, not a separate "drawing feature".
 * - Every input goes through: detect → extract → classify → provenance
 *   → validate → cross-source compare → contradiction detect → project state.
 * - Never invent information that was not successfully extracted.
 * - Never silently reject or ignore information.
 * - Record what was successfully extracted AND what could not be interpreted.
 * - Preserve the original source reference.
 * - Extensible: new parsers/converters can be added without redesigning the system.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 *
 * No external dependencies. No npm packages. Pure types only.
 */

// ─── DOCUMENT SOURCE TYPE ─────────────────────────────────────────────────────

/**
 * The broad category of the input source.
 * Used for routing to the appropriate extraction pathway.
 */
export type DocumentSourceType =
  | 'image'           // photograph, screenshot, scanned document, marked-up image
  | 'drawing'         // technical drawing (architectural, structural, scaffold, etc.)
  | 'pdf'             // PDF document (may contain drawings, reports, specs, photos)
  | 'spreadsheet'     // XLS, XLSX, CSV — measurements, quantities, schedules
  | 'office-document' // DOCX, DOC, RTF, PPT, PPTX — instructions, specs, reports
  | 'text'            // TXT, plain text
  | 'vector'          // SVG — scalable vector graphics
  | 'cad'             // DWG, DXF — CAD drawing formats
  | 'bim'             // IFC, BIM formats
  | 'unknown';        // format not recognised or not determinable

// ─── FORMAT FAMILY ────────────────────────────────────────────────────────────

/**
 * The format family — used for extraction pathway selection.
 * More specific than DocumentSourceType; derived from MIME + extension.
 */
export type FormatFamily =
  | 'jpeg'
  | 'png'
  | 'webp'
  | 'gif'
  | 'bmp'
  | 'tiff'
  | 'svg'
  | 'pdf'
  | 'csv'
  | 'txt'
  | 'rtf'
  | 'xls'
  | 'xlsx'
  | 'doc'
  | 'docx'
  | 'ppt'
  | 'pptx'
  | 'dwg'
  | 'dxf'
  | 'ifc'
  | 'unknown';

// ─── EXTRACTION METHOD ────────────────────────────────────────────────────────

/**
 * How the content was extracted from the source.
 *
 * 'file-reader-text'    — FileReader.readAsText() — plain text content
 * 'file-reader-binary'  — FileReader.readAsArrayBuffer() — binary inspection
 * 'file-reader-dataurl' — FileReader.readAsDataURL() — image display
 * 'image-element'       — HTMLImageElement for dimension detection
 * 'svg-parse'           — SVG XML structure parsing
 * 'metadata-only'       — only file metadata (name, size, type) available
 * 'not-attempted'       — extraction not attempted (format not supported)
 * 'failed'              — extraction attempted but failed
 */
export type ExtractionMethod =
  | 'file-reader-text'
  | 'file-reader-binary'
  | 'file-reader-dataurl'
  | 'image-element'
  | 'svg-parse'
  | 'metadata-only'
  | 'not-attempted'
  | 'failed';

// ─── FACT ORIGIN ──────────────────────────────────────────────────────────────

/**
 * The origin of a fact extracted from a document or visual source.
 *
 * Extends the existing provenance architecture with document-specific origins.
 * These map to the VerificationStatus system in provenance.ts:
 *   DRAWING-DERIVED, DOCUMENT-DERIVED, IMAGE-DERIVED → 'declared' (not yet verified)
 *   CUSTOMER-DECLARED → 'declared'
 *   MEASUREMENT-DERIVED → 'declared' (requires verification)
 *   SYSTEM-INFERRED → 'declared' (lowest confidence; must not be promoted automatically)
 */
export type FactOrigin =
  | 'DRAWING-DERIVED'    // extracted from a technical drawing
  | 'DOCUMENT-DERIVED'   // extracted from a document (PDF, DOCX, etc.)
  | 'IMAGE-DERIVED'      // extracted from a photograph or screenshot
  | 'CUSTOMER-DECLARED'  // stated by the customer in their description
  | 'MEASUREMENT-DERIVED'// a numeric measurement extracted from a source
  | 'SYSTEM-INFERRED';   // inferred by the system from available evidence

// ─── DRAWING TYPE ─────────────────────────────────────────────────────────────

/**
 * The type of technical drawing, where identifiable.
 */
export type DrawingType =
  | 'floor-plan'
  | 'elevation'
  | 'section'
  | 'roof-plan'
  | 'site-plan'
  | 'general-arrangement'
  | 'structural'
  | 'engineering'
  | 'temporary-works'
  | 'scaffold-drawing'
  | 'drainage'
  | 'services'
  | 'detail'
  | 'marked-up'
  | 'revision'
  | 'unknown';

// ─── DOCUMENT TYPE ────────────────────────────────────────────────────────────

/**
 * The type of document, where identifiable.
 */
export type DocumentType =
  | 'drawing'
  | 'specification'
  | 'report'
  | 'certificate'
  | 'quotation'
  | 'schedule'
  | 'correspondence'
  | 'photograph'
  | 'screenshot'
  | 'scanned-document'
  | 'spreadsheet'
  | 'unknown';

// ─── FORMAT DETECTION RESULT ──────────────────────────────────────────────────

/**
 * The result of format detection for an input file.
 *
 * Answers:
 * - What format is this?
 * - What can the browser actually do with it?
 * - What are the limitations?
 */
export interface FormatDetectionResult {
  /** The broad source type category */
  sourceType: DocumentSourceType;

  /** The specific format family */
  formatFamily: FormatFamily;

  /** The detected MIME type (from File.type or inferred from extension) */
  mimeType: string;

  /** The file extension, lower-case, without the dot */
  extension: string;

  /** The original file name */
  fileName: string;

  /** File size in bytes */
  fileSizeBytes: number;

  /**
   * Whether the browser can read this file as text via FileReader.
   * True for: TXT, CSV, SVG, RTF (partial).
   * False for: binary formats (PDF, DOCX, XLSX, DWG, etc.).
   */
  isTextReadable: boolean;

  /**
   * Whether the browser can display this file as an image.
   * True for: JPEG, PNG, WEBP, GIF, BMP, SVG.
   * False for: PDF, DOCX, XLSX, DWG, etc.
   */
  isImageDisplayable: boolean;

  /**
   * Whether a parser is available for this format in the current implementation.
   * True only when actual extraction logic exists.
   * False for formats that are architecturally supported but not yet implemented.
   */
  isParserAvailable: boolean;

  /**
   * Plain-English descriptions of what cannot be extracted from this format
   * with the current implementation.
   * Empty when the format is fully supported.
   */
  limitations: string[];

  /**
   * Whether this format is recognised but not yet parseable.
   * The format is known; a parser could be added; but none exists yet.
   */
  isRecognisedButUnsupported: boolean;
}

// ─── EXTRACTED DIMENSION ──────────────────────────────────────────────────────

/**
 * A dimension extracted from a document or image.
 * Always records the raw value as found — never converted silently.
 */
export interface ExtractedDimension {
  /** The raw value as it appears in the source */
  rawValue: string;

  /** Numeric value if parseable */
  numericValue: number | null;

  /** The unit as stated in the source */
  unit: string | null;

  /** Value converted to metres, if unit is known */
  metresValue: number | null;

  /** Whether the value is approximate */
  isApproximate: boolean;

  /** What this dimension describes */
  subject: string | null;

  /** The dimension type */
  dimensionType: 'length' | 'height' | 'width' | 'area' | 'depth' | 'unknown';

  /** Where in the source this was found (page, region, annotation) */
  location: string | null;

  /** Confidence in the extraction (0.0–1.0) */
  confidence: number;
}

// ─── EXTRACTED ANNOTATION ─────────────────────────────────────────────────────

/**
 * A text annotation, note, or label extracted from a drawing or document.
 */
export interface ExtractedAnnotation {
  /** The raw text of the annotation */
  text: string;

  /** What type of annotation this is */
  annotationType: 'note' | 'label' | 'title' | 'revision' | 'reference' | 'callout' | 'unknown';

  /** Where in the source this was found */
  location: string | null;

  /** Confidence in the extraction (0.0–1.0) */
  confidence: number;
}

// ─── DRAWING METADATA ─────────────────────────────────────────────────────────

/**
 * Metadata extracted from a technical drawing.
 * All fields are null when not found — never invented.
 */
export interface DrawingMetadata {
  /** Drawing title, if found */
  title: string | null;

  /** Drawing number, if found */
  drawingNumber: string | null;

  /** Revision identifier, if found */
  revision: string | null;

  /** Drawing date, if found */
  date: string | null;

  /** Scale, if found (e.g. "1:50", "1:100") */
  scale: string | null;

  /** The type of drawing, if identifiable */
  drawingType: DrawingType;

  /** Project name or reference, if found */
  projectReference: string | null;

  /** Author or practice name, if found */
  author: string | null;
}

// ─── IMAGE METADATA ───────────────────────────────────────────────────────────

/**
 * Metadata about an image file.
 * Extracted from the File object and HTMLImageElement.
 */
export interface ImageMetadata {
  /** Image width in pixels, if determinable */
  widthPx: number | null;

  /** Image height in pixels, if determinable */
  heightPx: number | null;

  /** Whether the image appears to be a photograph (vs a drawing/screenshot) */
  appearsToBePhotograph: boolean | null;

  /** Whether the image appears to contain text */
  appearsToContainText: boolean | null;

  /** Data URL for display (only populated when needed for display) */
  dataUrl: string | null;
}

// ─── SVG STRUCTURE ────────────────────────────────────────────────────────────

/**
 * Basic structure extracted from an SVG file.
 */
export interface SvgStructure {
  /** The viewBox attribute, if present */
  viewBox: string | null;

  /** Width attribute, if present */
  width: string | null;

  /** Height attribute, if present */
  height: string | null;

  /** Number of path elements */
  pathCount: number;

  /** Number of text elements */
  textCount: number;

  /** Number of group elements */
  groupCount: number;

  /** Number of rect elements */
  rectCount: number;

  /** Number of circle elements */
  circleCount: number;

  /** Number of line elements */
  lineCount: number;

  /** All text content found in the SVG */
  textContent: string[];

  /** Title element content, if present */
  title: string | null;

  /** Description element content, if present */
  description: string | null;
}

// ─── TEXT CONTENT ─────────────────────────────────────────────────────────────

/**
 * Text content extracted from a text-readable file.
 */
export interface TextContent {
  /** The full extracted text */
  fullText: string;

  /** Number of characters */
  characterCount: number;

  /** Number of lines */
  lineCount: number;

  /** Whether the content appears to be structured (CSV, table, etc.) */
  appearsStructured: boolean;

  /** Column headers if CSV/structured */
  headers: string[];

  /** Number of data rows if CSV/structured */
  dataRowCount: number;

  /** Detected numbers/measurements in the text */
  detectedNumbers: string[];
}

// ─── EXTRACTION RESULT ────────────────────────────────────────────────────────

/**
 * The result of attempting to extract content from a document or image.
 *
 * Records both what was successfully extracted and what could not be interpreted.
 * Never invents information. Never silently rejects.
 */
export interface ExtractionResult {
  /** Whether extraction was successful (even partially) */
  success: boolean;

  /** The extraction method used */
  method: ExtractionMethod;

  /** Plain-English description of what was extracted */
  extractionSummary: string;

  /** Plain-English descriptions of what could not be extracted */
  extractionLimitations: string[];

  /** Whether extraction was only partial */
  isPartial: boolean;

  // ── Extracted content (null when not applicable or not extractable) ──────

  /** Text content (for text-readable formats) */
  textContent: TextContent | null;

  /** Image metadata (for image formats) */
  imageMetadata: ImageMetadata | null;

  /** SVG structure (for SVG files) */
  svgStructure: SvgStructure | null;

  /** Drawing metadata (for technical drawings, where identifiable) */
  drawingMetadata: DrawingMetadata | null;

  /** Dimensions extracted from the source */
  dimensions: ExtractedDimension[];

  /** Annotations extracted from the source */
  annotations: ExtractedAnnotation[];

  /** Raw error message if extraction failed */
  errorMessage: string | null;
}

// ─── DOCUMENT FACT ────────────────────────────────────────────────────────────

/**
 * A single fact extracted from a document or visual source.
 *
 * Extends the existing DeclaredFact architecture with document-specific fields.
 * Every DocumentFact is also recorded as a DeclaredFact in the session's
 * declaredFacts store, so the existing provenance/conflict system applies.
 */
export interface DocumentFact {
  /** The semantic category of this fact (matches DeclaredFact.factType) */
  factType: string;

  /** The value as extracted from the source */
  extractedValue: string;

  /** The origin of this fact */
  origin: FactOrigin;

  /** The source file this fact came from */
  sourceFileName: string;

  /** The page/sheet/region where this was found, if known */
  sourceLocation: string | null;

  /** Confidence in the extraction (0.0–1.0) */
  confidence: number;

  /** Whether this fact conflicts with an existing session fact */
  hasConflict: boolean;

  /** Plain-English description of the conflict, if any */
  conflictDescription: string | null;

  /** The ID of the DeclaredFact created for this fact in the session store */
  declaredFactId: string | null;
}

// ─── CROSS-SOURCE COMPARISON RESULT ──────────────────────────────────────────

/**
 * The result of comparing extracted information against existing session state.
 */
export interface CrossSourceComparison {
  /** Whether any discrepancies were found */
  hasDiscrepancies: boolean;

  /** Plain-English descriptions of each discrepancy */
  discrepancies: string[];

  /** Facts that match existing session state (corroborating evidence) */
  corroborations: string[];

  /** Facts that are new (not previously known) */
  newFacts: string[];
}

// ─── DOCUMENT INTELLIGENCE RESULT ────────────────────────────────────────────

/**
 * The complete result of processing a document or visual input through
 * the Universal Visual & Document Intelligence Layer.
 *
 * This is what the UI and addDocumentTurn() consume.
 */
export interface DocumentIntelligenceResult {
  /** Stable identifier for this document input */
  inputId: string;

  /** The original file name */
  fileName: string;

  /** The detected format */
  format: FormatDetectionResult;

  /** The extraction result */
  extraction: ExtractionResult;

  /** The document type, where identifiable */
  documentType: DocumentType;

  /** Facts extracted and classified from this source */
  extractedFacts: DocumentFact[];

  /** Cross-source comparison against existing session state */
  crossSourceComparison: CrossSourceComparison;

  /**
   * Plain-English explanation of what the document/image appears to show.
   * Uses evidence-based language:
   *   "The drawing shows..." / "The document states..." / "The photograph appears to show..."
   * Never presents uncertain interpretation as confirmed fact.
   */
  plainEnglishExplanation: string;

  /**
   * The single most useful follow-up question to ask the customer,
   * based on what was extracted and what is still unknown.
   * null when no follow-up is needed.
   */
  suggestedFollowUp: string | null;

  /**
   * Whether the customer should be asked to describe what they see
   * (e.g. for images where automated extraction is limited).
   */
  requestCustomerDescription: boolean;

  /**
   * Professional boundary note, if applicable.
   * e.g. "This drawing shows the proposed layout. For structural safety
   * or building-control compliance, a qualified engineer must be consulted."
   */
  professionalBoundaryNote: string | null;

  /** ISO 8601 timestamp when this was processed */
  processedAt: string;

  /** The customer's description of the document, if provided */
  customerDescription: string | null;
}

// ─── PARSER REGISTRY ──────────────────────────────────────────────────────────

/**
 * Interface for a document parser/converter.
 *
 * The parser registry is extensible: new parsers can be registered without
 * redesigning the system. Each parser handles one or more format families.
 *
 * IMPORTANT: A parser must only be registered when it actually implements
 * extraction logic. Do not register a parser that returns empty results.
 */
export interface DocumentParser {
  /** The format families this parser handles */
  handles: FormatFamily[];

  /** Human-readable name for this parser */
  name: string;

  /**
   * Whether this parser is currently available.
   * A parser may be registered but unavailable (e.g. requires a browser API
   * that is not supported in the current environment).
   */
  isAvailable: boolean;

  /**
   * What this parser can extract.
   * Used to set accurate expectations before attempting extraction.
   */
  capabilities: string[];

  /**
   * What this parser cannot extract.
   * Used to set accurate limitations.
   */
  limitations: string[];
}

// ─── DOCUMENT INPUT ───────────────────────────────────────────────────────────

/**
 * The input to the document intelligence layer.
 *
 * Wraps a File with optional customer context.
 */
export interface DocumentInput {
  /** The file to process */
  file: File;

  /** The customer's description of the file, if provided */
  customerDescription: string | null;

  /** The project ID this input belongs to */
  projectId: string | null;

  /** The participant ID who submitted this input */
  participantId: string | null;

  /** ISO 8601 timestamp when this was submitted */
  submittedAt: string;
}

// ─── FORMAT CAPABILITY ────────────────────────────────────────────────────────

/**
 * Describes what the system can do with a given format.
 * Used to set accurate expectations before processing.
 */
export interface FormatCapability {
  /** The format family */
  formatFamily: FormatFamily;

  /** Whether this format is supported at all */
  isSupported: boolean;

  /** Whether a parser is available */
  hasParser: boolean;

  /** What can be extracted */
  canExtract: string[];

  /** What cannot be extracted */
  cannotExtract: string[];

  /** Whether the file can be displayed to the customer */
  canDisplay: boolean;

  /** The display method, if any */
  displayMethod: 'image' | 'text' | 'svg' | 'none';
}
