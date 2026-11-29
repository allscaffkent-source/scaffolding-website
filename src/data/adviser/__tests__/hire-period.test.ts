/**
 * Hire Period Tests
 *
 * Covers:
 * - Hire signal detection
 * - Duration extraction
 * - Hire period state transitions
 * - Hire status descriptions
 * - Hire end prompts
 * - Immutability (applyHireSignal never mutates original)
 * - Charge flagging on extensions
 */

import { describe, it, expect } from 'vitest';
import {
  detectHireSignal,
  extractHireDuration,
  applyHireSignal,
  createHirePeriod,
  describeHireStatus,
  buildHireEndPrompt,
  type HireStatus,
} from '../hire-period';

// ─── HIRE SIGNAL DETECTION ────────────────────────────────────────────────────

describe('detectHireSignal — extension requests', () => {
  it('detects "leave the scaffold up another two weeks"', () => {
    expect(detectHireSignal('Can you leave the scaffold up another two weeks?')).toBe('extension-requested');
  });

  it('detects "keep it up another fortnight"', () => {
    expect(detectHireSignal('Can you keep it up another fortnight?')).toBe('extension-requested');
  });

  it('detects "extend the hire"', () => {
    expect(detectHireSignal('We need to extend the hire.')).toBe('extension-requested');
  });

  it('detects "another week"', () => {
    expect(detectHireSignal('Can we have another week?')).toBe('extension-requested');
  });

  it('detects "hire extension"', () => {
    expect(detectHireSignal('We need a hire extension.')).toBe('extension-requested');
  });

  it('detects "work isn\'t finished yet"', () => {
    expect(detectHireSignal("The work isn't finished yet.")).toBe('extension-requested');
  });

  it('detects "not ready to come down"', () => {
    expect(detectHireSignal('The scaffold is not ready to come down yet.')).toBe('extension-requested');
  });
});

describe('detectHireSignal — ready to strike', () => {
  it('detects "ready to strike"', () => {
    expect(detectHireSignal('The scaffold is ready to strike.')).toBe('ready-for-striking');
  });

  it('detects "job is complete"', () => {
    expect(detectHireSignal('The job is complete.')).toBe('ready-for-striking');
  });

  it('detects "work is done"', () => {
    expect(detectHireSignal('The work is done.')).toBe('ready-for-striking');
  });

  it('detects "please dismantle the scaffold"', () => {
    expect(detectHireSignal('Please dismantle the scaffold.')).toBe('ready-for-striking');
  });

  it('detects "arrange to strike"', () => {
    expect(detectHireSignal('Can you arrange to strike the scaffold?')).toBe('ready-for-striking');
  });

  it('detects "scaffold can come down"', () => {
    expect(detectHireSignal('The scaffold can come down now.')).toBe('ready-for-striking');
  });
});

describe('detectHireSignal — striking in progress', () => {
  it('detects "striking the scaffold today"', () => {
    expect(detectHireSignal('We are striking the scaffold today.')).toBe('striking-in-progress');
  });

  it('detects "dismantling the scaffolding now"', () => {
    expect(detectHireSignal('We are dismantling the scaffolding now.')).toBe('striking-in-progress');
  });

  it('detects "taking the scaffold down"', () => {
    expect(detectHireSignal('We are taking the scaffold down.')).toBe('striking-in-progress');
  });
});

describe('detectHireSignal — striking completed', () => {
  it('detects "scaffold has been struck"', () => {
    expect(detectHireSignal('The scaffold has been struck.')).toBe('striking-completed');
  });

  it('detects "scaffold is down"', () => {
    expect(detectHireSignal('The scaffold is down.')).toBe('striking-completed');
  });

  it('detects "striking complete"', () => {
    expect(detectHireSignal('Striking complete.')).toBe('striking-completed');
  });

  it('detects "scaffold has been removed"', () => {
    expect(detectHireSignal('The scaffold has been removed.')).toBe('striking-completed');
  });

  it('detects "scaffold is gone"', () => {
    expect(detectHireSignal('The scaffold is gone.')).toBe('striking-completed');
  });
});

describe('detectHireSignal — active', () => {
  it('detects "scaffold is up"', () => {
    expect(detectHireSignal('The scaffold is up.')).toBe('active');
  });

  it('detects "scaffold erected"', () => {
    expect(detectHireSignal('Scaffold erected.')).toBe('active');
  });

  it('detects "scaffolding is in place"', () => {
    expect(detectHireSignal('The scaffolding is in place.')).toBe('active');
  });
});

describe('detectHireSignal — no signal', () => {
  it('returns null for a normal enquiry', () => {
    expect(detectHireSignal('I need scaffolding for my roof.')).toBeNull();
  });

  it('returns null for a price question', () => {
    expect(detectHireSignal('How much will it cost?')).toBeNull();
  });

  it('returns null for a location statement', () => {
    expect(detectHireSignal('I am in Dartford.')).toBeNull();
  });
});

// ─── DURATION EXTRACTION ──────────────────────────────────────────────────────

