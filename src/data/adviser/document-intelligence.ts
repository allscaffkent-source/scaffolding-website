/**
 * Universal Visual & Document Intelligence Layer — Main Engine
 *
 * Orchestrates the complete pipeline:
 *   File input
 *   → Format detection
 *   → Content extraction
 *   → Document type classification
 *   → Fact extraction and classification
 *   → Provenance recording (declareFact)
 *   → Cross-source comparison against existing session state
 *   → Contradiction detection
 *   → Plain-English explanation (evidence-based language)
 *   → Follow-up question generation
 *   → DocumentIntelligenceResult
 *
 * PRINCIPLES:
 * - This layer feeds the existing Project State and Project Brain.
 * - It does NOT create an isolated drawing/document brain.
 * - It does NOT call addTurn() — the caller does that.
 * - It does NOT commit mutations — it proposes facts for the caller to record.
 * - It does NOT invent information that was not extracted.
 * - It does NOT promote inferred information to verified status automatically.
 * - It does NOT falsely certify structural safety, engineering adequacy,
 *   building-control approval, or professional design approval.
 * - Evidence-based language throughout:
 *     "The drawing shows..." / "The document states..." /
 *     "The photograph appears to show..." / "I cannot determine that reliably..."
 *
 * ENVIRONMENT:
 * - processDocumentInput() is async (calls extractDocument which uses FileReader).
 * - All other functions are synchronous.
 * - Browser only for processDocumentInput(). Other functions are environment-agnostic.
 *
 * No external dependencies. No npm packages.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import { detectFormat, formatFamilyLabel } from './document-format-detector';
import { extractDocument } from './document-extractor';
import { declareFact, detectConflict } from './declared-facts';
import type { ConversationSession, MeasurementFact } from './conversation-context';
import type {
  DocumentIntelligenceResult,
  DocumentFact,
  DocumentType,
  CrossSourceComparison,
  FormatDetectionResult,
  ExtractionResult,
  ExtractedDimension,
} from './document-intelligence-types';

// ─── ID GENERATION ────────────────────────────────────────────────────────────

let _inputCounter = 0;

function makeInputId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _inputCounter += 1;
  return `doc-${ts}-${_inputCounter}`;
}

// ─── DOCUMENT TYPE CLASSIFICATION ────────────────────────────────────────────

/**
 * Classify the document type from the format and extracted content.
 * Uses evidence from the extraction — never invents a classification.
 */
function classifyDocumentType(
  format: FormatDetectionResult,
  extraction: ExtractionResult,
): DocumentType {
  const { formatFamily } = format;

  // Images — could be photograph, screenshot, or photographed drawing
  if (['jpeg', 'png', 'webp', 'gif', 'bmp'].includes(formatFamily)) {
    return 'photograph'; // default for images; customer description may refine this
  }

  // SVG — likely a drawing or diagram
  if (formatFamily === 'svg') {
    const svg = extraction.svgStructure;
    if (svg) {
      // High path count suggests a drawing
      if (svg.pathCount > 20) return 'drawing';
      // Text-heavy SVG might be a document
      if (svg.textCount > svg.pathCount) return 'specification';
    }
    return 'drawing';
  }

  // PDF — could be anything; default to unknown
  if (formatFamily === 'pdf') return 'unknown';

  // Text files
  if (formatFamily === 'txt') {
    const text = extraction.textContent;
    if (text) {
      const lower = text.fullText.toLowerCase();
      if (/\b(certificate|accreditation|approved|certified)\b/.test(lower)) return 'certificate';
      if (/\b(quotation|quote|estimate|price|£|\$|cost)\b/.test(lower)) return 'quotation';
      if (/\b(specification|spec|requirement|shall|must|should)\b/.test(lower)) return 'specification';
      if (/\b(report|survey|inspection|assessment)\b/.test(lower)) return 'report';
    }
    return 'specification';
  }

  // CSV/spreadsheet
  if (formatFamily === 'csv' || formatFamily === 'xls' || formatFamily === 'xlsx') {
    return 'schedule';
  }

  // Office documents
  if (['doc', 'docx', 'rtf'].includes(formatFamily)) return 'specification';
  if (['ppt', 'pptx'].includes(formatFamily)) return 'unknown';

  // CAD/BIM
  if (formatFamily === 'dwg' || formatFamily === 'dxf') return 'drawing';
  if (formatFamily === 'ifc') return 'drawing';

  return 'unknown';
}

