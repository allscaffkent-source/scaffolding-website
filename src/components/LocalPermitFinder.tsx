import { useState, useCallback, useRef } from 'react';
import { Link } from 'react-router';
import { Search, MapPin, ChevronRight, Phone, ArrowRight, Building2, AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import {
  SERVICES,
  searchLocationPermitData,
  type LocationPermitEntry,
  type ServiceEntry,
} from '@/data/locationPermitData';

type Stage = 'input' | 'results';

interface FinderState {
  locationQuery: string;
  selectedLocation: LocationPermitEntry | null;
  selectedService: ServiceEntry | null;
  stage: Stage;
  locationSuggestions: LocationPermitEntry[];
  showSuggestions: boolean;
}

export default function LocalPermitFinder() {
  const [state, setState] = useState<FinderState>({
    locationQuery: '',
    selectedLocation: null,
    selectedService: null,
    stage: 'input',
    locationSuggestions: [],
    showSuggestions: false,
  });

  const inputRef = useRef<HTMLInputElement>(null);

  const handleLocationChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const suggestions = val.trim().length >= 2 ? searchLocationPermitData(val) : [];
    setState(prev => ({
      ...prev,
      locationQuery: val,
      locationSuggestions: suggestions,
      showSuggestions: suggestions.length > 0,
      selectedLocation: null,
    }));
  }, []);

  const handleSelectLocation = useCallback((entry: LocationPermitEntry) => {
    setState(prev => ({
      ...prev,
      locationQuery: entry.name,
      selectedLocation: entry,
      locationSuggestions: [],
      showSuggestions: false,
    }));
  }, []);

  const handleSelectService = useCallback((service: ServiceEntry) => {
    setState(prev => ({
      ...prev,
      selectedService: prev.selectedService?.id === service.id ? null : service,
    }));
  }, []);

  const handleFind = useCallback(() => {
    if (!state.selectedLocation || !state.selectedService) return;
    setState(prev => ({ ...prev, stage: 'results' }));
  }, [state.selectedLocation, state.selectedService]);

  const handleReset = useCallback(() => {
    setState({
      locationQuery: '',
      selectedLocation: null,
      selectedService: null,
      stage: 'input',
      locationSuggestions: [],
      showSuggestions: false,
    });
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const canFind = state.selectedLocation !== null && state.selectedService !== null;

  // Build pre-fill message for the contact form
  const prefillMessage = state.selectedLocation && state.selectedService
    ? `I am looking for ${state.selectedService.label} in ${state.selectedLocation.name}. Please could you arrange a free site survey?`
    : '';

  const contactHref = `#contact${prefillMessage ? `?message=${encodeURIComponent(prefillMessage)}` : ''}`;

  return (
    <section
      className="py-16 bg-card border-b border-border"
      aria-labelledby="permit-finder-heading"
      id="permit-finder"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
          <h2
            id="permit-finder-heading"
            className="text-2xl md:text-3xl font-extrabold text-foreground mb-3"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Find Your Local Scaffolding Service
          </h2>
          <p className="text-muted-foreground text-base leading-relaxed mb-1">
            Enter your postcode or town, select the scaffolding service you need, and find your local All Scaffolding Services Kent Ltd service area and relevant council information.
          </p>
          <p className="text-primary text-xs font-bold uppercase tracking-[0.2em]">
            Local Scaffolding &amp; Council Permit Finder
          </p>
        </div>

        {state.stage === 'input' && (
          <div className="bg-background border border-border rounded-lg p-6 md:p-8">
            {/* Stage 1 — Location */}
            <div className="mb-8">
              <label
                htmlFor="finder-location"
                className="block text-sm font-bold text-foreground mb-2"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                1. Enter your location
              </label>
              <p className="text-muted-foreground text-xs mb-3">
                Enter a postcode (e.g. DA1, BR8, ME14) or town name (e.g. Dartford, Bromley, Maidstone)
              </p>
              <div className="relative">
                <div className="relative flex items-center">
                  <Search className="absolute left-4 w-4 h-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
                  <input
                    ref={inputRef}
                    id="finder-location"
                    type="text"
                    autoComplete="off"
                    value={state.locationQuery}
                    onChange={handleLocationChange}
                    onBlur={() => setTimeout(() => setState(prev => ({ ...prev, showSuggestions: false })), 150)}
                    onFocus={() => state.locationSuggestions.length > 0 && setState(prev => ({ ...prev, showSuggestions: true }))}
                    placeholder="e.g. Dartford, DA1, Bromley, SE18"
                    className="w-full bg-card border border-border rounded pl-11 pr-4 py-3 text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
                    aria-autocomplete="list"
                    aria-controls="finder-suggestions"
                    aria-expanded={state.showSuggestions}
                  />
                </div>

                {/* Suggestions dropdown */}
                {state.showSuggestions && state.locationSuggestions.length > 0 && (
                  <ul
                    id="finder-suggestions"
                    role="listbox"
                    aria-label="Matching locations"
                    className="absolute z-10 mt-1 w-full bg-card border border-border rounded overflow-hidden divide-y divide-border shadow-lg"
                  >
                    {state.locationSuggestions.map(entry => (
                      <li key={entry.name} role="option" aria-selected={state.selectedLocation?.name === entry.name}>
                        <button
                          type="button"
                          className="w-full flex items-center justify-between gap-4 px-4 py-3 hover:bg-muted transition-colors text-left group"
                          onMouseDown={() => handleSelectLocation(entry)}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                            <div className="min-w-0">
                              <span className="text-foreground font-semibold text-sm group-hover:text-primary transition-colors">
                                {entry.name}
                              </span>
                              <span className="text-muted-foreground text-xs ml-2">{entry.region}</span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Selected location confirmation */}
                {state.selectedLocation && (
                  <div className="mt-2 flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <span className="text-foreground font-medium">{state.selectedLocation.name}</span>
                    <span className="text-muted-foreground">— {state.selectedLocation.region}</span>
                  </div>
                )}

                {/* No match message */}
                {state.locationQuery.trim().length >= 2 && state.locationSuggestions.length === 0 && !state.selectedLocation && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    No exact match found. We may still cover your area —{' '}
                    <a href="tel:07956491594" className="text-primary hover:underline font-medium">call 07956 491594</a>{' '}
                    to check.
                  </p>
                )}
              </div>
            </div>

            {/* Stage 2 — Service */}
            <div className="mb-8">
              <p
                className="block text-sm font-bold text-foreground mb-2"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                2. Select the scaffolding service you need
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SERVICES.map(service => {
                  const isSelected = state.selectedService?.id === service.id;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => handleSelectService(service)}
                      className={`flex items-center gap-3 px-4 py-3 rounded border text-left text-sm transition-colors ${
                        isSelected
                          ? 'border-primary bg-primary/10 text-foreground font-semibold'
                          : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground'
                      }`}
                      aria-pressed={isSelected}
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${isSelected ? 'bg-primary' : 'bg-border'}`}
                        aria-hidden="true"
                      />
                      {service.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stage 3 — Find button */}
            <div>
              <button
                type="button"
                onClick={handleFind}
                disabled={!canFind}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-8 py-4 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Find My Scaffolding Service <ArrowRight className="w-4 h-4" />
              </button>
              {!canFind && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {!state.selectedLocation ? 'Enter and select a location above.' : 'Select a service above.'}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Results panel */}
        {state.stage === 'results' && state.selectedLocation && state.selectedService && (
          <div className="space-y-5">
            {/* A. Local service area */}
            <div className="bg-background border border-border rounded-lg p-6">
              <div className="flex items-start gap-3 mb-4">
                <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3
                    className="text-base font-bold text-foreground mb-1"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Your location: {state.selectedLocation.name}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    All Scaffolding Services Kent Ltd provides scaffolding services across Kent and South East London.
                  </p>
                </div>
              </div>
              {state.selectedLocation.pageUrl ? (
                <Link
                  to={state.selectedLocation.pageUrl}
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-2.5 rounded text-xs uppercase tracking-wider hover:bg-primary/90 transition-colors"
                >
                  View our scaffolding services in {state.selectedLocation.name} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <Link
                  to={state.selectedLocation.hubUrl}
                  className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
                >
                  View {state.selectedLocation.region} scaffolding services <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>

            {/* B. Selected service */}
            <div className="bg-background border border-border rounded-lg p-6">
              <div className="flex items-start gap-3 mb-3">
                <Building2 className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3
                    className="text-base font-bold text-foreground mb-1"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {state.selectedService.label} in {state.selectedLocation.name}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-3">{state.selectedService.description}</p>
                  <Link
                    to={state.selectedService.pageUrl}
                    className="inline-flex items-center gap-1.5 text-primary font-semibold text-sm hover:underline"
                  >
                    Full {state.selectedService.label} details <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* C. Local council & highway authority */}
            <div className="bg-background border border-border rounded-lg p-6">
              <h3
                className="text-base font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Your local council and highway authority
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="bg-card border border-border rounded p-4">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-[0.15em] mb-1">Local Council</p>
                  <p className="text-foreground font-semibold text-sm">{state.selectedLocation.localCouncil}</p>
                </div>
                <div className="bg-card border border-border rounded p-4">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-[0.15em] mb-1">Highway Authority</p>
                  <p className="text-foreground font-semibold text-sm">{state.selectedLocation.highwayAuthority}</p>
                </div>
              </div>
              {state.selectedLocation.highwayNote && (
                <div className="flex items-start gap-2 text-sm text-muted-foreground bg-muted/40 rounded p-3">
                  <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{state.selectedLocation.highwayNote}</span>
                </div>
              )}
            </div>

            {/* D. Permit guidance */}
            <div className="bg-background border border-border rounded-lg p-6">
              <h3
                className="text-base font-bold text-foreground mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Local pavement and highway permit guidance
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                If your scaffolding needs to occupy a public pavement or highway, a permit or licence may be required before installation. Requirements vary depending on the location and responsible authority.
              </p>
              {state.selectedLocation.hasTflRedRoutes && (
                <div className="flex items-start gap-2 text-sm text-muted-foreground bg-muted/40 rounded p-3 mb-4">
                  <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="text-foreground">TfL Red Routes:</strong> This area includes TfL-managed red routes (A roads). Scaffolding on or adjacent to a red route requires a separate licence from Transport for London in addition to any borough council licence.
                  </span>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-3">
                {state.selectedLocation.permitPageUrl && (
                  <a
                    href={state.selectedLocation.permitPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
                  >
                    {state.selectedLocation.localCouncil} — scaffolding licence information <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <Link
                  to="/guides/scaffolding-pavement-licence-uk"
                  className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
                >
                  UK scaffolding pavement licence guide <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              {!state.selectedLocation.permitPageUrl && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Your local authority and highway permit requirements need to be confirmed for this location. Contact our team and we will help establish the correct requirements.
                </p>
              )}
            </div>

            {/* E. Next step */}
            <div className="bg-primary rounded-lg p-6">
              <h3
                className="text-base font-bold text-primary-foreground mb-2"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Your next step
              </h3>
              <p className="text-primary-foreground/80 text-sm mb-5">
                Request a free site survey for {state.selectedService.label} in {state.selectedLocation.name}, or call us directly.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={contactHref}
                  className="inline-flex items-center justify-center bg-primary-foreground text-primary font-bold px-6 py-3 rounded text-xs uppercase tracking-wider hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Request a Free Site Survey
                </a>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center justify-center gap-2 border-2 border-primary-foreground text-primary-foreground font-bold px-6 py-3 rounded text-xs uppercase tracking-wider hover:bg-primary-foreground/10 transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call 07956 491594
                </a>
              </div>
            </div>

            {/* Start over */}
            <div className="text-center">
              <button
                type="button"
                onClick={handleReset}
                className="text-muted-foreground text-sm hover:text-primary transition-colors underline"
              >
                Start a new search
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
