/**
 * Universal Visual & Document Intelligence Layer — Document Extractor
 *
 * Async extraction pipeline. Extracts content from a file using the
 * appropriate method for its format.
 *
 * WHAT IS ACTUALLY IMPLEMENTED:
 *   TXT, CSV     — full text extraction via FileReader.readAsText()
 *   SVG          — text extraction + structural analysis (element counts,
 *                  viewBox, text content, title, description)
 *   JPEG, PNG,   — image metadata via HTMLImageElement (dimensions, data URL)
 *   WEBP, GIF,   — pixel content NOT extracted; image displayed for customer
 *   BMP          — to describe
 *
 * WHAT IS ARCHITECTURALLY SUPPORTED BUT NOT YET IMPLEMENTED:
 *   PDF, DOCX, DOC, XLSX, XLS, RTF, PPT, PPTX, TIFF
 *   DWG, DXF, IFC
 *   → These return an honest 'unsupported' result with limitation notes.
 *   → A parser can be added for any of these without redesigning the system.
 *
 * PRINCIPLES:
 * - Never invent content.
 * - Never silently reject — always return a result, even for unsupported formats.
 * - Record what was successfully extracted AND what could not be interpreted.
 * - isPartial = true when some content was extracted but not all.
 * - success = false only when extraction was attempted and failed entirely.
 * - success = true even for unsupported formats (the metadata was recorded).
 *
 * ENVIRONMENT:
 * - Runs in the browser only (uses FileReader, HTMLImageElement, DOMParser).
 * - Not safe to call in SSR/Node.js context.
 * - The caller (document-intelligence.ts) is responsible for environment checks.
 *
 * No external dependencies. No npm packages.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import type {
  ExtractionResult,
  ExtractionMethod,
  TextContent,
  ImageMetadata,
  SvgStructure,
  ExtractedDimension,
  ExtractedAnnotation,
} from './document-intelligence-types';
import type { FormatDetectionResult } from './document-intelligence-types';

// ─── DIMENSION EXTRACTION HELPERS ─────────────────────────────────────────────

/**
 * Patterns for detecting measurements in text.
 * Covers metric and imperial, with and without spaces.
 */
