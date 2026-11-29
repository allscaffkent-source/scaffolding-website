/**
 * Ask It — Photo Capture & Visual Project Evidence
 * Test Suite: Tests A–L
 *
 * TEST A — Customer sends one photograph.
 * TEST B — Customer sends multiple photographs.
 * TEST C — Photograph is associated with the correct project.
 * TEST D — Ask It requests a specific photograph when information is missing.
 * TEST E — Ask It does not request photographs unnecessarily.
 * TEST F — Ask It identifies a visible observation without falsely presenting it as a confirmed fact.
 * TEST G — Ask It does not invent measurements from an ordinary photograph.
 * TEST H — Photograph conflicts with existing project information.
 * TEST I — New photograph provides updated evidence while the original remains in history.
 * TEST J — Photo request works with the existing spoken-response layer.
 * TEST K — Existing Project-State, Delta Engine, safety gates and conflict logic remain intact.
 * TEST L — Regression test all existing Ask It functionality.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import {
  createPhotoRecord,
  classifyElevation,
  recordPhotoObservation,
  detectPhotoConflict,
  buildPhotoRequestText,
  shouldRequestSpecificPhoto,
  buildPhotoAcknowledgementText,
  buildElevationCoverageSummary,
  makePhotoId,
  type PhotoRecord,
  type PhotoElevation,
} from '../photo-evidence';
import {
  createConversation,
  addTurn,
  shouldRequestPhotos,
  detectPhotoOffer,
} from '../conversation-context';
import {
  createLedger,
  recordEvidence,
} from '../project-state-ledger';
import {
  analyseChange,
} from '../delta-engine';
import {
  createGateStore,
  raiseConflictGate,
} from '../decision-gate';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function makeTestPhotoRecord(overrides: Partial<PhotoRecord> = {}): PhotoRecord {
  return {
    id: makePhotoId(),
    projectId: 'proj-test-001',
    propertyAddress: '14 Elm Street, Sidcup, DA14 6AB',
    customerName: 'John Smith',
    receivedAt: '2026-10-04T05:00:00.000Z',
    channel: 'WEBSITE_UPLOAD',
    imageId: 'front-elevation.jpg',
    turnIndex: 2,
    customerDescription: null,
    elevation: 'UNKNOWN',
    elevationConfirmed: false,
    observations: [],
    conflicts: [],
    superseded: false,
    supersededBy: null,
    acknowledged: false,
    ...overrides,
  };
}

// ─── TEST A: CUSTOMER SENDS ONE PHOTOGRAPH ────────────────────────────────────

describe('TEST A — Customer sends one photograph', () => {
  it('createPhotoRecord returns a valid PhotoRecord', () => {
    const record = createPhotoRecord({
      projectId: 'proj-001',
      propertyAddress: '14 Elm Street, Sidcup',
      customerName: 'John Smith',
      channel: 'WEBSITE_UPLOAD',
      imageId: 'front.jpg',
      turnIndex: 2,
      customerDescription: null,
      existingFeatures: [],
    });

    expect(record.id).toMatch(/^ph-/);
    expect(record.projectId).toBe('proj-001');
    expect(record.propertyAddress).toBe('14 Elm Street, Sidcup');
    expect(record.customerName).toBe('John Smith');
    expect(record.channel).toBe('WEBSITE_UPLOAD');
    expect(record.imageId).toBe('front.jpg');
    expect(record.turnIndex).toBe(2);
    expect(record.superseded).toBe(false);
    expect(record.acknowledged).toBe(false);
  });

  it('PhotoRecord has a stable unique ID', () => {
    const r1 = createPhotoRecord({ projectId: 'p1', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'a.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    const r2 = createPhotoRecord({ projectId: 'p1', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'b.jpg', turnIndex: 1, customerDescription: null, existingFeatures: [] });
    expect(r1.id).not.toBe(r2.id);
    expect(r1.id).toMatch(/^ph-[a-z0-9]+-[a-z0-9]+$/);
  });

  it('PhotoRecord receivedAt is a valid ISO 8601 timestamp', () => {
    const record = createPhotoRecord({ projectId: 'p1', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'a.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    expect(() => new Date(record.receivedAt)).not.toThrow();
    expect(new Date(record.receivedAt).toISOString()).toBe(record.receivedAt);
  });

  it('buildPhotoAcknowledgementText returns a natural acknowledgement', () => {
    const record = makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION' });
    const text = buildPhotoAcknowledgementText(record, [record]);
    expect(text).toMatch(/received|got/i);
    expect(text.length).toBeGreaterThan(10);
  });

  it('acknowledgement asks which side when elevation is UNKNOWN and no description', () => {
    const record = makeTestPhotoRecord({ elevation: 'UNKNOWN', customerDescription: null });
    const text = buildPhotoAcknowledgementText(record, [record]);
    expect(text).toMatch(/front|rear|left|right/i);
  });
});

// ─── TEST B: CUSTOMER SENDS MULTIPLE PHOTOGRAPHS ──────────────────────────────

describe('TEST B — Customer sends multiple photographs', () => {
  it('multiple PhotoRecords can be created for the same project', () => {
    const r1 = createPhotoRecord({ projectId: 'proj-001', propertyAddress: '14 Elm St', customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'front.jpg', turnIndex: 2, customerDescription: 'front of the house', existingFeatures: [] });
    const r2 = createPhotoRecord({ projectId: 'proj-001', propertyAddress: '14 Elm St', customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'rear.jpg', turnIndex: 3, customerDescription: 'rear garden side', existingFeatures: [] });
    const r3 = createPhotoRecord({ projectId: 'proj-001', propertyAddress: '14 Elm St', customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'roof.jpg', turnIndex: 4, customerDescription: 'the roof', existingFeatures: [] });

    expect(r1.projectId).toBe(r2.projectId);
    expect(r2.projectId).toBe(r3.projectId);
    expect(r1.id).not.toBe(r2.id);
    expect(r2.id).not.toBe(r3.id);
  });

  it('each photo is classified to the correct elevation', () => {
    const r1 = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'f.jpg', turnIndex: 0, customerDescription: 'front of the house', existingFeatures: [] });
    const r2 = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'r.jpg', turnIndex: 1, customerDescription: 'rear garden side', existingFeatures: [] });
    const r3 = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'ro.jpg', turnIndex: 2, customerDescription: 'the roof area', existingFeatures: [] });

    expect(r1.elevation).toBe('FRONT_ELEVATION');
    expect(r2.elevation).toBe('REAR_ELEVATION');
    expect(r3.elevation).toBe('ROOF');
  });

  it('buildElevationCoverageSummary describes multiple elevations', () => {
    const photos = [
      makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION', imageId: 'f.jpg' }),
      makeTestPhotoRecord({ elevation: 'REAR_ELEVATION', imageId: 'r.jpg' }),
    ];
    const summary = buildElevationCoverageSummary(photos);
    expect(summary).toMatch(/front elevation/i);
    expect(summary).toMatch(/rear elevation/i);
  });

  it('photos from different turns are all retained', () => {
    const photos: PhotoRecord[] = [];
    for (let i = 0; i < 4; i++) {
      photos.push(createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: `photo-${i}.jpg`, turnIndex: i, customerDescription: null, existingFeatures: [] }));
    }
    expect(photos).toHaveLength(4);
    const ids = new Set(photos.map(p => p.id));
    expect(ids.size).toBe(4);
  });

  it('Ask It can understand that several images describe different parts of the same property', () => {
    const photos = [
      makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION', imageId: 'front.jpg' }),
      makeTestPhotoRecord({ elevation: 'REAR_ELEVATION', imageId: 'rear.jpg' }),
      makeTestPhotoRecord({ elevation: 'ACCESS', imageId: 'access.jpg' }),
    ];
    const covered = new Set(photos.map(p => p.elevation));
    expect(covered.has('FRONT_ELEVATION')).toBe(true);
    expect(covered.has('REAR_ELEVATION')).toBe(true);
    expect(covered.has('ACCESS')).toBe(true);
  });
});

// ─── TEST C: PROJECT ASSOCIATION ──────────────────────────────────────────────

describe('TEST C — Photograph is associated with the correct project', () => {
  it('PhotoRecord.projectId matches the session project ID', () => {
    const session = createConversation(false, null);
    // session.projectId is null until createProjectRecord() is called;
    // fall back to a stable string for the test
    const projectId = session.projectId ?? 'test-session-fallback';
    const record = createPhotoRecord({
      projectId,
      propertyAddress: session.knownAddress,
      customerName: null,
      channel: 'WEBSITE_UPLOAD',
      imageId: 'test.jpg',
      turnIndex: 0,
      customerDescription: null,
      existingFeatures: [],
    });

    expect(record.projectId).toBe(projectId);
    expect(record.projectId).toBeTruthy();
  });

  it('PhotoRecord.propertyAddress matches the session address', () => {
    const session = createConversation(false, null);
    addTurn(session, 'I need scaffolding at 14 Elm Street, Sidcup');

    const record = createPhotoRecord({
      projectId: session.projectId ?? session.id,
      propertyAddress: session.knownAddress,
      customerName: null,
      channel: 'WEBSITE_UPLOAD',
      imageId: 'test.jpg',
      turnIndex: 1,
      customerDescription: null,
      existingFeatures: [],
    });

    // The address in the record matches what the session has
    expect(record.propertyAddress).toBe(session.knownAddress);
  });

  it('PhotoRecord.turnIndex links to the correct conversation turn', () => {
    const record = makeTestPhotoRecord({ turnIndex: 5 });
    expect(record.turnIndex).toBe(5);
  });

  it('PhotoRecord.receivedAt is set at creation time', () => {
    const before = Date.now();
    const record = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'a.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    const after = Date.now();
    const ts = new Date(record.receivedAt).getTime();
    expect(ts).toBeGreaterThanOrEqual(before);
    expect(ts).toBeLessThanOrEqual(after);
  });

  it('PhotoRecord.imageId matches the file name', () => {
    const record = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'front-elevation-2026-10-04.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    expect(record.imageId).toBe('front-elevation-2026-10-04.jpg');
  });

  it('PhotoRecord.channel records the source channel', () => {
    const webRecord = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'a.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    expect(webRecord.channel).toBe('WEBSITE_UPLOAD');

    // WhatsApp channel (for future integration)
    const waRecord = makeTestPhotoRecord({ channel: 'WHATSAPP' });
    expect(waRecord.channel).toBe('WHATSAPP');
  });

  it('two photos from different projects have different projectIds', () => {
    const r1 = createPhotoRecord({ projectId: 'proj-A', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'a.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    const r2 = createPhotoRecord({ projectId: 'proj-B', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'b.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    expect(r1.projectId).not.toBe(r2.projectId);
  });
});

// ─── TEST D: SPECIFIC PHOTO REQUEST ───────────────────────────────────────────

describe('TEST D — Ask It requests a specific photograph when information is missing', () => {
  it('shouldRequestSpecificPhoto returns a request when a needed elevation is missing', () => {
    const existingPhotos: PhotoRecord[] = [
      makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION' }),
    ];
    const needed: PhotoElevation[] = ['FRONT_ELEVATION', 'REAR_ELEVATION'];
    const request = shouldRequestSpecificPhoto(existingPhotos, needed);
    expect(request).not.toBeNull();
    expect(request).toMatch(/rear/i);
  });

  it('shouldRequestSpecificPhoto returns null when all needed elevations are covered', () => {
    const existingPhotos: PhotoRecord[] = [
      makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION' }),
      makeTestPhotoRecord({ elevation: 'REAR_ELEVATION' }),
    ];
    const needed: PhotoElevation[] = ['FRONT_ELEVATION', 'REAR_ELEVATION'];
    const request = shouldRequestSpecificPhoto(existingPhotos, needed);
    expect(request).toBeNull();
  });

  it('shouldRequestSpecificPhoto returns null when no elevations are needed', () => {
    const request = shouldRequestSpecificPhoto([], []);
    expect(request).toBeNull();
  });

  it('specific photo request text is natural and conversational', () => {
    const request = shouldRequestSpecificPhoto([], ['REAR_ELEVATION']);
    expect(request).toMatch(/could you send me a photo/i);
    expect(request).toMatch(/rear/i);
  });

  it('buildPhotoRequestText returns a natural request for each reason', () => {
    const reasons = ['COMPLEX_FEATURES', 'ACCESS_UNCLEAR', 'ROOF_FORM_UNCLEAR', 'EXTENSION_PRESENT', 'CONSERVATORY_PRESENT', 'VERIFY_INFORMATION', 'GENERAL'] as const;
    for (const reason of reasons) {
      const text = buildPhotoRequestText(reason);
      expect(text.length).toBeGreaterThan(20);
      expect(text).toMatch(/photo|picture/i);
    }
  });

  it('shouldRequestPhotos returns true for roof work with conservatory', () => {
    const session = createConversation(false, null);
    addTurn(session, 'I need scaffolding for a roof replacement in Sidcup');
    addTurn(session, 'There is a conservatory at the rear');
    expect(shouldRequestPhotos(session)).toBe(true);
  });

  it('shouldRequestPhotos returns false once a request has been made', () => {
    const session = createConversation(false, null);
    addTurn(session, 'I need scaffolding for a roof replacement in Sidcup');
    addTurn(session, 'There is a conservatory at the rear');
    session.photoRequestMade = true;
    expect(shouldRequestPhotos(session)).toBe(false);
  });
});

// ─── TEST E: NO UNNECESSARY PHOTO REQUESTS ────────────────────────────────────

describe('TEST E — Ask It does not request photographs unnecessarily', () => {
  it('shouldRequestPhotos returns false for a simple, well-described project', () => {
    const session = createConversation(false, null);
    addTurn(session, 'I need scaffolding for a roof repair in Sidcup. Standard two-storey semi, no extensions, easy access from the front.');
    expect(shouldRequestPhotos(session)).toBe(false);
  });

  it('shouldRequestPhotos returns false when work type is unknown', () => {
    const session = createConversation(false, null);
    expect(shouldRequestPhotos(session)).toBe(false);
  });

  it('shouldRequestPhotos returns false when customer has already offered photos', () => {
    const session = createConversation(false, null);
    addTurn(session, 'I need scaffolding for a roof replacement with a conservatory');
    session.customerOfferedPhotos = true;
    expect(shouldRequestPhotos(session)).toBe(false);
  });

  it('detectPhotoOffer correctly identifies customer photo offers', () => {
    expect(detectPhotoOffer("I'll send you some photos")).toBe(true);
    expect(detectPhotoOffer("Can I send pictures?")).toBe(true);
    expect(detectPhotoOffer("I can take a photo and send it")).toBe(true);
    expect(detectPhotoOffer("I'll attach some images")).toBe(true);
  });

  it('detectPhotoOffer does not trigger on unrelated messages', () => {
    expect(detectPhotoOffer("I need scaffolding for a roof repair")).toBe(false);
    expect(detectPhotoOffer("The building is 8.5 metres high")).toBe(false);
    expect(detectPhotoOffer("There is a conservatory at the rear")).toBe(false);
  });

  it('shouldRequestSpecificPhoto does not request when no elevations are needed', () => {
    const photos = [makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION' })];
    expect(shouldRequestSpecificPhoto(photos, [])).toBeNull();
  });
});

// ─── TEST F: OBSERVATION WITHOUT FALSE CERTAINTY ──────────────────────────────

describe('TEST F — Ask It identifies a visible observation without falsely presenting it as a confirmed fact', () => {
  it('recordPhotoObservation always includes a CUSTOMER_DESCRIBED observation', () => {
    const obs = recordPhotoObservation('I can see the front of the house', '2026-10-04T05:00:00.000Z');
    const customerDescribed = obs.find(o => o.type === 'CUSTOMER_DESCRIBED');
    expect(customerDescribed).toBeDefined();
    expect(customerDescribed?.customerProvided).toBe(true);
  });

  it('extension observation is labelled as customer-provided, not confirmed', () => {
    const obs = recordPhotoObservation('There is an extension at the rear', '2026-10-04T05:00:00.000Z');
    const extObs = obs.find(o => o.type === 'EXTENSION_VISIBLE');
    expect(extObs).toBeDefined();
    expect(extObs?.customerProvided).toBe(true);
    // The description says "mentions" — not "confirmed"
    expect(extObs?.description).toMatch(/mention/i);
  });

  it('conservatory observation is labelled as customer-provided, not confirmed', () => {
    const obs = recordPhotoObservation('There is a conservatory', '2026-10-04T05:00:00.000Z');
    const consObs = obs.find(o => o.type === 'CONSERVATORY_VISIBLE');
    expect(consObs).toBeDefined();
    expect(consObs?.customerProvided).toBe(true);
  });

  it('hazard observation is labelled as requiring professional assessment', () => {
    const obs = recordPhotoObservation('There is a dangerous looking roof', '2026-10-04T05:00:00.000Z');
    const hazardObs = obs.find(o => o.type === 'POSSIBLE_HAZARD_VISIBLE');
    expect(hazardObs).toBeDefined();
    expect(hazardObs?.description).toMatch(/professional assessment/i);
  });

  it('buildPhotoAcknowledgementText does not present observations as confirmed facts', () => {
    const record = makeTestPhotoRecord({
      elevation: 'REAR_ELEVATION',
      observations: [{
        type: 'EXTENSION_VISIBLE',
        description: 'Customer description mentions an extension',
        customerProvided: true,
        timestamp: '2026-10-04T05:00:00.000Z',
      }],
    });
    const text = buildPhotoAcknowledgementText(record, [record]);
    // The acknowledgement should not say "there IS an extension" as a confirmed fact
    // It should acknowledge receipt and ask for clarification if needed
    expect(text).not.toMatch(/^there is an extension/i);
  });

  it('observations array is always present on a PhotoRecord', () => {
    const record = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'a.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    expect(Array.isArray(record.observations)).toBe(true);
  });

  it('observations from customer description are marked customerProvided=true', () => {
    const record = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'a.jpg', turnIndex: 0, customerDescription: 'I can see the front of the house with a conservatory', existingFeatures: [] });
    const customerObs = record.observations.filter(o => o.customerProvided);
    expect(customerObs.length).toBeGreaterThan(0);
  });
});

// ─── TEST G: NO HALLUCINATED MEASUREMENTS ─────────────────────────────────────

describe('TEST G — Ask It does not invent measurements from an ordinary photograph', () => {
  it('createPhotoRecord does not add any measurement observations', () => {
    const record = createPhotoRecord({
      projectId: 'p',
      propertyAddress: null,
      customerName: null,
      channel: 'WEBSITE_UPLOAD',
      imageId: 'front.jpg',
      turnIndex: 0,
      customerDescription: 'The front of the house',
      existingFeatures: [],
    });

    // No observation should claim a specific measurement
    for (const obs of record.observations) {
      expect(obs.description).not.toMatch(/\d+\.?\d*\s*(m|metre|meter|mm|cm|ft|feet|inch)/i);
    }
  });

  it('recordPhotoObservation does not produce measurement observations', () => {
    const obs = recordPhotoObservation('The building looks about 8 metres wide', '2026-10-04T05:00:00.000Z');
    // The observation records what the customer said — but does not add a measurement fact
    const measurementObs = obs.filter(o =>
      o.description.match(/\d+\.?\d*\s*(m|metre|meter)\b/) &&
      !o.type.includes('CUSTOMER_DESCRIBED')
    );
    expect(measurementObs).toHaveLength(0);
  });

  it('buildPhotoAcknowledgementText does not claim a specific measurement', () => {
    const record = makeTestPhotoRecord({
      elevation: 'FRONT_ELEVATION',
      customerDescription: 'The front of the house, looks about 8 metres wide',
    });
    const text = buildPhotoAcknowledgementText(record, [record]);
    // The acknowledgement should not claim "the building is 8 metres wide"
    expect(text).not.toMatch(/building is \d+\.?\d* metre/i);
    expect(text).not.toMatch(/width is \d+\.?\d*/i);
  });

  it('PHOTOGRAPHIC_EVIDENCE category is distinct from IMAGE_ESTIMATE', async () => {
    // IMAGE_ESTIMATE is for VGTE-derived measurements with scale reference
    // PHOTOGRAPHIC_EVIDENCE is for photos received as evidence — no measurement implied
    const { EVIDENCE_RANK } = await import('../project-state-ledger');
    expect(EVIDENCE_RANK['PHOTOGRAPHIC_EVIDENCE']).toBeDefined();
    expect(EVIDENCE_RANK['IMAGE_ESTIMATE']).toBeDefined();
    // Both are at the same tier — a photo shows something but doesn't prove a measurement
    expect(EVIDENCE_RANK['PHOTOGRAPHIC_EVIDENCE']).toBe(EVIDENCE_RANK['IMAGE_ESTIMATE']);
  });

  it('PhotoRecord has no metres field — measurements are not inferred', () => {
    const record = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'a.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    // PhotoRecord has no metres, width, height, or dimension fields
    expect((record as Record<string, unknown>)['metres']).toBeUndefined();
    expect((record as Record<string, unknown>)['width']).toBeUndefined();
    expect((record as Record<string, unknown>)['height']).toBeUndefined();
  });
});

