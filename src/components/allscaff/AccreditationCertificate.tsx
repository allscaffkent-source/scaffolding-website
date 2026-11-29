/**
 * AccreditationCertificate
 * Compact certificate card — shows accreditation name, optional meta line,
 * a "View Certificate" button (opens the original PDF in a new tab) and a
 * "Download Certificate (PDF)" link. No inline PDF viewer is rendered on the
 * page; the full certificate is always accessible via the View/Download actions.
 *
 * The legacy 'inline' | 'compact' variant prop is accepted but ignored — all
 * instances now render the same card layout so existing call-sites do not need
 * updating.
 */

interface Props {
  /** Path to the PDF file, relative to the public root (e.g. '/data/Silver.pdf') */
  filePath: string;
  /** Human-readable label used for the download filename and aria attributes */
  label: string;
  /** Download filename (without .pdf extension) */
  downloadName: string;
  /** Accreditation name shown as the card heading */
  title: string;
  /** Optional one-line meta text (e.g. registration number / issue date) */
  meta?: string;
  /** Legacy prop — accepted but unused; all cards render identically */
  variant?: 'inline' | 'compact' | 'card';
}

export default function AccreditationCertificate({
  filePath,
  label,
  downloadName,
  title,
  meta,
}: Props) {
  return (
    <div className="rounded-lg border border-border bg-card flex flex-col">
      {/* Card body */}
      <div className="flex items-start gap-4 p-5">
        {/* Document icon */}
        <div className="shrink-0 flex items-center justify-center w-11 h-11 rounded bg-background border border-border">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6 text-primary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
            />
          </svg>
        </div>

        {/* Text */}
        <div className="min-w-0 flex-1">
          <p
            className="text-foreground font-bold text-sm leading-snug"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {title}
          </p>
          {meta && (
            <p className="text-muted-foreground text-xs mt-0.5 leading-relaxed">{meta}</p>
          )}
        </div>
      </div>

      {/* Action bar */}
      <div className="border-t border-border px-5 py-3 flex flex-wrap items-center gap-x-5 gap-y-2 bg-background rounded-b-lg">
        {/* View — opens in new tab */}
        <a
          href={filePath}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View ${label}`}
          className="inline-flex items-center gap-1.5 text-primary text-xs font-semibold hover:underline"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-3.5 h-3.5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          View Certificate
        </a>

        {/* Download */}
        <a
          href={filePath}
          download={`${downloadName}.pdf`}
          aria-label={`Download ${label} as PDF`}
          className="inline-flex items-center gap-1.5 text-muted-foreground text-xs font-semibold hover:text-primary hover:underline transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-3.5 h-3.5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
            />
          </svg>
          Download Certificate (PDF)
        </a>
      </div>
    </div>
  );
}