describe('extractHireDuration', () => {
  it('extracts "another two weeks"', () => {
    const d = extractHireDuration('Can you leave it up another two weeks?');
    expect(d).toMatch(/another two weeks/i);
  });

  it('extracts "another fortnight"', () => {
    const d = extractHireDuration('We need it up another fortnight.');
    expect(d).toMatch(/another fortnight/i);
  });

  it('extracts "an extra week"', () => {
    const d = extractHireDuration('Can we have an extra week?');
    expect(d).toMatch(/extra week/i);
  });

  it('extracts "4 weeks" from numeric text', () => {
    const d = extractHireDuration('We need it for 4 weeks.');
    expect(d).toMatch(/4 weeks/i);
  });

  it('extracts "6 weeks" from numeric text', () => {
    const d = extractHireDuration('The hire period is 6 weeks.');
    expect(d).toMatch(/6 weeks/i);
  });

  it('returns null when no duration is mentioned', () => {
    expect(extractHireDuration('We need an extension.')).toBeNull();
  });

  it('returns null for a normal enquiry', () => {
    expect(extractHireDuration('I need scaffolding for my roof.')).toBeNull();
  });
});

// ─── HIRE PERIOD STATE TRANSITIONS ───────────────────────────────────────────

describe('applyHireSignal — immutability', () => {
  it('never mutates the original HirePeriod', () => {
    const original = createHirePeriod();
    const updated = applyHireSignal(original, 'extension-requested', 'Can you leave it up another two weeks?');

    expect(original.status).toBe('unknown');
    expect(updated.status).toBe('extension-requested');
  });
});

describe('applyHireSignal — extension-requested', () => {
  it('sets extensionRequested to true', () => {
    const hire = { ...createHirePeriod(), status: 'active' as HireStatus };
    const updated = applyHireSignal(hire, 'extension-requested', 'Can you leave it up another two weeks?');
    expect(updated.extensionRequested).toBe(true);
  });

  it('extracts the duration from the text', () => {
    const hire = createHirePeriod();
    const updated = applyHireSignal(hire, 'extension-requested', 'Can you leave it up another two weeks?');
    expect(updated.extensionDuration).toMatch(/two weeks/i);
  });

  it('flags that extension may involve charges', () => {
    const hire = createHirePeriod();
    const updated = applyHireSignal(hire, 'extension-requested', 'Can you leave it up another fortnight?');
    expect(updated.extensionMayInvolveCharges).toBe(true);
  });

  it('does NOT auto-extend — status is extension-requested, not extension-agreed', () => {
    const hire = createHirePeriod();
    const updated = applyHireSignal(hire, 'extension-requested', 'Can you leave it up another two weeks?');
    expect(updated.status).toBe('extension-requested');
    expect(updated.status).not.toBe('extension-agreed');
  });
});

describe('applyHireSignal — ready-for-striking', () => {
  it('sets status to ready-for-striking', () => {
    const hire = { ...createHirePeriod(), status: 'active' as HireStatus };
    const updated = applyHireSignal(hire, 'ready-for-striking', 'Job is complete.');
    expect(updated.status).toBe('ready-for-striking');
  });
});

describe('applyHireSignal — striking-completed', () => {
  it('sets status to striking-completed', () => {
    const hire = { ...createHirePeriod(), status: 'striking-in-progress' as HireStatus };
    const updated = applyHireSignal(hire, 'striking-completed', 'Striking complete.');
    expect(updated.status).toBe('striking-completed');
  });
});

describe('applyHireSignal — extension-agreed', () => {
  it('sets status to extension-agreed', () => {
    const hire = { ...createHirePeriod(), status: 'extension-requested' as HireStatus };
    const updated = applyHireSignal(hire, 'extension-agreed', '');
    expect(updated.status).toBe('extension-agreed');
  });
});

describe('applyHireSignal — extension-declined', () => {
  it('sets status to extension-declined', () => {
    const hire = { ...createHirePeriod(), status: 'extension-requested' as HireStatus };
    const updated = applyHireSignal(hire, 'extension-declined', '');
    expect(updated.status).toBe('extension-declined');
  });
});

// ─── HIRE STATUS DESCRIPTIONS ─────────────────────────────────────────────────

