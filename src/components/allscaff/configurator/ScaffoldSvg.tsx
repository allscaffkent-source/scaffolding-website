/**
 * ScaffoldSvg — lightweight SVG technical illustrations for the Scaffold Configurator.
 *
 * IMPORTANT: These are conceptual schematic illustrations only.
 * They are NOT approved engineering designs, structural calculations or
 * site-specific RAMS. All scaffold designs must be prepared by a competent
 * person for the specific project.
 */

import type { ConfigType } from './types';

// ─── Shared SVG primitives ────────────────────────────────────────────────────

const TUBE = 'stroke-current stroke-[3] fill-none stroke-linecap-round';
const BOARD = 'fill-current opacity-80';
const COUPLER = 'fill-current';
const BRACE = 'stroke-current stroke-[2] fill-none stroke-dasharray-4';
const TIE = 'stroke-current stroke-[2] fill-none opacity-60';
const LABEL_TEXT = 'text-[9px] fill-current font-medium';

// ─── Independent Tied Scaffold ────────────────────────────────────────────────
function IndependentTiedSvg({ layers }: { layers: Set<string> }) {
  const showStructural = layers.has('structural');
  const showSafety = layers.has('safety');
  const showCompliance = layers.has('compliance');

  return (
    <svg viewBox="0 0 320 240" className="w-full h-full" aria-label="Independent tied scaffold schematic" role="img">
      {/* Building wall */}
      <rect x="240" y="20" width="60" height="200" className="fill-muted/40 stroke-border stroke-[1.5]" />
      <text x="270" y="125" textAnchor="middle" className="text-[8px] fill-muted-foreground">Wall</text>

      {/* Standards (vertical tubes) */}
      {showStructural && (
        <g className="text-primary">
          {[60, 100, 140, 180].map((x) => (
            <line key={x} x1={x} y1="30" x2={x} y2="210" className={TUBE} />
          ))}
        </g>
      )}

      {/* Ledgers (horizontal tubes) */}
      {showStructural && (
        <g className="text-primary/80">
          {[60, 100, 140, 170, 200].map((y) => (
            <line key={y} x1="55" y1={y} x2="185" y2={y} className={TUBE} />
          ))}
        </g>
      )}

      {/* Transoms */}
      {showStructural && (
        <g className="text-primary/60">
          {[60, 100, 140, 170, 200].map((y) =>
            [60, 100, 140, 180].map((x) => (
              <line key={`${x}-${y}`} x1={x} y1={y} x2={x + 30} y2={y} className="stroke-current stroke-[1.5] fill-none opacity-50" />
            ))
          )}
        </g>
      )}

      {/* Scaffold boards */}
      {showStructural && (
        <g className="text-primary/30">
          {[60, 100, 140, 170].map((y) => (
            <rect key={y} x="58" y={y + 2} width="126" height="6" className={BOARD} />
          ))}
        </g>
      )}

      {/* Diagonal bracing */}
      {showStructural && (
        <g className="text-primary/50">
          <line x1="60" y1="30" x2="100" y2="100" className={BRACE} />
          <line x1="100" y1="30" x2="60" y2="100" className={BRACE} />
          <line x1="140" y1="100" x2="180" y2="170" className={BRACE} />
          <line x1="180" y1="100" x2="140" y2="170" className={BRACE} />
        </g>
      )}

      {/* Wall ties */}
      {showStructural && (
        <g className="text-foreground/40">
          {[60, 100, 140, 170].map((y) => (
            <line key={y} x1="180" y1={y + 4} x2="240" y2={y + 4} className={TIE} />
          ))}
        </g>
      )}

      {/* Couplers */}
      {showStructural && (
        <g className="text-primary">
          {[60, 100, 140, 170, 200].map((y) =>
            [60, 100, 140, 180].map((x) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="3" className={COUPLER} />
            ))
          )}
        </g>
      )}

      {/* Safety: guard rails and toe boards */}
      {showSafety && (
        <g className="text-[hsl(var(--success))]">
          {/* Top guard rail */}
          <line x1="55" y1="45" x2="185" y2="45" className="stroke-current stroke-[2.5] fill-none" />
          {/* Mid guard rail */}
          <line x1="55" y1="52" x2="185" y2="52" className="stroke-current stroke-[1.5] fill-none" />
          {/* Toe boards */}
          {[60, 100, 140, 170].map((y) => (
            <rect key={y} x="58" y={y + 8} width="126" height="4" className="fill-current opacity-60" />
          ))}
          <text x="30" y="49" className={LABEL_TEXT}>Guard rail</text>
          <text x="30" y="175" className={LABEL_TEXT}>Toe board</text>
        </g>
      )}

      {/* Compliance labels */}
      {showCompliance && (
        <g className="text-[hsl(var(--info))]">
          <text x="8" y="35" className={LABEL_TEXT}>TG20:21</text>
          <text x="8" y="45" className={LABEL_TEXT}>compliant</text>
          <text x="8" y="120" className={LABEL_TEXT}>Wall ties</text>
          <text x="8" y="130" className={LABEL_TEXT}>@ 2m max</text>
          <text x="8" y="200" className={LABEL_TEXT}>Base plates</text>
          <text x="8" y="210" className={LABEL_TEXT}>required</text>
          {/* Base plates */}
          {[60, 100, 140, 180].map((x) => (
            <rect key={x} x={x - 6} y="208" width="12" height="4" className="fill-current opacity-70" />
          ))}
        </g>
      )}
    </svg>
  );
}

