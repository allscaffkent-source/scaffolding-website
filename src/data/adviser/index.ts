/**
 * Universal Adviser — Public API
 *
 * Single import point for all adviser functionality.
 *
 * Usage:
 *   import { resolve, matchLocation, matchIntent } from '@/data/adviser';
 *   import type { AdviserResult, Intent, AdviserLocation } from '@/data/adviser';
 */

export { resolve, matchLocation, matchIntent } from './resolver';
export { intents } from './intents';
export { allAdviserLocations, regionHubs, townLocations } from './locations';
export { clarifications } from './clarifications';
export { contextSignalRules } from './context-signals';
export { normalise, normaliseTerm, phraseScore, termScore } from './normalise';

// ─── Scaffolder Brain ────────────────────────────────────────────────────────
export {
  interpretInput,
  mergeScope,
  emptyScope,
} from './scaffolder-brain';

export type {
  WorkCategory,
  BrainResult,
  BrainConfidence,
  AccessTarget,
  MissingField,
  NextQuestion,
} from './scaffolder-brain';

// ─── Conversation Context ────────────────────────────────────────────────────
export {
  createConversation,
  addTurn,
  getConversationSummary,
  resolveReferences,
  detectTopicReset,
} from './conversation-context';

export type {
  ConversationSession,
  ConversationTurn,
  ConversationSummary,
  ResolvedRef,
  Provenance,
  ScopeProvenance,
} from './conversation-context';

// ─── Session Persistence ─────────────────────────────────────────────────────
export {
  serializeSession,
  deserializeSession,
  saveSession,
  loadSession,
  clearSession,
} from './session-storage';

export type {
  SerializedSession,
  SerializedTurn,
} from './session-storage';

// ─── Types ───────────────────────────────────────────────────────────────────
export type {
  AdviserResult,
  AdviserLocation,
  Intent,
  ClarificationRule,
  ClarificationOption,
  ServiceRef,
  Region,
  ProjectType,
  ContextTag,
  ContextSignal,
  TradeRef,
  ResolutionStatus,
  ProjectScope,
  BuildingType,
  Storeys,
  Elevation,
  AccessRoute,
  ScopeFeature,
  WorkingLevel,
} from './types';
