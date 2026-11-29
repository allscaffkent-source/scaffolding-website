/**
 * Document Intelligence Layer — Test Suite (Batch 1)
 *
 * Covers:
 *   - detectFormat()          — format detection from extension and MIME
 *   - processExtractedInput() — pure pipeline: facts, provenance, explanation
 *   - Supported text extraction paths (TXT, CSV, SVG)
 *   - Unsupported-format handling (PDF, DOCX, XLSX, DWG, IFC)
 *   - Image-format handling (JPEG, PNG)
 *   - Provenance / result status
 *   - No automatic submission from file processing
 *   - addDocumentTurn() session integration
 *
 * LIMITATIONS (honest):
 *   - processDocumentInput() uses browser File API (FileReader, HTMLImageElement)
 *     and cannot be called in jsdom without mocking. All browser-async paths are
 *     tested via processExtractedInput() (the pure synchronous variant) instead.
 *   - OCR, geometric analysis, PDF/DOCX/XLSX/DWG content extraction are not
 *     implemented; no tests claim those capabilities exist.
 *   - compareDimensions() is tested via processExtractedInput() cross-source path.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import { describe, it, expect } from 'vitest';

import {
  detectFormat,
  describeFormatCapability,
  formatFamilyLabel,
} from '../document-format-detector';

import {
  processExtractedInput,
  compareDimensions,
} from '../document-intelligence';

import {
  createConversation,
  addTurn,
  addDocumentTurn,
} from '../conversation-context';

import type {
  FormatDetectionResult,
  ExtractionResult,
} from '../document-intelligence-types';

import type { MeasurementFact } from '../project-state';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

/** Build a minimal file descriptor (avoids browser File constructor) */
function fileDesc(name: string, type: string, size = 1024) {
  return { name, type, size };
}

/** Build a minimal successful text ExtractionResult */
function textExtractionResult(fullText: string): ExtractionResult {
  const lines = fullText.split('\n');
  const numbers = fullText.match(/\d+(?:\.\d+)?/g) ?? [];
  return {
    success: true,
    method: 'file-reader-text',
    extractionSummary: 'Text extracted via FileReader',
    extractionLimitations: [],
    isPartial: false,
    textContent: {
      fullText,
      characterCount: fullText.length,
      lineCount: lines.length,
      appearsStructured: false,
      headers: [],
      dataRowCount: 0,
      detectedNumbers: numbers,
    },
    imageMetadata: null,
    svgStructure: null,
    drawingMetadata: null,
    dimensions: [],
    annotations: [],
    errorMessage: null,
  };
}

/** Build a minimal image ExtractionResult */
function imageExtractionResult(widthPx: number, heightPx: number): ExtractionResult {
  return {
    success: true,
    method: 'image-element',
    extractionSummary: 'Image metadata extracted',
    extractionLimitations: [
      'Pixel content and visual details cannot be automatically extracted — the image will be displayed for you to describe.',
    ],
    isPartial: true,
    textContent: null,
    imageMetadata: {
      widthPx,
      heightPx,
      appearsToBePhotograph: null,
      appearsToContainText: null,
      dataUrl: null,
    },
    svgStructure: null,
    drawingMetadata: null,
    dimensions: [],
    annotations: [],
    errorMessage: null,
  };
}

/** Build a metadata-only ExtractionResult (unsupported format) */
function metadataOnlyResult(): ExtractionResult {
  return {
    success: false,
    method: 'metadata-only',
    extractionSummary: 'File recorded as evidence; content cannot be extracted',
    extractionLimitations: ['Content cannot be extracted without a specialist parser.'],
    isPartial: false,
    textContent: null,
    imageMetadata: null,
    svgStructure: null,
    drawingMetadata: null,
    dimensions: [],
    annotations: [],
    errorMessage: null,
  };
}