// ─── Chimney Ridge Saddle ─────────────────────────────────────────────────────
function ChimneyRidgeSaddleSvg({ layers }: { layers: Set<string> }) {
  const showStructural = layers.has('structural');
  const showSafety = layers.has('safety');
  const showCompliance = layers.has('compliance');

  return (
    <svg viewBox="0 0 320 240" className="w-full h-full" aria-label="Chimney ridge saddle scaffold schematic" role="img">
      {/* Roof outline */}
      <polygon points="160,20 280,120 40,120" className="fill-muted/30 stroke-border stroke-[1.5]" />
      {/* Ridge */}
      <line x1="160" y1="20" x2="160" y2="120" className="stroke-border stroke-[1] fill-none stroke-dasharray-2" />

      {/* Chimney stack */}
      <rect x="140" y="30" width="40" height="70" className="fill-muted/50 stroke-border stroke-[1.5]" />
      <rect x="136" y="26" width="48" height="8" className="fill-muted/60 stroke-border stroke-[1]" />
      <text x="160" y="70" textAnchor="middle" className="text-[8px] fill-muted-foreground">Chimney</text>

      {/* Saddle tubes spanning ridge */}
      {showStructural && (
        <g className="text-primary">
          {/* Saddle spanning tubes */}
          <line x1="100" y1="60" x2="220" y2="60" className={TUBE} />
          <line x1="100" y1="75" x2="220" y2="75" className={TUBE} />
          {/* Vertical standards up chimney */}
          <line x1="130" y1="30" x2="130" y2="110" className={TUBE} />
          <line x1="190" y1="30" x2="190" y2="110" className={TUBE} />
          {/* Ledgers around chimney */}
          <line x1="130" y1="50" x2="190" y2="50" className={TUBE} />
          <line x1="130" y1="80" x2="190" y2="80" className={TUBE} />
          <line x1="130" y1="100" x2="190" y2="100" className={TUBE} />
          {/* Boards */}
          <rect x="128" y="52" width="64" height="6" className={BOARD} />
          <rect x="128" y="82" width="64" height="6" className={BOARD} />
          {/* Couplers */}
          {[50, 80, 100].map((y) =>
            [130, 190].map((x) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="3" className={COUPLER} />
            ))
          )}
        </g>
      )}

      {/* Safety */}
      {showSafety && (
        <g className="text-[hsl(var(--success))]">
          <line x1="126" y1="38" x2="194" y2="38" className="stroke-current stroke-[2.5] fill-none" />
          <line x1="126" y1="44" x2="194" y2="44" className="stroke-current stroke-[1.5] fill-none" />
          <text x="200" y="42" className={LABEL_TEXT}>Guard rail</text>
          <rect x="128" y="104" width="64" height="4" className="fill-current opacity-60" />
          <text x="200" y="108" className={LABEL_TEXT}>Toe board</text>
        </g>
      )}

      {/* Compliance */}
      {showCompliance && (
        <g className="text-[hsl(var(--info))]">
          <text x="8" y="60" className={LABEL_TEXT}>Ridge saddle</text>
          <text x="8" y="70" className={LABEL_TEXT}>spans ridge</text>
          <text x="8" y="80" className={LABEL_TEXT}>both sides</text>
          <text x="8" y="160" className={LABEL_TEXT}>Site-specific</text>
          <text x="8" y="170" className={LABEL_TEXT}>design required</text>
          <text x="8" y="180" className={LABEL_TEXT}>for 3+ storeys</text>
        </g>
      )}

      {/* Ground / eaves */}
      <line x1="40" y1="120" x2="280" y2="120" className="stroke-border stroke-[1.5] fill-none" />
      <text x="160" y="135" textAnchor="middle" className="text-[8px] fill-muted-foreground">Eaves level</text>
    </svg>
  );
}