// ─── FACT EXTRACTION FROM EXTRACTION RESULT ──────────────────────────────────

/**
 * Extract DocumentFacts from an ExtractionResult.
 * Each fact gets a FactOrigin based on the format and extraction method.
 * Never invents facts. Only records what was actually extracted.
 */
function extractFactsFromResult(
  extraction: ExtractionResult,
  format: FormatDetectionResult,
  documentType: DocumentType,
): DocumentFact[] {
  const facts: DocumentFact[] = [];

  // Determine the base origin for this format
  const baseOrigin = (() => {
    if (['jpeg', 'png', 'webp', 'gif', 'bmp'].includes(format.formatFamily)) return 'IMAGE-DERIVED' as const;
    if (format.formatFamily === 'svg') return 'DRAWING-DERIVED' as const;
    if (format.formatFamily === 'dwg' || format.formatFamily === 'dxf') return 'DRAWING-DERIVED' as const;
    if (documentType === 'drawing') return 'DRAWING-DERIVED' as const;
    return 'DOCUMENT-DERIVED' as const;
  })();

  // ── Dimensions ──────────────────────────────────────────────────────────
  for (const dim of extraction.dimensions) {
    if (dim.confidence < 0.4) continue; // skip low-confidence extractions

    const factType = dim.subject
      ? `measurement.${dim.subject}.${dim.dimensionType}`
      : `measurement.${dim.dimensionType}`;

    facts.push({
      factType,
      extractedValue: dim.rawValue,
      origin: 'MEASUREMENT-DERIVED',
      sourceFileName: format.fileName,
      sourceLocation: dim.location,
      confidence: dim.confidence,
      hasConflict: false,
      conflictDescription: null,
      declaredFactId: null,
    });
  }

  // ── Drawing metadata ────────────────────────────────────────────────────
  const dm = extraction.drawingMetadata;
  if (dm) {
    if (dm.title) {
      facts.push({
        factType: 'drawing.title',
        extractedValue: dm.title,
        origin: baseOrigin,
        sourceFileName: format.fileName,
        sourceLocation: null,
        confidence: 0.9,
        hasConflict: false,
        conflictDescription: null,
        declaredFactId: null,
      });
    }
    if (dm.drawingNumber) {
      facts.push({
        factType: 'drawing.number',
        extractedValue: dm.drawingNumber,
        origin: baseOrigin,
        sourceFileName: format.fileName,
        sourceLocation: null,
        confidence: 0.85,
        hasConflict: false,
        conflictDescription: null,
        declaredFactId: null,
      });
    }
    if (dm.revision) {
      facts.push({
        factType: 'drawing.revision',
        extractedValue: dm.revision,
        origin: baseOrigin,
        sourceFileName: format.fileName,
        sourceLocation: null,
        confidence: 0.85,
        hasConflict: false,
        conflictDescription: null,
        declaredFactId: null,
      });
    }
    if (dm.scale) {
      facts.push({
        factType: 'drawing.scale',
        extractedValue: dm.scale,
        origin: baseOrigin,
        sourceFileName: format.fileName,
        sourceLocation: null,
        confidence: 0.8,
        hasConflict: false,
        conflictDescription: null,
        declaredFactId: null,
      });
    }
    if (dm.date) {
      facts.push({
        factType: 'drawing.date',
        extractedValue: dm.date,
        origin: baseOrigin,
        sourceFileName: format.fileName,
        sourceLocation: null,
        confidence: 0.8,
        hasConflict: false,
        conflictDescription: null,
        declaredFactId: null,
      });
    }
  }

  // ── SVG text content ────────────────────────────────────────────────────
  const svg = extraction.svgStructure;
  if (svg && svg.textContent.length > 0) {
    // Record significant text items as annotations
    for (const text of svg.textContent.slice(0, 10)) {
      if (text.length > 3 && text.length < 100) {
        facts.push({
          factType: 'drawing.annotation',
          extractedValue: text,
          origin: 'DRAWING-DERIVED',
          sourceFileName: format.fileName,
          sourceLocation: null,
          confidence: 0.65,
          hasConflict: false,
          conflictDescription: null,
          declaredFactId: null,
        });
      }
    }
  }

  // ── CSV headers as structural facts ────────────────────────────────────
  const tc = extraction.textContent;
  if (tc && format.formatFamily === 'csv' && tc.headers.length > 0) {
    facts.push({
      factType: 'document.structure',
      extractedValue: `CSV with columns: ${tc.headers.join(', ')}`,
      origin: 'DOCUMENT-DERIVED',
      sourceFileName: format.fileName,
      sourceLocation: null,
      confidence: 0.9,
      hasConflict: false,
      conflictDescription: null,
      declaredFactId: null,
    });
  }

  return facts;
}