const DIMENSION_PATTERNS: RegExp[] = [
  // Metric: 3.5m, 3.5 m, 3.5 metres, 3.5 meter, 3500mm, 3500 mm
  // eslint-disable-next-line security/detect-unsafe-regex
  /\b(\d+(?:\.\d+)?)\s*(mm|cm|m|metres?|meters?)\b/gi,
  // Imperial: 12ft, 12 ft, 12 feet, 12', 12'6", 12 foot
  // eslint-disable-next-line security/detect-unsafe-regex
  /\b(\d+(?:\.\d+)?)\s*(ft|feet|foot|'|inches?|in|")\b/gi,
  // Bare numbers that look like dimensions (e.g. "width 6.5")
  // eslint-disable-next-line security/detect-unsafe-regex
  /\b(?:width|height|length|depth|span|rise|run|pitch)\s+(\d+(?:\.\d+)?)\b/gi,
];

/**
 * Extract dimension strings from text.
 * Returns raw strings — never converts units silently.
 */
function extractDimensionStrings(text: string): string[] {
  const found = new Set<string>();
  for (const pattern of DIMENSION_PATTERNS) {
    const matches = text.matchAll(new RegExp(pattern.source, 'gi'));
    for (const m of matches) {
      found.add(m[0].trim());
    }
  }
  return [...found];
}

/**
 * Parse a dimension string into a structured ExtractedDimension.
 * Returns null if the string cannot be parsed.
 */
function parseDimensionString(raw: string, subject: string | null): ExtractedDimension | null {
  const trimmed = raw.trim();

  // Try to extract numeric value and unit
  // eslint-disable-next-line security/detect-unsafe-regex
  const metricMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*(mm|cm|m|metres?|meters?)$/i);
  // eslint-disable-next-line security/detect-unsafe-regex
  const imperialMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*(ft|feet|foot|'|inches?|in|")$/i);
  // eslint-disable-next-line security/detect-unsafe-regex
  const labelMatch = trimmed.match(/^(?:width|height|length|depth|span)\s+(\d+(?:\.\d+)?)$/i);

  let numericValue: number | null = null;
  let unit: string | null = null;
  let metresValue: number | null = null;

  if (metricMatch) {
    numericValue = parseFloat(metricMatch[1]);
    unit = metricMatch[2].toLowerCase();
    if (unit === 'mm') metresValue = numericValue / 1000;
    else if (unit === 'cm') metresValue = numericValue / 100;
    else if (unit === 'm' || unit.startsWith('metre') || unit.startsWith('meter')) metresValue = numericValue;
  } else if (imperialMatch) {
    numericValue = parseFloat(imperialMatch[1]);
    unit = imperialMatch[2].toLowerCase();
    if (unit === 'ft' || unit === 'feet' || unit === 'foot' || unit === "'") {
      metresValue = numericValue * 0.3048;
    } else if (unit === 'in' || unit === 'inches' || unit === '"') {
      metresValue = numericValue * 0.0254;
    }
  } else if (labelMatch) {
    numericValue = parseFloat(labelMatch[1]);
    unit = null;
    metresValue = null;
  } else {
    return null;
  }

  // Determine dimension type from context
  let dimensionType: ExtractedDimension['dimensionType'] = 'unknown';
  const lower = trimmed.toLowerCase();
  if (lower.includes('height') || lower.includes('rise')) dimensionType = 'height';
  else if (lower.includes('width') || lower.includes('span')) dimensionType = 'width';
  else if (lower.includes('length') || lower.includes('run')) dimensionType = 'length';
  else if (lower.includes('depth')) dimensionType = 'depth';

  return {
    rawValue: trimmed,
    numericValue,
    unit,
    metresValue,
    isApproximate: /\b(about|approx|approximately|roughly|around|circa|~)\b/i.test(trimmed),
    subject,
    dimensionType,
    location: null,
    confidence: metricMatch || imperialMatch ? 0.85 : 0.5,
  };
}

// ─── TEXT CONTENT EXTRACTION ──────────────────────────────────────────────────

/**
 * Extract structured content from plain text.
 * Used for TXT and CSV files.
 */
function analyseTextContent(text: string, isCsv: boolean): TextContent {
  const lines = text.split(/\r?\n/);
  const nonEmptyLines = lines.filter(l => l.trim().length > 0);

  let headers: string[] = [];
  let dataRowCount = 0;
  let appearsStructured = false;

  if (isCsv && nonEmptyLines.length > 0) {
    // Parse CSV headers from first non-empty line
    const firstLine = nonEmptyLines[0];
    // Simple CSV split — handles quoted fields approximately
    headers = firstLine.split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
    dataRowCount = Math.max(0, nonEmptyLines.length - 1);
    appearsStructured = headers.length > 1;
  } else {
    // Check if text looks structured (tab-separated, pipe-separated, etc.)
    const tabCount = (text.match(/\t/g) || []).length;
    const pipeCount = (text.match(/\|/g) || []).length;
    appearsStructured = tabCount > 5 || pipeCount > 5;
  }

  // Extract dimension strings
  const detectedNumbers = extractDimensionStrings(text);

  return {
    fullText: text,
    characterCount: text.length,
    lineCount: lines.length,
    appearsStructured,
    headers,
    dataRowCount,
    detectedNumbers,
  };
}

// ─── SVG STRUCTURE EXTRACTION ─────────────────────────────────────────────────

/**
 * Extract structural information from an SVG file.
 * Uses DOMParser — browser only.
 */
function extractSvgStructure(svgText: string): SvgStructure {
  let viewBox: string | null = null;
  let width: string | null = null;
  let height: string | null = null;
  let pathCount = 0;
  let textCount = 0;
  let groupCount = 0;
  let rectCount = 0;
  let circleCount = 0;
  let lineCount = 0;
  const textContent: string[] = [];
  let title: string | null = null;
  let description: string | null = null;

  try {
    // Use DOMParser if available (browser environment)
    if (typeof DOMParser !== 'undefined') {
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgText, 'image/svg+xml');
      const svgEl = doc.documentElement;

      viewBox = svgEl.getAttribute('viewBox');
      width = svgEl.getAttribute('width');
      height = svgEl.getAttribute('height');

      pathCount = doc.querySelectorAll('path').length;
      textCount = doc.querySelectorAll('text, tspan').length;
      groupCount = doc.querySelectorAll('g').length;
      rectCount = doc.querySelectorAll('rect').length;
      circleCount = doc.querySelectorAll('circle, ellipse').length;
      lineCount = doc.querySelectorAll('line, polyline, polygon').length;

      // Extract text content
      const textEls = doc.querySelectorAll('text, tspan, title, desc');
      textEls.forEach(el => {
        const t = el.textContent?.trim();
        if (t && t.length > 0) textContent.push(t);
      });

      const titleEl = doc.querySelector('title');
      title = titleEl?.textContent?.trim() ?? null;

      const descEl = doc.querySelector('desc');
      description = descEl?.textContent?.trim() ?? null;
    } else {
      // Fallback: regex-based extraction for non-browser environments (testing)
      viewBox = svgText.match(/viewBox=["']([^"']+)["']/)?.[1] ?? null;
      width = svgText.match(/\bwidth=["']([^"']+)["']/)?.[1] ?? null;
      height = svgText.match(/\bheight=["']([^"']+)["']/)?.[1] ?? null;
      pathCount = (svgText.match(/<path\b/gi) || []).length;
      textCount = (svgText.match(/<text\b/gi) || []).length;
      groupCount = (svgText.match(/<g\b/gi) || []).length;
      rectCount = (svgText.match(/<rect\b/gi) || []).length;
      circleCount = (svgText.match(/<circle\b/gi) || []).length;
      lineCount = (svgText.match(/<line\b/gi) || []).length;

      // Extract text content via regex
      const textMatches = svgText.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/gi);
      for (const m of textMatches) {
        const t = m[1].replace(/<[^>]+>/g, '').trim();
        if (t) textContent.push(t);
      }

      const titleMatch = svgText.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      title = titleMatch ? titleMatch[1].trim() : null;

      const descMatch = svgText.match(/<desc[^>]*>([\s\S]*?)<\/desc>/i);
      description = descMatch ? descMatch[1].trim() : null;
    }
  } catch {
    // Parsing failed — return what we have
  }

  return {
    viewBox,
    width,
    height,
    pathCount,
    textCount,
    groupCount,
    rectCount,
    circleCount,
    lineCount,
    textContent: [...new Set(textContent)], // deduplicate
    title,
    description,
  };
}