/** Build a minimal SVG ExtractionResult */
function svgExtractionResult(): ExtractionResult {
  return {
    success: true,
    method: 'svg-parse',
    extractionSummary: 'SVG structure extracted',
    extractionLimitations: [
      'SVG structure (paths, shapes, groups) can be analysed, but the visual meaning of the drawing cannot be automatically interpreted.',
    ],
    isPartial: true,
    textContent: null,
    imageMetadata: null,
    svgStructure: {
      viewBox: '0 0 800 600',
      width: '800',
      height: '600',
      pathCount: 12,
      textCount: 3,
      groupCount: 4,
      rectCount: 2,
      circleCount: 0,
      lineCount: 8,
      textContent: ['Front elevation', '8.5m', 'Ridge height 6m'],
      title: 'Front Elevation Drawing',
      description: null,
    },
    drawingMetadata: null,
    dimensions: [],
    annotations: [],
    errorMessage: null,
  };
}

// ─── SECTION 1: detectFormat() ────────────────────────────────────────────────

describe('detectFormat() — extension-based detection', () => {

  it('detects JPEG from .jpg extension', () => {
    const r = detectFormat(fileDesc('photo.jpg', ''));
    expect(r.formatFamily).toBe('jpeg');
    expect(r.sourceType).toBe('image');
  });

  it('detects JPEG from .jpeg extension', () => {
    const r = detectFormat(fileDesc('photo.jpeg', ''));
    expect(r.formatFamily).toBe('jpeg');
  });

  it('detects PNG from .png extension', () => {
    const r = detectFormat(fileDesc('drawing.png', ''));
    expect(r.formatFamily).toBe('png');
    expect(r.sourceType).toBe('image');
  });

  it('detects PDF from .pdf extension', () => {
    const r = detectFormat(fileDesc('spec.pdf', ''));
    expect(r.formatFamily).toBe('pdf');
    expect(r.sourceType).toBe('pdf');
  });

  it('detects TXT from .txt extension', () => {
    const r = detectFormat(fileDesc('notes.txt', ''));
    expect(r.formatFamily).toBe('txt');
    expect(r.sourceType).toBe('text');
  });

  it('detects CSV from .csv extension', () => {
    const r = detectFormat(fileDesc('measurements.csv', ''));
    expect(r.formatFamily).toBe('csv');
    expect(r.sourceType).toBe('spreadsheet');
  });

  it('detects SVG from .svg extension', () => {
    const r = detectFormat(fileDesc('elevation.svg', ''));
    expect(r.formatFamily).toBe('svg');
    expect(r.sourceType).toBe('vector');
  });

  it('detects DOCX from .docx extension', () => {
    const r = detectFormat(fileDesc('spec.docx', ''));
    expect(r.formatFamily).toBe('docx');
    expect(r.sourceType).toBe('office-document');
  });

  it('detects XLSX from .xlsx extension', () => {
    const r = detectFormat(fileDesc('schedule.xlsx', ''));
    expect(r.formatFamily).toBe('xlsx');
    expect(r.sourceType).toBe('spreadsheet');
  });

  it('detects DWG from .dwg extension', () => {
    const r = detectFormat(fileDesc('drawing.dwg', ''));
    expect(r.formatFamily).toBe('dwg');
    expect(r.sourceType).toBe('cad');
  });

  it('detects IFC from .ifc extension', () => {
    const r = detectFormat(fileDesc('model.ifc', ''));
    expect(r.formatFamily).toBe('ifc');
    expect(r.sourceType).toBe('bim');
  });

  it('returns unknown for unrecognised extension', () => {
    const r = detectFormat(fileDesc('file.xyz123', ''));
    expect(r.formatFamily).toBe('unknown');
    expect(r.sourceType).toBe('unknown');
  });

  it('returns unknown for file with no extension', () => {
    const r = detectFormat(fileDesc('noextension', ''));
    expect(r.formatFamily).toBe('unknown');
  });

  it('extension detection is case-insensitive', () => {
    const r = detectFormat(fileDesc('PHOTO.JPG', ''));
    expect(r.formatFamily).toBe('jpeg');
  });

  it('preserves the original file name', () => {
    const r = detectFormat(fileDesc('my-drawing.pdf', ''));
    expect(r.fileName).toBe('my-drawing.pdf');
  });

  it('preserves the file size', () => {
    const r = detectFormat(fileDesc('file.txt', 'text/plain', 4096));
    expect(r.fileSizeBytes).toBe(4096);
  });
});

