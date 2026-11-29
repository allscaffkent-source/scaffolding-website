/**
 * VGTEView — Visual Gesture Transit Engine Orchestrator
 *
 * The three-view user journey:
 *   VIEW 1: FIND PROPERTY  — address autocomplete → PropertyIdentity → confirm
 *   VIEW 2: SELECT ELEVATION — tap the side or choose from buttons
 *   VIEW 3: MEASURE — choose source → tap two points → save
 *
 * REPAIRS (2026-10-04):
 *   - View 1 now uses AddressFinderInput (real autocomplete) instead of a plain
 *     text input. Confirm is disabled until a valid property is resolved.
 *   - Manual entry is clearly labelled UNVERIFIED.
 *   - PropertyIdentity is created on confirmation and passed to the Brain.
 *   - View 3 now shows a source picker (Take Photo / Upload / Plan / Manual)
 *     instead of a blank canvas when no image is available.
 *   - A persistent context header shows PROPERTY / POSTCODE / ELEVATION /
 *     SOURCE / STATUS in the measure and set-scale views.
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

import { useState, useRef, useEffect } from 'react';
import type {
  VGTEElevation,
  VGTEMeasurementStore,
  VGTEDelta,
  VGTEScaleReference,
  VGTEDimensionType,
} from '../../../data/adviser/vgte-types';
import {
  createMeasurementStore,
  createMeasurement,
  buildScaleReference,
  formatConfidenceLabel,
  parseDimensionInput,
} from '../../../data/adviser/vgte-measurement';
import {
  calculateImageEstimate,
  applyScaleReference,
} from '../../../data/adviser/vgte-scale';
import PropertyElevationView from './PropertyElevationView';
import MeasurementCanvas from './MeasurementCanvas';
import type { SavedMeasurementResult } from './MeasurementCanvas';
import AddressFinderInput from '../AddressFinderInput';
import type { AddressSearchResult } from '../../../data/adviser/address-search';
import {
  buildPropertyIdentity,
  buildManualPropertyIdentity,
  buildSkippedPropertyIdentity,
  type PropertyIdentity,
} from '../../../data/adviser/address-search';

// ─── TYPES ────────────────────────────────────────────────────────────────────

/**
 * Persisted VGTE session snapshot — held by the parent (CustomerAdviser) so
 * the measurement workspace can be closed and reopened without losing state.
 *
 * INVARIANT: closing the overlay MUST NOT destroy measurements.
 * The parent caches this snapshot via onSessionUpdate and passes it back in
 * as restoredSession on the next open.
 */
export interface VGTESessionSnapshot {
  property: PropertyIdentity | null;
  store: VGTEMeasurementStore;
  savedMeasurements: VGTECompletedMeasurement[];
  selectedElevation: VGTEElevation | null;
  /** Which view to restore to — always 'saved' when there are measurements */
  view: 'find-property' | 'select-elevation' | 'measure' | 'set-scale' | 'saved';
}

export interface VGTEViewProps {
  /** Initial address string (pre-populated from the conversation context). */
  initialAddress?: string;
  /**
   * If a PropertyIdentity is already known (from the chat address finder),
   * it can be passed in to skip View 1 entirely.
   */
  initialProperty?: PropertyIdentity;
  /**
   * Persisted session from a previous open — restores measurements, property,
   * elevation, and view state so the user continues where they left off.
   * Takes precedence over initialProperty / initialAddress when present.
   */
  restoredSession?: VGTESessionSnapshot | null;
  /**
   * Called whenever session state changes so the parent can cache it.
   * The parent passes the snapshot back as restoredSession on next open.
   */
  onSessionUpdate?: (snapshot: VGTESessionSnapshot) => void;
  /**
   * Called when the user saves one or more measurements.
   * The caller is responsible for recording these in the Project-State.
   */
  onMeasurementsSaved: (
    address: string,
    elevation: VGTEElevation,
    measurements: VGTECompletedMeasurement[],
    store: VGTEMeasurementStore,
    deltas: VGTEDelta[],
    property: PropertyIdentity | null,
  ) => void;
  /**
   * Called when the user exits the workspace (← Back to Ask It / Done).
   * Measurements are preserved in the parent's session cache.
   * This MUST NOT destroy measurement state — use onSessionUpdate for that.
   */
  onClose: () => void;
}

export interface VGTECompletedMeasurement {
  id: string;
  address: string;
  elevation: VGTEElevation;
  dimensionType: VGTEDimensionType;
  label: string;
  metres: number | null;
  pixelDistance: number;
  confidence: 'IMAGE_ESTIMATE' | 'USER_CALIBRATED_MEASUREMENT';
  scaleReference: VGTEScaleReference | null;
}

type VGTEViewState = 'find-property' | 'select-elevation' | 'measure' | 'set-scale' | 'saved';
type MeasurementSource = 'photo' | 'plan' | 'manual' | null;