// ─── Conservatory Lattice Bridge ──────────────────────────────────────────────
function ConservatoryLatticeBridgeSvg({ layers }: { layers: Set<string> }) {
  const showStructural = layers.has('structural');
  const showSafety = layers.has('safety');
  const showCompliance = layers.has('compliance');

  return (
    <svg viewBox="0 0 320 240" className="w-full h-full" aria-label="Conservatory lattice bridge scaffold schematic" role="img">
      {/* House wall */}
      <rect x="220" y="20" width="80" height="180" className="fill-muted/40 stroke-border stroke-[1.5]" />
      {/* Conservatory */}
      <rect x="100" y="140" width="120" height="60" className="fill-[hsl(var(--info))]/10 stroke-[hsl(var(--info))]/40 stroke-[1.5]" />
      <polygon points="100,140 160,110 220,140" className="fill-[hsl(var(--info))]/10 stroke-[hsl(var(--info))]/40 stroke-[1.5]" />
      <text x="160" y="168" textAnchor="middle" className="text-[8px] fill-muted-foreground">Conservatory</text>
      <text x="160" y="178" textAnchor="middle" className="text-[8px] fill-muted-foreground">(fragile roof)</text>

      {/* Lattice bridge structure */}
      {showStructural && (
        <g className="text-primary">
          {/* Outer standards — clear of conservatory */}
          <line x1="60" y1="30" x2="60" y2="210" className={TUBE} />
          <line x1="90" y1="30" x2="90" y2="210" className={TUBE} />
          {/* Bridge ledgers spanning over conservatory */}
          <line x1="55" y1="80" x2="225" y2="80" className={TUBE} />
          <line x1="55" y1="100" x2="225" y2="100" className={TUBE} />
          <line x1="55" y1="120" x2="225" y2="120" className={TUBE} />
          {/* Lattice diagonals */}
          <line x1="90" y1="80" x2="130" y2="100" className={BRACE} />
          <line x1="130" y1="80" x2="90" y2="100" className={BRACE} />
          <line x1="130" y1="100" x2="170" y2="120" className={BRACE} />
          <line x1="170" y1="100" x2="130" y2="120" className={BRACE} />
          <line x1="170" y1="80" x2="210" y2="100" className={BRACE} />
          <line x1="210" y1="80" x2="170" y2="100" className={BRACE} />
          {/* Boards */}
          <rect x="58" y="82" width="166" height="6" className={BOARD} />
          <rect x="58" y="102" width="166" height="6" className={BOARD} />
          {/* Couplers */}
          {[80, 100, 120].map((y) =>
            [60, 90].map((x) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="3" className={COUPLER} />
            ))
          )}
        </g>
      )}

      {/* Safety */}
      {showSafety && (
        <g className="text-[hsl(var(--success))]">
          <line x1="55" y1="68" x2="225" y2="68" className="stroke-current stroke-[2.5] fill-none" />
          <line x1="55" y1="74" x2="225" y2="74" className="stroke-current stroke-[1.5] fill-none" />
          <text x="8" y="72" className={LABEL_TEXT}>Guard rail</text>
          <rect x="58" y="124" width="166" height="4" className="fill-current opacity-60" />
          <text x="8" y="128" className={LABEL_TEXT}>Toe board</text>
        </g>
      )}

      {/* Compliance */}
      {showCompliance && (
        <g className="text-[hsl(var(--info))]">
          <text x="8" y="150" className={LABEL_TEXT}>No load on</text>
          <text x="8" y="160" className={LABEL_TEXT}>conservatory</text>
          <text x="8" y="170" className={LABEL_TEXT}>roof</text>
          <text x="8" y="190" className={LABEL_TEXT}>Site assessment</text>
          <text x="8" y="200" className={LABEL_TEXT}>required</text>
        </g>
      )}
    </svg>
  );
}

