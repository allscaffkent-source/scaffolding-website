/**
 * Universal Visual & Document Intelligence Layer — Format Detector
 *
 * Detects the format of an input file from its MIME type and file extension.
 * Returns a FormatDetectionResult that accurately describes what the browser
 * can and cannot do with the file.
 *
 * PRINCIPLES:
 * - Never claim a capability that does not exist.
 * - Never silently reject a format — always record what was detected.
 * - Detect from both MIME type and extension (either may be unreliable).
 * - Extension takes precedence over MIME when MIME is generic (e.g. 'application/octet-stream').
 * - Record limitations honestly for every format.
 * - The architecture is extensible: new parsers can be added by updating
 *   PARSER_AVAILABLE_FORMATS and the capability maps below.
 *
 * CURRENTLY SUPPORTED (parser available):
 *   TXT, CSV, SVG  — text extraction via FileReader
 *   JPEG, PNG, WEBP, GIF, BMP  — image metadata via HTMLImageElement
 *
 * RECOGNISED BUT NOT YET PARSEABLE (architecture supports; parser not yet implemented):
 *   PDF, DOCX, DOC, XLSX, XLS, RTF, PPT, PPTX, TIFF
 *
 * RECOGNISED BUT REQUIRING SPECIALIST PARSER:
 *   DWG, DXF, IFC (CAD/BIM formats)
 *
 * No external dependencies. No npm packages. Pure functions only.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import type {
  FormatDetectionResult,
  FormatFamily,
  DocumentSourceType,
} from './document-intelligence-types';

// ─── FORMAT MAPS ──────────────────────────────────────────────────────────────

/**
 * Maps file extensions (lower-case, no dot) to FormatFamily.
 * Extension is the primary detection signal when MIME is unreliable.
 */
const EXTENSION_TO_FORMAT: Record<string, FormatFamily> = {
  // Images
  jpg:  'jpeg',
  jpeg: 'jpeg',
  png:  'png',
  webp: 'webp',
  gif:  'gif',
  bmp:  'bmp',
  tif:  'tiff',
  tiff: 'tiff',
  // Vector
  svg:  'svg',
  svgz: 'svg',
  // Documents
  pdf:  'pdf',
  txt:  'txt',
  rtf:  'rtf',
  csv:  'csv',
  // Office
  xls:  'xls',
  xlsx: 'xlsx',
  doc:  'doc',
  docx: 'docx',
  ppt:  'ppt',
  pptx: 'pptx',
  // CAD
  dwg:  'dwg',
  dxf:  'dxf',
  // BIM
  ifc:  'ifc',
};

/**
 * Maps MIME types to FormatFamily.
 * Used when extension is absent or ambiguous.
 */
const MIME_TO_FORMAT: Record<string, FormatFamily> = {
  'image/jpeg':                                                    'jpeg',
  'image/jpg':                                                     'jpeg',
  'image/png':                                                     'png',
  'image/webp':                                                    'webp',
  'image/gif':                                                     'gif',
  'image/bmp':                                                     'bmp',
  'image/x-bmp':                                                   'bmp',
  'image/tiff':                                                    'tiff',
  'image/x-tiff':                                                  'tiff',
  'image/svg+xml':                                                 'svg',
  'application/pdf':                                               'pdf',
  'text/plain':                                                    'txt',
  'text/csv':                                                      'csv',
  'application/csv':                                               'csv',
  'text/rtf':                                                      'rtf',
  'application/rtf':                                               'rtf',
  'application/vnd.ms-excel':                                      'xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/msword':                                            'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.ms-powerpoint':                                 'ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/dxf':                                               'dxf',
  'application/x-dxf':                                             'dxf',
  'application/acad':                                              'dwg',
  'application/x-acad':                                            'dwg',
  'application/dwg':                                               'dwg',
  'application/x-dwg':                                             'dwg',
};

/**
 * Maps FormatFamily to DocumentSourceType.
 */
const FORMAT_TO_SOURCE_TYPE: Record<FormatFamily, DocumentSourceType> = {
  jpeg:    'image',
  png:     'image',
  webp:    'image',
  gif:     'image',
  bmp:     'image',
  tiff:    'image',
  svg:     'vector',
  pdf:     'pdf',
  txt:     'text',
  rtf:     'office-document',
  csv:     'spreadsheet',
  xls:     'spreadsheet',
  xlsx:    'spreadsheet',
  doc:     'office-document',
  docx:    'office-document',
  ppt:     'office-document',
  pptx:    'office-document',
  dwg:     'cad',
  dxf:     'cad',
  ifc:     'bim',
  unknown: 'unknown',
};

