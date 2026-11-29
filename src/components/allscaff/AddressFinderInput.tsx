/**
 * AddressFinderInput — Ask It address autocomplete
 *
 * Inline address finder that appears in the CustomerAdviser chat when Ask It
 * has asked for the property address. The customer types naturally; matching
 * UK addresses appear as suggestions; the customer taps to select; Ask It
 * confirms before the address becomes authoritative.
 *
 * UX flow:
 *   TYPE ADDRESS → SEE MATCHING ADDRESSES → SELECT PROPERTY → CONFIRM → DONE
 *
 * This is NOT a separate form. It replaces the standard chat input when the
 * address finder is active, and returns to normal input after confirmation.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import type { AddressSearchResult } from '../../data/adviser/address-search';
import {
  formatAddressForConfirmation,
  buildAddressConfirmationQuestion,
  buildNoResultsMessage,
  buildSearchErrorMessage,
  isSearchableQuery,
  sanitiseSearchQuery,
  isAmbiguousResult,
  isBarePostcodeQuery,
} from '../../data/adviser/address-search';

// ── Types ─────────────────────────────────────────────────────────────────────

interface AddressFinderInputProps {
  /** Called when the customer confirms a selected address */
  onAddressConfirmed: (result: AddressSearchResult, confirmationQuestion: string) => void;
  /** Called when the customer submits free text (no suggestion selected) */
  onFreeTextSubmit: (text: string) => void;
  /** Called when the finder should be dismissed (customer typed something else) */
  onDismiss: () => void;
  /** Whether the finder is currently processing (parent is busy) */
  disabled?: boolean;
  /** Placeholder text for the input */
  placeholder?: string;
}

// ── Debounce hook ─────────────────────────────────────────────────────────────