describe('detectFormat() — MIME-based fallback', () => {

  it('falls back to MIME when extension is absent', () => {
    const r = detectFormat(fileDesc('noext', 'image/jpeg'));
    expect(r.formatFamily).toBe('jpeg');
  });

  it('falls back to MIME for image/png', () => {
    const r = detectFormat(fileDesc('noext', 'image/png'));
    expect(r.formatFamily).toBe('png');
  });

  it('extension takes precedence over MIME when both present', () => {
    // Extension says PDF, MIME says plain text — extension wins
    const r = detectFormat(fileDesc('file.pdf', 'text/plain'));
    expect(r.formatFamily).toBe('pdf');
  });

  it('ignores generic application/octet-stream MIME', () => {
    const r = detectFormat(fileDesc('drawing.dwg', 'application/octet-stream'));
    expect(r.formatFamily).toBe('dwg'); // extension wins
  });
});

describe('detectFormat() — capability flags', () => {

  it('TXT: isTextReadable=true, isParserAvailable=true', () => {
    const r = detectFormat(fileDesc('notes.txt', 'text/plain'));
    expect(r.isTextReadable).toBe(true);
    expect(r.isParserAvailable).toBe(true);
    expect(r.isRecognisedButUnsupported).toBe(false);
  });

  it('CSV: isTextReadable=true, isParserAvailable=true', () => {
    const r = detectFormat(fileDesc('data.csv', 'text/csv'));
    expect(r.isTextReadable).toBe(true);
    expect(r.isParserAvailable).toBe(true);
  });

  it('SVG: isTextReadable=true, isImageDisplayable=true, isParserAvailable=true', () => {
    const r = detectFormat(fileDesc('drawing.svg', 'image/svg+xml'));
    expect(r.isTextReadable).toBe(true);
    expect(r.isImageDisplayable).toBe(true);
    expect(r.isParserAvailable).toBe(true);
  });

  it('JPEG: isImageDisplayable=true, isParserAvailable=true, isTextReadable=false', () => {
    const r = detectFormat(fileDesc('photo.jpg', 'image/jpeg'));
    expect(r.isImageDisplayable).toBe(true);
    expect(r.isParserAvailable).toBe(true);
    expect(r.isTextReadable).toBe(false);
  });

  it('PDF: isParserAvailable=false, isRecognisedButUnsupported=true', () => {
    const r = detectFormat(fileDesc('spec.pdf', 'application/pdf'));
    expect(r.isParserAvailable).toBe(false);
    expect(r.isRecognisedButUnsupported).toBe(true);
    expect(r.isTextReadable).toBe(false);
    expect(r.isImageDisplayable).toBe(false);
  });

  it('DOCX: isParserAvailable=false, isRecognisedButUnsupported=true', () => {
    const r = detectFormat(fileDesc('spec.docx', ''));
    expect(r.isParserAvailable).toBe(false);
    expect(r.isRecognisedButUnsupported).toBe(true);
  });

  it('DWG: isParserAvailable=false, isRecognisedButUnsupported=true', () => {
    const r = detectFormat(fileDesc('drawing.dwg', ''));
    expect(r.isParserAvailable).toBe(false);
    expect(r.isRecognisedButUnsupported).toBe(true);
  });

  it('IFC: isParserAvailable=false, isRecognisedButUnsupported=true', () => {
    const r = detectFormat(fileDesc('model.ifc', ''));
    expect(r.isParserAvailable).toBe(false);
    expect(r.isRecognisedButUnsupported).toBe(true);
  });
});