/**
 * Formats for which a parser is currently available and implemented.
 * Only add a format here when the extraction logic actually exists.
 */
const PARSER_AVAILABLE_FORMATS = new Set<FormatFamily>([
  'jpeg',
  'png',
  'webp',
  'gif',
  'bmp',
  'svg',
  'txt',
  'csv',
]);

/**
 * Formats that can be read as text by FileReader.
 */
const TEXT_READABLE_FORMATS = new Set<FormatFamily>([
  'txt',
  'csv',
  'svg',
  'rtf', // partially — RTF contains markup; raw text is readable but not clean
]);

/**
 * Formats that can be displayed as images in the browser.
 */
const IMAGE_DISPLAYABLE_FORMATS = new Set<FormatFamily>([
  'jpeg',
  'png',
  'webp',
  'gif',
  'bmp',
  'svg',
]);

/**
 * Formats that are recognised but require a specialist parser not yet implemented.
 */
const RECOGNISED_UNSUPPORTED_FORMATS = new Set<FormatFamily>([
  'pdf',
  'doc',
  'docx',
  'rtf',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'tiff',
  'dwg',
  'dxf',
  'ifc',
]);

// ─── LIMITATION MESSAGES ──────────────────────────────────────────────────────

/**
 * Plain-English limitation messages for each format family.
 * Honest about what cannot be extracted.
 */
const FORMAT_LIMITATIONS: Record<FormatFamily, string[]> = {
  jpeg: [
    'Pixel content and visual details cannot be automatically extracted — the image will be displayed for you to describe.',
    'Text within the image (e.g. on a photographed drawing) cannot be read automatically.',
    'Dimensions shown in the image cannot be extracted automatically.',
  ],
  png: [
    'Pixel content and visual details cannot be automatically extracted — the image will be displayed for you to describe.',
    'Text within the image cannot be read automatically.',
    'Dimensions shown in the image cannot be extracted automatically.',
  ],
  webp: [
    'Pixel content and visual details cannot be automatically extracted — the image will be displayed for you to describe.',
    'Text within the image cannot be read automatically.',
  ],
  gif: [
    'Pixel content and visual details cannot be automatically extracted — the image will be displayed for you to describe.',
    'Animated GIFs: only the first frame is considered.',
  ],
  bmp: [
    'Pixel content and visual details cannot be automatically extracted — the image will be displayed for you to describe.',
    'Text within the image cannot be read automatically.',
  ],
  tiff: [
    'TIFF files cannot be displayed directly in the browser.',
    'Content cannot be extracted without a specialist parser.',
    'The file has been recorded as evidence but its contents cannot be read.',
  ],
  svg: [
    'SVG structure (paths, shapes, groups) can be analysed, but the visual meaning of the drawing cannot be automatically interpreted.',
    'Dimensions in SVG coordinates may not correspond to real-world measurements without a scale reference.',
  ],
  pdf: [
    'PDF content cannot be extracted without a specialist parser (not yet available).',
    'The file has been recorded as evidence. Please describe what the PDF contains.',
    'If the PDF contains drawings, photographs, or measurements, please describe them.',
  ],
  txt: [],
  rtf: [
    'RTF files can be read as raw text, but formatting and structure may not be preserved.',
    'Tables and embedded images within RTF cannot be extracted.',
  ],
  csv: [],
  xls: [
    'XLS files cannot be parsed without a specialist parser (not yet available).',
    'The file has been recorded as evidence. Please describe what the spreadsheet contains.',
  ],
  xlsx: [
    'XLSX files cannot be parsed without a specialist parser (not yet available).',
    'The file has been recorded as evidence. Please describe what the spreadsheet contains.',
  ],
  doc: [
    'DOC files cannot be parsed without a specialist parser (not yet available).',
    'The file has been recorded as evidence. Please describe what the document contains.',
  ],
  docx: [
    'DOCX files cannot be parsed without a specialist parser (not yet available).',
    'The file has been recorded as evidence. Please describe what the document contains.',
  ],
  ppt: [
    'PPT files cannot be parsed without a specialist parser (not yet available).',
    'The file has been recorded as evidence. Please describe what the presentation contains.',
  ],
  pptx: [
    'PPTX files cannot be parsed without a specialist parser (not yet available).',
    'The file has been recorded as evidence. Please describe what the presentation contains.',
  ],
  dwg: [
    'DWG (AutoCAD) files require a specialist CAD parser (not yet available).',
    'The file has been recorded as evidence. Please describe what the drawing shows.',
    'If you can export the drawing as a PDF or image, that may allow more information to be extracted.',
  ],
  dxf: [
    'DXF files require a specialist CAD parser (not yet available).',
    'The file has been recorded as evidence. Please describe what the drawing shows.',
    'If you can export the drawing as a PDF or image, that may allow more information to be extracted.',
  ],
  ifc: [
    'IFC (BIM) files require a specialist BIM parser (not yet available).',
    'The file has been recorded as evidence. Please describe what the model contains.',
  ],
  unknown: [
    'This file format was not recognised.',
    'The file has been recorded as evidence but its contents cannot be read.',
    'Please describe what the file contains.',
  ],
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────

/**
 * Extract the file extension from a file name.
 * Returns lower-case extension without the dot, or '' if none.
 */
function getExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.');
  if (lastDot < 0 || lastDot === fileName.length - 1) return '';
  return fileName.slice(lastDot + 1).toLowerCase();
}

