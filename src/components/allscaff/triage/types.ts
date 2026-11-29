/**
 * Conditional Triage & Assessment Engine — shared types
 * All six nodes share this state shape.
 */

export type BuyerType = 'homeowner' | 'trade' | 'commercial' | null;

export type WorkScope =
  | 'roof-repairs'
  | 'chimney-stack'
  | 'loft-conversion'
  | 'rear-extension-rendering'
  | 'exterior-painting'
  | 'solar-panel'
  | 'temporary-roof'
  | 'commercial-industrial'
  | 'emergency'
  | 'other'
  | null;

export type PropertyType =
  | 'terraced'
  | 'semi-detached'
  | 'detached'
  | 'bungalow'
  | 'commercial-industrial'
  | null;

export type Storeys = '1' | '2' | '3' | '4+' | null;

export type Elevations = '1' | '2' | '3' | 'full-4-side' | null;

export type HireDuration = 'standard-6-weeks' | '8-12-weeks' | 'longer-tbc' | null;

export interface AccessFlags {
  isChimneyRidgeSaddle: boolean;
  isConservatoryBridge: boolean;
  isNoSideAlley: boolean;
  isHighwayInvolvement: boolean;
  isTfLRedRoute: boolean;
}

export interface TriageState {
  // Node 1
  buyerType: BuyerType;
  // Node 2
  workScope: WorkScope;
  // Node 3
  propertyType: PropertyType;
  storeys: Storeys;
  elevations: Elevations;
  // Node 4
  accessFlags: AccessFlags;
  // Node 5
  postcode: string;
  hireDuration: HireDuration;
}

export const INITIAL_TRIAGE_STATE: TriageState = {
  buyerType: null,
  workScope: null,
  propertyType: null,
  storeys: null,
  elevations: null,
  accessFlags: {
    isChimneyRidgeSaddle: false,
    isConservatoryBridge: false,
    isNoSideAlley: false,
    isHighwayInvolvement: false,
    isTfLRedRoute: false,
  },
  postcode: '',
  hireDuration: null,
};

export type TriageNode = 1 | 2 | 3 | 4 | 5 | 6;

/** Enquiry form data collected at Node 6 */
export interface EnquiryFormData {
  name: string;
  phone: string;
  email: string;
  message: string;
}

export const INITIAL_ENQUIRY_FORM: EnquiryFormData = {
  name: '',
  phone: '',
  email: '',
  message: '',
};

/** Trade track form data */
export interface TradeFormData {
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  sitePostcode: string;
  scaffoldService: string;
  targetDate: string;
  elevations: string;
  hireDuration: string;
  accessDetails: string;
  adaptationRequired: string;
}

export const INITIAL_TRADE_FORM: TradeFormData = {
  companyName: '',
  contactName: '',
  phone: '',
  email: '',
  sitePostcode: '',
  scaffoldService: '',
  targetDate: '',
  elevations: '',
  hireDuration: '',
  accessDetails: '',
  adaptationRequired: '',
};

/** Commercial / tender track form data */
export interface CommercialFormData {
  companyName: string;
  contactName: string;
  jobTitle: string;
  phone: string;
  email: string;
  projectName: string;
  sitePostcode: string;
  principalContractor: string;
  tenderDeadline: string;
  projectRequirements: string;
  hasDrawings: boolean;
}

export const INITIAL_COMMERCIAL_FORM: CommercialFormData = {
  companyName: '',
  contactName: '',
  jobTitle: '',
  phone: '',
  email: '',
  projectName: '',
  sitePostcode: '',
  principalContractor: '',
  tenderDeadline: '',
  projectRequirements: '',
  hasDrawings: false,
};

/** Generate a unique project reference */
export function generateProjectRef(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ASC-${year}-${suffix}`;
}

/** Validate UK outward postcode */
export function isValidOutwardPostcode(value: string): boolean {
  const cleaned = value.trim().toUpperCase().replace(/\s+/g, '');
  // Outward postcode: 2–4 chars, letter(s) + digit(s) + optional letter
  return /^[A-Z]{1,2}\d[A-Z\d]?$/.test(cleaned);
}

/** Check if postcode area is in the supported service area */
export function isInServiceArea(value: string): boolean {
  const cleaned = value.trim().toUpperCase().replace(/\s+/g, '');
  const supported = ['DA', 'BR', 'SE', 'ME', 'TN', 'RM', 'E', 'SW', 'CR'];
  return supported.some((area) => cleaned.startsWith(area));
}

/** Human-readable label for work scope */
export const WORK_SCOPE_LABELS: Record<NonNullable<WorkScope>, string> = {
  'roof-repairs': 'Roof Repairs',
  'chimney-stack': 'Chimney Stack Access',
  'loft-conversion': 'Loft Conversion',
  'rear-extension-rendering': 'Rear Extension / Rendering',
  'exterior-painting': 'Exterior Painting',
  'solar-panel': 'Solar Panel Installation',
  'temporary-roof': 'Temporary Roof (Tin Hat)',
  'commercial-industrial': 'Commercial / Industrial Works',
  'emergency': 'Emergency Make-Safe',
  'other': 'Other',
};

export const PROPERTY_TYPE_LABELS: Record<NonNullable<PropertyType>, string> = {
  'terraced': 'Terraced',
  'semi-detached': 'Semi-Detached',
  'detached': 'Detached',
  'bungalow': 'Bungalow',
  'commercial-industrial': 'Commercial / Industrial',
};

export const STOREY_LABELS: Record<NonNullable<Storeys>, string> = {
  '1': '1 Storey',
  '2': '2 Storeys',
  '3': '3 Storeys',
  '4+': '4+ Storeys',
};

export const ELEVATION_LABELS: Record<NonNullable<Elevations>, string> = {
  '1': '1 Elevation',
  '2': '2 Elevations',
  '3': '3 Elevations',
  'full-4-side': 'Full 4-Side Wrap',
};

export const HIRE_DURATION_LABELS: Record<NonNullable<HireDuration>, string> = {
  'standard-6-weeks': 'Standard 6 Weeks',
  '8-12-weeks': '8–12 Weeks',
  'longer-tbc': 'Longer / To Be Confirmed',
};