function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function AddressFinderInput({
  onAddressConfirmed,
  onFreeTextSubmit,
  onDismiss,
  disabled = false,
  placeholder = 'Start typing the property address…',
}: AddressFinderInputProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AddressSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [noResults, setNoResults] = useState(false);
  const [selected, setSelected] = useState<AddressSearchResult | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const debouncedQuery = useDebounce(query, 320);

  // ── Focus on mount ──────────────────────────────────────────────────────────

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 80);
  }, []);

  // ── Search ──────────────────────────────────────────────────────────────────

  useEffect(() => {
    const q = sanitiseSearchQuery(debouncedQuery);

    if (!isSearchableQuery(q)) {
      setResults([]);
      setNoResults(false);
      setSearchError(false);
      setIsSearching(false);
      return;
    }

    // Bare postcode (e.g. "SE9 6UE") — don't search; show the guidance message
    // immediately so the user knows to add a house number or street name.
    // The server also short-circuits bare postcodes, but doing it here avoids
    // the debounce delay and the unnecessary network round-trip.
    if (isBarePostcodeQuery(q)) {
      setResults([]);
      setNoResults(true);
      setSearchError(false);
      setIsSearching(false);
      return;
    }

    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsSearching(true);
    setSearchError(false);
    setNoResults(false);

    fetch(`/api/adviser/address-search?q=${encodeURIComponent(q)}`, {
      signal: controller.signal,
    })
      .then(r => r.json())
      .then((data: { results?: AddressSearchResult[]; error?: string }) => {
        if (controller.signal.aborted) return;
        const found = data.results ?? [];
        setResults(found);
        setNoResults(found.length === 0);
        setIsSearching(false);
        setActiveIndex(-1);
      })
      .catch(err => {
        if ((err as Error).name === 'AbortError') return;
        setSearchError(true);
        setIsSearching(false);
        setResults([]);
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  // ── Keyboard navigation ─────────────────────────────────────────────────────

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) {
      if (e.key === 'Enter' && query.trim()) {
        e.preventDefault();
        onFreeTextSubmit(query.trim());
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        handleSelectResult(results[activeIndex]);
      } else if (query.trim()) {
        onFreeTextSubmit(query.trim());
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setResults([]);
      setActiveIndex(-1);
      onDismiss();
    }
  }, [results, activeIndex, query, onFreeTextSubmit, onDismiss]);

  // ── Select a result ─────────────────────────────────────────────────────────

  const handleSelectResult = useCallback((result: AddressSearchResult) => {
    setSelected(result);
    setQuery(formatAddressForConfirmation(result));
    setResults([]);
    setActiveIndex(-1);
    // Notify parent — parent will show the confirmation question in the chat
    const confirmationQuestion = buildAddressConfirmationQuestion(result);
    onAddressConfirmed(result, confirmationQuestion);
  }, [onAddressConfirmed]);

  // ── Render ──────────────────────────────────────────────────────────────────

  const showDropdown = results.length > 0 && !selected;
  const isAmbiguous = isAmbiguousResult(results);

  return (
    <div className="relative w-full">
      {/* Input field */}
      <div className="flex items-center gap-2 w-full">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelected(null);
            }}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="words"
            spellCheck={false}
            aria-label="Property address"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={showDropdown ? 'address-suggestions' : undefined}
            aria-activedescendant={activeIndex >= 0 ? `addr-opt-${activeIndex}` : undefined}
            className={[
              'w-full rounded-xl border px-4 py-3 text-sm',
              'bg-background text-foreground',
              'border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20',
              'placeholder:text-muted-foreground',
              'transition-colors duration-150',
              disabled ? 'opacity-50 cursor-not-allowed' : '',
            ].join(' ')}
          />

          {/* Searching spinner */}
          {isSearching && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            </span>
          )}
        </div>

        {/* Send button — only shown when there's text and no dropdown */}
        {query.trim() && !showDropdown && (
          <button
            type="button"
            onClick={() => {
              if (selected) {
                // Already selected — re-confirm
                const confirmationQuestion = buildAddressConfirmationQuestion(selected);
                onAddressConfirmed(selected, confirmationQuestion);
              } else {
                onFreeTextSubmit(query.trim());
              }
            }}
            disabled={disabled}
            aria-label="Send address"
            className={[
              'flex-shrink-0 rounded-xl p-3',
              'bg-primary text-primary-foreground',
              'hover:opacity-90 active:scale-95 transition-all duration-150',
              disabled ? 'opacity-50 cursor-not-allowed' : '',
            ].join(' ')}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>

      {/* Suggestion dropdown */}
      {showDropdown && (
        <ul
          id="address-suggestions"
          ref={listRef}
          role="listbox"
          aria-label="Address suggestions"
          className={[
            'absolute bottom-full left-0 right-0 mb-2 z-50',
            'bg-card border border-border rounded-xl shadow-lg',
            'max-h-64 overflow-y-auto',
            'divide-y divide-border',
          ].join(' ')}
        >
          {isAmbiguous && (
            <li className="px-4 py-2 text-xs text-muted-foreground select-none">
              Select the correct property:
            </li>
          )}
          {results.map((result, i) => (
            <li
              key={result.id}
              id={`addr-opt-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              onMouseDown={e => {
                e.preventDefault(); // prevent input blur
                handleSelectResult(result);
              }}
              onMouseEnter={() => setActiveIndex(i)}
              className={[
                'px-4 py-3 cursor-pointer text-sm transition-colors duration-100',
                i === activeIndex
                  ? 'bg-primary/10 text-foreground'
                  : 'text-foreground hover:bg-muted',
              ].join(' ')}
            >
              <span className="font-medium">
                {result.houseNumber && result.road
                  ? `${result.houseNumber} ${result.road}`
                  : result.road ?? result.displayName}
              </span>
              {(result.locality || result.town || result.postcode) && (
                <span className="text-muted-foreground ml-1">
                  {[result.locality ?? result.town, result.postcode]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              )}
            </li>
          ))}

          {/* "Use what I typed" — always shown at the bottom of the dropdown
              so the customer is never forced to select a lookup result.
              If the suggestions don't match their property, they can use
              exactly what they typed instead.
              Spec (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
                "do not silently substitute another property"
                "allow the customer to confirm the exact address they entered" */}
          {query.trim() && (
            <li
              role="option"
              aria-selected={false}
              onMouseDown={e => {
                e.preventDefault();
                onFreeTextSubmit(query.trim());
              }}
              className="px-4 py-3 cursor-pointer text-sm transition-colors duration-100 text-muted-foreground hover:bg-muted border-t border-border"
            >
              <span className="font-medium text-foreground">Use: </span>
              <span className="italic">{query.trim()}</span>
              <span className="ml-2 text-xs text-muted-foreground">(as typed)</span>
            </li>
          )}
        </ul>
      )}

      {/* No results message */}
      {noResults && !isSearching && query.trim().length >= 3 && (
        <p className="mt-2 text-xs text-muted-foreground px-1">
          {buildNoResultsMessage(query.trim())}
        </p>
      )}

      {/* Search error message */}
      {searchError && (
        <p className="mt-2 text-xs text-muted-foreground px-1">
          {buildSearchErrorMessage()}
        </p>
      )}

      {/* Helper hint */}
      {!showDropdown && !noResults && !searchError && !selected && query.length === 0 && (
        <p className="mt-2 text-xs text-muted-foreground px-1">
          Type a street name, town, or postcode
        </p>
      )}

      {/* "Type a different address" — shown after a selection so the customer
          can go back to the search step without reloading */}
      {selected && (
        <button
          type="button"
          onClick={() => {
            setSelected(null);
            setQuery('');
            setResults([]);
            setNoResults(false);
            setTimeout(() => inputRef.current?.focus(), 50);
          }}
          className="mt-2 text-xs text-primary hover:underline px-1 text-left"
        >
          ← Type a different address
        </button>
      )}
    </div>
  );
}
