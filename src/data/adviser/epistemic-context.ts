/**
 * Epistemic Context Layer — Lightweight Project Item Store
 *
 * PURPOSE:
 *   Prove that Ask It can understand what a user means in the context of
 *   information that Ask It actually knows about the current project.
 *
 * CORE PRINCIPLE:
 *   Ask It must distinguish between:
 *     KNOWN_FACT   — established from reliable evidence
 *     USER_CLAIM   — customer stated it; not yet verified
 *     AI_INFERENCE — inferred by the system; never auto-promoted to fact
 *     UNKNOWN      — no information has been established
 *
 *   A USER_CLAIM is never silently promoted to KNOWN_FACT.
 *   An AI_INFERENCE is never silently promoted to USER_CLAIM.
 *   UNKNOWN information is never invented.
 *
 * WHAT THIS IS NOT:
 *   - Not a graph database
 *   - Not an ERP or inventory system
 *   - Not a product catalogue
 *   - Not a regulatory compliance engine
 *   - Not a separate competing architecture
 *
 * WHAT THIS IS:
 *   A small, lightweight extension to the existing ConversationSession that
 *   tracks named project items (gates, measurements, access arrangements, etc.)
 *   with full provenance, so Ask It can give contextually intelligent responses
 *   without inventing information.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 *
 * No external dependencies. No npm packages. Pure types and pure functions.
 */

// ─── TRUTH STATUS ─────────────────────────────────────────────────────────────

/**
 * The epistemic status of a project item or attribute.
 *
 * KNOWN_FACT   — established from reliable evidence (TRADE_VERIFIED or better).
 *                Downstream calculations may use this value.
 * USER_CLAIM   — customer stated it; recorded but not yet verified.
 *                Must be labelled as unverified in any output.
 * AI_INFERENCE — inferred by the system from context.
 *                Never automatically promoted to USER_CLAIM or KNOWN_FACT.
 *                Must be presented as a contextual suggestion, not a fact.
 * UNKNOWN      — no information has been established.
 *                Must never be invented.
 */
export type TruthStatus = 'KNOWN_FACT' | 'USER_CLAIM' | 'AI_INFERENCE' | 'UNKNOWN';

// ─── VERIFICATION STATUS ──────────────────────────────────────────────────────

/**
 * Whether the item or attribute has been physically verified.
 *
 * UNVERIFIED   — not yet verified by any physical check.
 * VERIFIED     — verified by a trade professional or physical survey.
 * DISPUTED     — conflicting information exists; human resolution required.
 */
export type VerificationStatus = 'UNVERIFIED' | 'VERIFIED' | 'DISPUTED';

// ─── ITEM ATTRIBUTE ───────────────────────────────────────────────────────────

/**
 * A single named attribute of a project item.
 *
 * e.g. width: 600mm (USER_CLAIM, UNVERIFIED)
 *      position: 300mm from left (USER_CLAIM, UNVERIFIED)
 *      type: access gate (USER_CLAIM, UNVERIFIED)
 */
export interface ItemAttribute {
  /** Attribute name, e.g. "width", "height", "type", "position" */
  name: string;
  /** The value as stated by the customer or inferred, e.g. "600mm", "access gate" */
  value: string;
  /** Numeric value in mm if parseable, null otherwise */
  numericMm: number | null;
  /** Epistemic status of this attribute */
  truthStatus: TruthStatus;
  /** Verification status */
  verificationStatus: VerificationStatus;
  /** Turn index when this attribute was established */
  turnIndex: number;
  /** The original customer statement that established this attribute */
  originalStatement: string;
}

// ─── PROPOSED CHANGE ─────────────────────────────────────────────────────────

/**
 * A proposed change to an existing project item.
 *
 * Changes are NEVER silently applied to verified project state.
 * They are recorded as proposals and require explicit confirmation.
 */
export interface ProposedChange {
  /** Stable identifier */
  id: string;
  /** The item this change applies to */
  itemId: string;
  /** The attribute being changed */
  attributeName: string;
  /** The current value (before the change) */
  currentValue: string | null;
  /** The proposed new value */
  proposedValue: string;
  /** The original customer statement that triggered this proposal */
  originalStatement: string;
  /** Turn index when this proposal was created */
  turnIndex: number;
  /** Whether this proposal has been confirmed by the customer */
  confirmed: boolean;
  /** Whether this proposal has been declined by the customer */
  declined: boolean;
}

// ─── PROJECT ITEM ─────────────────────────────────────────────────────────────

/**
 * A named project item — a physical or logical element of the project.
 *
 * Examples:
 *   - Access Gate (rear elevation, ladder access)
 *   - Scaffold (rear elevation)
 *   - Chimney (rear elevation)
 *
 * Items are NEVER invented. They are created only when the customer
 * explicitly mentions them or confirms an AI inference.
 */
export interface ProjectItem {
  /**
   * Stable identifier.
   * Format: 'item-{base36-timestamp}-{counter}'
   */
  id: string;

  /**
   * The type of item, e.g. "access-gate", "scaffold", "chimney", "ladder"
   * Normalised to kebab-case.
   */
  objectType: string;

  /**
   * Human-readable label, e.g. "Access Gate", "Rear Scaffold"
   */
  label: string;