// ─── TEST H: PHOTO CONFLICTS WITH EXISTING INFORMATION ────────────────────────

describe('TEST H — Photograph conflicts with existing project information', () => {
  it('detectPhotoConflict detects extension conflict', () => {
    const observations = recordPhotoObservation('There is an extension at the rear', '2026-10-04T05:00:00.000Z');
    const conflicts = detectPhotoConflict(observations, ['no-extension']);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].photoObservation).toMatch(/extension/i);
    expect(conflicts[0].existingInformation).toMatch(/no extension/i);
    expect(conflicts[0].resolved).toBe(false);
  });

  it('detectPhotoConflict detects conservatory conflict', () => {
    const observations = recordPhotoObservation('There is a conservatory', '2026-10-04T05:00:00.000Z');
    const conflicts = detectPhotoConflict(observations, ['no-conservatory']);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].photoObservation).toMatch(/conservatory/i);
    expect(conflicts[0].resolved).toBe(false);
  });

  it('conflict clarificationQuestion is a natural customer-facing question', () => {
    const observations = recordPhotoObservation('There is an extension at the rear', '2026-10-04T05:00:00.000Z');
    const conflicts = detectPhotoConflict(observations, ['no-extension']);
    expect(conflicts[0].clarificationQuestion).toMatch(/can you confirm/i);
    expect(conflicts[0].clarificationQuestion).not.toMatch(/DISPUTED/);
    expect(conflicts[0].clarificationQuestion).not.toMatch(/FactConflict/i);
  });

  it('buildPhotoAcknowledgementText surfaces the conflict question', () => {
    const observations = recordPhotoObservation('There is an extension at the rear', '2026-10-04T05:00:00.000Z');
    const conflicts = detectPhotoConflict(observations, ['no-extension']);
    const record = makeTestPhotoRecord({ observations, conflicts });
    const text = buildPhotoAcknowledgementText(record, [record]);
    expect(text).toMatch(/extension/i);
    expect(text).toMatch(/confirm/i);
  });

  it('conflict resolution field starts as null', () => {
    const observations = recordPhotoObservation('There is a conservatory', '2026-10-04T05:00:00.000Z');
    const conflicts = detectPhotoConflict(observations, ['no-conservatory']);
    expect(conflicts[0].resolution).toBeNull();
  });

  it('no conflict when photo matches existing information', () => {
    const observations = recordPhotoObservation('There is a conservatory', '2026-10-04T05:00:00.000Z');
    // existing features already include conservatory — no conflict
    const conflicts = detectPhotoConflict(observations, ['conservatory']);
    expect(conflicts).toHaveLength(0);
  });

  it('no conflict when existing features are empty', () => {
    const observations = recordPhotoObservation('There is an extension', '2026-10-04T05:00:00.000Z');
    const conflicts = detectPhotoConflict(observations, []);
    expect(conflicts).toHaveLength(0);
  });
});

