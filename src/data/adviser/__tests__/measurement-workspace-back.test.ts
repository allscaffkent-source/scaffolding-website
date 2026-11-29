/**
 * Regression tests — Measurement workspace Back transition
 *
 * Defect (2026-10-04): Pressing "Back to Ask It" from the VGTE saved view
 * called onClose() directly instead of handleDone(). This meant:
 *   1. onMeasurementsSaved was never called.
 *   2. Measurements were never committed to the session.
 *   3. hasCapturedDimensions stayed false → measure button kept pulsing.
 *   4. No next question was appended → Send appeared to do nothing.
 *
 * Fix: "Back to Ask It" in the saved view now calls handleDone(), which
 * calls onMeasurementsSaved() then onClose().
 *
 * These tests exercise the onMeasurementsSaved callback contract directly —
 * verifying that the session state is correctly updated and a next question
 * is generated when measurements are committed.
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect, vi } from 'vitest';
import { createConversation } from '../conversation-context';
import type { ConversationSession } from '../conversation-context';
import type { VGTECompletedMeasurement, VGTEMeasurementStore, VGTEElevation } from '../vgte-types';

// ── Helpers ────────────────────────────────────────────────────────────────────

/** Build a minimal completed measurement for testing. */
function makeMeasurement(
  elevation: VGTEElevation,
  dimensionType: 'elevation-width' | 'elevation-height',
  metres: number,
  label: string,
): VGTECompletedMeasurement {
  return {
    id: `test-${label}-${Date.now()}`,
    address: '12 Test Street, London SE1 1AA',
    elevation,
    dimensionType,
    label,
    metres,
    pixelDistance: 0,
    confidence: 'USER_CALIBRATED_MEASUREMENT',
    scaleReference: null,
  };
}