// ─── ELEVATION DISPLAY LABELS ─────────────────────────────────────────────────

const ELEVATION_DISPLAY: Record<VGTEElevation, string> = {
  FRONT: 'Front elevation',
  REAR: 'Rear elevation',
  LEFT: 'Left elevation',
  RIGHT: 'Right elevation',
  OTHER: 'Other',
  UNKNOWN: 'Unknown',
};

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export default function VGTEView({
  initialAddress = '',
  initialProperty,
  restoredSession,
  onSessionUpdate,
  onMeasurementsSaved,
  onClose,
}: VGTEViewProps) {
  // ── Determine start state ────────────────────────────────────────────────────
  // restoredSession takes precedence — the user is continuing a previous session.
  // initialProperty skips View 1 if a property is already known from chat.
  // Otherwise start at View 1 (find-property).
  const startView: VGTEViewState = restoredSession
    ? restoredSession.view
    : initialProperty ? 'select-elevation' : 'find-property';

  const [view, setView] = useState<VGTEViewState>(startView);

  // ── Property state ──────────────────────────────────────────────────────────
  const [property, setProperty] = useState<PropertyIdentity | null>(
    restoredSession?.property ?? initialProperty ?? null
  );
  const [pendingResult, setPendingResult] = useState<AddressSearchResult | null>(null);
  const [addressInput, setAddressInput] = useState(initialAddress);
  const [showManualFallback, setShowManualFallback] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [confirmationQuestion, setConfirmationQuestion] = useState('');

  // ── Measurement state ───────────────────────────────────────────────────────
  const [selectedElevation, setSelectedElevation] = useState<VGTEElevation | null>(
    restoredSession?.selectedElevation ?? null
  );
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [measurementSource, setMeasurementSource] = useState<MeasurementSource>(null);
  const initialStoreAddress = restoredSession
    ? null // store is restored directly below
    : initialProperty ? initialProperty.formattedAddress : (initialAddress || null);
  const [store, setStore] = useState<VGTEMeasurementStore>(
    restoredSession?.store ?? createMeasurementStore(initialStoreAddress)
  );
  const [pendingDeltas] = useState<VGTEDelta[]>([]);
  const [scaleReference, setScaleReference] = useState<VGTEScaleReference | null>(null);
  const [scaleKnownMetres, setScaleKnownMetres] = useState('');
  const [scaleDescription, setScaleDescription] = useState('');
  const [pendingScalePoints, setPendingScalePoints] = useState<{
    pointA: { x: number; y: number };
    pointB: { x: number; y: number };
  } | null>(null);
  const [savedMeasurements, setSavedMeasurements] = useState<VGTECompletedMeasurement[]>(
    restoredSession?.savedMeasurements ?? []
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  // Separate input for camera capture — capture="environment" must be a static
  // HTML attribute, not set dynamically, for reliable cross-browser behaviour.
  // Dynamically toggling capture on a shared input does not work on iOS Safari.
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // ── Session persistence ──────────────────────────────────────────────────────
  // Emit a snapshot whenever key state changes so the parent can cache it.
  // This is what allows the overlay to be closed and reopened without data loss.
  useEffect(() => {
    if (!onSessionUpdate) return;
    onSessionUpdate({
      property,
      store,
      savedMeasurements,
      selectedElevation,
      view,
    });
  }, [property, store, savedMeasurements, selectedElevation, view]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── View 1: Find Property ──────────────────────────────────────────────────

  function handleAddressSelected(result: AddressSearchResult, question: string) {
    setPendingResult(result);
    setConfirmationQuestion(question);
  }

  function handleConfirmProperty() {
    if (!pendingResult) return;
    const identity = buildPropertyIdentity(pendingResult, addressInput);
    setProperty(identity);
    setStore(createMeasurementStore(identity.formattedAddress));
    setPendingResult(null);
    setConfirmationQuestion('');
    setView('select-elevation');
  }

  function handleRejectProperty() {
    setPendingResult(null);
    setConfirmationQuestion('');
  }

  function handleManualEntry() {
    const text = (manualInput.trim() || addressInput.trim());
    if (!text) return;
    const identity = buildManualPropertyIdentity(text);
    setProperty(identity);
    setStore(createMeasurementStore(identity.formattedAddress));
    setShowManualFallback(false);
    setView('select-elevation');
  }

  /**
   * ADDRESS_SKIPPED — user chose to proceed without an address.
   * The measurement session initialises immediately. Address can be added later.
   * Existing measurements are NEVER reset when an address is added later.
   */
  function handleSkipAddress() {
    const identity = buildSkippedPropertyIdentity();
    setProperty(identity);
    // Store address is empty — measurements will be associated with no address
    // until the user adds one later. The store itself is still valid.
    setStore(createMeasurementStore(null));
    setView('select-elevation');
  }

  // ── View 2: Select Elevation ───────────────────────────────────────────────

  function handleElevationSelected(elevation: VGTEElevation, imgUrl: string | null) {
    setSelectedElevation(elevation);
    setImageUrl(imgUrl);
    setMeasurementSource(imgUrl ? 'photo' : null);
    setView('measure');
  }

  // ── View 3: File upload ────────────────────────────────────────────────────

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setMeasurementSource(file.type.startsWith('image/') ? 'photo' : 'plan');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  }

  // ── View 3: Measurements ───────────────────────────────────────────────────

  function handleMeasurementsSaved(results: SavedMeasurementResult[]) {
    if (!selectedElevation) return;

    let currentStore = store;
    const completed: VGTECompletedMeasurement[] = [];
    const propertyAddress = property ? property.formattedAddress : '';

    for (let i = 0; i < results.length; i++) {
      const r = results[i];

      // Manual entry: metres is pre-parsed by parseDimensionInput — use directly.
      // Photo/plan entry: derive metres from scale reference or image estimate.
      const isManualEntry = r.pixelDistance === 0 && r.metres !== null;
      const scaleResult = isManualEntry
        ? { metres: r.metres, scaleSource: 'USER_CALIBRATED' as const, confidence: 'USER_CALIBRATED_MEASUREMENT' as const, scaleReference: null }
        : scaleReference
          ? applyScaleReference(r.pointA, r.pointB, scaleReference)
          : calculateImageEstimate(r.pointA, r.pointB);

      const { store: updatedStore, measurementId } = createMeasurement(currentStore, {
        address: propertyAddress,
        elevation: selectedElevation,
        dimensionType: 'elevation-width',
        label: r.label,
        pixelDistance: r.pixelDistance,
        metres: scaleResult.metres,
        scaleSource: scaleResult.scaleSource,
        confidence: scaleResult.confidence,
        imageSource: imageUrl,
        pointA: r.pointA,
        pointB: r.pointB,
        scaleReference: scaleResult.scaleReference,
        operator: 'user',
        turnIndex: 0,
        notes: null,
      });

      currentStore = updatedStore;

      completed.push({
        id: measurementId,
        address: propertyAddress,
        elevation: selectedElevation,
        dimensionType: 'elevation-width',
        label: r.label,
        metres: scaleResult.metres,
        pixelDistance: r.pixelDistance,
        confidence: scaleResult.confidence,
        scaleReference: scaleResult.scaleReference,
      });
    }

    setStore(currentStore);
    setSavedMeasurements(completed);
    setView('saved');
  }

  function handleSetScale(
    pointA: { x: number; y: number },
    pointB: { x: number; y: number },
  ) {
    setPendingScalePoints({ pointA, pointB });
    setView('set-scale');
  }

  // ── Set Scale ──────────────────────────────────────────────────────────────

  function handleConfirmScale() {
    const metres = parseFloat(scaleKnownMetres);
    if (!pendingScalePoints || isNaN(metres) || metres <= 0) return;
    const ref = buildScaleReference(
      pendingScalePoints.pointA,
      pendingScalePoints.pointB,
      metres,
      scaleDescription.trim() || null,
    );
    setScaleReference(ref);
    setView('measure');
  }

  // ── Saved ──────────────────────────────────────────────────────────────────

  function handleDone() {
    if (selectedElevation) {
      onMeasurementsSaved(
        property ? property.formattedAddress : '',
        selectedElevation,
        savedMeasurements,
        store,
        pendingDeltas,
        property,
      );
    }
    onClose();
  }

  function handleMeasureAnother() {
    setView('select-elevation');
    setSelectedElevation(null);
    setSavedMeasurements([]);
    setMeasurementSource(null);
    setImageUrl(null);
  }

  // ── Context header ─────────────────────────────────────────────────────────

  function renderContextHeader() {
    if (!selectedElevation) return null;

    const sourceLabels: Record<NonNullable<MeasurementSource>, string> = {
      photo: 'Photo',
      plan: 'Plan / Drawing',
      manual: 'Manual entry',
    };

    const addressLine = property && property.addressStatus !== 'ADDRESS_SKIPPED'
      ? property.formattedAddress
      : 'No address — add later';

    const statusLabel =
      !property || property.addressStatus === 'ADDRESS_SKIPPED'
        ? 'No address supplied'
        : property.addressStatus === 'ADDRESS_FOUND'
          ? 'Verified'
          : 'Unverified — manually entered';

    const statusColour =
      property?.addressStatus === 'ADDRESS_FOUND'
        ? 'text-green-600 dark:text-green-400'
        : 'text-amber-600 dark:text-amber-400';

    return (
      <div className="px-4 py-2 border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-xs space-y-0.5">
        <div className="flex items-start gap-2">
          <span className="text-[hsl(var(--muted-foreground))] shrink-0 w-16">PROPERTY</span>
          <span className="text-[hsl(var(--foreground))] font-medium truncate">{addressLine}</span>
        </div>
        {property?.postcode && (
          <div className="flex items-start gap-2">
            <span className="text-[hsl(var(--muted-foreground))] shrink-0 w-16">POSTCODE</span>
            <span className="text-[hsl(var(--foreground))] font-medium">{property.postcode}</span>
          </div>
        )}
        <div className="flex items-start gap-2">
          <span className="text-[hsl(var(--muted-foreground))] shrink-0 w-16">ELEVATION</span>
          <span className="text-[hsl(var(--foreground))] font-medium">{ELEVATION_DISPLAY[selectedElevation]}</span>
        </div>
        <div className="flex items-start gap-2">
          <span className="text-[hsl(var(--muted-foreground))] shrink-0 w-16">SOURCE</span>
          <span className="text-[hsl(var(--foreground))]">
            {measurementSource ? sourceLabels[measurementSource] : 'None selected'}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="text-[hsl(var(--muted-foreground))] shrink-0 w-16">STATUS</span>
          <span className={`font-medium ${statusColour}`}>{statusLabel}</span>
        </div>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full bg-[hsl(var(--background))]">

      {/* ── VIEW 1: FIND PROPERTY ── */}
      {view === 'find-property' && (
        <div className="flex flex-col h-full">
          <div className="px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between">
            <span className="text-sm font-semibold text-[hsl(var(--foreground))]">Find Property</span>
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 text-sm font-semibold text-[hsl(var(--primary))] hover:opacity-80 transition-opacity"
              aria-label="Back to Ask It"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back to Ask It
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4 max-w-sm mx-auto w-full">

            {/* Confirmation question */}
            {pendingResult && confirmationQuestion && (
              <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-3 space-y-3">
                <p className="text-sm text-[hsl(var(--foreground))]">{confirmationQuestion}</p>
                <div className="flex gap-2">
                  <button
                    onClick={handleConfirmProperty}
                    className="flex-1 py-2 text-sm font-bold rounded-lg bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity"
                  >
                    Yes, that's it
                  </button>
                  <button
                    onClick={handleRejectProperty}
                    className="flex-1 py-2 text-sm font-medium rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] transition-colors"
                  >
                    No, wrong address
                  </button>
                </div>
              </div>
            )}

            {/* Address autocomplete finder */}
            {!pendingResult && !showManualFallback && (
              <>
                <p className="text-sm text-[hsl(var(--muted-foreground))] text-center">
                  Enter the property address
                </p>
                <AddressFinderInput
                  onAddressConfirmed={(result, question) => {
                    setAddressInput(result.displayName);
                    handleAddressSelected(result, question);
                  }}
                  onFreeTextSubmit={(text) => {
                    setAddressInput(text);
                    setManualInput(text);
                    setShowManualFallback(true);
                  }}
                  onDismiss={() => { /* stay in view */ }}
                  placeholder="e.g. 328 Well Hall Road, Eltham, SE9"
                />
                <button
                  onClick={() => setShowManualFallback(true)}
                  className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors text-center"
                >
                  Can't find it? Enter address manually
                </button>

                {/* ADDRESS_SKIPPED — always available; address is never mandatory */}
                <div className="mt-2 pt-4 border-t border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] text-center mb-3">
                    Address is optional — you can add it later.
                  </p>
                  <button
                    onClick={handleSkipAddress}
                    className="w-full py-2.5 text-sm font-medium rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] transition-colors"
                  >
                    Continue without address
                  </button>
                </div>
              </>
            )}

            {/* Manual entry fallback — clearly labelled UNVERIFIED */}
            {showManualFallback && !pendingResult && (
              <div className="space-y-3">
                <div className="rounded-lg border border-amber-400/50 bg-amber-50 dark:bg-amber-950/20 px-3 py-2">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide">
                    Unverified — manual entry
                  </p>
                  <p className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-0.5">
                    This address will not be verified against a real address database.
                    It will be clearly marked as unverified throughout the project.
                  </p>
                </div>
                <input
                  type="text"
                  value={manualInput}
                  onChange={e => setManualInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleManualEntry(); }}
                  placeholder="Full address and postcode"
                  className="w-full px-4 py-3 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--foreground))] text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => { setShowManualFallback(false); setManualInput(''); }}
                    className="flex-1 py-2.5 text-sm font-medium rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] transition-colors"
                  >
                    ← Search again
                  </button>
                  <button
                    onClick={handleManualEntry}
                    disabled={!manualInput.trim()}
                    className="flex-1 py-2.5 text-sm font-bold rounded-lg bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Use this address
                  </button>
                </div>
                {/* ADDRESS_SKIPPED also available from manual fallback */}
                <button
                  onClick={handleSkipAddress}
                  className="w-full py-2 text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors text-center"
                >
                  Continue without address
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── VIEW 2: SELECT ELEVATION ── */}
      {view === 'select-elevation' && (
        <PropertyElevationView
          address={property ? property.formattedAddress : ''}
          imageUrl={imageUrl}
          onElevationSelected={handleElevationSelected}
          onBack={() => setView('find-property')}
        />
      )}

      {/* ── VIEW 3: MEASURE ── */}
      {view === 'measure' && (
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-4 py-2 border-b border-[hsl(var(--border))]">
            <button
              onClick={() => setView('select-elevation')}
              className="text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
            >
              ← {selectedElevation ? ELEVATION_DISPLAY[selectedElevation] : 'Back'}
            </button>
            <button
              onClick={handleDone}
              className="flex items-center gap-1 text-sm font-semibold text-[hsl(var(--primary))] hover:opacity-80 transition-opacity"
              aria-label="Back to Ask It"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back to Ask It
            </button>
          </div>
          {renderContextHeader()}

          {/* Source picker — shown when no image/source selected */}
          {!imageUrl && measurementSource !== 'manual' && (
            <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col items-center gap-4 max-w-sm mx-auto w-full">
              <p className="text-sm font-medium text-[hsl(var(--foreground))] text-center">
                No visual measurement source has been provided yet.
              </p>
              <p className="text-xs text-[hsl(var(--muted-foreground))] text-center">
                Choose how you want to measure this elevation:
              </p>
              <div className="w-full space-y-2">
                <button
                  onClick={() => {
                    if (cameraInputRef.current) {
                      cameraInputRef.current.click();
                    }
                  }}
                  className="w-full py-3 px-4 text-sm font-medium rounded-xl border-2 border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))] transition-all text-left flex items-center gap-3"
                >
                  <span className="text-lg" aria-hidden="true">📷</span>
                  <span>Take Photo</span>
                </button>
                <button
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.click();
                    }
                  }}
                  className="w-full py-3 px-4 text-sm font-medium rounded-xl border-2 border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))] transition-all text-left flex items-center gap-3"
                >
                  <span className="text-lg" aria-hidden="true">🖼️</span>
                  <span>Upload Photo</span>
                </button>
                <button
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.click();
                    }
                  }}
                  className="w-full py-3 px-4 text-sm font-medium rounded-xl border-2 border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))] transition-all text-left flex items-center gap-3"
                >
                  <span className="text-lg" aria-hidden="true">📐</span>
                  <span>Use Plan / Drawing</span>
                </button>
                <button
                  onClick={() => setMeasurementSource('manual')}
                  className="w-full py-3 px-4 text-sm font-medium rounded-xl border-2 border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))] transition-all text-left flex items-center gap-3"
                >
                  <span className="text-lg" aria-hidden="true">📏</span>
                  <span>Enter Manual Measurement</span>
                </button>
              </div>
              <p className="text-xs text-[hsl(var(--muted-foreground))] text-center mt-2">
                Accurate real-world dimensions require a photo or plan with a known scale reference.
                The canvas cannot produce accurate measurements without a visual source.
              </p>
            </div>
          )}

          {/* Manual measurement entry */}
          {measurementSource === 'manual' && !imageUrl && (
            <ManualMeasurementEntry
              elevation={selectedElevation}
              onSave={handleMeasurementsSaved}
              onBack={() => setMeasurementSource(null)}
            />
          )}

          {/* Canvas — only shown when an image source has been provided */}
          {imageUrl && (
            <div className="flex-1 overflow-hidden">
              <MeasurementCanvas
                imageUrl={imageUrl}
                scaleReference={scaleReference}
                onSave={handleMeasurementsSaved}
                onSetScale={handleSetScale}
                onCancel={() => setView('select-elevation')}
              />
            </div>
          )}

          {/* Hidden file input — Upload Photo + Use Plan/Drawing (no camera capture) */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf,.dwg,.dxf"
            className="sr-only"
            aria-hidden="true"
            tabIndex={-1}
            onChange={handleFileUpload}
          />
          {/* Hidden camera input — Take Photo only.
              capture="environment" must be a static attribute for reliable
              cross-browser behaviour (iOS Safari ignores dynamically-set capture). */}
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            {...({ capture: 'environment' } as any)}
            className="sr-only"
            aria-hidden="true"
            tabIndex={-1}
            onChange={handleFileUpload}
          />
        </div>
      )}

      {/* ── SET SCALE ── */}
      {view === 'set-scale' && (
        <div className="flex flex-col h-full">
          <div className="px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between">
            <button
              onClick={() => setView('measure')}
              className="text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={handleDone}
              className="flex items-center gap-1 text-sm font-semibold text-[hsl(var(--primary))] hover:opacity-80 transition-opacity"
              aria-label="Back to Ask It"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back to Ask It
            </button>
          </div>
          {renderContextHeader()}
          <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4">
            <p className="text-base font-medium text-[hsl(var(--foreground))] text-center">
              What size is this?
            </p>
            <p className="text-sm text-[hsl(var(--muted-foreground))] text-center">
              Enter the real-world size of the line you drew
            </p>
            <input
              type="number"
              value={scaleKnownMetres}
              onChange={e => setScaleKnownMetres(e.target.value)}
              placeholder="e.g. 2.1"
              min="0.01"
              step="0.01"
              className="w-full max-w-xs px-4 py-3 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--foreground))] text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]"
              autoFocus
            />
            <p className="text-xs text-[hsl(var(--muted-foreground))]">metres</p>
            <input
              type="text"
              value={scaleDescription}
              onChange={e => setScaleDescription(e.target.value)}
              placeholder="What did you measure? (e.g. door height)"
              className="w-full max-w-xs px-4 py-3 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--foreground))] text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]"
            />
            <button
              onClick={handleConfirmScale}
              disabled={!scaleKnownMetres || parseFloat(scaleKnownMetres) <= 0}
              className="w-full max-w-xs py-3 text-sm font-bold rounded-xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Set scale
            </button>
          </div>
        </div>
      )}

      {/* ── SAVED ── */}
      {/* ── VIEW: SAVED MEASUREMENTS ── */}
      {view === 'saved' && (
        <div className="flex flex-col h-full">
          <div className="px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between">
            <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
              Saved measurements
            </span>
            {/* Primary exit — commits measurements to session then closes.
                MUST call handleDone() (not onClose directly) so that
                onMeasurementsSaved fires and the Brain receives the data.
                Calling onClose() directly here was the root cause of the
                "Send does nothing after Back" defect (2026-10-04). */}
            <button
              onClick={handleDone}
              className="flex items-center gap-1.5 text-sm font-semibold text-[hsl(var(--primary))] hover:opacity-80 transition-opacity"
              aria-label="Back to Ask It"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back to Ask It
            </button>
          </div>
          {renderContextHeader()}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {savedMeasurements.length === 0 && (
              <p className="text-sm text-[hsl(var(--muted-foreground))] text-center py-8">
                No measurements saved yet.
              </p>
            )}
            {savedMeasurements.map(m => (
              <div
                key={m.id}
                className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">{m.label}</span>
                  <span className="text-lg font-bold text-[hsl(var(--primary))]">
                    {m.metres !== null ? `${m.metres.toFixed(2)}m` : `${Math.round(m.pixelDistance)}px`}
                  </span>
                </div>
                <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
                  {formatConfidenceLabel(m.confidence)}
                  {m.metres === null && ' · Set scale to convert to metres'}
                </p>
              </div>
            ))}
          </div>
          {/* Bottom actions: add more measurements only. Exit is in the header. */}
          <div className="px-4 py-3 border-t border-[hsl(var(--border))]">
            <button
              onClick={handleMeasureAnother}
              className="w-full py-2.5 text-sm font-medium rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] transition-colors"
            >
              Add another measurement
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MANUAL MEASUREMENT ENTRY ─────────────────────────────────────────────────
//
// Width → (unit picker if bare number) → Height → (unit picker if bare number)
// → Summary → Done / Back
//
// INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026

interface ManualMeasurementEntryProps {
  elevation: VGTEElevation | null;
  onSave: (results: SavedMeasurementResult[]) => void;
  onBack: () => void;
}

/** Returns true when the trimmed string is a bare number with no unit suffix. */
function isBareNumber(raw: string): boolean {
  // eslint-disable-next-line security/detect-unsafe-regex
  return /^\d+(?:\.\d+)?$/.test(raw.trim());
}

/** Format a metres value for display, preserving the chosen unit. */
function formatDimension(metres: number, unit: 'metres' | 'feet'): string {
  if (unit === 'feet') {
    const totalInches = metres / 0.0254;
    const ft = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return inches > 0 ? `${ft} ft ${inches} in` : `${ft} ft`;
  }
  return `${metres.toFixed(2)} m`;
}

type DimStep =
  | 'width-input'
  | 'width-unit'
  | 'height-input'
  | 'height-unit'
  | 'summary';

interface CapturedDim {
  rawInput: string;
  metres: number;
  unit: 'metres' | 'feet';
}

function ManualMeasurementEntry({ elevation, onSave, onBack }: ManualMeasurementEntryProps) {
  const [step, setStep]           = useState<DimStep>('width-input');
  const [widthRaw, setWidthRaw]   = useState('');
  const [heightRaw, setHeightRaw] = useState('');
  const [width, setWidth]         = useState<CapturedDim | null>(null);
  const [height, setHeight]       = useState<CapturedDim | null>(null);

  const elevationLabel = elevation ? ELEVATION_DISPLAY[elevation] : 'Unknown elevation';

  // ── Shared input-field helpers ───────────────────────────────────────────────

  function dimFeedback(raw: string): { text: string; ok: boolean } | null {
    if (!raw.trim()) return null;
    const p = parseDimensionInput(raw);
    if (p.valid && p.interpretedMetres !== null) {
      return { text: `= ${p.interpretedMetres.toFixed(2)} m`, ok: true };
    }
    return { text: 'Not recognised — try e.g. 8.5m · 28ft · 20 feet 6 · 2400mm', ok: false };
  }

  // ── Width step ───────────────────────────────────────────────────────────────

  function handleWidthNext() {
    const raw = widthRaw.trim();
    if (!raw) return;
    if (isBareNumber(raw)) {
      // Bare number — ask the user to choose the unit
      setStep('width-unit');
      return;
    }
    const p = parseDimensionInput(raw);
    if (!p.valid || p.interpretedMetres === null) return;
    setWidth({ rawInput: raw, metres: p.interpretedMetres, unit: p.unit === 'feet' ? 'feet' : 'metres' });
    setStep('height-input');
  }

  function handleWidthUnit(unit: 'metres' | 'feet') {
    const raw = widthRaw.trim();
    const num = parseFloat(raw);
    if (isNaN(num)) return;
    const metres = unit === 'feet' ? Math.round(num * 0.3048 * 100) / 100 : Math.round(num * 100) / 100;
    setWidth({ rawInput: raw, metres, unit });
    setStep('height-input');
  }

  // ── Height step ──────────────────────────────────────────────────────────────

  function handleHeightNext() {
    const raw = heightRaw.trim();
    if (!raw) return;
    if (isBareNumber(raw)) {
      setStep('height-unit');
      return;
    }
    const p = parseDimensionInput(raw);
    if (!p.valid || p.interpretedMetres === null) return;
    setHeight({ rawInput: raw, metres: p.interpretedMetres, unit: p.unit === 'feet' ? 'feet' : 'metres' });
    setStep('summary');
  }

  function handleHeightUnit(unit: 'metres' | 'feet') {
    const raw = heightRaw.trim();
    const num = parseFloat(raw);
    if (isNaN(num)) return;
    const metres = unit === 'feet' ? Math.round(num * 0.3048 * 100) / 100 : Math.round(num * 100) / 100;
    setHeight({ rawInput: raw, metres, unit });
    setStep('summary');
  }

  // ── Done ─────────────────────────────────────────────────────────────────────

  function handleDone() {
    if (!width || !height) return;
    const ts = Date.now();
    onSave([
      {
        id: `manual-width-${ts}`,
        label: 'Width',
        pixelDistance: 0,
        metres: width.metres,
        pointA: { x: 0, y: 0 },
        pointB: { x: 0, y: 0 },
      },
      {
        id: `manual-height-${ts + 1}`,
        label: 'Height',
        pixelDistance: 0,
        metres: height.metres,
        pointA: { x: 0, y: 0 },
        pointB: { x: 0, y: 0 },
      },
    ]);
  }

  // ── Shared styles ────────────────────────────────────────────────────────────

  const inputCls = (raw: string) => {
    const p = raw.trim() ? parseDimensionInput(raw) : null;
    const invalid = p && !p.valid;
    return [
      'w-full px-4 py-3 rounded-xl border bg-[hsl(var(--card))] text-[hsl(var(--foreground))] text-sm',
      'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]',
      invalid ? 'border-red-400 dark:border-red-600' : 'border-[hsl(var(--border))]',
    ].join(' ');
  };

  const unitBtnCls = 'flex-1 py-3 text-sm font-bold rounded-xl border-2 border-[hsl(var(--primary))] text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--primary-foreground))] transition-colors focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:ring-offset-1';

  const backBtnCls = 'flex-1 py-2.5 text-sm font-medium rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] transition-colors';

  const primaryBtnCls = 'flex-1 py-2.5 text-sm font-bold rounded-lg bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed';

  // ── Provenance badge (shown on every step) ───────────────────────────────────

  const badge = (
    <div className="w-full rounded-lg border border-amber-400/50 bg-amber-50 dark:bg-amber-950/20 px-3 py-2">
      <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide">
        Manual entry — {elevationLabel}
      </p>
      <p className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-0.5">
        Provenance: MANUAL_ENTRY · not derived from a photo or plan
      </p>
    </div>
  );

  // ── Render ───────────────────────────────────────────────────────────────────

  // WIDTH INPUT
  if (step === 'width-input') {
    const fb = dimFeedback(widthRaw);
    const canNext = widthRaw.trim().length > 0 && (isBareNumber(widthRaw) || (parseDimensionInput(widthRaw).valid));
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 max-w-sm mx-auto w-full">
        {badge}
        <div className="w-full">
          <p className="text-sm font-semibold text-[hsl(var(--foreground))] mb-2">
            Width of the {elevationLabel.toLowerCase()}
          </p>
          <div className="space-y-1">
            <input
              type="text"
              value={widthRaw}
              onChange={e => setWidthRaw(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && canNext) handleWidthNext(); }}
              placeholder="e.g. 8.5m · 28ft · 20 feet 6 · 2400mm"
              className={inputCls(widthRaw)}
              autoFocus
              autoComplete="off"
              inputMode="decimal"
            />
            {fb && (
              <p className={`text-xs px-1 ${fb.ok ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                {fb.text}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2 w-full">
          <button onClick={onBack} className={backBtnCls}>← Back</button>
          <button onClick={handleWidthNext} disabled={!canNext} className={primaryBtnCls}>
            Next →
          </button>
        </div>
      </div>
    );
  }

  // WIDTH UNIT PICKER (bare number only)
  if (step === 'width-unit') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 max-w-sm mx-auto w-full">
        {badge}
        <div className="w-full text-center">
          <p className="text-sm font-semibold text-[hsl(var(--foreground))] mb-1">
            Width: <span className="text-[hsl(var(--primary))]">{widthRaw}</span>
          </p>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">Choose the unit</p>
        </div>
        <div className="flex gap-3 w-full">
          <button onClick={() => handleWidthUnit('metres')} className={unitBtnCls}>
            METRES (m)
          </button>
          <button onClick={() => handleWidthUnit('feet')} className={unitBtnCls}>
            FEET (ft)
          </button>
        </div>
        <button onClick={() => setStep('width-input')} className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] underline underline-offset-2">
          ← Edit width
        </button>
      </div>
    );
  }

  // HEIGHT INPUT
  if (step === 'height-input') {
    const fb = dimFeedback(heightRaw);
    const canNext = heightRaw.trim().length > 0 && (isBareNumber(heightRaw) || (parseDimensionInput(heightRaw).valid));
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 max-w-sm mx-auto w-full">
        {badge}
        <div className="w-full rounded-lg bg-[hsl(var(--muted))] px-3 py-2 text-xs text-[hsl(var(--muted-foreground))]">
          Width captured: <span className="font-semibold text-[hsl(var(--foreground))]">{width ? formatDimension(width.metres, width.unit) : '—'}</span>
        </div>
        <div className="w-full">
          <p className="text-sm font-semibold text-[hsl(var(--foreground))] mb-2">
            Height of the {elevationLabel.toLowerCase()}
          </p>
          <div className="space-y-1">
            <input
              type="text"
              value={heightRaw}
              onChange={e => setHeightRaw(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && canNext) handleHeightNext(); }}
              placeholder="e.g. 6m · 20ft · 7.5 metres · 2400mm"
              className={inputCls(heightRaw)}
              autoFocus
              autoComplete="off"
              inputMode="decimal"
            />
            {fb && (
              <p className={`text-xs px-1 ${fb.ok ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                {fb.text}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2 w-full">
          <button onClick={() => { setStep('width-input'); }} className={backBtnCls}>← Edit width</button>
          <button onClick={handleHeightNext} disabled={!canNext} className={primaryBtnCls}>
            Next →
          </button>
        </div>
      </div>
    );
  }

  // HEIGHT UNIT PICKER (bare number only)
  if (step === 'height-unit') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 max-w-sm mx-auto w-full">
        {badge}
        <div className="w-full text-center">
          <p className="text-sm font-semibold text-[hsl(var(--foreground))] mb-1">
            Height: <span className="text-[hsl(var(--primary))]">{heightRaw}</span>
          </p>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">Choose the unit</p>
        </div>
        <div className="flex gap-3 w-full">
          <button onClick={() => handleHeightUnit('metres')} className={unitBtnCls}>
            METRES (m)
          </button>
          <button onClick={() => handleHeightUnit('feet')} className={unitBtnCls}>
            FEET (ft)
          </button>
        </div>
        <button onClick={() => setStep('height-input')} className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] underline underline-offset-2">
          ← Edit height
        </button>
      </div>
    );
  }

  // SUMMARY
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4 max-w-sm mx-auto w-full">
      {badge}
      <div className="w-full rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] overflow-hidden">
        <div className="px-4 py-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))]">
          <p className="text-xs font-bold uppercase tracking-widest text-[hsl(var(--muted-foreground))]">
            {elevationLabel}
          </p>
        </div>
        <div className="px-4 py-3 space-y-2">
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-[hsl(var(--muted-foreground))]">Width</span>
            <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
              {width ? formatDimension(width.metres, width.unit) : '—'}
            </span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-[hsl(var(--muted-foreground))]">Height</span>
            <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
              {height ? formatDimension(height.metres, height.unit) : '—'}
            </span>
          </div>
          <div className="pt-1 border-t border-[hsl(var(--border))]">
            <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
              Status: Unverified Customer Input
            </p>
          </div>
        </div>
      </div>
      <div className="flex gap-2 w-full">
        <button onClick={() => setStep('height-input')} className={backBtnCls}>
          ← Back
        </button>
        <button onClick={handleDone} className={primaryBtnCls.replace('disabled:opacity-40 disabled:cursor-not-allowed', '')}>
          Done
        </button>
      </div>
      <button
        onClick={onBack}
        className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] underline underline-offset-2"
      >
        ← Back to Ask It
      </button>
    </div>
  );
}