  /**
   * The elevation this item is associated with, if known.
   * null when not yet established.
   */
  elevation: 'FRONT' | 'REAR' | 'LEFT' | 'RIGHT' | 'OTHER' | null;

  /**
   * Related items — e.g. an access gate is related to a ladder access arrangement.
   * Stored as item IDs.
   */
  relatedItemIds: string[];

  /**
   * Named attributes of this item (width, height, type, position, etc.)
   * Each attribute has its own truth status and verification status.
   */
  attributes: ItemAttribute[];

  /**
   * Proposed changes to this item that have not yet been confirmed.
   */
  proposedChanges: ProposedChange[];

  /**
   * The overall truth status of this item's existence.
   * USER_CLAIM — customer said they need/have this item.
   * KNOWN_FACT — physically verified.
   * AI_INFERENCE — system inferred it from context.
   */
  truthStatus: TruthStatus;

  /**
   * The overall verification status of this item.
   */
  verificationStatus: VerificationStatus;

  /**
   * The source of this item.
   * e.g. "User conversation", "Photo evidence", "Trade survey"
   */
  source: string;

  /**
   * The original customer statement that created this item.
   */
  originalStatement: string;

  /**
   * Turn index when this item was created.
   */
  createdAtTurn: number;

  /**
   * Turn index when this item was last updated.
   */
  updatedAtTurn: number;
}

// ─── PROJECT ITEM STORE ───────────────────────────────────────────────────────

/**
 * The lightweight project item store.
 *
 * Holds all named project items for the current conversation.
 * Items are append-only — they are never deleted, only updated.
 *
 * The store is held on ConversationSession.projectItems.
 */
export interface ProjectItemStore {
  items: ProjectItem[];
  proposedChanges: ProposedChange[];
  /** Counter for stable ID generation */
  nextId: number;
}

// ─── FACTORY ─────────────────────────────────────────────────────────────────

export function createEmptyItemStore(): ProjectItemStore {
  return { items: [], proposedChanges: [], nextId: 0 };
}

function generateItemId(store: ProjectItemStore): string {
  const id = `item-${Date.now().toString(36)}-${store.nextId}`;
  store.nextId++;
  return id;
}

function generateChangeId(store: ProjectItemStore): string {
  const id = `chg-${Date.now().toString(36)}-${store.nextId}`;
  store.nextId++;
  return id;
}

// ─── ITEM OPERATIONS ──────────────────────────────────────────────────────────

/**
 * Add a new project item to the store.
 * Returns the updated store and the new item's ID.
 */
export function addItem(
  store: ProjectItemStore,
  params: {
    objectType: string;
    label: string;
    elevation: ProjectItem['elevation'];
    truthStatus: TruthStatus;
    verificationStatus: VerificationStatus;
    source: string;
    originalStatement: string;
    turnIndex: number;
    relatedItemIds?: string[];
  },
): { store: ProjectItemStore; itemId: string } {
  const id = generateItemId(store);
  const item: ProjectItem = {
    id,
    objectType: params.objectType,
    label: params.label,
    elevation: params.elevation,
    relatedItemIds: params.relatedItemIds ?? [],
    attributes: [],
    proposedChanges: [],
    truthStatus: params.truthStatus,
    verificationStatus: params.verificationStatus,
    source: params.source,
    originalStatement: params.originalStatement,
    createdAtTurn: params.turnIndex,
    updatedAtTurn: params.turnIndex,
  };
  return {
    store: { ...store, items: [...store.items, item] },
    itemId: id,
  };
}

/**
 * Add or update an attribute on an existing item.
 * Returns the updated store.
 */
export function setItemAttribute(
  store: ProjectItemStore,
  itemId: string,
  attribute: Omit<ItemAttribute, 'name'> & { name: string },
  turnIndex: number,
): ProjectItemStore {
  const items = store.items.map(item => {
    if (item.id !== itemId) return item;
    const existing = item.attributes.findIndex(a => a.name === attribute.name);
    const attrs = existing >= 0
      ? item.attributes.map((a, i) => i === existing ? attribute : a)
      : [...item.attributes, attribute];
    return { ...item, attributes: attrs, updatedAtTurn: turnIndex };
  });
  return { ...store, items };
}

/**
 * Find an item by ID.
 */
export function findItemById(
  store: ProjectItemStore,
  itemId: string,
): ProjectItem | null {
  return store.items.find(i => i.id === itemId) ?? null;
}

/**
 * Find items by object type (case-insensitive).
 */
export function findItemsByType(
  store: ProjectItemStore,
  objectType: string,
): ProjectItem[] {
  const norm = objectType.toLowerCase().replace(/\s+/g, '-');
  return store.items.filter(i => i.objectType === norm);
}

/**
 * Find items related to a given item ID.
 */
export function findRelatedItems(
  store: ProjectItemStore,
  itemId: string,
): ProjectItem[] {
  return store.items.filter(i => i.relatedItemIds.includes(itemId));
}

/**
 * Get the most recently created or updated item of any type.
 * Used for pronoun resolution ("the gate", "it").
 */
export function getMostRecentItem(
  store: ProjectItemStore,
): ProjectItem | null {
  if (store.items.length === 0) return null;
  return store.items.reduce((latest, item) =>
    item.updatedAtTurn > latest.updatedAtTurn ? item : latest
  );
}

/**
 * Propose a change to an item attribute.
 * The change is NOT applied until confirmed.
 * Returns the updated store and the change ID.
 */
