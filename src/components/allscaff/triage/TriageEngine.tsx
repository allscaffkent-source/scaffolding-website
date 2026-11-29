/**
 * TriageEngine — Conditional Triage & Assessment Engine
 * Six-node homeowner assessment + Trade and Commercial tracks.
 *
 * Routing:
 *   Node 1 (Buyer Type) → if trade → TrackB
 *                       → if commercial → TrackC
 *                       → if homeowner → Node 2 → 3 → 4 → 5 → 6
 */

import { useState } from 'react';
import type { TriageState, TriageNode } from './types';
import { INITIAL_TRIAGE_STATE } from './types';
import TriageProgress from './TriageProgress';
import Node1BuyerType from './Node1BuyerType';
import Node2WorkScope from './Node2WorkScope';
import Node3PropertyGeometry from './Node3PropertyGeometry';
import Node4AccessTriage from './Node4AccessTriage';
import Node5LocationHire from './Node5LocationHire';
import Node6Result from './Node6Result';
import TrackBTrade from './TrackBTrade';
import TrackCCommercial from './TrackCCommercial';

interface Props {
  /** Compact mode for homepage embed — hides outer padding */
  compact?: boolean;
}

export default function TriageEngine({ compact = false }: Props) {
  const [state, setState] = useState<TriageState>(INITIAL_TRIAGE_STATE);
  const [node, setNode] = useState<TriageNode>(1);
  const [track, setTrack] = useState<'homeowner' | 'trade' | 'commercial' | null>(null);

  function update<K extends keyof TriageState>(key: K, value: TriageState[K]) {
    setState((s) => ({ ...s, [key]: value }));
  }

  function reset() {
    setState(INITIAL_TRIAGE_STATE);
    setNode(1);
    setTrack(null);
  }

  // Node 1 → route to track or continue homeowner flow
  function handleNode1Continue() {
    if (state.buyerType === 'trade') {
      setTrack('trade');
    } else if (state.buyerType === 'commercial') {
      setTrack('commercial');
    } else {
      setNode(2);
    }
  }

  const wrapperClass = compact
    ? 'bg-card border border-border rounded-xl p-5 sm:p-6'
    : 'bg-card border border-border rounded-xl p-5 sm:p-8';

  // Trade / Commercial tracks bypass the six-node flow
  if (track === 'trade') {
    return (
      <div className={wrapperClass}>
        <TrackBTrade onReset={reset} />
      </div>
    );
  }
  if (track === 'commercial') {
    return (
      <div className={wrapperClass}>
        <TrackCCommercial onReset={reset} />
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      <TriageProgress currentNode={node} />

      {node === 1 && (
        <Node1BuyerType
          value={state.buyerType}
          onChange={(v) => update('buyerType', v)}
          onContinue={handleNode1Continue}
        />
      )}

      {node === 2 && (
        <Node2WorkScope
          value={state.workScope}
          onChange={(v) => update('workScope', v)}
          onBack={() => setNode(1)}
          onContinue={() => setNode(3)}
        />
      )}

      {node === 3 && (
        <Node3PropertyGeometry
          propertyType={state.propertyType}
          storeys={state.storeys}
          elevations={state.elevations}
          onChangePropertyType={(v) => update('propertyType', v)}
          onChangeStoreys={(v) => update('storeys', v)}
          onChangeElevations={(v) => update('elevations', v)}
          onBack={() => setNode(2)}
          onContinue={() => setNode(4)}
        />
      )}

      {node === 4 && (
        <Node4AccessTriage
          flags={state.accessFlags}
          onChange={(flags) => update('accessFlags', flags)}
          onBack={() => setNode(3)}
          onContinue={() => setNode(5)}
        />
      )}

      {node === 5 && (
        <Node5LocationHire
          postcode={state.postcode}
          hireDuration={state.hireDuration}
          onChangePostcode={(v) => update('postcode', v)}
          onChangeHireDuration={(v) => update('hireDuration', v)}
          onBack={() => setNode(4)}
          onContinue={() => setNode(6)}
        />
      )}

      {node === 6 && (
        <Node6Result
          state={state}
          onBack={() => setNode(5)}
          onReset={reset}
        />
      )}
    </div>
  );
}
