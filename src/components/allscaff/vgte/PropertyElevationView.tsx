/**
 * PropertyElevationView
 *
 * Shows the property and lets the user select which elevation to measure.
 *
 * PREFERRED BEHAVIOUR:
 *   The user simply taps the side of the building they want to work on.
 *   If the system can reliably determine the elevation from the tap, it
 *   proceeds automatically.
 *
 * FALLBACK BEHAVIOUR:
 *   If elevation identification is uncertain (tap near centre), the system
 *   shows only: Which side? Front | Rear | Left | Right
 *   The technical reason for the fallback is never exposed.
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

import { useState, useRef } from 'react';
import type { VGTEElevation } from '../../../data/adviser/vgte-types';
import { detectElevationFromTap } from '../../../data/adviser/vgte-measurement';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface PropertyElevationViewProps {
  /** The address being measured */
  address: string;
  /** The property image URL (may be null if no image is available) */
  imageUrl: string | null;
  /** Called when the user selects an elevation */
  onElevationSelected: (elevation: VGTEElevation, imageUrl: string | null) => void;
  /** Called when the user goes back */
  onBack: () => void;
}

// ─── ELEVATION LABELS ─────────────────────────────────────────────────────────

const ELEVATION_LABELS: Record<Exclude<VGTEElevation, 'UNKNOWN' | 'OTHER'>, string> = {
  FRONT: 'Front',
  REAR: 'Rear',
  LEFT: 'Left',
  RIGHT: 'Right',
};

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export default function PropertyElevationView({
  address,
  imageUrl,
  onElevationSelected,
  onBack,
}: PropertyElevationViewProps) {
  const [showFallback, setShowFallback] = useState(!imageUrl);
  const imgRef = useRef<HTMLImageElement>(null);

  function handleImageTap(e: React.MouseEvent<HTMLImageElement> | React.TouchEvent<HTMLImageElement>) {
    const img = imgRef.current;
    if (!img) return;

    const rect = img.getBoundingClientRect();
    let clientX: number;
    let clientY: number;

    if ('touches' in e) {
      if (e.changedTouches.length === 0) return;
      clientX = e.changedTouches[0].clientX;
      clientY = e.changedTouches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const tapX = (clientX - rect.left) / rect.width;
    const tapY = (clientY - rect.top) / rect.height;

    const result = detectElevationFromTap(tapX, tapY, img.naturalWidth, img.naturalHeight);

    if (result.elevation === 'UNKNOWN' || !result.confident) {
      // Cannot determine elevation — show fallback buttons
      setShowFallback(true);
    } else {
      onElevationSelected(result.elevation, imageUrl);
    }
  }

  function handleFallbackSelect(elevation: VGTEElevation) {
    onElevationSelected(elevation, imageUrl);
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
        <button
          onClick={onBack}
          className="text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors mb-1"
        >
          ← Back
        </button>
        <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">{address}</p>
      </div>

      {/* Image or placeholder */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-4">
        {imageUrl && !showFallback ? (
          <>
            <p className="text-sm text-[hsl(var(--muted-foreground))] text-center">
              Tap the side you want to measure
            </p>
            <div className="relative w-full max-w-md rounded-lg overflow-hidden border border-[hsl(var(--border))] cursor-pointer">
              <img
                ref={imgRef}
                src={imageUrl}
                alt={`Property at ${address}`}
                className="w-full h-auto select-none"
                draggable={false}
                onClick={handleImageTap}
                onTouchEnd={handleImageTap}
              />
              {/* Tap hint overlay */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 border-2 border-transparent hover:border-[hsl(var(--primary))] transition-colors rounded-lg" />
              </div>
            </div>
            <button
              onClick={() => setShowFallback(true)}
              className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
            >
              Choose side manually
            </button>
          </>
        ) : (
          <>
            {/* Fallback: explicit selection buttons */}
            <p className="text-base font-medium text-[hsl(var(--foreground))] text-center">
              Which side?
            </p>
            <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
              {(Object.entries(ELEVATION_LABELS) as [VGTEElevation, string][]).map(
                ([elevation, label]) => (
                  <button
                    key={elevation}
                    onClick={() => handleFallbackSelect(elevation)}
                    className="py-4 text-base font-semibold rounded-xl border-2 border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))] transition-all active:scale-95"
                  >
                    {label}
                  </button>
                )
              )}
            </div>
            {imageUrl && (
              <button
                onClick={() => setShowFallback(false)}
                className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors mt-2"
              >
                Show property image
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
