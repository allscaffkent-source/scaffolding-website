/**
 * Ask It — Photo Capture & Visual Project Evidence
 *
 * This module is the photo evidence engine for Ask It.
 * It handles the structured recording, classification, and conflict detection
 * of photographs received from customers.
 *
 * ARCHITECTURE POSITION:
 *
 *   CUSTOMER
 *   ↓
 *   SUPPORTED CHANNEL (website file upload, WhatsApp when connected, etc.)
 *   ↓
 *   PHOTO RECEIVED
 *   ↓
 *   createPhotoRecord()          ← this module
 *   ↓
 *   classifyElevation()          ← this module
 *   ↓
 *   recordPhotoObservation()     ← this module
 *   ↓
 *   detectPhotoConflict()        ← this module
 *   ↓
 *   ASK IT BRAIN (project state, safety gates, delta engine)
 *   ↓
 *   RESPONSE
 *
 * PRINCIPLES:
 *
 * 1. PHOTOGRAPHIC_EVIDENCE is distinct from CUSTOMER_CLAIM, IMAGE_ESTIMATE,
 *    TRADE_VERIFIED, PHYSICALLY_SURVEYED, and AI_INFERENCE.
 *    A photograph shows something. It does not automatically prove it.
 *
 * 2. Observations are labelled as observations, not confirmed facts.
 *    "appears to show a rear extension" ≠ "has a rear extension".
 *
 * 3. No hallucinated measurements.
 *    Precise dimensions are never inferred from an ordinary photograph
 *    unless a reliable scale reference exists (VGTE).
 *
 * 4. Photo history is append-only.
 *    Earlier photographs are never silently deleted or replaced.
 *    The full history is always available.
 *
 * 5. Channel-agnostic.
 *    The Brain does not depend on WhatsApp, the website upload UI, or any
 *    specific channel. The same PhotoRecord is produced regardless of source.
 *
 * 6. Zero-UI principle.
 *    The customer sees a conversation. They do not see provenance tiers,
 *    confidence scores, or internal classifications.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 *
 * No external dependencies. No npm packages.
 */

// ─── ELEVATION CLASSIFICATION ─────────────────────────────────────────────────

/**
 * The elevation or area of the property that a photograph shows.
 *
 * FRONT_ELEVATION  — the front face of the building (road-facing)
 * REAR_ELEVATION   — the rear face of the building
 * LEFT_ELEVATION   — the left side (when facing the front)
 * RIGHT_ELEVATION  — the right side (when facing the front)
 * ROOF             — the roof area
 * ACCESS           — the access route to the property or scaffold position
 * SITE             — the overall site, or a view that covers multiple elevations
 * OBSTRUCTION      — a specific obstruction (tree, cable, neighbouring structure)
 * OTHER            — does not fit the above categories
 * UNKNOWN          — the elevation cannot be determined from available information
 */
export type PhotoElevation =
  | 'FRONT_ELEVATION'
  | 'REAR_ELEVATION'
  | 'LEFT_ELEVATION'
  | 'RIGHT_ELEVATION'
  | 'ROOF'
  | 'ACCESS'
  | 'SITE'
  | 'OBSTRUCTION'
  | 'OTHER'
  | 'UNKNOWN';

// ─── PHOTO OBSERVATION ────────────────────────────────────────────────────────

/**
 * The type of observation that can be made from a photograph.
 *
 * These are observations — not confirmed facts.
 * They are labelled as "appears to show" in customer-facing responses.
 */
export type PhotoObservationType =
  | 'FRONT_ELEVATION_VISIBLE'
  | 'REAR_ELEVATION_VISIBLE'
  | 'LEFT_ELEVATION_VISIBLE'
  | 'RIGHT_ELEVATION_VISIBLE'
  | 'EXTENSION_VISIBLE'
  | 'CONSERVATORY_VISIBLE'
  | 'BALCONY_VISIBLE'
  | 'ROOF_FORM_VISIBLE'
  | 'ACCESS_ROUTE_VISIBLE'
  | 'OBSTRUCTION_VISIBLE'
  | 'NEIGHBOURING_STRUCTURE_VISIBLE'
  | 'OVERHEAD_OBSTRUCTION_VISIBLE'
  | 'SCAFFOLDING_ALREADY_PRESENT'
  | 'POSSIBLE_HAZARD_VISIBLE'
  | 'CUSTOMER_DESCRIBED';