export function proposeItemChange(
  store: ProjectItemStore,
  params: {
    itemId: string;
    attributeName: string;
    proposedValue: string;
    originalStatement: string;
    turnIndex: number;
  },
): { store: ProjectItemStore; changeId: string } {
  const item = findItemById(store, params.itemId);
  const currentAttr = item?.attributes.find(a => a.name === params.attributeName);
  const changeId = generateChangeId(store);

  const change: ProposedChange = {
    id: changeId,
    itemId: params.itemId,
    attributeName: params.attributeName,
    currentValue: currentAttr?.value ?? null,
    proposedValue: params.proposedValue,
    originalStatement: params.originalStatement,
    turnIndex: params.turnIndex,
    confirmed: false,
    declined: false,
  };

  // Also attach the change to the item
  const items = store.items.map(i => {
    if (i.id !== params.itemId) return i;
    return {
      ...i,
      proposedChanges: [...i.proposedChanges, change],
      updatedAtTurn: params.turnIndex,
    };
  });

  return {
    store: {
      ...store,
      items,
      proposedChanges: [...store.proposedChanges, change],
    },
    changeId,
  };
}

/**
 * Confirm a proposed change — apply it to the item's attributes.
 * The change is marked confirmed; the attribute is updated.
 * Truth status remains USER_CLAIM (confirmation of meaning ≠ physical verification).
 */
export function confirmProposedChange(
  store: ProjectItemStore,
  changeId: string,
  turnIndex: number,
): ProjectItemStore {
  const change = store.proposedChanges.find(c => c.id === changeId);
  if (!change) return store;

  // Mark the change as confirmed
  const proposedChanges = store.proposedChanges.map(c =>
    c.id === changeId ? { ...c, confirmed: true } : c
  );

  // Apply the attribute update to the item
  let updatedStore = { ...store, proposedChanges };
  updatedStore = setItemAttribute(
    updatedStore,
    change.itemId,
    {
      name: change.attributeName,
      value: change.proposedValue,
      numericMm: parseMm(change.proposedValue),
      truthStatus: 'USER_CLAIM',
      verificationStatus: 'UNVERIFIED',
      turnIndex,
      originalStatement: change.originalStatement,
    },
    turnIndex,
  );

  // Also update the item's proposedChanges list
  const items = updatedStore.items.map(i => {
    if (i.id !== change.itemId) return i;
    return {
      ...i,
      proposedChanges: i.proposedChanges.map(c =>
        c.id === changeId ? { ...c, confirmed: true } : c
      ),
    };
  });

  return { ...updatedStore, items };
}

// ─── CONTEXT SUMMARY ─────────────────────────────────────────────────────────

/**
 * Build a plain-English context summary of the current project items.
 *
 * This is used by the response builder to give Ask It contextual awareness.
 * It is INTERNAL — never exposed verbatim to the customer.
 *
 * Returns null when no items exist.
 */
export function buildContextSummary(store: ProjectItemStore): string | null {
  if (store.items.length === 0) return null;

  const lines: string[] = [];
  for (const item of store.items) {
    const elevLabel = item.elevation ? ` (${item.elevation.toLowerCase()} elevation)` : '';
    const statusLabel = item.truthStatus === 'USER_CLAIM' ? 'user-claimed, unverified'
      : item.truthStatus === 'KNOWN_FACT' ? 'verified'
      : item.truthStatus === 'AI_INFERENCE' ? 'inferred'
      : 'unknown';
    let line = `${item.label}${elevLabel} — ${statusLabel}`;
    if (item.attributes.length > 0) {
      const attrParts = item.attributes.map(a => `${a.name}: ${a.value} (${a.truthStatus})`);
      line += ` [${attrParts.join(', ')}]`;
    }
    if (item.proposedChanges.filter(c => !c.confirmed && !c.declined).length > 0) {
      const pending = item.proposedChanges.filter(c => !c.confirmed && !c.declined);
      line += ` [PENDING CHANGES: ${pending.map(c => `${c.attributeName} → ${c.proposedValue}`).join(', ')}]`;
    }
    lines.push(line);
  }
  return lines.join('\n');
}

// ─── INTENT DETECTION ────────────────────────────────────────────────────────

/**
 * The type of item-related intent detected in a customer message.
 */
export type ItemIntent =
  | 'ADD_ITEM'           // "I need a gate", "add a gate"
  | 'UPDATE_ATTRIBUTE'   // "It's 600 wide", "the gate is 600mm"
  | 'PROPOSE_CHANGE'     // "Move the gate 300mm to the left"
  | 'QUERY_ITEM'         // "Why have we got a gate?", "What type of gate is it?"
  | 'CONFIRM_ITEM'       // "Yes" (after AI inference question)
  | 'NONE';

export interface ItemIntentResult {
  intent: ItemIntent;
  /** The raw object type mentioned, e.g. "gate", "ladder", "scaffold" */
  objectMentioned: string | null;
  /** Attribute name if detected, e.g. "width", "type", "position" */
  attributeName: string | null;
  /** Attribute value if detected, e.g. "600mm", "access gate" */
  attributeValue: string | null;
  /** Numeric value in mm if parseable */
  numericMm: number | null;
  /** Direction for positional changes, e.g. "left", "right" */
  direction: string | null;
  /** Whether the query is asking for provenance/reason */
  isProvenanceQuery: boolean;
  /** Whether the query is asking for an unknown attribute */
  isUnknownQuery: boolean;
}

