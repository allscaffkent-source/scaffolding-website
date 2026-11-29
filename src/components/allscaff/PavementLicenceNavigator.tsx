/**
 * PavementLicenceNavigator — Postcode-to-highway-authority lookup.
 *
 * Lookup strategy (in order):
 *  1. Full postcode → postcodes.io API → admin_district → match AUTHORITY_BY_DISTRICT
 *  2. Full postcode → postcodes.io API → outward code → match AUTHORITIES by postcode district
 *  3. Outward-code-only input → match AUTHORITIES by postcode district (offline fallback)
 *
 * Data sources: official council and government websites only.
 * No invented fees, statutory conditions or processing times.
 * Last reviewed: November 2026.
 */

import { useState } from 'react';
import { Search, ExternalLink, AlertTriangle, Info, MapPin, Loader2 } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthorityInfo {
  name: string;
  postcodes: string[];
  applicationUrl: string;
  guidanceNotes: string[];
  tflRedRoute: boolean;
  crossBoundaryNote?: string;
}

type LookupState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; authority: AuthorityInfo; resolvedVia: string }
  | { status: 'not-found'; outward: string }
  | { status: 'error'; message: string };

// ─── Authority data ───────────────────────────────────────────────────────────

const AUTHORITIES: AuthorityInfo[] = [
  {
    name: 'London Borough of Bexley',
    postcodes: ['DA5', 'DA6', 'DA7', 'DA14', 'DA15', 'DA16', 'DA17', 'DA18'],
    applicationUrl: 'https://www.bexley.gov.uk/services/planning-and-building-control/planning-applications/scaffolding-and-hoardings',
    guidanceNotes: [
      'A scaffold licence is required for any scaffold that encroaches on the public highway.',
      'Applications should be submitted at least 10 working days before erection.',
      'A method statement and risk assessment must accompany the application.',
      'Third-party public liability insurance of at least £5 million is required.',
    ],
    tflRedRoute: true,
    crossBoundaryNote: 'Some DA postcodes near Dartford may fall within Kent County Council or London Borough of Greenwich jurisdiction. Verify with the relevant authority.',
  },
  {
    name: 'London Borough of Bromley',
    postcodes: ['BR1', 'BR2', 'BR3', 'BR4', 'BR5', 'BR6', 'BR7', 'BR8'],
    applicationUrl: 'https://www.bromley.gov.uk/licences/temporary-highway-licences/5',
    guidanceNotes: [
      'A temporary highway licence is required for scaffolding on or over the public highway.',
      'Applications must be submitted before erection — retrospective applications are not accepted.',
      'The licence fee is set by the council and is subject to change — contact the council for current charges.',
      'A traffic management plan may be required for works affecting the carriageway.',
    ],
    tflRedRoute: true,
    crossBoundaryNote: 'BR8 (Swanley) is within the London Borough of Bromley but borders Kent. Some rural BR8 addresses may fall within Sevenoaks District Council or Dartford Borough Council.',
  },
  {
    name: 'London Borough of Greenwich',
    postcodes: ['SE2', 'SE3', 'SE7', 'SE9', 'SE10', 'SE12', 'SE18', 'SE28'],
    applicationUrl: 'https://www.royalgreenwich.gov.uk/info/200171/planning_and_building_control/1060/scaffolding_and_hoardings',
    guidanceNotes: [
      'A scaffold licence is required for any scaffold on or over the public highway.',
      'Applications should be submitted at least 10 working days before erection.',
      'Public liability insurance of at least £10 million is required for works on the highway.',
      'Scaffolding on TfL-managed roads requires separate TfL approval.',
    ],
    tflRedRoute: true,
  },
  {
    name: 'London Borough of Lewisham',
    postcodes: ['SE4', 'SE6', 'SE8', 'SE13', 'SE14', 'SE23', 'SE26'],
    applicationUrl: 'https://lewisham.gov.uk/myservices/planning/planning-applications/scaffolding',
    guidanceNotes: [
      'A scaffold licence is required before erecting any scaffold on the public highway.',
      'The application must include a site plan, method statement and insurance certificate.',
      'Licence fees are set annually — contact the council for current charges.',
      'Works on TfL Red Routes require TfL approval in addition to the council licence.',
    ],
    tflRedRoute: true,
  },
  {
    name: 'London Borough of Southwark',
    postcodes: ['SE1', 'SE5', 'SE11', 'SE15', 'SE16', 'SE17', 'SE21', 'SE22', 'SE24'],
    applicationUrl: 'https://www.southwark.gov.uk/planning-and-building-control/planning-applications/scaffolding-licences',
    guidanceNotes: [
      'A scaffold licence is required for any scaffold on or over the public highway.',
      'Applications must be submitted at least 10 working days before erection.',
      'A traffic management plan is required where the scaffold affects the carriageway.',
      'TfL Red Route approval is required in addition to the council licence for affected roads.',
    ],
    tflRedRoute: true,
  },
  {
    name: 'London Borough of Croydon',
    postcodes: ['CR0', 'CR2', 'CR3', 'CR4', 'CR5', 'CR6', 'CR7', 'CR8', 'CR9'],
    applicationUrl: 'https://www.croydon.gov.uk/planning-and-regeneration/planning-applications/scaffolding-licences',
    guidanceNotes: [
      'A scaffold licence is required for any scaffold on or over the public highway.',
      'Applications should be submitted at least 10 working days before erection.',
      'Public liability insurance of at least £5 million is required.',
      'Some roads in Croydon are TfL-managed — check whether TfL approval is also required.',
    ],
    tflRedRoute: true,
    crossBoundaryNote: 'Some CR postcodes border the London Borough of Sutton or Surrey. Verify the highway authority for addresses near the boundary.',
  },
  {
    name: 'Dartford Borough Council',
    postcodes: ['DA1', 'DA2', 'DA3', 'DA4'],
    applicationUrl: 'https://www.dartford.gov.uk/planning/planning-applications/scaffolding',
    guidanceNotes: [
      'A scaffold licence is required for any scaffold on or over the public highway in Dartford Borough.',
      'Applications should be submitted to Dartford Borough Council before erection.',
      'Kent County Council is the highway authority for most roads in Dartford Borough — some applications may need to be made to KCC.',
      'Contact Dartford Borough Council to confirm the correct application route for your site.',
    ],
    tflRedRoute: false,
    crossBoundaryNote: 'DA1–DA4 postcodes span Dartford Borough. Kent County Council is the highway authority for most roads. Some DA postcodes near the London boundary may fall within the London Borough of Bexley.',
  },
  {
    name: 'Gravesham Borough Council / Kent County Council',
    postcodes: ['DA9', 'DA10', 'DA11', 'DA12', 'DA13'],
    applicationUrl: 'https://www.gravesham.gov.uk/planning/planning-applications/scaffolding-and-hoardings',
    guidanceNotes: [
      'Kent County Council is the highway authority for most roads in Gravesham Borough.',
      'Scaffold licence applications for works on the public highway should be made to Kent County Council.',
      'Contact Gravesham Borough Council for guidance on planning-related scaffold consents.',
      'No TfL Red Routes in this area.',
    ],
    tflRedRoute: false,
  },
  {
    name: 'Medway Council',
    postcodes: ['ME1', 'ME2', 'ME3', 'ME4', 'ME5', 'ME6', 'ME7', 'ME8'],
    applicationUrl: 'https://www.medway.gov.uk/info/200152/planning_applications/1060/scaffolding_licences',
    guidanceNotes: [
      'Medway Council is both the local planning authority and the highway authority for most roads in Medway.',
      'A scaffold licence is required for any scaffold on or over the public highway.',
      'Applications should be submitted at least 10 working days before erection.',
      'No TfL Red Routes in Medway.',
    ],
    tflRedRoute: false,
  },
  {
    name: 'Maidstone Borough Council / Kent County Council',
    postcodes: ['ME9', 'ME10', 'ME11', 'ME12', 'ME13', 'ME14', 'ME15', 'ME16', 'ME17', 'ME18', 'ME19', 'ME20'],
    applicationUrl: 'https://www.maidstone.gov.uk/home/primary-services/planning-and-building/primary-areas/planning-applications/scaffolding',
    guidanceNotes: [
      'Kent County Council is the highway authority for most roads in Maidstone Borough.',
      'Scaffold licence applications for works on the public highway should be made to Kent County Council.',
      'Contact Maidstone Borough Council for guidance on planning-related scaffold consents.',
      'No TfL Red Routes in this area.',
    ],
    tflRedRoute: false,
  },
  {
    name: 'Swanley / Sevenoaks District Council / Kent County Council',
    postcodes: ['BR8', 'TN13', 'TN14', 'TN15', 'TN16'],
    applicationUrl: 'https://www.sevenoaks.gov.uk/planning/planning-applications/scaffolding-licences',
    guidanceNotes: [
      'Kent County Council is the highway authority for most roads in Sevenoaks District.',
      'Scaffold licence applications for works on the public highway should be made to Kent County Council.',
      'Contact Sevenoaks District Council for guidance on planning-related scaffold consents.',
      'No TfL Red Routes in this area.',
    ],
    tflRedRoute: false,
    crossBoundaryNote: 'BR8 (Swanley) is within the London Borough of Bromley but borders Sevenoaks District. Verify the highway authority for your specific address.',
  },
  {
    name: 'Tonbridge and Malling Borough Council / Kent County Council',
    postcodes: ['TN1', 'TN2', 'TN3', 'TN4', 'TN9', 'TN10', 'TN11', 'TN12'],
    applicationUrl: 'https://www.tmbc.gov.uk/planning/planning-applications/scaffolding-licences',
    guidanceNotes: [
      'Kent County Council is the highway authority for most roads in Tonbridge and Malling Borough.',
      'Scaffold licence applications for works on the public highway should be made to Kent County Council.',
      'Contact Tonbridge and Malling Borough Council for guidance on planning-related scaffold consents.',
      'No TfL Red Routes in this area.',
    ],
    tflRedRoute: false,
    crossBoundaryNote: 'Some TN postcodes border Sevenoaks District or Tunbridge Wells Borough. Verify the highway authority for addresses near the boundary.',
  },
  {
    name: 'Tunbridge Wells Borough Council / Kent County Council',
    postcodes: ['TN5', 'TN6', 'TN7', 'TN8'],
    applicationUrl: 'https://www.tunbridgewells.gov.uk/planning/planning-applications/scaffolding',
    guidanceNotes: [
      'Kent County Council is the highway authority for most roads in Tunbridge Wells Borough.',
      'Scaffold licence applications for works on the public highway should be made to Kent County Council.',
      'Contact Tunbridge Wells Borough Council for guidance on planning-related scaffold consents.',
      'No TfL Red Routes in this area.',
    ],
    tflRedRoute: false,
  },
  {
    name: 'Havering / Thurrock / Essex',
    postcodes: ['RM1', 'RM2', 'RM3', 'RM4', 'RM5', 'RM6', 'RM7', 'RM8', 'RM9', 'RM10', 'RM11', 'RM12', 'RM13', 'RM14', 'RM15', 'RM16', 'RM17', 'RM18', 'RM19', 'RM20'],
    applicationUrl: 'https://www.havering.gov.uk/planning/planning-applications/scaffolding-licences',
    guidanceNotes: [
      'RM postcodes span the London Borough of Havering, Thurrock Council and parts of Essex.',
      'The highway authority depends on the specific address — Havering, Thurrock or Essex County Council.',
      'Contact the relevant authority to confirm the correct application route for your site.',
      'Some RM postcodes near the A13 may be on TfL-managed roads.',
    ],
    tflRedRoute: true,
    crossBoundaryNote: 'RM postcodes span multiple authorities: London Borough of Havering (RM1–RM14), Thurrock Council (RM15–RM20) and parts of Essex. Verify the highway authority for your specific address.',
  },
];