/**
 * A single observation derived from a photograph.
 *
 * Observations are NEVER presented as confirmed facts.
 * They are always qualified: "appears to show", "possibly", "visible in photo".
 */
export interface PhotoObservation {
  /**
   * The type of observation.
   */
  type: PhotoObservationType;

  /**
   * Plain-English description of the observation.
   * Written as an observation, not a confirmed fact.
   * e.g. "appears to show a rear extension"
   */
  description: string;

  /**
   * Whether this observation was provided by the customer (true)
   * or inferred by the system (false).
   * Customer descriptions are always preferred over system inferences.
   */
  customerProvided: boolean;

  /**
   * ISO 8601 timestamp when this observation was recorded.
   */
  timestamp: string;
}

// ─── PHOTO CONFLICT ───────────────────────────────────────────────────────────

/**
 * A conflict between a photo observation and existing project information.
 *
 * Conflicts are NEVER silently resolved.
 * They are flagged for customer clarification.
 */
export interface PhotoConflict {
  /**
   * The observation from the photograph.
   */
  photoObservation: string;

  /**
   * The existing project information that conflicts with the observation.
   */
  existingInformation: string;

  /**
   * The customer-facing question to resolve the conflict.
   */
  clarificationQuestion: string;

  /**
   * Whether this conflict has been resolved by the customer.
   */
  resolved: boolean;

  /**
   * The customer's resolution, if provided.
   */
  resolution: string | null;
}

// ─── PHOTO CHANNEL ────────────────────────────────────────────────────────────

/**
 * The channel through which the photograph was received.
 *
 * WEBSITE_UPLOAD  — uploaded through the Ask It website interface
 * WHATSAPP        — received via WhatsApp (when connected)
 * EMAIL           — received via email attachment
 * SMS             — received via MMS/SMS
 * OTHER           — received through another channel
 */
export type PhotoChannel =
  | 'WEBSITE_UPLOAD'
  | 'WHATSAPP'
  | 'EMAIL'
  | 'SMS'
  | 'OTHER';

// ─── PHOTO RECORD ─────────────────────────────────────────────────────────────

/**
 * A structured record of a photograph received as project evidence.
 *
 * Every photograph received by Ask It produces exactly one PhotoRecord.
 * PhotoRecords are NEVER deleted. They are append-only.
 *
 * PROJECT ASSOCIATION:
 * Every PhotoRecord is linked to:
 *   - Project ID (session.projectId or session.id)
 *   - Property (session.knownAddress)
 *   - Customer (session.customerName if known)
 *   - Date/time received
 *   - Source/channel
 *   - Image identifier (file name or message ID)
 *   - Conversation turn index
 *   - Customer-provided description (if any)
 *
 * NEVER attach a photo to the wrong project.
 */
export interface PhotoRecord {
  /**
   * Stable identifier for this photo record.
   * Format: 'ph-{base36-timestamp}-{counter}'
   */
  id: string;

  /**
   * The Ask It project this photograph belongs to.
   * Taken from session.projectId if set, otherwise session.id.
   * NEVER null — every photo must be associated with a project.
   */
  projectId: string;

  /**
   * The property address this photograph relates to.
   * Taken from session.knownAddress at the time of receipt.
   * null if no address has been established yet.
   */
  propertyAddress: string | null;

  /**
   * The customer's name, if known.
   * Taken from session.customerName at the time of receipt.
   * null if not yet established.
   */
  customerName: string | null;

  /**
   * ISO 8601 timestamp when this photograph was received.
   */
  receivedAt: string;

  /**
   * The channel through which the photograph was received.
   */
  channel: PhotoChannel;

  /**
   * The image identifier — typically the file name or a channel-specific ID.
   * Used to reference the original file.
   */
  imageId: string;

  /**
   * The conversation turn index at which this photograph was received.
   * Links the photo to the specific turn in the conversation history.
   */
  turnIndex: number;

  /**
   * The customer's description of the photograph, if provided.
   * This is the most reliable source of information about what the photo shows.
   * null if the customer has not yet described it.
   */
  customerDescription: string | null;

  /**
   * The classified elevation or area this photograph shows.
   * UNKNOWN if it cannot be determined.
   */
  elevation: PhotoElevation;

  /**
   * Whether the elevation classification was confirmed by the customer.
   * false = inferred from context or description; true = customer confirmed.
   */
  elevationConfirmed: boolean;