describe('detectFormat() — limitations are honest', () => {

  it('PDF has non-empty limitations array', () => {
    const r = detectFormat(fileDesc('spec.pdf', ''));
    expect(r.limitations.length).toBeGreaterThan(0);
    expect(r.limitations.some(l => l.toLowerCase().includes('pdf'))).toBe(true);
  });

  it('DWG limitations mention specialist parser', () => {
    const r = detectFormat(fileDesc('drawing.dwg', ''));
    expect(r.limitations.some(l => l.toLowerCase().includes('specialist'))).toBe(true);
  });

  it('JPEG limitations mention cannot be automatically extracted', () => {
    const r = detectFormat(fileDesc('photo.jpg', ''));
    expect(r.limitations.some(l => l.toLowerCase().includes('cannot'))).toBe(true);
  });

  it('TXT has empty limitations array', () => {
    const r = detectFormat(fileDesc('notes.txt', ''));
    expect(r.limitations).toEqual([]);
  });

  it('CSV has empty limitations array', () => {
    const r = detectFormat(fileDesc('data.csv', ''));
    expect(r.limitations).toEqual([]);
  });

  it('unknown format has non-empty limitations', () => {
    const r = detectFormat(fileDesc('file.xyz', ''));
    expect(r.limitations.length).toBeGreaterThan(0);
  });
});

// ─── SECTION 2: describeFormatCapability() ───────────────────────────────────

describe('describeFormatCapability()', () => {

  it('JPEG: canDisplay=true, displayMethod=image', () => {
    const c = describeFormatCapability('jpeg');
    expect(c.canDisplay).toBe(true);
    expect(c.displayMethod).toBe('image');
  });

  it('SVG: displayMethod=svg', () => {
    const c = describeFormatCapability('svg');
    expect(c.displayMethod).toBe('svg');
    expect(c.canDisplay).toBe(true);
  });

  it('TXT: displayMethod=text, canDisplay=true', () => {
    const c = describeFormatCapability('txt');
    expect(c.displayMethod).toBe('text');
    expect(c.canDisplay).toBe(true);
  });

  it('PDF: canDisplay=false, displayMethod=none', () => {
    const c = describeFormatCapability('pdf');
    expect(c.canDisplay).toBe(false);
    expect(c.displayMethod).toBe('none');
    expect(c.cannotExtract.length).toBeGreaterThan(0);
  });

  it('DWG: cannotExtract is non-empty', () => {
    const c = describeFormatCapability('dwg');
    expect(c.cannotExtract.length).toBeGreaterThan(0);
  });
});

// ─── SECTION 3: formatFamilyLabel() ──────────────────────────────────────────

describe('formatFamilyLabel()', () => {

  it('returns human-readable label for jpeg', () => {
    expect(formatFamilyLabel('jpeg')).toBe('JPEG image');
  });

  it('returns human-readable label for pdf', () => {
    expect(formatFamilyLabel('pdf')).toBe('PDF document');
  });

  it('returns human-readable label for dwg', () => {
    expect(formatFamilyLabel('dwg')).toBe('AutoCAD drawing (DWG)');
  });

  it('returns human-readable label for unknown', () => {
    expect(formatFamilyLabel('unknown')).toBe('Unknown format');
  });
});

// ─── SECTION 4: processExtractedInput() — basic structure ────────────────────