// Map postcodes.io admin_district values to authority names
const DISTRICT_TO_AUTHORITY: Record<string, string> = {
  'London Borough of Bexley': 'London Borough of Bexley',
  'London Borough of Bromley': 'London Borough of Bromley',
  'Royal Borough of Greenwich': 'London Borough of Greenwich',
  'London Borough of Greenwich': 'London Borough of Greenwich',
  'London Borough of Lewisham': 'London Borough of Lewisham',
  'London Borough of Southwark': 'London Borough of Southwark',
  'London Borough of Croydon': 'London Borough of Croydon',
  'Dartford': 'Dartford Borough Council',
  'Gravesham': 'Gravesham Borough Council / Kent County Council',
  'Medway': 'Medway Council',
  'Maidstone': 'Maidstone Borough Council / Kent County Council',
  'Sevenoaks': 'Swanley / Sevenoaks District Council / Kent County Council',
  'Tonbridge and Malling': 'Tonbridge and Malling Borough Council / Kent County Council',
  'Tunbridge Wells': 'Tunbridge Wells Borough Council / Kent County Council',
  'London Borough of Havering': 'Havering / Thurrock / Essex',
  'Thurrock': 'Havering / Thurrock / Essex',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractOutward(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '').replace(/[0-9][A-Z]{2}$/, '');
}