  /**
   * Observations derived from this photograph.
   * These are observations — not confirmed facts.
   * Append-only: observations are never removed.
   */
  observations: PhotoObservation[];

  /**
   * Conflicts between this photograph and existing project information.
   * Append-only: conflicts are never removed.
   */
  conflicts: PhotoConflict[];

  /**
   * Whether this photograph has been superseded by a newer photograph
   * of the same elevation.
   * Superseded photos are retained in history — never deleted.
   */
  superseded: boolean;

  /**
   * The ID of the PhotoRecord that superseded this one, if any.
   */
  supersededBy: string | null;

  /**
   * Whether Ask It has acknowledged receipt of this photograph to the customer.
   */
  acknowledged: boolean;
}

// ─── ID GENERATION ────────────────────────────────────────────────────────────

let _photoCounter = 0;

/**
 * Generate a stable, unique PhotoRecord ID.
 * Format: 'ph-{base36-timestamp}-{base36-counter}'
 * Matches the pattern used by makeId() in project-brain.ts.
 */
export function makePhotoId(): string {
  const ts = Date.now().toString(36);
  const counter = (_photoCounter++).toString(36).padStart(4, '0');
  return `ph-${ts}-${counter}`;
}

// ─── ELEVATION CLASSIFICATION ─────────────────────────────────────────────────

/**
 * Classify the elevation shown in a photograph from the customer's description
 * or from contextual signals.
 *
 * This function NEVER guesses when the distinction matters.
 * If the elevation cannot be reliably determined, it returns UNKNOWN.
 *
 * @param description  The customer's description of the photograph (or null)
 * @param context      Optional additional context (e.g. the question that prompted the photo)
 * @returns The classified elevation
 */
export function classifyElevation(
  description: string | null,
  context: string | null = null,
): PhotoElevation {
  const text = [description ?? '', context ?? ''].join(' ').toLowerCase();

  if (!text.trim()) return 'UNKNOWN';

  // Explicit elevation mentions — check most specific first
  if (/\b(front|road.?side|street.?side|facing the road|facing the street)\b/.test(text)) return 'FRONT_ELEVATION';
  if (/\b(rear|back|garden.?side|back of the house|back of the property)\b/.test(text)) return 'REAR_ELEVATION';
  if (/\b(left.?side|left elevation|left hand side|lhs)\b/.test(text)) return 'LEFT_ELEVATION';
  if (/\b(right.?side|right elevation|right hand side|rhs)\b/.test(text)) return 'RIGHT_ELEVATION';

  // Roof
  if (/\b(roof|rooftop|ridge|chimney|gutter|fascia|soffit|tiles|slates)\b/.test(text)) return 'ROOF';

  // Access
  if (/\b(access|driveway|gate|entrance|path|alley|passage|road|street)\b/.test(text)) return 'ACCESS';

  // Obstruction
  if (/\b(obstruction|obstacle|tree|cable|wire|overhead|neighbour|neighbouring|next door)\b/.test(text)) return 'OBSTRUCTION';

  // Site overview
  if (/\b(whole|overall|full|entire|overview|site|property|house|building)\b/.test(text)) return 'SITE';

  return 'UNKNOWN';
}

// ─── OBSERVATION RECORDING ────────────────────────────────────────────────────

/**
 * Derive observations from a customer's description of a photograph.
 *
 * Observations are NEVER presented as confirmed facts.
 * They are always qualified: "appears to show", "possibly", "visible in photo".
 *
 * This function does NOT infer precise measurements.
 * It identifies visible features only.
 *
 * @param description  The customer's description of the photograph
 * @param timestamp    ISO 8601 timestamp
 * @returns Array of observations derived from the description
 */
