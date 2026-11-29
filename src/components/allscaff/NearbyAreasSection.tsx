// Nearby Areas section — used on Tier1 location pages via afterHighways prop
// Renders a compact grid of 3–4 geographically adjacent area links.

interface NearbyArea {
  label: string;
  href: string;
}

interface NearbyAreasSectionProps {
  areas: NearbyArea[];
  currentArea: string; // e.g. "Gravesend" — used in heading
}

export default function NearbyAreasSection({ areas, currentArea }: NearbyAreasSectionProps) {
  if (!areas || areas.length === 0) return null;
  return (
    <section className="py-12 bg-card border-t border-border">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="w-12 h-1 mb-5" style={{ background: 'hsl(var(--primary))' }} />
        <h2
          className="text-xl font-extrabold text-foreground mb-4"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          Scaffolding near {currentArea}
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          We also cover the surrounding areas — follow the links below to see our local coverage.
        </p>
        <ul className="flex flex-wrap gap-3">
          {areas.map((area) => (
            <li key={area.href}>
              <a
                href={area.href}
                className="inline-block bg-background border border-border text-foreground text-sm font-medium px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
              >
                {area.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