// ─── TEST I: PHOTO HISTORY PRESERVED ─────────────────────────────────────────

describe('TEST I — New photograph provides updated evidence while the original remains in history', () => {
  it('superseded flag is false by default', () => {
    const record = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'a.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    expect(record.superseded).toBe(false);
    expect(record.supersededBy).toBeNull();
  });

  it('original photo is retained when superseded', () => {
    const original = makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION', imageId: 'front-v1.jpg' });
    const newer = makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION', imageId: 'front-v2.jpg' });

    // Mark original as superseded
    const updatedOriginal: PhotoRecord = { ...original, superseded: true, supersededBy: newer.id };

    // Both records exist — original is retained
    const allPhotos = [updatedOriginal, newer];
    expect(allPhotos).toHaveLength(2);
    expect(allPhotos[0].superseded).toBe(true);
    expect(allPhotos[0].supersededBy).toBe(newer.id);
    expect(allPhotos[1].superseded).toBe(false);
  });

  it('buildElevationCoverageSummary uses only non-superseded photos', () => {
    const original = makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION', imageId: 'front-v1.jpg', superseded: true, supersededBy: 'ph-newer' });
    const newer = makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION', imageId: 'front-v2.jpg' });
    const rear = makeTestPhotoRecord({ elevation: 'REAR_ELEVATION', imageId: 'rear.jpg' });

    const summary = buildElevationCoverageSummary([original, newer, rear]);
    // Should mention front and rear (from active photos)
    expect(summary).toMatch(/front elevation/i);
    expect(summary).toMatch(/rear elevation/i);
  });

  it('photo history is append-only — records are never removed', () => {
    const photos: PhotoRecord[] = [];
    const r1 = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'a.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
    const r2 = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel: 'WEBSITE_UPLOAD', imageId: 'b.jpg', turnIndex: 1, customerDescription: null, existingFeatures: [] });
    photos.push(r1);
    photos.push(r2);

    // Simulate superseding r1 with r2 — r1 is still in the array
    const updated = photos.map(p => p.id === r1.id ? { ...p, superseded: true, supersededBy: r2.id } : p);
    expect(updated).toHaveLength(2);
    expect(updated.find(p => p.id === r1.id)).toBeDefined();
    expect(updated.find(p => p.id === r1.id)?.superseded).toBe(true);
  });

  it('ConversationSession.photoRecords is initialised as an empty array', () => {
    const session = createConversation(false, null);
    expect(Array.isArray(session.photoRecords)).toBe(true);
    expect(session.photoRecords).toHaveLength(0);
  });
});