export function recordPhotoObservation(
  description: string,
  timestamp: string,
): PhotoObservation[] {
  const observations: PhotoObservation[] = [];
  const text = description.toLowerCase();

  // Always record the customer description as an observation
  observations.push({
    type: 'CUSTOMER_DESCRIBED',
    description: `Customer described: "${description}"`,
    customerProvided: true,
    timestamp,
  });

  // Structural features
  if (/\b(extension|rear extension|side extension|single.?storey|two.?storey extension)\b/.test(text)) {
    observations.push({
      type: 'EXTENSION_VISIBLE',
      description: 'Customer description mentions an extension',
      customerProvided: true,
      timestamp,
    });
  }

  if (/\b(conservatory|orangery|glass room|glass extension)\b/.test(text)) {
    observations.push({
      type: 'CONSERVATORY_VISIBLE',
      description: 'Customer description mentions a conservatory',
      customerProvided: true,
      timestamp,
    });
  }

  if (/\b(balcony|terrace|veranda|juliet)\b/.test(text)) {
    observations.push({
      type: 'BALCONY_VISIBLE',
      description: 'Customer description mentions a balcony',
      customerProvided: true,
      timestamp,
    });
  }

  if (/\b(roof|gable|hip|flat roof|pitched|ridge|valley|dormer)\b/.test(text)) {
    observations.push({
      type: 'ROOF_FORM_VISIBLE',
      description: 'Customer description mentions roof form or features',
      customerProvided: true,
      timestamp,
    });
  }

  // Access and obstructions
  if (/\b(access|driveway|gate|entrance|path|alley|passage|narrow|tight)\b/.test(text)) {
    observations.push({
      type: 'ACCESS_ROUTE_VISIBLE',
      description: 'Customer description mentions access route',
      customerProvided: true,
      timestamp,
    });
  }

  if (/\b(tree|trees|cable|wire|overhead|power line|telegraph)\b/.test(text)) {
    observations.push({
      type: 'OBSTRUCTION_VISIBLE',
      description: 'Customer description mentions a possible obstruction',
      customerProvided: true,
      timestamp,
    });
  }

  if (/\b(neighbour|neighbouring|next door|adjacent|party wall)\b/.test(text)) {
    observations.push({
      type: 'NEIGHBOURING_STRUCTURE_VISIBLE',
      description: 'Customer description mentions a neighbouring structure',
      customerProvided: true,
      timestamp,
    });
  }

  if (/\b(scaffold|scaffolding|already up|existing scaffold)\b/.test(text)) {
    observations.push({
      type: 'SCAFFOLDING_ALREADY_PRESENT',
      description: 'Customer description mentions existing scaffolding',
      customerProvided: true,
      timestamp,
    });
  }

  if (/\b(hazard|dangerous|unsafe|risk|warning|asbestos|fragile)\b/.test(text)) {
    observations.push({
      type: 'POSSIBLE_HAZARD_VISIBLE',
      description: 'Customer description mentions a possible hazard — requires professional assessment',
      customerProvided: true,
      timestamp,
    });
  }

  return observations;
}

// ─── CONFLICT DETECTION ───────────────────────────────────────────────────────

/**
 * Detect conflicts between photo observations and existing project information.
 *
 * Conflicts are NEVER silently resolved.
 * They are flagged for customer clarification.
 *
 * @param observations  Observations from the new photograph
 * @param existingFeatures  Features already recorded in the project scope
 * @returns Array of conflicts detected
 */
export function detectPhotoConflict(
  observations: PhotoObservation[],
  existingFeatures: string[],
): PhotoConflict[] {
  const conflicts: PhotoConflict[] = [];

  const observationTypes = new Set(observations.map(o => o.type));

  // Extension conflict
  if (observationTypes.has('EXTENSION_VISIBLE') && existingFeatures.includes('no-extension')) {
    conflicts.push({
      photoObservation: 'The photograph appears to show an extension',
      existingInformation: 'The project record shows no extension at this property',
      clarificationQuestion: "I can see what appears to be an extension. That doesn't match the information I currently have. Can you confirm whether that's an extension?",
      resolved: false,
      resolution: null,
    });
  }

  // Conservatory conflict
  if (observationTypes.has('CONSERVATORY_VISIBLE') && existingFeatures.includes('no-conservatory')) {
    conflicts.push({
      photoObservation: 'The photograph appears to show a conservatory',
      existingInformation: 'The project record shows no conservatory at this property',
      clarificationQuestion: "I can see what appears to be a conservatory. That doesn't match the information I currently have. Can you confirm whether there's a conservatory?",
      resolved: false,
      resolution: null,
    });
  }

  // Scaffolding already present conflict
  if (observationTypes.has('SCAFFOLDING_ALREADY_PRESENT') && !existingFeatures.includes('existing-scaffold')) {
    conflicts.push({
      photoObservation: 'The photograph appears to show existing scaffolding',
      existingInformation: 'The project record does not mention existing scaffolding',
      clarificationQuestion: "I can see what appears to be scaffolding already in place. Is there existing scaffolding at the property?",
      resolved: false,
      resolution: null,
    });
  }

  return conflicts;
}