describe('describeHireStatus', () => {
  it('describes active status with duration', () => {
    const hire: ReturnType<typeof createHirePeriod> = {
      ...createHirePeriod(),
      status: 'active',
      agreedDuration: '4 weeks',
      expectedEndDate: 'Friday 10 October',
    };
    const desc = describeHireStatus(hire);
    expect(desc).toContain('active');
    expect(desc).toContain('4 weeks');
    expect(desc).toContain('Friday 10 October');
  });

  it('describes extension-requested with duration and charge warning', () => {
    const hire: ReturnType<typeof createHirePeriod> = {
      ...createHirePeriod(),
      status: 'extension-requested',
      extensionRequested: true,
      extensionDuration: 'another two weeks',
      extensionMayInvolveCharges: true,
    };
    const desc = describeHireStatus(hire);
    expect(desc).toContain('extension');
    expect(desc).toContain('another two weeks');
    expect(desc).toContain('charge');
  });

  it('describes extension-agreed', () => {
    const hire: ReturnType<typeof createHirePeriod> = {
      ...createHirePeriod(),
      status: 'extension-agreed',
      extensionDuration: 'another two weeks',
    };
    const desc = describeHireStatus(hire);
    expect(desc).toContain('agreed');
  });

  it('describes extension-declined', () => {
    const hire = { ...createHirePeriod(), status: 'extension-declined' as HireStatus };
    const desc = describeHireStatus(hire);
    expect(desc).toContain('declined');
  });

  it('describes ready-for-striking', () => {
    const hire = { ...createHirePeriod(), status: 'ready-for-striking' as HireStatus };
    const desc = describeHireStatus(hire);
    expect(desc).toContain('struck');
  });

  it('describes striking-completed', () => {
    const hire = { ...createHirePeriod(), status: 'striking-completed' as HireStatus };
    const desc = describeHireStatus(hire);
    expect(desc).toContain('dismantled');
  });

  it('describes unknown status', () => {
    const hire = createHirePeriod();
    const desc = describeHireStatus(hire);
    expect(desc.length).toBeGreaterThan(0);
  });
});

// ─── HIRE END PROMPT ──────────────────────────────────────────────────────────

describe('buildHireEndPrompt', () => {
  it('returns null when status is not active', () => {
    const hire = { ...createHirePeriod(), status: 'extension-requested' as HireStatus };
    expect(buildHireEndPrompt(hire)).toBeNull();
  });

  it('returns null when no date or duration is known', () => {
    const hire = { ...createHirePeriod(), status: 'active' as HireStatus };
    expect(buildHireEndPrompt(hire)).toBeNull();
  });

  it('returns a prompt when active with expected end date', () => {
    const hire: ReturnType<typeof createHirePeriod> = {
      ...createHirePeriod(),
      status: 'active',
      expectedEndDate: 'Friday 10 October',
    };
    const prompt = buildHireEndPrompt(hire);
    expect(prompt).not.toBeNull();
    expect(prompt).toContain('Friday 10 October');
    expect(prompt).toContain('extension');
    expect(prompt).toContain('struck');
  });

  it('returns a prompt when active with agreed duration', () => {
    const hire: ReturnType<typeof createHirePeriod> = {
      ...createHirePeriod(),
      status: 'active',
      agreedDuration: '4 weeks',
    };
    const prompt = buildHireEndPrompt(hire);
    expect(prompt).not.toBeNull();
    expect(prompt).toContain('4 weeks');
  });

  it('includes charge warning in the prompt', () => {
    const hire: ReturnType<typeof createHirePeriod> = {
      ...createHirePeriod(),
      status: 'active',
      expectedEndDate: 'Friday 10 October',
      extensionMayInvolveCharges: null, // unknown — should still warn
    };
    const prompt = buildHireEndPrompt(hire);
    expect(prompt).toContain('charge');
  });

  it('does NOT include charge warning when charges are confirmed not applicable', () => {
    const hire: ReturnType<typeof createHirePeriod> = {
      ...createHirePeriod(),
      status: 'active',
      expectedEndDate: 'Friday 10 October',
      extensionMayInvolveCharges: false,
    };
    const prompt = buildHireEndPrompt(hire);
    // When extensionMayInvolveCharges is explicitly false, no charge warning
    expect(prompt).not.toContain('charge');
  });
});

// ─── CREATEHIREPERIOD DEFAULTS ────────────────────────────────────────────────

describe('createHirePeriod', () => {
  it('creates a hire period with safe defaults', () => {
    const hire = createHirePeriod();
    expect(hire.status).toBe('unknown');
    expect(hire.agreedDuration).toBeNull();
    expect(hire.expectedEndDate).toBeNull();
    expect(hire.extensionRequested).toBe(false);
    expect(hire.extensionDuration).toBeNull();
    expect(hire.extensionMayInvolveCharges).toBeNull();
    expect(hire.reinspectionRequired).toBeNull();
    expect(hire.notes).toBeNull();
  });
});

// ─── PRINCIPLE: NEVER AUTO-EXTEND ────────────────────────────────────────────

describe('hire period — never auto-extend principle', () => {
  it('extension-requested never becomes extension-agreed without explicit action', () => {
    const hire = createHirePeriod();
    // Applying an extension request signal only moves to extension-requested
    const afterRequest = applyHireSignal(
      hire,
      'extension-requested',
      'Can you leave it up another two weeks?',
    );
    expect(afterRequest.status).toBe('extension-requested');
    expect(afterRequest.status).not.toBe('extension-agreed');
  });

  it('extension-agreed requires an explicit signal', () => {
    const hire = { ...createHirePeriod(), status: 'extension-requested' as HireStatus };
    // Only an explicit 'extension-agreed' signal moves to agreed
    const agreed = applyHireSignal(hire, 'extension-agreed', '');
    expect(agreed.status).toBe('extension-agreed');

    // Without that signal, it stays at extension-requested
    const unchanged = applyHireSignal(hire, 'extension-requested', 'Still waiting.');
    expect(unchanged.status).toBe('extension-requested');
  });
});