// ─── IMAGE DIMENSION EXTRACTION ───────────────────────────────────────────────

/**
 * Extract image dimensions from a data URL using HTMLImageElement.
 * Returns a promise that resolves with width/height, or null on failure.
 * Browser only.
 */
function extractImageDimensions(dataUrl: string): Promise<{ width: number; height: number } | null> {
  return new Promise(resolve => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    const timeout = setTimeout(() => {
      resolve(null);
    }, 5000);
    img.onload = () => {
      clearTimeout(timeout);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      clearTimeout(timeout);
      resolve(null);
    };
    img.src = dataUrl;
  });
}

// ─── FILE READER HELPERS ──────────────────────────────────────────────────────

/**
 * Read a file as text using FileReader.
 * Returns a promise that resolves with the text content, or rejects on error.
 * Browser only.
 */
function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof FileReader === 'undefined') {
      reject(new Error('FileReader not available'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('FileReader error'));
    reader.readAsText(file, 'utf-8');
  });
}

/**
 * Read a file as a data URL using FileReader.
 * Returns a promise that resolves with the data URL, or rejects on error.
 * Browser only.
 */
function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof FileReader === 'undefined') {
      reject(new Error('FileReader not available'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('FileReader error'));
    reader.readAsDataURL(file);
  });
}

// ─── UNSUPPORTED FORMAT RESULT ────────────────────────────────────────────────

/**
 * Build an ExtractionResult for a format that is recognised but not parseable.
 * Records the file as evidence with honest limitations.
 * Never invents content.
 */