// ─── PHOTO RECORD CREATION ────────────────────────────────────────────────────

/**
 * Create a new PhotoRecord for a received photograph.
 *
 * This is the entry point for all photograph evidence.
 * Every received photograph must go through this function.
 *
 * @param params  The parameters for the new photo record
 * @returns A new PhotoRecord
 */
export function createPhotoRecord(params: {
  projectId: string;
  propertyAddress: string | null;
  customerName: string | null;
  channel: PhotoChannel;
  imageId: string;
  turnIndex: number;
  customerDescription: string | null;
  existingFeatures: string[];
}): PhotoRecord {
  const now = new Date().toISOString();
  const elevation = classifyElevation(params.customerDescription, null);
  const observations = params.customerDescription
    ? recordPhotoObservation(params.customerDescription, now)
    : [];
  const conflicts = detectPhotoConflict(observations, params.existingFeatures);

  return {
    id: makePhotoId(),
    projectId: params.projectId,
    propertyAddress: params.propertyAddress,
    customerName: params.customerName,
    receivedAt: now,
    channel: params.channel,
    imageId: params.imageId,
    turnIndex: params.turnIndex,
    customerDescription: params.customerDescription,
    elevation,
    elevationConfirmed: false,
    observations,
    conflicts,
    superseded: false,
    supersededBy: null,
    acknowledged: false,
  };
}

// ─── PHOTO REQUEST TEXT ───────────────────────────────────────────────────────

/**
 * Build the customer-facing text for a general photo request.
 *
 * This is the natural, conversational phrasing Ask It uses when photographs
 * would materially help understand the project.
 *
 * @param reason  Why photos would be useful (internal — not shown to customer)
 * @returns Customer-facing photo request text
 */
export function buildPhotoRequestText(reason: PhotoRequestReason): string {
  switch (reason) {
    case 'COMPLEX_FEATURES':
      return "Would you like to send me a few pictures of the property? They'll help me understand the job — particularly the areas where the scaffold will need to go.";
    case 'ACCESS_UNCLEAR':
      return "Could you send me a photo showing the access to the property? It'll help me understand how the scaffold can be set up safely.";
    case 'ROOF_FORM_UNCLEAR':
      return "Could you send me a picture of the roof area? It'll help me understand the roof form and what's involved.";
    case 'EXTENSION_PRESENT':
      return "You've mentioned an extension. Could you send me a photo of it? It'll help me understand how the scaffold needs to work around it.";
    case 'CONSERVATORY_PRESENT':
      return "You've mentioned a conservatory. Could you send me a photo of it? It'll help me understand the access and scaffold design.";
    case 'VERIFY_INFORMATION':
      return "Would you like to send me a few pictures of the property? They'll help me confirm the details and make sure I've got everything right.";
    default:
      return "Would you like to send me a few pictures of the property? They'll help me understand the job.";
  }
}

/**
 * The reason Ask It is requesting photographs.
 * Internal only — never shown to the customer.
 */
export type PhotoRequestReason =
  | 'COMPLEX_FEATURES'
  | 'ACCESS_UNCLEAR'
  | 'ROOF_FORM_UNCLEAR'
  | 'EXTENSION_PRESENT'
  | 'CONSERVATORY_PRESENT'
  | 'VERIFY_INFORMATION'
  | 'GENERAL';

// ─── SPECIFIC PHOTO REQUEST ───────────────────────────────────────────────────

/**
 * Determine whether Ask It should request a specific photograph.
 *
 * Ask It requests a specific photo when:
 * - A particular elevation is needed for the scaffold design
 * - The customer has sent photos but a key elevation is missing
 * - Access information is unclear and a photo would resolve it
 *
 * Ask It does NOT request photos:
 * - When sufficient information is already available
 * - When a photo request has already been made and not yet answered
 * - When the project is simple and well-described
 *
 * @param existingPhotos  Photos already received for this project
 * @param neededElevations  Elevations needed for the scaffold design
 * @returns The specific photo request text, or null if no specific request is needed
 */