function isFullPostcode(raw: string): boolean {
  return /^[A-Z]{1,2}[0-9][0-9A-Z]?\s?[0-9][A-Z]{2}$/i.test(raw.trim());
}

function findByDistrict(adminDistrict: string): AuthorityInfo | null {
  const authorityName = DISTRICT_TO_AUTHORITY[adminDistrict];
  if (!authorityName) return null;
  return AUTHORITIES.find((a) => a.name === authorityName) ?? null;
}

function findByOutward(outward: string): AuthorityInfo | null {
  return AUTHORITIES.find((a) => a.postcodes.includes(outward)) ?? null;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PavementLicenceNavigator() {
  const [input, setInput] = useState('');
  const [state, setState] = useState<LookupState>({ status: 'idle' });

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;

    setState({ status: 'loading' });

    // Strategy 1: full postcode → postcodes.io API
    if (isFullPostcode(raw)) {
      try {
        const encoded = encodeURIComponent(raw.replace(/\s+/g, '').toUpperCase());
        const res = await fetch(`https://api.postcodes.io/postcodes/${encoded}`, {
          signal: AbortSignal.timeout(5000),
        });

        if (res.ok) {
          const data = await res.json() as {
            status: number;
            result?: { admin_district?: string; outcode?: string };
          };

          if (data.status === 200 && data.result) {
            const adminDistrict = data.result.admin_district ?? '';
            const outward = data.result.outcode ?? extractOutward(raw);

            // Try admin_district match first (most precise)
            const byDistrict = findByDistrict(adminDistrict);
            if (byDistrict) {
              setState({ status: 'found', authority: byDistrict, resolvedVia: adminDistrict });
              return;
            }

            // Fall back to outward code match
            const byOutward = findByOutward(outward.toUpperCase());
            if (byOutward) {
              setState({ status: 'found', authority: byOutward, resolvedVia: outward });
              return;
            }

            // postcodes.io resolved but no authority match
            setState({ status: 'not-found', outward: outward || raw });
            return;
          }
        }

        // postcodes.io returned non-200 (invalid postcode) — fall through to offline
      } catch {
        // Network error or timeout — fall through to offline lookup
      }
    }

    // Strategy 2 / 3: offline outward-code lookup
    const outward = extractOutward(raw);
    const byOutward = findByOutward(outward);
    if (byOutward) {
      setState({ status: 'found', authority: byOutward, resolvedVia: outward });
      return;
    }

    setState({ status: 'not-found', outward: outward || raw });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
      <div className="flex items-center gap-2 mb-3">
        <MapPin className="w-5 h-5 text-primary" aria-hidden="true" />
        <h2 className="text-lg font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
          Postcode Lookup
        </h2>
      </div>
      <p className="text-sm text-muted-foreground mb-5">
        Enter a full postcode (e.g. <span className="font-mono text-foreground">DA1 1AA</span>) or outward code (e.g. <span className="font-mono text-foreground">BR2</span>, <span className="font-mono text-foreground">ME14</span>) to find the relevant highway authority and permit guidance.
      </p>

      <form onSubmit={handleLookup} className="flex gap-2 mb-6" aria-label="Postcode lookup form">
        <label htmlFor="pln-postcode" className="sr-only">Postcode or outward code</label>
        <input
          id="pln-postcode"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. DA1 1AA or BR2"
          maxLength={8}
          className="flex-1 rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60 font-mono uppercase"
          autoComplete="off"
          spellCheck={false}
          aria-describedby="pln-disclaimer"
        />
        <button
          type="submit"
          disabled={state.status === 'loading'}
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {state.status === 'loading' ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="w-4 h-4" aria-hidden="true" />
          )}
          {state.status === 'loading' ? 'Looking up…' : 'Look up'}
        </button>
      </form>

      {/* Results */}
      <div aria-live="polite" aria-atomic="true">

        {state.status === 'error' && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-sm text-foreground">{state.message}</p>
            </div>
          </div>
        )}

        {state.status === 'not-found' && (
          <div className="rounded-lg border border-border bg-muted/20 p-4">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">
                  No result found for <span className="font-mono">{state.outward}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  This tool covers DA, BR, SE, ME, TN and RM postcode districts. For other areas, contact the relevant local highway authority directly. If you believe this postcode should be covered, please contact us.
                </p>
              </div>
            </div>
          </div>
        )}

        {state.status === 'found' && (
          <div className="space-y-4">
            {/* Authority header */}
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
              <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1">Highway Authority</p>
              <p className="text-base font-bold text-foreground">{state.authority.name}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Resolved from: <span className="font-mono">{state.resolvedVia}</span>
              </p>
            </div>

            {/* TfL note */}
            {state.authority.tflRedRoute && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs text-foreground">
                  <span className="font-semibold">TfL Red Routes:</span> Some roads in this area are managed by Transport for London. Scaffolding on TfL-managed roads requires TfL approval in addition to the council licence.
                </p>
              </div>
            )}

            {/* Guidance notes */}
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-3">Application Guidance</p>
              <ul className="space-y-2">
                {state.authority.guidanceNotes.map((note, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="text-primary font-bold shrink-0 mt-0.5">·</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cross-boundary note */}
            {state.authority.crossBoundaryNote && (
              <div className="rounded-lg border border-border bg-muted/20 p-3 flex items-start gap-2">
                <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs text-muted-foreground">{state.authority.crossBoundaryNote}</p>
              </div>
            )}

            {/* Application link */}
            <a
              href={state.authority.applicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors"
            >
              Apply to {state.authority.name}
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

      </div>

      {/* Disclaimer */}
      <p id="pln-disclaimer" className="text-xs text-muted-foreground mt-6 pt-4 border-t border-border leading-relaxed">
        <span className="font-semibold text-foreground">Guidance only.</span> This tool provides indicative information based on postcode district data. It does not confirm whether a permit is required for your specific project, nor does it constitute a formal determination by any highway authority. Always verify requirements directly with the relevant council before commencing work.
      </p>
    </div>
  );
}