// ─── CROSS-SOURCE COMPARISON ──────────────────────────────────────────────────

/**
 * Compare extracted facts against existing session state.
 *
 * Checks:
 * - Dimension facts against session.semanticFacts (measurement contradictions)
 * - Document-derived facts against session.declaredFacts (provenance conflicts)
 *
 * Never silently overwrites. Records discrepancies for human resolution.
 */
function compareAgainstSession(
  extractedFacts: DocumentFact[],
  session: ConversationSession,
): CrossSourceComparison {
  const discrepancies: string[] = [];
  const corroborations: string[] = [];
  const newFacts: string[] = [];

  for (const fact of extractedFacts) {
    if (!fact.factType.startsWith('measurement.')) {
      newFacts.push(`${fact.factType}: "${fact.extractedValue}" (from ${fact.sourceFileName})`);
      continue;
    }

    // Compare measurement facts against session.semanticFacts
    const existingMeasurements = session.semanticFacts.filter(
      (sf: MeasurementFact) => {
        // Match on subject if available
        const subjectPart = fact.factType.split('.')[1];
        return subjectPart && sf.subject === subjectPart;
      }
    );

    if (existingMeasurements.length === 0) {
      newFacts.push(`${fact.factType}: "${fact.extractedValue}" (from ${fact.sourceFileName})`);
      continue;
    }

    // Check for discrepancy
    for (const existing of existingMeasurements) {
      const existingNumeric = existing.metresValue;

      // Try to parse the extracted value to metres for comparison
      const extractedNumeric = parseExtractedMetres(fact.extractedValue);

      if (existingNumeric !== null && extractedNumeric !== null) {
        const diff = Math.abs(existingNumeric - extractedNumeric);
        const tolerance = 0.05; // 5cm tolerance for rounding

        if (diff > tolerance) {
          discrepancies.push(
            `Dimension discrepancy: you said "${existing.rawValue}" for ${existing.subject}, ` +
            `but the ${fact.sourceFileName} shows "${fact.extractedValue}". ` +
            `These cannot both be correct — please confirm which is right.`
          );
        } else {
          corroborations.push(
            `The ${fact.sourceFileName} confirms your stated dimension of "${existing.rawValue}" for ${existing.subject}.`
          );
        }
      } else {
        // Cannot compare numerically — record as potential discrepancy
        if (existing.rawValue.toLowerCase() !== fact.extractedValue.toLowerCase()) {
          discrepancies.push(
            `Possible discrepancy: you mentioned "${existing.rawValue}" for ${existing.subject}, ` +
            `and the ${fact.sourceFileName} shows "${fact.extractedValue}". ` +
            `Please confirm which is correct.`
          );
        }
      }
    }
  }

  return {
    hasDiscrepancies: discrepancies.length > 0,
    discrepancies,
    corroborations,
    newFacts,
  };
}

/**
 * Attempt to parse a dimension string to metres.
 * Returns null if the string cannot be reliably parsed.
 */
