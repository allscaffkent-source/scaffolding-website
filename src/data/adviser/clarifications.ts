/**
 * Universal Adviser — Clarification Rules
 *
 * When an intent is ambiguous, the adviser asks ONE question.
 * Each rule maps to an Intent with requiresClarification: true.
 *
 * POPULATION STATUS: scaffold only — add rules as intents are populated.
 */

import type { ClarificationRule } from './types';

export const clarifications: ClarificationRule[] = [

  {
    intentId: 'roofing-or-temp-roof',
    question: 'Are you looking for scaffolding to access the roof for work, or do you need a temporary weatherproof cover over the roof?',
    options: [
      {
        label: 'Access for roof work',
        services: [
          { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
          { label: 'Roof Repair Scaffolding', url: '/roof-repair-scaffolding' },
        ],
      },
      {
        label: 'Temporary weatherproof cover',
        services: [
          { label: 'Temporary Roof Systems', url: '/temporary-roof-systems' },
          { label: 'Emergency Scaffolding', url: '/emergency-scaffolding' },
        ],
      },
    ],
  },

];