// ─── Temporary Roof (Tin Hat) ─────────────────────────────────────────────────
function TemporaryRoofSvg({ layers }: { layers: Set<string> }) {
  const showStructural = layers.has('structural');
  const showSafety = layers.has('safety');
  const showCompliance = layers.has('compliance');

  return (
    <svg viewBox="0 0 320 240" className="w-full h-full" aria-label="Temporary roof scaffold schematic" role="img">
      {/* Building walls */}
      <rect x="60" y="100" width="200" height="120" className="fill-muted/30 stroke-border stroke-[1.5]" />
      <text x="160" y="165" textAnchor="middle" className="text-[8px] fill-muted-foreground">Building</text>

      {/* Temporary roof structure */}
      {showStructural && (
        <g className="text-primary">
          {/* Outer standards */}
          {[40, 80, 200, 240].map((x) => (
            <line key={x} x1={x} y1="30" x2={x} y2="220" className={TUBE} />
          ))}
          {/* Roof beam ledgers */}
          <line x1="35" y1="40" x2="245" y2="40" className={TUBE} />
          <line x1="35" y1="60" x2="245" y2="60" className={TUBE} />
          {/* Roof sheeting (aluminium) */}
          <rect x="38" y="30" width="244" height="14" className="fill-primary/20 stroke-primary/60 stroke-[1]" />
          <text x="160" y="40" textAnchor="middle" className="text-[7px] fill-primary/80">Aluminium roof sheeting</text>
          {/* Purlins */}
          {[80, 120, 160, 200].map((x) => (
            <line key={x} x1={x} y1="30" x2={x} y2="60" className="stroke-current stroke-[1.5] fill-none opacity-50" />
          ))}
          {/* Working platform */}
          <line x1="35" y1="90" x2="245" y2="90" className={TUBE} />
          <rect x="38" y="92" width="244" height="6" className={BOARD} />
          {/* Couplers */}
          {[40, 60, 90].map((y) =>
            [40, 80, 200, 240].map((x) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="3" className={COUPLER} />
            ))
          )}
        </g>
      )}

      {/* Safety */}
      {showSafety && (
        <g className="text-[hsl(var(--success))]">
          <line x1="35" y1="78" x2="245" y2="78" className="stroke-current stroke-[2.5] fill-none" />
          <line x1="35" y1="84" x2="245" y2="84" className="stroke-current stroke-[1.5] fill-none" />
          <text x="250" y="82" className={LABEL_TEXT}>Guard rail</text>
          <rect x="38" y="96" width="244" height="4" className="fill-current opacity-60" />
          <text x="250" y="100" className={LABEL_TEXT}>Toe board</text>
        </g>
      )}

      {/* Compliance */}
      {showCompliance && (
        <g className="text-[hsl(var(--info))]">
          <text x="8" y="20" className={LABEL_TEXT}>Bespoke structural</text>
          <text x="8" y="30" className={LABEL_TEXT}>assessment required</text>
          <text x="8" y="200" className={LABEL_TEXT}>Wind loading</text>
          <text x="8" y="210" className={LABEL_TEXT}>calculation required</text>
        </g>
      )}
    </svg>
  );
}

