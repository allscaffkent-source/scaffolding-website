import type { TriageNode } from './types';

interface Props {
  currentNode: TriageNode;
  totalNodes?: number;
}

const NODE_LABELS: Record<TriageNode, string> = {
  1: 'Customer Type',
  2: 'Work Scope',
  3: 'Property',
  4: 'Access',
  5: 'Location',
  6: 'Assessment',
};

export default function TriageProgress({ currentNode, totalNodes = 6 }: Props) {
  return (
    <div className="w-full mb-8" role="progressbar" aria-valuenow={currentNode} aria-valuemin={1} aria-valuemax={totalNodes} aria-label={`Assessment step ${currentNode} of ${totalNodes}: ${NODE_LABELS[currentNode]}`}>
      {/* Step dots */}
      <div className="flex items-center justify-between gap-1 mb-3">
        {Array.from({ length: totalNodes }, (_, i) => {
          const node = (i + 1) as TriageNode;
          const done = node < currentNode;
          const active = node === currentNode;
          return (
            <div key={node} className="flex-1 flex flex-col items-center gap-1.5">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  done
                    ? 'bg-primary text-primary-foreground'
                    : active
                    ? 'bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2 ring-offset-background'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {done ? (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  node
                )}
              </div>
              <span className={`text-[10px] font-medium hidden sm:block text-center leading-tight ${active ? 'text-primary' : done ? 'text-muted-foreground' : 'text-muted-foreground/50'}`}>
                {NODE_LABELS[node]}
              </span>
            </div>
          );
        })}
      </div>
      {/* Progress bar */}
      <div className="h-1 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-500"
          style={{ width: `${((currentNode - 1) / (totalNodes - 1)) * 100}%` }}
        />
      </div>
      {/* Mobile label */}
      <p className="sm:hidden text-xs text-muted-foreground mt-2 text-center">
        Step {currentNode} of {totalNodes} — {NODE_LABELS[currentNode]}
      </p>
    </div>
  );
}