// ── Object type normalisation ─────────────────────────────────────────────────

const OBJECT_PATTERNS: Array<{ pattern: RegExp; type: string; label: string }> = [
  // eslint-disable-next-line security/detect-unsafe-regex
  { pattern: /\b(access\s+)?gate\b/i,           type: 'access-gate',    label: 'Access Gate' },
  { pattern: /\bladder\b/i,                      type: 'ladder',         label: 'Ladder' },
  { pattern: /\bscaffold(ing)?\b/i,              type: 'scaffold',       label: 'Scaffold' },
  { pattern: /\bchimney\b/i,                     type: 'chimney',        label: 'Chimney' },
  { pattern: /\bhandrail\b/i,                    type: 'handrail',       label: 'Handrail' },
  { pattern: /\bplatform\b/i,                    type: 'platform',       label: 'Platform' },
  { pattern: /\bbrace\b/i,                       type: 'brace',          label: 'Brace' },
  { pattern: /\btie\b/i,                         type: 'tie',            label: 'Tie' },
  { pattern: /\bboard(ing)?\b/i,                 type: 'board',          label: 'Board' },
  { pattern: /\btube\b/i,                        type: 'tube',           label: 'Tube' },
  { pattern: /\bfan\b/i,                         type: 'fan',            label: 'Fan' },
  { pattern: /\bsheeting\b/i,                    type: 'sheeting',       label: 'Sheeting' },
  { pattern: /\bsupport\b/i,                     type: 'support',        label: 'Support' },
  { pattern: /\bbase\s+plate\b/i,                type: 'base-plate',     label: 'Base Plate' },
  { pattern: /\bstandard\b/i,                    type: 'standard',       label: 'Standard' },
  { pattern: /\bledger\b/i,                      type: 'ledger',         label: 'Ledger' },
  { pattern: /\btransoms?\b/i,                   type: 'transom',        label: 'Transom' },
  { pattern: /\bcoupler\b/i,                     type: 'coupler',        label: 'Coupler' },
  { pattern: /\bsole\s+board\b/i,                type: 'sole-board',     label: 'Sole Board' },
];

/**
 * Detect the object type mentioned in a customer message.
 * Returns null when no known object type is mentioned.
 */
export function detectObjectType(
  rawInput: string,
): { type: string; label: string } | null {
  for (const { pattern, type, label } of OBJECT_PATTERNS) {
    if (pattern.test(rawInput)) {
      return { type, label };
    }
  }
  return null;
}

// ── Attribute extraction ──────────────────────────────────────────────────────

/**
 * Parse a millimetre value from a string.
 * Handles: "600mm", "600 mm", "600", "0.6m", "600 wide"
 * Returns null when not parseable.
 */
export function parseMm(value: string): number | null {
  // Explicit mm
  // eslint-disable-next-line security/detect-unsafe-regex
  const mmMatch = value.match(/(\d+(?:\.\d+)?)\s*mm/i);
  if (mmMatch) return parseFloat(mmMatch[1]);

  // Metres → mm
  // eslint-disable-next-line security/detect-unsafe-regex
  const mMatch = value.match(/(\d+(?:\.\d+)?)\s*m(?:etres?)?\b/i);
  if (mMatch) return parseFloat(mMatch[1]) * 1000;

  // Bare number (assume mm in construction context)
  // eslint-disable-next-line security/detect-unsafe-regex
  const bareMatch = value.match(/^(\d+(?:\.\d+)?)\s*(?:wide|high|tall|long|deep)?$/i);
  if (bareMatch) return parseFloat(bareMatch[1]);

  return null;
}

/**
 * Detect a dimension attribute from a customer message.
 * e.g. "It's 600 wide" → { name: "width", value: "600mm", numericMm: 600 }
 */