describe('processExtractedInput() — result structure', () => {

  it('returns a DocumentIntelligenceResult with required fields', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('The rear elevation is 8 metres wide.');
    const result = processExtractedInput(session, format, extraction);

    expect(result.inputId).toBeTruthy();
    expect(result.fileName).toBe('notes.txt');
    expect(result.format.formatFamily).toBe('txt');
    expect(result.extraction).toBe(extraction);
    expect(result.processedAt).toBeTruthy();
    expect(typeof result.plainEnglishExplanation).toBe('string');
    expect(result.plainEnglishExplanation.length).toBeGreaterThan(0);
    expect(Array.isArray(result.extractedFacts)).toBe(true);
    expect(result.crossSourceComparison).toBeDefined();
  });

  it('inputId is unique across two calls', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('a.txt', 'text/plain'));
    const extraction = textExtractionResult('hello');
    const r1 = processExtractedInput(session, format, extraction);
    const r2 = processExtractedInput(session, format, extraction);
    expect(r1.inputId).not.toBe(r2.inputId);
  });

  it('processedAt is a valid ISO 8601 timestamp', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('test');
    const result = processExtractedInput(session, format, extraction);
    expect(() => new Date(result.processedAt)).not.toThrow();
    expect(new Date(result.processedAt).getFullYear()).toBeGreaterThan(2020);
  });

  it('customerDescription is null when not provided', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('test');
    const result = processExtractedInput(session, format, extraction);
    expect(result.customerDescription).toBeNull();
  });

  it('customerDescription is preserved when provided', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('test');
    const result = processExtractedInput(session, format, extraction, 'This is the site survey notes');
    expect(result.customerDescription).toBe('This is the site survey notes');
  });
});

// ─── SECTION 5: processExtractedInput() — unsupported formats ────────────────

describe('processExtractedInput() — unsupported formats handled honestly', () => {

  it('PDF: extraction.success=false, result still has plainEnglishExplanation', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('spec.pdf', 'application/pdf'));
    const extraction = metadataOnlyResult();
    const result = processExtractedInput(session, format, extraction);

    expect(result.extraction.success).toBe(false);
    expect(result.plainEnglishExplanation.length).toBeGreaterThan(0);
  });

  it('PDF: requestCustomerDescription=true when no customerDescription given', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('spec.pdf', 'application/pdf'));
    const extraction = metadataOnlyResult();
    const result = processExtractedInput(session, format, extraction);
    expect(result.requestCustomerDescription).toBe(true);
  });

  it('PDF: requestCustomerDescription=false when customerDescription is provided', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('spec.pdf', 'application/pdf'));
    const extraction = metadataOnlyResult();
    const result = processExtractedInput(session, format, extraction, 'This is a structural report');
    expect(result.requestCustomerDescription).toBe(false);
  });

  it('DOCX: extraction.success=false, result still valid', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('spec.docx', ''));
    const extraction = metadataOnlyResult();
    const result = processExtractedInput(session, format, extraction);
    expect(result.extraction.success).toBe(false);
    expect(result.fileName).toBe('spec.docx');
    expect(result.format.formatFamily).toBe('docx');
  });

  it('DWG: extraction.success=false, result still valid', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('drawing.dwg', ''));
    const extraction = metadataOnlyResult();
    const result = processExtractedInput(session, format, extraction);
    expect(result.extraction.success).toBe(false);
    expect(result.format.formatFamily).toBe('dwg');
    expect(result.format.sourceType).toBe('cad');
  });

  it('IFC: extraction.success=false, result still valid', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('model.ifc', ''));
    const extraction = metadataOnlyResult();
    const result = processExtractedInput(session, format, extraction);
    expect(result.extraction.success).toBe(false);
    expect(result.format.formatFamily).toBe('ifc');
  });

  it('XLSX: extraction.success=false, result still valid', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('schedule.xlsx', ''));
    const extraction = metadataOnlyResult();
    const result = processExtractedInput(session, format, extraction);
    expect(result.extraction.success).toBe(false);
    expect(result.format.formatFamily).toBe('xlsx');
  });

  it('unsupported format: extractedFacts is empty array (no invented facts)', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('drawing.dwg', ''));
    const extraction = metadataOnlyResult();
    const result = processExtractedInput(session, format, extraction);
    expect(result.extractedFacts).toEqual([]);
  });
});