export function shouldRequestSpecificPhoto(
  existingPhotos: PhotoRecord[],
  neededElevations: PhotoElevation[],
): string | null {
  if (neededElevations.length === 0) return null;

  const coveredElevations = new Set(
    existingPhotos
      .filter(p => !p.superseded)
      .map(p => p.elevation)
  );

  for (const needed of neededElevations) {
    if (!coveredElevations.has(needed)) {
      return buildSpecificPhotoRequestText(needed);
    }
  }

  return null;
}

/**
 * Build the customer-facing text for a specific photo request.
 */
function buildSpecificPhotoRequestText(elevation: PhotoElevation): string {
  switch (elevation) {
    case 'FRONT_ELEVATION':
      return "Could you send me a photo of the front of the property?";
    case 'REAR_ELEVATION':
      return "Could you send me a photo of the rear of the property?";
    case 'LEFT_ELEVATION':
      return "Could you send me a photo of the left side of the property?";
    case 'RIGHT_ELEVATION':
      return "Could you send me a photo of the right side of the property?";
    case 'ROOF':
      return "Could you send me a photo of the roof area?";
    case 'ACCESS':
      return "Could you send me a photo showing the access to the property from the road?";
    case 'OBSTRUCTION':
      return "Could you send me a photo of the obstruction you mentioned?";
    case 'SITE':
      return "Could you send me a photo showing the overall property?";
    default:
      return "Could you send me a photo of that area?";
  }
}

// ─── ELEVATION COVERAGE SUMMARY ───────────────────────────────────────────────

/**
 * Summarise which elevations have been photographed.
 * Used to build the customer-facing acknowledgement after receiving photos.
 *
 * @param photos  All photos received for this project
 * @returns Customer-facing summary of what has been photographed
 */
export function buildElevationCoverageSummary(photos: PhotoRecord[]): string {
  const active = photos.filter(p => !p.superseded);
  if (active.length === 0) return '';

  const elevationLabels: Partial<Record<PhotoElevation, string>> = {
    FRONT_ELEVATION: 'the front elevation',
    REAR_ELEVATION: 'the rear elevation',
    LEFT_ELEVATION: 'the left side',
    RIGHT_ELEVATION: 'the right side',
    ROOF: 'the roof area',
    ACCESS: 'the access route',
    SITE: 'the overall property',
    OBSTRUCTION: 'the obstruction',
  };

  const covered = active
    .map(p => elevationLabels[p.elevation])
    .filter((label): label is string => !!label);

  const unique = [...new Set(covered)];

  if (unique.length === 0) return `I've received ${active.length === 1 ? 'that photo' : `those ${active.length} photos`}.`;
  if (unique.length === 1) return `I've received that. I can see ${unique[0]}.`;
  if (unique.length === 2) return `I've received those. I can see ${unique[0]} and ${unique[1]}.`;

  const last = unique[unique.length - 1];
  const rest = unique.slice(0, -1).join(', ');
  return `I've received those. I can see ${rest}, and ${last}.`;
}

// ─── PHOTO ACKNOWLEDGEMENT TEXT ───────────────────────────────────────────────

/**
 * Build the customer-facing acknowledgement text after receiving a photograph.
 *
 * This is the natural, conversational phrasing Ask It uses.
 * It acknowledges receipt, describes what was seen (as an observation),
 * and asks for clarification if needed.
 *
 * @param record  The newly created PhotoRecord
 * @param allPhotos  All photos received so far (including the new one)
 * @returns Customer-facing acknowledgement text
 */
export function buildPhotoAcknowledgementText(
  record: PhotoRecord,
  allPhotos: PhotoRecord[],
): string {
  const parts: string[] = [];

  // Acknowledgement
  const coverageSummary = buildElevationCoverageSummary(allPhotos);
  parts.push(coverageSummary || "Thanks, I've received that.");

  // Conflict flag — if there are unresolved conflicts, ask about them
  if (record.conflicts.length > 0) {
    const firstConflict = record.conflicts[0];
    parts.push(firstConflict.clarificationQuestion);
    return parts.join(' ');
  }

  // If elevation is unknown, ask which side it is
  if (record.elevation === 'UNKNOWN' && !record.customerDescription) {
    parts.push("Which side is this — front, rear, left or right?");
    return parts.join(' ');
  }

  // If elevation is unknown but customer described it, acknowledge the description
  if (record.elevation === 'UNKNOWN' && record.customerDescription) {
    parts.push("If you can, let me know which side of the property that is — front, rear, left or right.");
    return parts.join(' ');
  }

  return parts.join(' ');
}