export function detectDimensionAttribute(
  rawInput: string,
): { name: string; value: string; numericMm: number } | null {
  // "600 wide", "600mm wide", "600mm in width", "2m wide"
  // eslint-disable-next-line security/detect-unsafe-regex
  const widthMatch = rawInput.match(/(\d+(?:\.\d+)?)\s*(?:mm|m(?:etres?)?)?\s*(?:wide|in width|width)/i)
    // eslint-disable-next-line security/detect-unsafe-regex
    ?? rawInput.match(/(?:width|wide)\s+(?:is\s+)?(\d+(?:\.\d+)?)\s*(?:mm|m(?:etres?)?)?/i);
  if (widthMatch) {
    const mm = parseMm(widthMatch[0]) ?? parseFloat(widthMatch[1]);
    return { name: 'width', value: `${mm}mm`, numericMm: mm };
  }

  // "600 high", "600mm high", "600mm in height", "2m high"
  // eslint-disable-next-line security/detect-unsafe-regex
  const heightMatch = rawInput.match(/(\d+(?:\.\d+)?)\s*(?:mm|m(?:etres?)?)?\s*(?:high|tall|in height|height)/i)
    // eslint-disable-next-line security/detect-unsafe-regex
    ?? rawInput.match(/(?:height|high|tall)\s+(?:is\s+)?(\d+(?:\.\d+)?)\s*(?:mm|m(?:etres?)?)?/i);
  if (heightMatch) {
    const mm = parseMm(heightMatch[0]) ?? parseFloat(heightMatch[1]);
    return { name: 'height', value: `${mm}mm`, numericMm: mm };
  }

  // Bare number with no qualifier — assume width in construction context
  // Only when the message is short and clearly a dimension statement
  // eslint-disable-next-line security/detect-unsafe-regex
  const bareMatch = rawInput.trim().match(/^(?:it'?s?\s+)?(\d+(?:\.\d+)?)\s*(?:mm|m)?\s*(?:wide|high|tall)?\.?$/i);
  if (bareMatch) {
    const mm = parseMm(rawInput) ?? parseFloat(bareMatch[1]);
    if (mm !== null && mm > 0) {
      return { name: 'width', value: `${mm}mm`, numericMm: mm };
    }
  }

  return null;
}

/**
 * Detect a positional change from a customer message.
 * e.g. "Move the gate 300mm to the left" → { amount: "300mm", direction: "left" }
 */
export function detectPositionalChange(
  rawInput: string,
): { amount: string; amountMm: number; direction: string } | null {
  const moveMatch = rawInput.match(
    // eslint-disable-next-line security/detect-unsafe-regex
    /(?:move|shift|adjust|reposition|slide)\b.{0,40}?(\d+(?:\.\d+)?)\s*(?:mm|m(?:etres?)?)?\s*(?:to\s+the\s+|towards?\s+)?(left|right|forward|back|up|down)/i,
  );
  if (moveMatch) {
    const mm = parseMm(moveMatch[0]) ?? parseFloat(moveMatch[1]);
    return { amount: `${mm}mm`, amountMm: mm, direction: moveMatch[2].toLowerCase() };
  }
  return null;
}

// ── Intent detection ──────────────────────────────────────────────────────────

/**
 * Detect the item-related intent in a customer message.
 *
 * This is the entry point for the epistemic context layer.
 * It does NOT modify any state — it only classifies the intent.
 */
export function detectItemIntent(rawInput: string): ItemIntentResult {
  const base: ItemIntentResult = {
    intent: 'NONE',
    objectMentioned: null,
    attributeName: null,
    attributeValue: null,
    numericMm: null,
    direction: null,
    isProvenanceQuery: false,
    isUnknownQuery: false,
  };

  const lower = rawInput.toLowerCase();

  // ── Provenance query: "Why have we got a gate here?" ─────────────────────
  if (/\b(why|reason|how come|what'?s the reason|why is|why do we|why have we)\b/i.test(rawInput)) {
    const obj = detectObjectType(rawInput);
    return {
      ...base,
      intent: 'QUERY_ITEM',
      objectMentioned: obj?.type ?? null,
      isProvenanceQuery: true,
    };
  }

  // ── Unknown attribute query: "What type of gate is it?" ──────────────────
  if (/\b(what type|what kind|what sort|which type|which kind)\b/i.test(rawInput)) {
    const obj = detectObjectType(rawInput);
    return {
      ...base,
      intent: 'QUERY_ITEM',
      objectMentioned: obj?.type ?? null,
      attributeName: 'type',
      isUnknownQuery: true,
    };
  }

  // ── General query ─────────────────────────────────────────────────────────
  if (/\b(what|where|when|how|tell me about|describe)\b/i.test(rawInput)) {
    const obj = detectObjectType(rawInput);
    if (obj) {
      return {
        ...base,
        intent: 'QUERY_ITEM',
        objectMentioned: obj.type,
      };
    }
  }

  // ── Positional change: "Move the gate 300mm to the left" ─────────────────
  const positional = detectPositionalChange(rawInput);
  if (positional) {
    const obj = detectObjectType(rawInput);
    return {
      ...base,
      intent: 'PROPOSE_CHANGE',
      objectMentioned: obj?.type ?? null,
      attributeName: 'position',
      attributeValue: `${positional.amount} to the ${positional.direction}`,
      numericMm: positional.amountMm,
      direction: positional.direction,
    };
  }

  // ── Dimension update: "It's 600 wide", "The gate is 600mm" ───────────────
  const dimension = detectDimensionAttribute(rawInput);
  if (dimension) {
    const obj = detectObjectType(rawInput);
    return {
      ...base,
      intent: 'UPDATE_ATTRIBUTE',
      objectMentioned: obj?.type ?? null,
      attributeName: dimension.name,
      attributeValue: dimension.value,
      numericMm: dimension.numericMm,
    };
  }

  // ── Confirmation: bare "yes", "yes please", "that's right" ───────────────
  if (/^(yes|yeah|yep|yup|correct|that'?s right|that'?s it|exactly|indeed|affirmative|go ahead|please do|ok|okay|sure|absolutely|definitely|of course|right|spot on|confirmed?)[\s.,!?]*$/i.test(rawInput.trim())) {
    return { ...base, intent: 'CONFIRM_ITEM' };
  }

  // ── Add item: "I need a gate", "add a gate", "we need a gate" ────────────
  const addPatterns = [
    /\b(need|want|require|add|include|put in|install|fit|have)\b.{0,30}?\b(a|an|the)\b/i,
    /\b(need|want|require)\b.{0,20}?\b(gate|ladder|scaffold|handrail|platform|brace|fan|sheeting)\b/i,
  ];
  if (addPatterns.some(p => p.test(rawInput))) {
    const obj = detectObjectType(rawInput);
    if (obj) {
      return {
        ...base,
        intent: 'ADD_ITEM',
        objectMentioned: obj.type,
      };
    }
  }

  // ── Bare object mention (could be add intent) ─────────────────────────────
  const obj = detectObjectType(rawInput);
  if (obj && lower.length < 60) {
    // Short message mentioning a known object type — treat as ADD_ITEM
    return {
      ...base,
      intent: 'ADD_ITEM',
      objectMentioned: obj.type,
    };
  }

  return base;
}

// ─── CONTEXT-AWARE RESPONSE HINTS ────────────────────────────────────────────

/**
 * The result of processing a customer message through the epistemic context layer.
 *
 * This is used by the response builder to construct a contextually intelligent
 * response. It is INTERNAL — never exposed verbatim to the customer.
 */
export interface EpistemicContextResult {
  /**
   * Whether the epistemic layer handled this message.
   * When false, the normal Brain pipeline handles it.
   */
  handled: boolean;

  /**
   * The item that was created, updated, or queried on this turn.
   * null when no item was involved.
   */
  activeItem: ProjectItem | null;

  /**
   * The proposed change created on this turn, if any.
   */
  activeChange: ProposedChange | null;

  /**
   * The response hint — a plain-English suggestion for the response builder.
   *
   * The response builder uses this as the basis for the customer-facing response,
   * but may adapt the wording to match Ask It's voice.
   *
   * null when the epistemic layer has nothing to add.
   */
  responseHint: string | null;

  /**
   * Whether Ask It should ask a clarification question.
   * When true, responseHint contains the question.
   */
  needsClarification: boolean;

  /**
   * Whether the response should present a proposed change for confirmation.
   */
  proposingChange: boolean;

  /**
   * The updated store after processing.
   */
  store: ProjectItemStore;
}

// ─── MAIN PROCESSING FUNCTION ─────────────────────────────────────────────────

/**
 * Process a customer message through the epistemic context layer.
 *
 * This is the main entry point called from addTurn() in conversation-context.ts.
 *
 * It:
 *   1. Detects the item-related intent
 *   2. Checks existing project context
 *   3. Determines what is known vs unknown
 *   4. Creates/updates items with correct truth status
 *   5. Returns a response hint for the response builder
 *
 * RULES:
 *   - Never invents information
 *   - Never promotes AI_INFERENCE to USER_CLAIM automatically
 *   - Never promotes USER_CLAIM to KNOWN_FACT automatically
 *   - Always asks for clarification when context is insufficient
 *   - Always uses existing context when it is available
 */
export function processEpistemicContext(
  rawInput: string,
  store: ProjectItemStore,
  sessionContext: {
    /** Known elevation from the conversation (e.g. 'REAR') */
    knownElevation: ProjectItem['elevation'] | null;
    /** Known access arrangement from the conversation (e.g. 'LADDER ACCESS') */
    knownAccessArrangement: string | null;
    /** The last question Ask It asked (for confirmation detection) */
    lastQuestion: string | null;
    /** The item that was last discussed (for pronoun resolution) */
    lastActiveItemId: string | null;
    /** Turn index */
    turnIndex: number;
  },
): EpistemicContextResult {
  const base: EpistemicContextResult = {
    handled: false,
    activeItem: null,
    activeChange: null,
    responseHint: null,
    needsClarification: false,
    proposingChange: false,
    store,
  };

  const intent = detectItemIntent(rawInput);

  if (intent.intent === 'NONE') return base;

  // ── CONFIRM_ITEM ──────────────────────────────────────────────────────────
  // Customer said "yes" — confirm the most recent AI inference or proposed change
  if (intent.intent === 'CONFIRM_ITEM') {
    // Check for a pending proposed change first
    const pendingChange = store.proposedChanges.find(c => !c.confirmed && !c.declined);
    if (pendingChange) {
      const updatedStore = confirmProposedChange(store, pendingChange.id, sessionContext.turnIndex);
      const item = findItemById(updatedStore, pendingChange.itemId);
      const attr = item?.attributes.find(a => a.name === pendingChange.attributeName);
      return {
        handled: true,
        activeItem: item,
        activeChange: pendingChange,
        responseHint: `I've updated the ${item?.label ?? 'item'}: ${pendingChange.attributeName} is now recorded as ${attr?.value ?? pendingChange.proposedValue}. This is recorded as a user claim — not yet physically verified.`,
        needsClarification: false,
        proposingChange: false,
        store: updatedStore,
      };
    }

    // Check for an AI inference item that needs confirmation
    const inferredItem = store.items.find(i => i.truthStatus === 'AI_INFERENCE');
    if (inferredItem) {
      // Promote from AI_INFERENCE to USER_CLAIM
      const items = store.items.map(i =>
        i.id === inferredItem.id
          ? { ...i, truthStatus: 'USER_CLAIM' as TruthStatus, updatedAtTurn: sessionContext.turnIndex }
          : i
      );
      const updatedStore = { ...store, items };
      const updatedItem = findItemById(updatedStore, inferredItem.id);
      return {
        handled: true,
        activeItem: updatedItem,
        activeChange: null,
        responseHint: buildItemCreatedHint(updatedItem!, sessionContext),
        needsClarification: false,
        proposingChange: false,
        store: updatedStore,
      };
    }

    return base;
  }

  // ── QUERY_ITEM ────────────────────────────────────────────────────────────
  if (intent.intent === 'QUERY_ITEM') {
    const targetType = intent.objectMentioned;
    const candidates = targetType ? findItemsByType(store, targetType) : [];
    const recentItem = candidates[candidates.length - 1] ?? getMostRecentItem(store);

    if (intent.isProvenanceQuery) {
      if (!recentItem) {
        return {
          ...base,
          handled: true,
          responseHint: `I don't currently have any recorded items that match that description. Could you tell me more about what you're referring to?`,
          needsClarification: true,
        };
      }
      return {
        handled: true,
        activeItem: recentItem,
        activeChange: null,
        responseHint: buildProvenanceExplanation(recentItem),
        needsClarification: false,
        proposingChange: false,
        store,
      };
    }

    if (intent.isUnknownQuery && intent.attributeName) {
      if (!recentItem) {
        return {
          ...base,
          handled: true,
          responseHint: `I don't have a ${targetType ?? 'item'} recorded in the project yet. Could you tell me more?`,
          needsClarification: true,
        };
      }
      const attr = recentItem.attributes.find(a => a.name === intent.attributeName);
      if (!attr) {
        return {
          handled: true,
          activeItem: recentItem,
          activeChange: null,
          responseHint: `I've recorded ${buildItemLabel(recentItem)}, but I don't currently have the ${intent.attributeName} confirmed. Could you let me know?`,
          needsClarification: true,
          proposingChange: false,
          store,
        };
      }
      return {
        handled: true,
        activeItem: recentItem,
        activeChange: null,
        responseHint: `The ${intent.attributeName} of ${buildItemLabel(recentItem)} is recorded as ${attr.value} (${attr.truthStatus === 'USER_CLAIM' ? 'user-stated, not yet physically verified' : attr.truthStatus.toLowerCase()}).`,
        needsClarification: false,
        proposingChange: false,
        store,
      };
    }

    return base;
  }

  // ── UPDATE_ATTRIBUTE ──────────────────────────────────────────────────────
  if (intent.intent === 'UPDATE_ATTRIBUTE' && intent.attributeName && intent.attributeValue) {
    // Resolve the target item — use lastActiveItemId or most recent item
    const targetItem = sessionContext.lastActiveItemId
      ? findItemById(store, sessionContext.lastActiveItemId)
      : getMostRecentItem(store);

    if (!targetItem) {
      // No item to update — ask what this dimension refers to
      return {
        ...base,
        handled: true,
        responseHint: `I've noted ${intent.attributeValue}, but I'm not sure which item that refers to. Could you clarify?`,
        needsClarification: true,
      };
    }

    const updatedStore = setItemAttribute(
      store,
      targetItem.id,
      {
        name: intent.attributeName,
        value: intent.attributeValue,
        numericMm: intent.numericMm,
        truthStatus: 'USER_CLAIM',
        verificationStatus: 'UNVERIFIED',
        turnIndex: sessionContext.turnIndex,
        originalStatement: rawInput,
      },
      sessionContext.turnIndex,
    );

    const updatedItem = findItemById(updatedStore, targetItem.id);

    return {
      handled: true,
      activeItem: updatedItem,
      activeChange: null,
      responseHint: `I've recorded ${intent.attributeName}: ${intent.attributeValue} for ${buildItemLabel(targetItem)}. This is recorded as a user claim — not yet physically verified.`,
      needsClarification: false,
      proposingChange: false,
      store: updatedStore,
    };
  }

  // ── PROPOSE_CHANGE ────────────────────────────────────────────────────────
  if (intent.intent === 'PROPOSE_CHANGE' && intent.attributeName && intent.attributeValue) {
    // Resolve the target item
    const targetType = intent.objectMentioned;
    const candidates = targetType ? findItemsByType(store, targetType) : [];
    const targetItem = candidates[candidates.length - 1]
      ?? (sessionContext.lastActiveItemId ? findItemById(store, sessionContext.lastActiveItemId) : null)
      ?? getMostRecentItem(store);

    if (!targetItem) {
      return {
        ...base,
        handled: true,
        responseHint: `I don't have a ${targetType ?? 'item'} recorded yet to move. Could you clarify which item you mean?`,
        needsClarification: true,
      };
    }

    const { store: updatedStore, changeId } = proposeItemChange(store, {
      itemId: targetItem.id,
      attributeName: intent.attributeName,
      proposedValue: intent.attributeValue,
      originalStatement: rawInput,
      turnIndex: sessionContext.turnIndex,
    });

    const change = updatedStore.proposedChanges.find(c => c.id === changeId)!;
    const updatedItem = findItemById(updatedStore, targetItem.id);

    return {
      handled: true,
      activeItem: updatedItem,
      activeChange: change,
      responseHint: `I've noted a proposed change to ${buildItemLabel(targetItem)}: move ${intent.attributeValue}. This is a proposed change — not yet applied. Shall I record this?`,
      needsClarification: false,
      proposingChange: true,
      store: updatedStore,
    };
  }

  // ── ADD_ITEM ──────────────────────────────────────────────────────────────
  if (intent.intent === 'ADD_ITEM' && intent.objectMentioned) {
    const objInfo = OBJECT_PATTERNS.find(p => p.type === intent.objectMentioned);
    const label = objInfo?.label ?? intent.objectMentioned;

    // Check whether we have enough context to make a contextual suggestion
    const hasElevation = sessionContext.knownElevation !== null;
    const hasAccess = sessionContext.knownAccessArrangement !== null;

    if (!hasElevation && !hasAccess) {
      // No context — ask for clarification
      return {
        ...base,
        handled: true,
        responseHint: `I can help with that. What type of ${label.toLowerCase()} are you referring to, and which part of the property is it for?`,
        needsClarification: true,
      };
    }

    // We have context — make a contextual inference (AI_INFERENCE, not USER_CLAIM)
    // The customer must confirm before it becomes USER_CLAIM
    const { store: updatedStore, itemId } = addItem(store, {
      objectType: intent.objectMentioned,
      label,
      elevation: sessionContext.knownElevation,
      truthStatus: 'AI_INFERENCE',  // Not USER_CLAIM until confirmed
      verificationStatus: 'UNVERIFIED',
      source: 'User conversation',
      originalStatement: rawInput,
      turnIndex: sessionContext.turnIndex,
    });

    const newItem = findItemById(updatedStore, itemId)!;

    // Build a contextual clarification question using the known context
    const contextParts: string[] = [];
    if (sessionContext.knownElevation) {
      contextParts.push(`the ${sessionContext.knownElevation.toLowerCase()} elevation`);
    }
    if (sessionContext.knownAccessArrangement) {
      contextParts.push(`the ${sessionContext.knownAccessArrangement.toLowerCase()} arrangement`);
    }
    const contextStr = contextParts.length > 0
      ? ` for ${contextParts.join(' and ')}`
      : '';

    return {
      handled: true,
      activeItem: newItem,
      activeChange: null,
      responseHint: `Do you mean ${label.toLowerCase()}${contextStr} we've recorded${contextParts.length > 0 ? '' : ' on this project'}?`,
      needsClarification: true,
      proposingChange: false,
      store: updatedStore,
    };
  }

  return base;
}

// ─── HELPER FUNCTIONS ─────────────────────────────────────────────────────────

function buildItemLabel(item: ProjectItem): string {
  const elevLabel = item.elevation ? ` (${item.elevation.toLowerCase()} elevation)` : '';
  return `the ${item.label.toLowerCase()}${elevLabel}`;
}

function buildItemCreatedHint(
  item: ProjectItem,
  context: { knownElevation: ProjectItem['elevation'] | null; knownAccessArrangement: string | null },
): string {
  const parts: string[] = [];
  parts.push(`I've recorded ${item.label}`);
  if (item.elevation) parts.push(`on the ${item.elevation.toLowerCase()} elevation`);
  if (context.knownAccessArrangement) parts.push(`associated with the ${context.knownAccessArrangement.toLowerCase()}`);
  parts.push('as a user claim — not yet physically verified');
  return parts.join(' ') + '.';
}

function buildProvenanceExplanation(item: ProjectItem): string {
  const parts: string[] = [];
  parts.push(`The ${item.label.toLowerCase()} was recorded`);
  if (item.elevation) parts.push(`on the ${item.elevation.toLowerCase()} elevation`);
  parts.push(`following the statement: "${item.originalStatement}"`);
  parts.push(`at turn ${item.createdAtTurn + 1}`);
  parts.push(`It is currently recorded as ${item.truthStatus === 'USER_CLAIM' ? 'a user claim — not yet physically verified' : item.truthStatus.toLowerCase()}`);
  if (item.attributes.length > 0) {
    const attrParts = item.attributes.map(a => `${a.name}: ${a.value}`);
    parts.push(`with the following recorded attributes: ${attrParts.join(', ')}`);
  }
  return parts.join('. ') + '.';
}

// ─── SESSION CONTEXT EXTRACTION ──────────────────────────────────────────────

/**
 * Extract the epistemic session context from a ConversationSession.
 *
 * This is a pure function — it reads from the session without modifying it.
 * Called by addTurn() to build the context for processEpistemicContext().
 */
export function extractEpistemicSessionContext(
  session: {
    scope: { elevations: string[] };
    lastQuestion: { questionText: string } | null;
    projectItems: ProjectItemStore;
  },
): {
  knownElevation: ProjectItem['elevation'] | null;
  knownAccessArrangement: string | null;
  lastQuestion: string | null;
  lastActiveItemId: string | null;
  turnIndex: number;
} {
  // Derive elevation from scope
  let knownElevation: ProjectItem['elevation'] | null = null;
  const elevations = session.scope.elevations;
  if (elevations.length === 1) {
    const e = elevations[0].toUpperCase();
    if (e === 'FRONT' || e === 'REAR' || e === 'LEFT' || e === 'RIGHT') {
      knownElevation = e as ProjectItem['elevation'];
    }
  }

  // Derive access arrangement from existing items
  const ladderItems = findItemsByType(session.projectItems, 'ladder');
  const knownAccessArrangement = ladderItems.length > 0 ? 'LADDER ACCESS' : null;

  // Most recent item
  const recentItem = getMostRecentItem(session.projectItems);

  return {
    knownElevation,
    knownAccessArrangement,
    lastQuestion: session.lastQuestion?.questionText ?? null,
    lastActiveItemId: recentItem?.id ?? null,
    turnIndex: 0, // Will be set by addTurn
  };
}