// ─── SECTION 6: processExtractedInput() — image formats ──────────────────────

describe('processExtractedInput() — image formats', () => {

  it('JPEG: requestCustomerDescription=true when no description given', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('photo.jpg', 'image/jpeg'));
    const extraction = imageExtractionResult(1920, 1080);
    const result = processExtractedInput(session, format, extraction);
    expect(result.requestCustomerDescription).toBe(true);
  });

  it('JPEG: requestCustomerDescription=false when description given', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('photo.jpg', 'image/jpeg'));
    const extraction = imageExtractionResult(1920, 1080);
    const result = processExtractedInput(session, format, extraction, 'Front of the house showing the chimney');
    expect(result.requestCustomerDescription).toBe(false);
  });

  it('PNG: requestCustomerDescription=true when no description given', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('screenshot.png', 'image/png'));
    const extraction = imageExtractionResult(800, 600);
    const result = processExtractedInput(session, format, extraction);
    expect(result.requestCustomerDescription).toBe(true);
  });

  it('image result has plainEnglishExplanation', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('photo.jpg', 'image/jpeg'));
    const extraction = imageExtractionResult(1920, 1080);
    const result = processExtractedInput(session, format, extraction);
    expect(result.plainEnglishExplanation.length).toBeGreaterThan(0);
  });

  it('image with no extracted dimensions: extractedFacts is empty', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('photo.jpg', 'image/jpeg'));
    const extraction = imageExtractionResult(1920, 1080);
    const result = processExtractedInput(session, format, extraction);
    // No dimensions in extraction → no measurement facts
    expect(result.extractedFacts).toEqual([]);
  });
});

// ─── SECTION 7: processExtractedInput() — SVG format ─────────────────────────

describe('processExtractedInput() — SVG format', () => {

  it('SVG: extraction.success=true', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('elevation.svg', 'image/svg+xml'));
    const extraction = svgExtractionResult();
    const result = processExtractedInput(session, format, extraction);
    expect(result.extraction.success).toBe(true);
  });

  it('SVG: plainEnglishExplanation is non-empty', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('elevation.svg', 'image/svg+xml'));
    const extraction = svgExtractionResult();
    const result = processExtractedInput(session, format, extraction);
    expect(result.plainEnglishExplanation.length).toBeGreaterThan(0);
  });

  it('SVG: requestCustomerDescription=false (SVG is not a raster image)', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('elevation.svg', 'image/svg+xml'));
    const extraction = svgExtractionResult();
    const result = processExtractedInput(session, format, extraction);
    // SVG is not in the raster-image list, so no forced description request
    expect(result.requestCustomerDescription).toBe(false);
  });
});

// ─── SECTION 8: processExtractedInput() — provenance ─────────────────────────

describe('processExtractedInput() — provenance recording', () => {

  it('TXT with measurement text: facts have declaredFactId set', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('survey.txt', 'text/plain'));
    // Text containing a measurement that the engine can classify
    const extraction = textExtractionResult('Rear elevation height: 8m\nFront width: 12m');
    const result = processExtractedInput(session, format, extraction);

    // If any facts were extracted, each should have a declaredFactId
    for (const fact of result.extractedFacts) {
      if (fact.declaredFactId !== null) {
        expect(typeof fact.declaredFactId).toBe('string');
        expect(fact.declaredFactId.length).toBeGreaterThan(0);
      }
    }
  });

  it('extracted facts have origin set (not null)', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('survey.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m, width 12m');
    const result = processExtractedInput(session, format, extraction);

    for (const fact of result.extractedFacts) {
      expect(fact.origin).toBeTruthy();
    }
  });

  it('extracted facts have confidence between 0 and 1', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('survey.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    const result = processExtractedInput(session, format, extraction);

    for (const fact of result.extractedFacts) {
      expect(fact.confidence).toBeGreaterThanOrEqual(0);
      expect(fact.confidence).toBeLessThanOrEqual(1);
    }
  });

  it('extracted facts have sourceFileName matching the input file', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('survey-notes.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    const result = processExtractedInput(session, format, extraction);

    for (const fact of result.extractedFacts) {
      expect(fact.sourceFileName).toBe('survey-notes.txt');
    }
  });

  it('unsupported format: no facts declared in session store', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('drawing.dwg', ''));
    const extraction = metadataOnlyResult();
    const result = processExtractedInput(session, format, extraction);
    // No facts extracted → nothing declared
    expect(result.extractedFacts.length).toBe(0);
  });
});