// ─── Pedestrian Pavement Gantry ───────────────────────────────────────────────
function PavementGantrySvg({ layers }: { layers: Set<string> }) {
  const showStructural = layers.has('structural');
  const showSafety = layers.has('safety');
  const showCompliance = layers.has('compliance');

  return (
    <svg viewBox="0 0 320 240" className="w-full h-full" aria-label="Pedestrian pavement gantry schematic" role="img">
      {/* Building */}
      <rect x="220" y="20" width="80" height="200" className="fill-muted/40 stroke-border stroke-[1.5]" />
      {/* Pavement */}
      <rect x="0" y="190" width="220" height="30" className="fill-muted/20 stroke-border stroke-[1]" />
      <text x="110" y="208" textAnchor="middle" className="text-[8px] fill-muted-foreground">Public pavement</text>
      {/* Road */}
      <rect x="0" y="220" width="320" height="20" className="fill-muted/10" />
      <text x="110" y="232" textAnchor="middle" className="text-[8px] fill-muted-foreground">Highway</text>

      {/* Gantry structure */}
      {showStructural && (
        <g className="text-primary">
          {/* Vertical standards */}
          {[40, 80, 120, 160, 200].map((x) => (
            <line key={x} x1={x} y1="40" x2={x} y2="190" className={TUBE} />
          ))}
          {/* Overhead ledgers */}
          <line x1="35" y1="50" x2="225" y2="50" className={TUBE} />
          <line x1="35" y1="65" x2="225" y2="65" className={TUBE} />
          {/* Overhead deck */}
          <rect x="38" y="52" width="186" height="11" className={BOARD} />
          {/* Gantry side panels */}
          <line x1="35" y1="100" x2="225" y2="100" className={TUBE} />
          <line x1="35" y1="140" x2="225" y2="140" className={TUBE} />
          {/* Couplers */}
          {[50, 65, 100, 140, 190].map((y) =>
            [40, 80, 120, 160, 200].map((x) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" className={COUPLER} />
            ))
          )}
        </g>
      )}

      {/* Safety */}
      {showSafety && (
        <g className="text-[hsl(var(--success))]">
          {/* Pedestrian walkway indicator */}
          <rect x="38" y="66" width="186" height="124" className="fill-current opacity-5 stroke-current stroke-[1] stroke-dasharray-4" />
          <text x="120" y="130" textAnchor="middle" className="text-[8px] fill-current opacity-60">Pedestrian</text>
          <text x="120" y="140" textAnchor="middle" className="text-[8px] fill-current opacity-60">walkway</text>
          {/* Hoarding panels */}
          <rect x="36" y="100" width="6" height="90" className="fill-current opacity-40" />
          <rect x="222" y="100" width="6" height="90" className="fill-current opacity-40" />
          <text x="8" y="145" className={LABEL_TEXT}>Hoarding</text>
          <text x="8" y="155" className={LABEL_TEXT}>panels</text>
        </g>
      )}

      {/* Compliance */}
      {showCompliance && (
        <g className="text-[hsl(var(--warning))]">
          <text x="8" y="20" className={LABEL_TEXT}>Highway licence</text>
          <text x="8" y="30" className={LABEL_TEXT}>required</text>
          <text x="8" y="40" className={LABEL_TEXT}>2m min clearance</text>
          <text x="8" y="200" className={LABEL_TEXT}>TfL Red Route:</text>
          <text x="8" y="210" className={LABEL_TEXT}>TfL approval req.</text>
          {/* Clearance arrow */}
          <line x1="38" y1="180" x2="38" y2="190" className="stroke-current stroke-[1.5] fill-none" />
          <text x="42" y="186" className={LABEL_TEXT}>2m+</text>
        </g>
      )}
    </svg>
  );
}

// ─── Dispatcher ──────────────────────────────────────────────────────────────
export default function ScaffoldSvg({ type, layers }: { type: ConfigType; layers: Set<string> }) {
  switch (type) {
    case 'independent-tied': return <IndependentTiedSvg layers={layers} />;
    case 'chimney-ridge-saddle': return <ChimneyRidgeSaddleSvg layers={layers} />;
    case 'conservatory-lattice-bridge': return <ConservatoryLatticeBridgeSvg layers={layers} />;
    case 'temporary-roof': return <TemporaryRoofSvg layers={layers} />;
    case 'pavement-gantry': return <PavementGantrySvg layers={layers} />;
  }
}