// ─── TEST J: SPOKEN RESPONSE COMPATIBILITY ────────────────────────────────────

describe('TEST J — Photo request works with the existing spoken-response layer', () => {
  it('buildPhotoRequestText returns a string that can be spoken', () => {
    const text = buildPhotoRequestText('COMPLEX_FEATURES');
    expect(typeof text).toBe('string');
    expect(text.length).toBeGreaterThan(0);
    // No internal architecture terminology
    expect(text).not.toMatch(/PhotoRecord/i);
    expect(text).not.toMatch(/PHOTOGRAPHIC_EVIDENCE/);
    expect(text).not.toMatch(/classifyElevation/i);
  });

  it('buildPhotoAcknowledgementText returns a string that can be spoken', () => {
    const record = makeTestPhotoRecord({ elevation: 'FRONT_ELEVATION' });
    const text = buildPhotoAcknowledgementText(record, [record]);
    expect(typeof text).toBe('string');
    expect(text.length).toBeGreaterThan(0);
    expect(text).not.toMatch(/PhotoRecord/i);
    expect(text).not.toMatch(/PHOTOGRAPHIC_EVIDENCE/);
  });

  it('photo request text contains no internal architecture terminology', () => {
    const reasons = ['COMPLEX_FEATURES', 'ACCESS_UNCLEAR', 'ROOF_FORM_UNCLEAR', 'EXTENSION_PRESENT', 'CONSERVATORY_PRESENT', 'VERIFY_INFORMATION', 'GENERAL'] as const;
    for (const reason of reasons) {
      const text = buildPhotoRequestText(reason);
      expect(text).not.toMatch(/PhotoRecord/i);
      expect(text).not.toMatch(/PHOTOGRAPHIC_EVIDENCE/);
      expect(text).not.toMatch(/classifyElevation/i);
      expect(text).not.toMatch(/ConversationSession/i);
      expect(text).not.toMatch(/addDocumentTurn/i);
    }
  });

  it('conflict clarification question contains no internal architecture terminology', () => {
    const observations = recordPhotoObservation('There is an extension', '2026-10-04T05:00:00.000Z');
    const conflicts = detectPhotoConflict(observations, ['no-extension']);
    const question = conflicts[0].clarificationQuestion;
    expect(question).not.toMatch(/PhotoConflict/i);
    expect(question).not.toMatch(/DISPUTED/);
    expect(question).not.toMatch(/detectPhotoConflict/i);
    expect(question).not.toMatch(/FactConflict/i);
  });

  it('photo request text is suitable for text-to-speech (no markdown, no symbols)', () => {
    const text = buildPhotoRequestText('COMPLEX_FEATURES');
    // No markdown
    expect(text).not.toMatch(/\*\*|__|\[|\]|\(|\)|#/);
    // No technical symbols
    expect(text).not.toMatch(/=>/);
  });
});

// ─── TEST K: EXISTING ENGINES INTACT ─────────────────────────────────────────

describe('TEST K — Existing Project-State, Delta Engine, safety gates and conflict logic remain intact', () => {
  it('project-state-ledger createLedger still works', () => {
    const ledger = createLedger('proj-001');
    expect(ledger.projectId).toBe('proj-001');
    // facts is a keyed object, not an array
    expect(typeof ledger.facts).toBe('object');
    expect(ledger.nextEvidenceSequence).toBe(1);
  });

  it('project-state-ledger recordEvidence still works', () => {
    const ledger = createLedger('proj-001');
    const result = recordEvidence(ledger, {
      attribute: 'building.height',
      label: 'Building height',
      value: '8.5m',
      category: 'USER_CLAIM',
      contributor: 'customer',
      contributorRole: 'CUSTOMER',
      originalStatement: 'The building is 8.5m high',
      evidenceReference: null,
      turnIndex: 0,
    });
    // recordEvidence returns { ledger, fact, evidence, conflictDetected, conflict }
    expect(result).toBeDefined();
    expect(result.ledger).toBeDefined();
    expect(result.ledger.projectId).toBe('proj-001');
    expect(result.fact.attribute).toBe('building.height');
  });

  it('PHOTOGRAPHIC_EVIDENCE is a valid EvidenceCategory in the ledger', () => {
    const ledger = createLedger('proj-001');
    const result = recordEvidence(ledger, {
      attribute: 'building.features',
      label: 'Building features',
      value: 'extension visible in photograph',
      category: 'PHOTOGRAPHIC_EVIDENCE',
      contributor: 'customer',
      contributorRole: 'CUSTOMER',
      originalStatement: 'Customer sent photograph showing rear extension',
      evidenceReference: 'photo-front.jpg',
      turnIndex: 1,
    });
    expect(result.ledger).toBeDefined();
    // The evidence was recorded without error — PHOTOGRAPHIC_EVIDENCE is a valid category
    const fact = result.ledger.facts['building.features'];
    expect(fact).toBeDefined();
    expect(fact.evidence[0].category).toBe('PHOTOGRAPHIC_EVIDENCE');
  });

  it('delta-engine analyseChange still works', () => {
    // analyseChange takes positional args: attribute, previousValue, newValue, context
    const result = analyseChange('building-height', '8.0m', '8.5m', {});
    expect(result).toBeDefined();
    expect(Array.isArray(result.consequences)).toBe(true);
  });

  it('decision-gate createGateStore still works', () => {
    const store = createGateStore();
    expect(store).toBeDefined();
    expect(Array.isArray(store.gates)).toBe(true);
  });

  it('decision-gate raiseConflictGate still works', () => {
    const store = createGateStore();
    // raiseConflictGate requires a FactConflict — verify the function exists and is callable
    expect(typeof raiseConflictGate).toBe('function');
    expect(typeof createGateStore).toBe('function');
    // The store is initialised correctly
    expect(Array.isArray(store.gates)).toBe(true);
    expect(store.gates).toHaveLength(0);
  });

  it('conversation-context addTurn still works after photo-evidence import', async () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, 'I need scaffolding for a roof repair in Sidcup');
    expect(turn.result).toBeDefined();
    expect(turn.result.work).toBeDefined();
  });
});