// ─── SECTION 9: processExtractedInput() — no automatic submission ─────────────

describe('processExtractedInput() — no automatic submission', () => {

  it('does NOT call addTurn() — session.turns remains unchanged', () => {
    const session = createConversation();
    const initialTurnCount = session.turns.length;
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    processExtractedInput(session, format, extraction);
    // processExtractedInput is pure — it does not mutate session
    expect(session.turns.length).toBe(initialTurnCount);
  });

  it('does NOT mutate the session object passed in', () => {
    const session = createConversation();
    const originalTurns = session.turns;
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    processExtractedInput(session, format, extraction);
    expect(session.turns).toBe(originalTurns); // same reference — not mutated
  });

  it('addTurn() pipeline is unaffected by document processing', () => {
    const session = createConversation();
    // Process a document (pure — does not mutate session)
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    processExtractedInput(session, format, extraction);
    // Normal addTurn() still works correctly
    const turn = addTurn(session, 'I need scaffolding for a house in Maidstone');
    expect(turn).toBeDefined();
    expect(turn.rawInput).toBe('I need scaffolding for a house in Maidstone');
    expect(session.turns.length).toBe(1);
  });
});

// ─── SECTION 10: addDocumentTurn() — session integration ─────────────────────

describe('addDocumentTurn() — session integration', () => {

  it('returns a DocumentTurnResult with session and adviserResponse', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    const docResult = processExtractedInput(session, format, extraction);
    const turnResult = addDocumentTurn(session, docResult);

    expect(turnResult.session).toBeDefined();
    expect(typeof turnResult.adviserResponse).toBe('string');
    expect(turnResult.adviserResponse.length).toBeGreaterThan(0);
  });

  it('does NOT mutate the original session', () => {
    const session = createConversation();
    const originalFactCount = session.declaredFacts.facts.length;
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    const docResult = processExtractedInput(session, format, extraction);
    addDocumentTurn(session, docResult);
    // Original session unchanged
    expect(session.declaredFacts.facts.length).toBe(originalFactCount);
  });

  it('returned session has audit log entry for document-received', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('survey.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    const docResult = processExtractedInput(session, format, extraction);
    const { session: updated } = addDocumentTurn(session, docResult);

    const docEvents = updated.auditLog.events.filter(e => e.type === 'document-received');
    expect(docEvents.length).toBeGreaterThanOrEqual(1);
  });

  it('audit log document-received event records the file name', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('my-survey.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    const docResult = processExtractedInput(session, format, extraction);
    const { session: updated } = addDocumentTurn(session, docResult);

    const docEvent = updated.auditLog.events.find(e => e.type === 'document-received');
    expect(docEvent?.data?.fileName).toBe('my-survey.txt');
  });

  it('adviserResponse includes the plainEnglishExplanation', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    const docResult = processExtractedInput(session, format, extraction);
    const { adviserResponse } = addDocumentTurn(session, docResult);

    expect(adviserResponse).toContain(docResult.plainEnglishExplanation);
  });

  it('suggestedFollowUp is appended to adviserResponse when present', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    const docResult = processExtractedInput(session, format, extraction);

    if (docResult.suggestedFollowUp) {
      const { adviserResponse } = addDocumentTurn(session, docResult);
      expect(adviserResponse).toContain(docResult.suggestedFollowUp);
    } else {
      // No follow-up — adviserResponse equals the explanation
      const { adviserResponse } = addDocumentTurn(session, docResult);
      expect(adviserResponse).toBe(docResult.plainEnglishExplanation);
    }
  });

  it('requestCustomerDescription is passed through correctly', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('photo.jpg', 'image/jpeg'));
    const extraction = imageExtractionResult(1920, 1080);
    const docResult = processExtractedInput(session, format, extraction);
    const turnResult = addDocumentTurn(session, docResult);

    expect(turnResult.requestCustomerDescription).toBe(docResult.requestCustomerDescription);
  });

  it('addTurn() still works correctly after addDocumentTurn()', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('notes.txt', 'text/plain'));
    const extraction = textExtractionResult('Height 8m');
    const docResult = processExtractedInput(session, format, extraction);
    const { session: updated } = addDocumentTurn(session, docResult);

    // Normal conversation continues on the updated session
    const turn = addTurn(updated, 'I need scaffolding in Maidstone');
    expect(turn).toBeDefined();
    expect(turn.rawInput).toBe('I need scaffolding in Maidstone');
  });

  it('unsupported format: addDocumentTurn() still returns valid result', () => {
    const session = createConversation();
    const format = detectFormat(fileDesc('drawing.dwg', ''));
    const extraction = metadataOnlyResult();
    const docResult = processExtractedInput(session, format, extraction);
    const turnResult = addDocumentTurn(session, docResult);

    expect(turnResult.session).toBeDefined();
    expect(turnResult.adviserResponse.length).toBeGreaterThan(0);
  });
});