/**
 * Normalise a MIME type to lower-case, stripping parameters.
 * e.g. 'image/jpeg; charset=utf-8' → 'image/jpeg'
 */
function normaliseMime(mime: string): string {
  return mime.split(';')[0].trim().toLowerCase();
}

// ─── MAIN DETECTION FUNCTION ──────────────────────────────────────────────────

/**
 * Detect the format of a file and return a FormatDetectionResult.
 *
 * Accepts either a browser File object or a plain descriptor (for testing).
 *
 * Detection strategy:
 * 1. Try extension first (most reliable for user-provided files).
 * 2. Fall back to MIME type if extension is absent or unknown.
 * 3. If both are unknown, return 'unknown' with appropriate limitations.
 *
 * Pure function — no side effects, no async, no external calls.
 *
 * @param file  A File object or a plain descriptor { name, type, size }
 */
export function detectFormat(
  file: File | { name: string; type: string; size: number },
): FormatDetectionResult {
  const fileName = file.name;
  const rawMime = file.type ?? '';
  const fileSizeBytes = file.size;

  const extension = getExtension(fileName);
  const normMime = normaliseMime(rawMime);

  // ── 1. Determine format family ────────────────────────────────────────────
  let formatFamily: FormatFamily = 'unknown';

  // Extension takes precedence over MIME when MIME is generic
  if (extension && EXTENSION_TO_FORMAT[extension]) {
    formatFamily = EXTENSION_TO_FORMAT[extension];
  } else if (normMime && normMime !== 'application/octet-stream' && MIME_TO_FORMAT[normMime]) {
    formatFamily = MIME_TO_FORMAT[normMime];
  } else if (extension) {
    // Extension present but not in our map — still unknown
    formatFamily = 'unknown';
  }

  // ── 2. Derive source type ─────────────────────────────────────────────────
  const sourceType: DocumentSourceType = FORMAT_TO_SOURCE_TYPE[formatFamily];

  // ── 3. Determine capabilities ─────────────────────────────────────────────
  const isTextReadable = TEXT_READABLE_FORMATS.has(formatFamily);
  const isImageDisplayable = IMAGE_DISPLAYABLE_FORMATS.has(formatFamily);
  const isParserAvailable = PARSER_AVAILABLE_FORMATS.has(formatFamily);
  const isRecognisedButUnsupported = RECOGNISED_UNSUPPORTED_FORMATS.has(formatFamily);

  // ── 4. Build limitations list ─────────────────────────────────────────────
  const limitations: string[] = FORMAT_LIMITATIONS[formatFamily] ?? [
    'This file format was not recognised.',
    'The file has been recorded as evidence but its contents cannot be read.',
    'Please describe what the file contains.',
  ];

  // ── 5. Use the effective MIME type ────────────────────────────────────────
  // If the file's MIME is generic but we know the format from extension,
  // use the canonical MIME for that format.
  const effectiveMime = normMime && normMime !== 'application/octet-stream'
    ? normMime
    : getCanonicalMime(formatFamily);

  return {
    sourceType,
    formatFamily,
    mimeType: effectiveMime,
    extension,
    fileName,
    fileSizeBytes,
    isTextReadable,
    isImageDisplayable,
    isParserAvailable,
    limitations,
    isRecognisedButUnsupported,
  };
}