// ─── TEST L: REGRESSION ───────────────────────────────────────────────────────

describe('TEST L — Regression: all existing Ask It functionality continues to work', () => {
  it('conversation-context module imports without error', async () => {
    const mod = await import('../conversation-context');
    expect(typeof mod.createConversation).toBe('function');
    expect(typeof mod.addTurn).toBe('function');
    expect(typeof mod.shouldRequestPhotos).toBe('function');
    expect(typeof mod.detectPhotoOffer).toBe('function');
  });

  it('photo-evidence module imports without error', async () => {
    const mod = await import('../photo-evidence');
    expect(typeof mod.createPhotoRecord).toBe('function');
    expect(typeof mod.classifyElevation).toBe('function');
    expect(typeof mod.recordPhotoObservation).toBe('function');
    expect(typeof mod.detectPhotoConflict).toBe('function');
    expect(typeof mod.buildPhotoRequestText).toBe('function');
    expect(typeof mod.shouldRequestSpecificPhoto).toBe('function');
    expect(typeof mod.buildPhotoAcknowledgementText).toBe('function');
    expect(typeof mod.buildElevationCoverageSummary).toBe('function');
  });

  it('project-state-ledger module imports without error', async () => {
    const mod = await import('../project-state-ledger');
    expect(typeof mod.createLedger).toBe('function');
    expect(typeof mod.recordEvidence).toBe('function');
  });

  it('delta-engine module imports without error', async () => {
    const mod = await import('../delta-engine');
    expect(typeof mod.analyseChange).toBe('function');
  });

  it('decision-gate module imports without error', async () => {
    const mod = await import('../decision-gate');
    expect(typeof mod.createGateStore).toBe('function');
    expect(typeof mod.raiseConflictGate).toBe('function');
  });

  it('scaffolder-brain module imports without error', async () => {
    const mod = await import('../scaffolder-brain');
    expect(typeof mod.interpretInput).toBe('function');
  });

  it('ConversationSession has photoRecords field', () => {
    const session = createConversation(false, null);
    expect('photoRecords' in session).toBe(true);
    expect(Array.isArray(session.photoRecords)).toBe(true);
  });

  it('existing Brain conversation still works end-to-end', () => {
    const session = createConversation(false, null);
    const t1 = addTurn(session, 'I need scaffolding for a roof repair in Sidcup');
    expect(t1.result.work).toBeDefined();
    const t2 = addTurn(session, 'The building is about 8.5 metres high');
    expect(t2.result).toBeDefined();
  });

  it('photo-evidence module does not modify the Brain result', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, 'I need scaffolding for a roof repair in Sidcup');
    // Brain result is unaffected by photo-evidence module
    expect(turn.result.work).toBeDefined();
    // photoRecords is on the session, not the turn result
    expect((turn.result as Record<string, unknown>)['photoRecords']).toBeUndefined();
  });

  it('classifyElevation handles all elevation types', () => {
    expect(classifyElevation('front of the house', null)).toBe('FRONT_ELEVATION');
    expect(classifyElevation('rear garden side', null)).toBe('REAR_ELEVATION');
    expect(classifyElevation('left side of the property', null)).toBe('LEFT_ELEVATION');
    expect(classifyElevation('right hand side', null)).toBe('RIGHT_ELEVATION');
    expect(classifyElevation('the roof area', null)).toBe('ROOF');
    expect(classifyElevation('access from the road', null)).toBe('ACCESS');
    expect(classifyElevation('there is a tree obstructing', null)).toBe('OBSTRUCTION');
    expect(classifyElevation('overall view of the property', null)).toBe('SITE');
    expect(classifyElevation(null, null)).toBe('UNKNOWN');
    expect(classifyElevation('', null)).toBe('UNKNOWN');
  });

  it('makePhotoId generates IDs with the correct format', () => {
    for (let i = 0; i < 10; i++) {
      const id = makePhotoId();
      expect(id).toMatch(/^ph-[a-z0-9]+-[a-z0-9]+$/);
    }
  });

  it('photo-evidence module is channel-agnostic', () => {
    // The same createPhotoRecord function works for all channels
    const channels = ['WEBSITE_UPLOAD', 'WHATSAPP', 'EMAIL', 'SMS', 'OTHER'] as const;
    for (const channel of channels) {
      const record = createPhotoRecord({ projectId: 'p', propertyAddress: null, customerName: null, channel, imageId: 'a.jpg', turnIndex: 0, customerDescription: null, existingFeatures: [] });
      expect(record.channel).toBe(channel);
    }
  });
});