function parseExtractedMetres(value: string): number | null {
  // eslint-disable-next-line security/detect-unsafe-regex
  const metricMatch = value.match(/^(\d+(?:\.\d+)?)\s*(mm|cm|m|metres?|meters?)$/i);
  if (metricMatch) {
    const n = parseFloat(metricMatch[1]);
    const unit = metricMatch[2].toLowerCase();
    if (unit === 'mm') return n / 1000;
    if (unit === 'cm') return n / 100;
    return n;
  }
  // eslint-disable-next-line security/detect-unsafe-regex
  const imperialMatch = value.match(/^(\d+(?:\.\d+)?)\s*(ft|feet|foot|')$/i);
  if (imperialMatch) {
    return parseFloat(imperialMatch[1]) * 0.3048;
  }
  return null;
}

// ─── PLAIN-ENGLISH EXPLANATION BUILDER ───────────────────────────────────────

/**
 * Build a plain-English explanation of what the document/image appears to show.
 *
 * Uses evidence-based language throughout:
 *   "The drawing shows..." / "The document states..." /
 *   "The photograph appears to show..." / "I cannot determine..."
 *
 * Never presents uncertain interpretation as confirmed fact.
 * Never falsely certifies structural safety or professional compliance.
 */
function buildPlainEnglishExplanation(
  format: FormatDetectionResult,
  extraction: ExtractionResult,
  documentType: DocumentType,
  extractedFacts: DocumentFact[],
  crossSource: CrossSourceComparison,
  customerDescription: string | null,
): string {
  const parts: string[] = [];
  const { formatFamily } = format;
  const fileLabel = formatFamilyLabel(formatFamily);

  // ── Opening: what was received ──────────────────────────────────────────
  parts.push(`I've received your ${fileLabel} (${format.fileName}).`);

  // ── What was extracted ──────────────────────────────────────────────────
  if (!extraction.success) {
    parts.push(`Unfortunately I wasn't able to read the file contents: ${extraction.errorMessage ?? 'unknown error'}.`);
    parts.push('The file has been recorded as evidence. Please describe what it contains and I\'ll add that to the project.');
    return parts.join(' ');
  }

  // Images
  if (['jpeg', 'png', 'webp', 'gif', 'bmp'].includes(formatFamily)) {
    const img = extraction.imageMetadata;
    if (img?.widthPx && img?.heightPx) {
      parts.push(`The image is ${img.widthPx} × ${img.heightPx} pixels.`);
    }
    parts.push('The photograph appears to have been recorded as evidence.');
    parts.push('I can\'t automatically read text, dimensions, or details from the image — but I can display it and you can describe what it shows.');

    if (customerDescription) {
      parts.push(`Based on your description: "${customerDescription}".`);
    } else {
      parts.push('Could you tell me what the image shows? For example: which part of the building, any measurements visible, or any specific features you\'d like me to note.');
    }
  }

  // SVG
  else if (formatFamily === 'svg') {
    const svg = extraction.svgStructure;
    if (svg) {
      if (svg.title) {
        parts.push(`The drawing is titled "${svg.title}".`);
      }
      parts.push(
        `The SVG file contains ${svg.pathCount} path(s), ${svg.textCount} text element(s), and ${svg.groupCount} group(s).`
      );
      if (svg.viewBox) {
        parts.push(`The drawing coordinate space is: ${svg.viewBox}.`);
      }
      if (svg.textContent.length > 0) {
        const sample = svg.textContent.slice(0, 5).map(t => `"${t}"`).join(', ');
        parts.push(`Text found in the drawing includes: ${sample}${svg.textContent.length > 5 ? ` (and ${svg.textContent.length - 5} more)` : ''}.`);
      }
    }
    parts.push('I can analyse the SVG structure, but I cannot automatically interpret the visual meaning of the drawing — for example, I cannot identify which elements represent walls, openings, or dimensions without additional context.');
    if (customerDescription) {
      parts.push(`Based on your description: "${customerDescription}".`);
    }
  }

  // Text / CSV
  else if (formatFamily === 'txt' || formatFamily === 'csv') {
    const tc = extraction.textContent;
    if (tc) {
      if (formatFamily === 'csv') {
        parts.push(`The spreadsheet has ${tc.headers.length > 0 ? `${tc.headers.length} column(s) (${tc.headers.slice(0, 5).join(', ')}${tc.headers.length > 5 ? '…' : ''}) and ` : ''}${tc.dataRowCount} data row(s).`);
      } else {
        parts.push(`The document contains ${tc.lineCount} line(s) and ${tc.characterCount} character(s).`);
      }
      if (tc.detectedNumbers.length > 0) {
        const sample = tc.detectedNumbers.slice(0, 5).join(', ');
        parts.push(`Measurements found: ${sample}${tc.detectedNumbers.length > 5 ? ` (and ${tc.detectedNumbers.length - 5} more)` : ''}.`);
      }
    }
  }

  // Unsupported formats
  else {
    parts.push(`The file has been recorded as evidence. ${extraction.extractionLimitations[0] ?? ''}`);
    if (customerDescription) {
      parts.push(`Based on your description: "${customerDescription}".`);
    } else {
      parts.push('Please describe what the file contains and I\'ll add that to the project.');
    }
  }

  // ── Extracted facts summary ─────────────────────────────────────────────
  const measurementFacts = extractedFacts.filter(f => f.factType.startsWith('measurement.'));
  if (measurementFacts.length > 0) {
    const sample = measurementFacts.slice(0, 3).map(f => `"${f.extractedValue}"`).join(', ');
    parts.push(`Measurements extracted: ${sample}${measurementFacts.length > 3 ? ` (and ${measurementFacts.length - 3} more)` : ''}. These have been recorded as declared facts — not yet verified.`);
  }

  // ── Cross-source comparison ─────────────────────────────────────────────
  if (crossSource.corroborations.length > 0) {
    parts.push(crossSource.corroborations[0]);
  }

  if (crossSource.hasDiscrepancies) {
    parts.push('I\'ve noticed a possible discrepancy between this file and information you\'ve already provided:');
    for (const d of crossSource.discrepancies.slice(0, 2)) {
      parts.push(d);
    }
  }

  // ── Professional boundary note ──────────────────────────────────────────
  if (documentType === 'drawing' || formatFamily === 'svg' || formatFamily === 'dwg' || formatFamily === 'dxf') {
    parts.push('Note: I can explain what a drawing appears to show, but I cannot certify structural safety, engineering adequacy, or building-control compliance — those require a qualified professional.');
  }

  return parts.join(' ');
}

// ─── FOLLOW-UP QUESTION GENERATOR ────────────────────────────────────────────

/**
 * Generate the single most useful follow-up question based on what was
 * extracted and what is still unknown.
 *
 * Returns null when no follow-up is needed.
 */
function generateFollowUp(
  format: FormatDetectionResult,
  extraction: ExtractionResult,
  documentType: DocumentType,
  crossSource: CrossSourceComparison,
  customerDescription: string | null,
): string | null {
  // If there are discrepancies, ask about those first
  if (crossSource.hasDiscrepancies && crossSource.discrepancies.length > 0) {
    return 'Could you confirm which measurement is correct — the one you mentioned earlier, or the one shown in the file?';
  }

  // For images without a customer description, ask what it shows
  if (['jpeg', 'png', 'webp', 'gif', 'bmp'].includes(format.formatFamily) && !customerDescription) {
    return 'What does the image show? For example, which part of the building, any visible measurements, or anything specific you\'d like me to note.';
  }

  // For unsupported formats without a description, ask for description
  if (!format.isParserAvailable && !customerDescription) {
    return `Could you describe what the ${formatFamilyLabel(format.formatFamily)} contains? For example, is it a drawing, a specification, a quotation, or something else?`;
  }

  // For drawings (SVG/DWG/DXF), ask about scale if not found
  if ((documentType === 'drawing' || format.formatFamily === 'svg') &&
      !extraction.drawingMetadata?.scale) {
    return 'Does the drawing show a scale (for example, 1:50 or 1:100)? That would help me understand the real-world dimensions.';
  }

  // For CSV with measurements, ask what they represent
  if (format.formatFamily === 'csv' && extraction.dimensions.length > 0) {
    return 'The spreadsheet contains measurements — could you tell me what they relate to? For example, are they room dimensions, quantities, or something else?';
  }

  return null;
}

// ─── PROFESSIONAL BOUNDARY NOTE ──────────────────────────────────────────────

/**
 * Return a professional boundary note if applicable.
 * Returns null when no note is needed.
 */
function buildProfessionalBoundaryNote(
  documentType: DocumentType,
  format: FormatDetectionResult,
): string | null {
  if (
    documentType === 'drawing' ||
    format.formatFamily === 'svg' ||
    format.formatFamily === 'dwg' ||
    format.formatFamily === 'dxf' ||
    format.formatFamily === 'ifc'
  ) {
    return 'Ask It can explain what a drawing or document appears to show. It cannot certify structural safety, engineering adequacy, building-control approval, or architectural compliance — those require a qualified professional.';
  }
  return null;
}

// ─── MAIN ENGINE FUNCTION ─────────────────────────────────────────────────────

/**
 * Process a document or image input through the Universal Visual & Document
 * Intelligence Layer.
 *
 * This is the main entry point. It is async because extraction uses FileReader
 * and HTMLImageElement.
 *
 * DOES NOT call addTurn() — the caller is responsible for that.
 * DOES NOT commit mutations — it proposes facts for the caller to record.
 * DOES NOT modify the session — it returns a result for the caller to apply.
 *
 * @param session              The current conversation session (read-only)
 * @param file                 The file to process
 * @param customerDescription  Optional customer description of the file
 */
export async function processDocumentInput(
  session: ConversationSession,
  file: File,
  customerDescription?: string,
): Promise<DocumentIntelligenceResult> {
  const inputId = makeInputId();
  const processedAt = new Date().toISOString();
  const customerDesc = customerDescription ?? null;

  // ── 1. Format detection ────────────────────────────────────────────────
  const format = detectFormat(file);

  // ── 2. Content extraction ──────────────────────────────────────────────
  const extraction = await extractDocument(file, format);

  // ── 3. Document type classification ───────────────────────────────────
  const documentType = classifyDocumentType(format, extraction);

  // ── 4. Fact extraction ─────────────────────────────────────────────────
  const rawFacts = extractFactsFromResult(extraction, format, documentType);

  // ── 5. Record facts in session's declaredFacts store ──────────────────
  //    We record each fact using declareFact() and detectConflict().
  //    We do NOT modify the session — we build an updated store and
  //    return the fact IDs so the caller can apply them.
  let updatedStore = session.declaredFacts;
  const factsWithIds: DocumentFact[] = [];

  for (const fact of rawFacts) {
    const turnIndex = session.turns.length;
    const timestamp = processedAt;

    updatedStore = declareFact(
      updatedStore,
      {
        factType: fact.factType,
        declaredValue: fact.extractedValue,
        sourceParticipantId: null,
        sourceParticipantRole: 'document',
        channel: 'document-upload',
        timestamp,
        originalStatement: `Extracted from ${fact.sourceFileName}${fact.sourceLocation ? ` at ${fact.sourceLocation}` : ''}`,
        projectId: session.projectId ?? null,
        relatedTaskId: null,
        confidence: fact.confidence,
      },
      turnIndex,
    );

    // The last fact added is at the end of the facts array
    const newFact = updatedStore.facts[updatedStore.facts.length - 1];
    const factId = newFact?.id ?? null;

    // Run conflict detection
    if (factId) {
      updatedStore = detectConflict(updatedStore, factId, turnIndex);
      const factAfterConflict = updatedStore.facts.find(f => f.id === factId);
      const hasConflict = factAfterConflict?.hasConflict ?? false;
      const conflictRecord = hasConflict
        ? updatedStore.conflicts.find(c => c.conflictingFactId === factId || c.verifiedFactId === factId)
        : null;

      factsWithIds.push({
        ...fact,
        declaredFactId: factId,
        hasConflict,
        conflictDescription: conflictRecord?.description ?? null,
      });
    } else {
      factsWithIds.push(fact);
    }
  }

  // ── 6. Cross-source comparison ─────────────────────────────────────────
  const crossSource = compareAgainstSession(factsWithIds, session);

  // ── 7. Plain-English explanation ───────────────────────────────────────
  const plainEnglishExplanation = buildPlainEnglishExplanation(
    format,
    extraction,
    documentType,
    factsWithIds,
    crossSource,
    customerDesc,
  );

  // ── 8. Follow-up question ──────────────────────────────────────────────
  const suggestedFollowUp = generateFollowUp(
    format,
    extraction,
    documentType,
    crossSource,
    customerDesc,
  );

  // ── 9. Professional boundary note ─────────────────────────────────────
  const professionalBoundaryNote = buildProfessionalBoundaryNote(documentType, format);

  // ── 10. Request customer description? ─────────────────────────────────
  const requestCustomerDescription =
    (['jpeg', 'png', 'webp', 'gif', 'bmp'].includes(format.formatFamily) && !customerDesc) ||
    (!format.isParserAvailable && !customerDesc);

  return {
    inputId,
    fileName: file.name,
    format,
    extraction,
    documentType,
    extractedFacts: factsWithIds,
    crossSourceComparison: crossSource,
    plainEnglishExplanation,
    suggestedFollowUp,
    requestCustomerDescription,
    professionalBoundaryNote,
    processedAt,
    customerDescription: customerDesc,
  };
}

// ─── SYNCHRONOUS VARIANT (for testing without File API) ──────────────────────

/**
 * Process a document input synchronously from pre-extracted content.
 * Used for testing and for cases where extraction has already been performed.
 *
 * @param session              The current conversation session (read-only)
 * @param format               Pre-computed format detection result
 * @param extraction           Pre-computed extraction result
 * @param customerDescription  Optional customer description
 */
export function processExtractedInput(
  session: ConversationSession,
  format: FormatDetectionResult,
  extraction: ExtractionResult,
  customerDescription?: string,
): DocumentIntelligenceResult {
  const inputId = makeInputId();
  const processedAt = new Date().toISOString();
  const customerDesc = customerDescription ?? null;

  const documentType = classifyDocumentType(format, extraction);
  const rawFacts = extractFactsFromResult(extraction, format, documentType);

  let updatedStore = session.declaredFacts;
  const factsWithIds: DocumentFact[] = [];

  for (const fact of rawFacts) {
    const turnIndex = session.turns.length;

    updatedStore = declareFact(
      updatedStore,
      {
        factType: fact.factType,
        declaredValue: fact.extractedValue,
        sourceParticipantId: null,
        sourceParticipantRole: 'document',
        channel: 'document-upload',
        timestamp: processedAt,
        originalStatement: `Extracted from ${fact.sourceFileName}`,
        projectId: session.projectId ?? null,
        relatedTaskId: null,
        confidence: fact.confidence,
      },
      turnIndex,
    );

    const newFact = updatedStore.facts[updatedStore.facts.length - 1];
    const factId = newFact?.id ?? null;

    if (factId) {
      updatedStore = detectConflict(updatedStore, factId, turnIndex);
      const factAfterConflict = updatedStore.facts.find(f => f.id === factId);
      const hasConflict = factAfterConflict?.hasConflict ?? false;
      const conflictRecord = hasConflict
        ? updatedStore.conflicts.find(c => c.conflictingFactId === factId || c.verifiedFactId === factId)
        : null;

      factsWithIds.push({
        ...fact,
        declaredFactId: factId,
        hasConflict,
        conflictDescription: conflictRecord?.description ?? null,
      });
    } else {
      factsWithIds.push(fact);
    }
  }

  const crossSource = compareAgainstSession(factsWithIds, session);

  const plainEnglishExplanation = buildPlainEnglishExplanation(
    format,
    extraction,
    documentType,
    factsWithIds,
    crossSource,
    customerDesc,
  );

  const suggestedFollowUp = generateFollowUp(
    format,
    extraction,
    documentType,
    crossSource,
    customerDesc,
  );

  const professionalBoundaryNote = buildProfessionalBoundaryNote(documentType, format);

  const requestCustomerDescription =
    (['jpeg', 'png', 'webp', 'gif', 'bmp'].includes(format.formatFamily) && !customerDesc) ||
    (!format.isParserAvailable && !customerDesc);

  return {
    inputId,
    fileName: format.fileName,
    format,
    extraction,
    documentType,
    extractedFacts: factsWithIds,
    crossSourceComparison: crossSource,
    plainEnglishExplanation,
    suggestedFollowUp,
    requestCustomerDescription,
    professionalBoundaryNote,
    processedAt,
    customerDescription: customerDesc,
  };
}

// ─── DIMENSION COMPARISON HELPER (exported for testing) ──────────────────────

/**
 * Compare a document-extracted dimension against a session measurement fact.
 * Returns a plain-English discrepancy description, or null if they agree.
 *
 * Exported for use in addDocumentTurn() and tests.
 */
export function compareDimensions(
  documentDim: ExtractedDimension,
  sessionFact: MeasurementFact,
): string | null {
  if (documentDim.metresValue === null || sessionFact.metresValue === null) {
    // Cannot compare numerically
    if (documentDim.rawValue.toLowerCase() !== sessionFact.rawValue.toLowerCase()) {
      return `The document shows "${documentDim.rawValue}" but you mentioned "${sessionFact.rawValue}" for ${sessionFact.subject}. Please confirm which is correct.`;
    }
    return null;
  }

  const diff = Math.abs(documentDim.metresValue - sessionFact.metresValue);
  if (diff > 0.05) {
    return `The document shows "${documentDim.rawValue}" but you mentioned "${sessionFact.rawValue}" for ${sessionFact.subject}. These differ by approximately ${(diff * 100).toFixed(0)} cm — please confirm which is correct.`;
  }

  return null; // within tolerance — they agree
}