/**
 * Return the canonical MIME type for a format family.
 * Used when the file's own MIME is absent or generic.
 */
function getCanonicalMime(formatFamily: FormatFamily): string {
  const CANONICAL: Record<FormatFamily, string> = {
    jpeg:    'image/jpeg',
    png:     'image/png',
    webp:    'image/webp',
    gif:     'image/gif',
    bmp:     'image/bmp',
    tiff:    'image/tiff',
    svg:     'image/svg+xml',
    pdf:     'application/pdf',
    txt:     'text/plain',
    rtf:     'application/rtf',
    csv:     'text/csv',
    xls:     'application/vnd.ms-excel',
    xlsx:    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    doc:     'application/msword',
    docx:    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ppt:     'application/vnd.ms-powerpoint',
    pptx:    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    dwg:     'application/dwg',
    dxf:     'application/dxf',
    ifc:     'application/x-step',
    unknown: 'application/octet-stream',
  };
  return CANONICAL[formatFamily] ?? 'application/octet-stream';
}

// ─── FORMAT CAPABILITY QUERY ──────────────────────────────────────────────────

/**
 * Return a plain-English description of what the system can do with a given format.
 * Used to set accurate expectations before processing.
 *
 * Pure function — no side effects.
 */
export function describeFormatCapability(formatFamily: FormatFamily): {
  canExtract: string[];
  cannotExtract: string[];
  canDisplay: boolean;
  displayMethod: 'image' | 'text' | 'svg' | 'none';
} {
  const isImage = IMAGE_DISPLAYABLE_FORMATS.has(formatFamily);
  const isText = TEXT_READABLE_FORMATS.has(formatFamily);
  const hasParser = PARSER_AVAILABLE_FORMATS.has(formatFamily);

  const canExtract: string[] = [];
  const cannotExtract: string[] = [];

  if (hasParser) {
    if (isImage) {
      canExtract.push('File name, size, and image dimensions');
      cannotExtract.push('Pixel content, text within the image, dimensions shown in the image');
    }
    if (formatFamily === 'svg') {
      canExtract.push('SVG structure (element counts, viewBox, text content, title)');
      cannotExtract.push('Visual meaning of the drawing, real-world scale');
    }
    if (isText && formatFamily !== 'svg') {
      canExtract.push('Full text content, line count, detected numbers');
      if (formatFamily === 'csv') {
        canExtract.push('Column headers, row count, structured data');
      }
    }
  } else {
    cannotExtract.push('File contents (parser not available for this format)');
    canExtract.push('File name, size, and format type');
  }

  let displayMethod: 'image' | 'text' | 'svg' | 'none' = 'none';
  if (formatFamily === 'svg') displayMethod = 'svg';
  else if (isImage) displayMethod = 'image';
  else if (isText) displayMethod = 'text';

  return {
    canExtract,
    cannotExtract,
    canDisplay: isImage || isText,
    displayMethod,
  };
}

/**
 * Return a human-readable label for a format family.
 */
export function formatFamilyLabel(formatFamily: FormatFamily): string {
  const LABELS: Record<FormatFamily, string> = {
    jpeg:    'JPEG image',
    png:     'PNG image',
    webp:    'WebP image',
    gif:     'GIF image',
    bmp:     'BMP image',
    tiff:    'TIFF image',
    svg:     'SVG vector drawing',
    pdf:     'PDF document',
    txt:     'Text file',
    rtf:     'Rich Text Format document',
    csv:     'CSV spreadsheet',
    xls:     'Excel spreadsheet (XLS)',
    xlsx:    'Excel spreadsheet (XLSX)',
    doc:     'Word document (DOC)',
    docx:    'Word document (DOCX)',
    ppt:     'PowerPoint presentation (PPT)',
    pptx:    'PowerPoint presentation (PPTX)',
    dwg:     'AutoCAD drawing (DWG)',
    dxf:     'CAD drawing (DXF)',
    ifc:     'BIM model (IFC)',
    unknown: 'Unknown format',
  };
  return LABELS[formatFamily] ?? 'Unknown format';
}