function buildUnsupportedResult(format: FormatDetectionResult): ExtractionResult {
  return {
    success: true, // metadata was recorded successfully
    method: 'not-attempted',
    extractionSummary: `${format.fileName} has been recorded as evidence. The file format (${format.formatFamily.toUpperCase()}) cannot be parsed with the current implementation.`,
    extractionLimitations: format.limitations,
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

// ─── MAIN EXTRACTION FUNCTION ─────────────────────────────────────────────────

/**
 * Extract content from a file using the appropriate method for its format.
 *
 * This is the main entry point for the extraction pipeline.
 * It is async because FileReader and HTMLImageElement are async.
 *
 * ENVIRONMENT: Browser only. Not safe to call in SSR/Node.js.
 *
 * @param file    The file to extract content from
 * @param format  The format detection result for this file
 */
export async function extractDocument(
  file: File,
  format: FormatDetectionResult,
): Promise<ExtractionResult> {

  const { formatFamily } = format;

  // ── Unsupported formats ────────────────────────────────────────────────────
  if (!format.isParserAvailable) {
    return buildUnsupportedResult(format);
  }

  // ── Text extraction (TXT, CSV) ─────────────────────────────────────────────
  if (formatFamily === 'txt' || formatFamily === 'csv') {
    try {
      const text = await readFileAsText(file);
      const isCsv = formatFamily === 'csv';
      const textContent = analyseTextContent(text, isCsv);

      // Extract dimensions from text
      const dimensions: ExtractedDimension[] = [];
      for (const raw of textContent.detectedNumbers) {
        const dim = parseDimensionString(raw, null);
        if (dim) dimensions.push(dim);
      }

      // Extract annotations (lines that look like notes/labels)
      const annotations: ExtractedAnnotation[] = [];
      const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
      for (const line of lines.slice(0, 50)) { // limit to first 50 lines
        const trimmed = line.trim();
        if (trimmed.length > 5 && trimmed.length < 200 && !/^\d+[,\t]/.test(trimmed)) {
          annotations.push({
            text: trimmed,
            annotationType: 'note',
            location: null,
            confidence: 0.6,
          });
        }
      }

      const summary = isCsv
        ? `CSV file with ${textContent.headers.length} column(s) and ${textContent.dataRowCount} data row(s).${dimensions.length > 0 ? ` ${dimensions.length} measurement(s) detected.` : ''}`
        : `Text file with ${textContent.lineCount} line(s) and ${textContent.characterCount} character(s).${dimensions.length > 0 ? ` ${dimensions.length} measurement(s) detected.` : ''}`;

      return {
        success: true,
        method: 'file-reader-text',
        extractionSummary: summary,
        extractionLimitations: format.limitations,
        isPartial: false,
        textContent,
        imageMetadata: null,
        svgStructure: null,
        drawingMetadata: null,
        dimensions,
        annotations: isCsv ? [] : annotations.slice(0, 20),
        errorMessage: null,
      };
    } catch (err) {
      return {
        success: false,
        method: 'file-reader-text',
        extractionSummary: `Failed to read ${format.fileName} as text.`,
        extractionLimitations: format.limitations,
        isPartial: false,
        textContent: null,
        imageMetadata: null,
        svgStructure: null,
        drawingMetadata: null,
        dimensions: [],
        annotations: [],
        errorMessage: err instanceof Error ? err.message : String(err),
      };
    }
  }

  // ── SVG extraction ─────────────────────────────────────────────────────────
  if (formatFamily === 'svg') {
    try {
      const svgText = await readFileAsText(file);
      const svgStructure = extractSvgStructure(svgText);

      // Extract dimensions from SVG text content
      const allText = [svgStructure.title, svgStructure.description, ...svgStructure.textContent]
        .filter(Boolean)
        .join(' ');
      const dimStrings = extractDimensionStrings(allText);
      const dimensions: ExtractedDimension[] = [];
      for (const raw of dimStrings) {
        const dim = parseDimensionString(raw, null);
        if (dim) dimensions.push(dim);
      }

      // Build annotations from text content
      const annotations: ExtractedAnnotation[] = svgStructure.textContent
        .filter(t => t.length > 2)
        .slice(0, 30)
        .map(t => ({
          text: t,
          annotationType: 'label' as const,
          location: null,
          confidence: 0.7,
        }));

      const summary = [
        `SVG file with ${svgStructure.pathCount} path(s), ${svgStructure.textCount} text element(s), ${svgStructure.groupCount} group(s).`,
        svgStructure.viewBox ? `ViewBox: ${svgStructure.viewBox}.` : '',
        svgStructure.title ? `Title: "${svgStructure.title}".` : '',
        dimensions.length > 0 ? `${dimensions.length} measurement(s) found in text content.` : '',
      ].filter(Boolean).join(' ');

      return {
        success: true,
        method: 'svg-parse',
        extractionSummary: summary,
        extractionLimitations: format.limitations,
        isPartial: false,
        textContent: null,
        imageMetadata: null,
        svgStructure,
        drawingMetadata: svgStructure.title ? {
          title: svgStructure.title,
          drawingNumber: null,
          revision: null,
          date: null,
          scale: null,
          drawingType: 'unknown',
          projectReference: null,
          author: null,
        } : null,
        dimensions,
        annotations,
        errorMessage: null,
      };
    } catch (err) {
      return {
        success: false,
        method: 'svg-parse',
        extractionSummary: `Failed to parse SVG file ${format.fileName}.`,
        extractionLimitations: format.limitations,
        isPartial: false,
        textContent: null,
        imageMetadata: null,
        svgStructure: null,
        drawingMetadata: null,
        dimensions: [],
        annotations: [],
        errorMessage: err instanceof Error ? err.message : String(err),
      };
    }
  }

  // ── Image extraction (JPEG, PNG, WEBP, GIF, BMP) ──────────────────────────
  if (['jpeg', 'png', 'webp', 'gif', 'bmp'].includes(formatFamily)) {
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const dims = await extractImageDimensions(dataUrl);

      const imageMetadata: ImageMetadata = {
        widthPx: dims?.width ?? null,
        heightPx: dims?.height ?? null,
        appearsToBePhotograph: null, // cannot determine without pixel analysis
        appearsToContainText: null,  // cannot determine without OCR
        dataUrl,
      };

      const sizeDesc = dims
        ? `${dims.width} × ${dims.height} pixels`
        : 'dimensions unknown';

      const summary = `${format.formatFamily.toUpperCase()} image (${sizeDesc}). The image has been recorded as evidence and can be displayed. Pixel content, text within the image, and dimensions shown in the image cannot be extracted automatically.`;

      return {
        success: true,
        method: 'image-element',
        extractionSummary: summary,
        extractionLimitations: format.limitations,
        isPartial: true, // metadata only — pixel content not extracted
        textContent: null,
        imageMetadata,
        svgStructure: null,
        drawingMetadata: null,
        dimensions: [],
        annotations: [],
        errorMessage: null,
      };
    } catch (err) {
      // Even if dimension extraction fails, record the file as evidence
      return {
        success: true,
        method: 'metadata-only',
        extractionSummary: `${format.formatFamily.toUpperCase()} image recorded as evidence. Dimension extraction failed.`,
        extractionLimitations: format.limitations,
        isPartial: true,
        textContent: null,
        imageMetadata: {
          widthPx: null,
          heightPx: null,
          appearsToBePhotograph: null,
          appearsToContainText: null,
          dataUrl: null,
        },
        svgStructure: null,
        drawingMetadata: null,
        dimensions: [],
        annotations: [],
        errorMessage: err instanceof Error ? err.message : String(err),
      };
    }
  }

  // ── Fallback: unknown or unhandled format ──────────────────────────────────
  return buildUnsupportedResult(format);
}

// ─── EXTRACTION METHOD LABEL ──────────────────────────────────────────────────

/**
 * Return a human-readable label for an extraction method.
 */
export function extractionMethodLabel(method: ExtractionMethod): string {
  const LABELS: Record<ExtractionMethod, string> = {
    'file-reader-text':    'Text extraction',
    'file-reader-binary':  'Binary inspection',
    'file-reader-dataurl': 'Data URL conversion',
    'image-element':       'Image metadata extraction',
    'svg-parse':           'SVG structure analysis',
    'metadata-only':       'File metadata only',
    'not-attempted':       'Not attempted (format not supported)',
    'failed':              'Extraction failed',
  };
  return LABELS[method] ?? 'Unknown method';
}