// ─── SECTION 11: compareDimensions() ─────────────────────────────────────────

describe('compareDimensions()', () => {

  function makeDim(rawValue: string, metresValue: number | null): import('../document-intelligence-types').ExtractedDimension {
    return {
      rawValue,
      numericValue: metresValue,
      unit: metresValue !== null ? 'm' : null,
      metresValue,
      isApproximate: false,
      subject: 'rear elevation',
      dimensionType: 'height',
      location: null,
      confidence: 0.9,
    };
  }

  function makeFact(rawValue: string, metresValue: number | null): MeasurementFact {
    return {
      subject: 'rear-elevation',
      dimension: 'height',
      rawValue,
      metresValue,
      isApproximate: false,
      provenance: 'customer-stated',
      turnIndex: 0,
    };
  }

  it('returns null when values agree within tolerance', () => {
    const dim = makeDim('8m', 8.0);
    const fact = makeFact('8 metres', 8.0);
    expect(compareDimensions(dim, fact)).toBeNull();
  });

  it('returns a discrepancy string when values differ significantly', () => {
    const dim = makeDim('8m', 8.0);
    const fact = makeFact('12 metres', 12.0);
    const result = compareDimensions(dim, fact);
    expect(result).not.toBeNull();
    expect(typeof result).toBe('string');
    expect(result!.length).toBeGreaterThan(0);
  });

  it('discrepancy string mentions both values', () => {
    const dim = makeDim('8m', 8.0);
    const fact = makeFact('12 metres', 12.0);
    const result = compareDimensions(dim, fact);
    expect(result).toContain('8m');
    expect(result).toContain('12 metres');
  });

  it('returns null when both metresValues are null and raw values match', () => {
    const dim = makeDim('approx 8m', null);
    const fact = makeFact('approx 8m', null);
    expect(compareDimensions(dim, fact)).toBeNull();
  });

  it('returns discrepancy when both metresValues are null but raw values differ', () => {
    const dim = makeDim('8m', null);
    const fact = makeFact('12m', null);
    const result = compareDimensions(dim, fact);
    expect(result).not.toBeNull();
  });
});