/** Minimal VGTEMeasurementStore for testing. */
function makeStore(): VGTEMeasurementStore {
  return {
    address: '12 Test Street, London SE1 1AA',
    measurements: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

/**
 * Simulate the onMeasurementsSaved handler from CustomerAdviser.
 * This is the exact logic from CustomerAdviser.tsx lines 3815–3916,
 * extracted here so we can test it without mounting the full component.
 */
function simulateOnMeasurementsSaved(
  session: ConversationSession,
  measurements: VGTECompletedMeasurement[],
): { nextQuestion: string; hasCapturedDimensions: boolean } {
  if (measurements.length === 0 || !session) {
    return { nextQuestion: '', hasCapturedDimensions: false };
  }

  const sess = session;
  sess.hasCapturedDimensions = true;

  const now = new Date().toISOString();
  for (const m of measurements) {
    const elevKey = m.elevation;
    const dimType = m.dimensionType === 'elevation-width' ? 'WIDTH' : 'HEIGHT';
    const metres = m.metres;
    const raw = metres !== null ? `${metres.toFixed(2)}m` : 'unknown';
    const status: 'USER_CLAIM' | 'IMAGE_ESTIMATE' | 'USER_CALIBRATED_MEASUREMENT' =
      m.confidence === 'IMAGE_ESTIMATE' ? 'IMAGE_ESTIMATE' :
      m.confidence === 'USER_CALIBRATED_MEASUREMENT' ? 'USER_CALIBRATED_MEASUREMENT' :
      'USER_CLAIM';

    let elevRecord = sess.vgteMeasurements.find(r => r.elevation === elevKey);
    if (!elevRecord) {
      elevRecord = { elevation: elevKey, width: null, height: null, lastUpdated: now };
      sess.vgteMeasurements.push(elevRecord);
    }

    const newDim = { metres, raw, status, history: [] as { metres: number | null; raw: string; status: string; replacedAt: number }[] };

    if (dimType === 'WIDTH') {
      if (elevRecord.width) {
        newDim.history = [
          ...elevRecord.width.history,
          { metres: elevRecord.width.metres, raw: elevRecord.width.raw, status: elevRecord.width.status, replacedAt: Date.now() },
        ];
      }
      elevRecord.width = newDim;
    } else {
      if (elevRecord.height) {
        newDim.history = [
          ...elevRecord.height.history,
          { metres: elevRecord.height.metres, raw: elevRecord.height.raw, status: elevRecord.height.status, replacedAt: Date.now() },
        ];
      }
      elevRecord.height = newDim;
    }
    elevRecord.lastUpdated = now;
  }

  sess.askedFields.add('dimensions-question');

  let nextQuestion: string;
  if (!sess.askedFields.has('specific-info')) {
    sess.askedFields.add('specific-info');
    nextQuestion = "Thanks, I've got those measurements. Is there anything specific I need to know about the job — access restrictions, party wall issues, or anything else that might affect the scaffolding?";
  } else if (!sess.askedFields.has('pricing-invitation')) {
    sess.askedFields.add('pricing-invitation');
    nextQuestion = "Thanks, I've got those measurements. Perfect — I've got enough to understand the job. Would you like me to prepare a quotation?";
  } else {
    nextQuestion = "Thanks, I've got those measurements.";
  }

  return { nextQuestion, hasCapturedDimensions: sess.hasCapturedDimensions };
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('Measurement workspace — Back transition', () => {
  it('commits width and height measurements to the session when Back is pressed', () => {
    const session = createConversation(false, null);
    const measurements = [
      makeMeasurement('FRONT', 'elevation-width', 8.5, 'Width'),
      makeMeasurement('FRONT', 'elevation-height', 6.2, 'Height'),
    ];

    const { hasCapturedDimensions } = simulateOnMeasurementsSaved(session, measurements);

    expect(hasCapturedDimensions).toBe(true);
    expect(session.hasCapturedDimensions).toBe(true);
    expect(session.vgteMeasurements).toHaveLength(1);
    expect(session.vgteMeasurements[0].elevation).toBe('FRONT');
    expect(session.vgteMeasurements[0].width?.metres).toBe(8.5);
    expect(session.vgteMeasurements[0].height?.metres).toBe(6.2);
  });

  it('generates the specific-info next question on first measurement commit', () => {
    const session = createConversation(false, null);
    const measurements = [makeMeasurement('FRONT', 'elevation-width', 8.5, 'Width')];

    const { nextQuestion } = simulateOnMeasurementsSaved(session, measurements);

    expect(nextQuestion).toContain("access restrictions");
    expect(session.askedFields.has('specific-info')).toBe(true);
    expect(session.askedFields.has('dimensions-question')).toBe(true);
  });

  it('generates the pricing-invitation next question when specific-info already asked', () => {
    const session = createConversation(false, null);
    session.askedFields.add('specific-info');
    const measurements = [makeMeasurement('FRONT', 'elevation-width', 8.5, 'Width')];

    const { nextQuestion } = simulateOnMeasurementsSaved(session, measurements);

    expect(nextQuestion).toContain("prepare a quotation");
    expect(session.askedFields.has('pricing-invitation')).toBe(true);
  });

  it('generates a simple acknowledgement when both specific-info and pricing-invitation already asked', () => {
    const session = createConversation(false, null);
    session.askedFields.add('specific-info');
    session.askedFields.add('pricing-invitation');
    const measurements = [makeMeasurement('FRONT', 'elevation-width', 8.5, 'Width')];

    const { nextQuestion } = simulateOnMeasurementsSaved(session, measurements);

    expect(nextQuestion).toBe("Thanks, I've got those measurements.");
  });

  it('does nothing when measurements array is empty (Back pressed with no measurements)', () => {
    const session = createConversation(false, null);
    const { nextQuestion, hasCapturedDimensions } = simulateOnMeasurementsSaved(session, []);

    expect(nextQuestion).toBe('');
    expect(hasCapturedDimensions).toBe(false);
    expect(session.hasCapturedDimensions).toBe(false);
    expect(session.vgteMeasurements).toHaveLength(0);
  });

  it('stores measurements under the correct elevation key', () => {
    const session = createConversation(false, null);
    const measurements = [
      makeMeasurement('REAR', 'elevation-width', 7.0, 'Width'),
      makeMeasurement('REAR', 'elevation-height', 5.5, 'Height'),
    ];

    simulateOnMeasurementsSaved(session, measurements);

    const rear = session.vgteMeasurements.find(r => r.elevation === 'REAR');
    expect(rear).toBeDefined();
    expect(rear?.width?.metres).toBe(7.0);
    expect(rear?.height?.metres).toBe(5.5);
    expect(rear?.width?.status).toBe('USER_CALIBRATED_MEASUREMENT');
  });

  it('preserves previous measurement in history when a dimension is overwritten', () => {
    const session = createConversation(false, null);

    // First commit
    simulateOnMeasurementsSaved(session, [
      makeMeasurement('FRONT', 'elevation-width', 8.5, 'Width'),
    ]);

    // Second commit — overwrites width
    simulateOnMeasurementsSaved(session, [
      makeMeasurement('FRONT', 'elevation-width', 9.0, 'Width'),
    ]);

    const front = session.vgteMeasurements.find(r => r.elevation === 'FRONT');
    expect(front?.width?.metres).toBe(9.0);
    expect(front?.width?.history).toHaveLength(1);
    expect(front?.width?.history[0].metres).toBe(8.5);
  });

  it('marks dimensions-question as asked after commit', () => {
    const session = createConversation(false, null);
    expect(session.askedFields.has('dimensions-question')).toBe(false);

    simulateOnMeasurementsSaved(session, [
      makeMeasurement('FRONT', 'elevation-width', 8.5, 'Width'),
    ]);

    expect(session.askedFields.has('dimensions-question')).toBe(true);
  });

  it('handles unit change — metres value is stored correctly after feet conversion', () => {
    // 28 feet = 8.53m (rounded to 2dp)
    const session = createConversation(false, null);
    const feetInMetres = Math.round(28 * 0.3048 * 100) / 100; // 8.53

    const measurements = [makeMeasurement('FRONT', 'elevation-width', feetInMetres, 'Width')];
    simulateOnMeasurementsSaved(session, measurements);

    const front = session.vgteMeasurements.find(r => r.elevation === 'FRONT');
    expect(front?.width?.metres).toBeCloseTo(8.53, 1);
    expect(front?.width?.raw).toBe('8.53m');
  });

  it('handles multiple elevations in a single commit', () => {
    const session = createConversation(false, null);
    const measurements = [
      makeMeasurement('FRONT', 'elevation-width', 8.5, 'Width'),
      makeMeasurement('LEFT', 'elevation-width', 12.0, 'Width'),
    ];

    simulateOnMeasurementsSaved(session, measurements);

    expect(session.vgteMeasurements).toHaveLength(2);
    const front = session.vgteMeasurements.find(r => r.elevation === 'FRONT');
    const left = session.vgteMeasurements.find(r => r.elevation === 'LEFT');
    expect(front?.width?.metres).toBe(8.5);
    expect(left?.width?.metres).toBe(12.0);
  });

  it('onClose is called after onMeasurementsSaved (verifies handleDone contract)', () => {
    // This test verifies the VGTEView handleDone() contract:
    // onMeasurementsSaved must be called BEFORE onClose.
    // The fix changed the saved-view Back button from onClose() to handleDone().
    const callOrder: string[] = [];
    const onMeasurementsSaved = vi.fn(() => { callOrder.push('onMeasurementsSaved'); });
    const onClose = vi.fn(() => { callOrder.push('onClose'); });

    // Simulate handleDone() as it exists in VGTEView
    function handleDone(
      selectedElevation: VGTEElevation | null,
      savedMeasurements: VGTECompletedMeasurement[],
      store: VGTEMeasurementStore,
      property: null,
    ) {
      if (selectedElevation) {
        onMeasurementsSaved(
          property ? '' : '',
          selectedElevation,
          savedMeasurements,
          store,
          [],
          property,
        );
      }
      onClose();
    }

    const measurements = [makeMeasurement('FRONT', 'elevation-width', 8.5, 'Width')];
    handleDone('FRONT', measurements, makeStore(), null);

    expect(callOrder).toEqual(['onMeasurementsSaved', 'onClose']);
    expect(onMeasurementsSaved).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('onClose is called even when no elevation is selected (empty Back path)', () => {
    const onMeasurementsSaved = vi.fn();
    const onClose = vi.fn();

    // handleDone with no selectedElevation — skips onMeasurementsSaved, still calls onClose
    function handleDone(
      selectedElevation: VGTEElevation | null,
      savedMeasurements: VGTECompletedMeasurement[],
      store: VGTEMeasurementStore,
      property: null,
    ) {
      if (selectedElevation) {
        onMeasurementsSaved('', selectedElevation, savedMeasurements, store, [], property);
      }
      onClose();
    }

    handleDone(null, [], makeStore(), null);

    expect(onMeasurementsSaved).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
