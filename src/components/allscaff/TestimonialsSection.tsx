/**
 * TestimonialsSection — real Google reviews, verbatim.
 * Rating and review count must reflect the live GBP figures.
 * DO NOT paraphrase or rewrite any review text.
 */

const GOOGLE_RATING = 4.8;
const GOOGLE_REVIEW_COUNT = 20;

const reviews = [
  {
    id: 'shaun-wedderburn',
    name: 'Shaun Wedderburn',
    date: 'February 2026',
    text: "I've been using All Scaffolding Services Kent Ltd for several years now and they have been absolutely brilliant throughout. Reliable, professional and always easy to deal with. The standard of their work is consistently high, safety is clearly a priority, and they always deliver when they say they will. A trusted supplier I'm happy to recommend and will continue using without hesitation.",
  },
  {
    id: 'ionut-alexandru-rusu',
    name: 'Ionut Alexandru Rusu',
    date: 'January 2026',
    text: 'I recently worked with the team at All Scaffolding Services and had a great experience. 1. Quality of Work: The scaffolding was installed correctly and met safety standards. 2. Punctuality: They adhered to all deadlines efficiently. 3. Communication: Open communication made the process smooth. 4. Safety: They prioritized safety with proper equipment. 5. Pricing: They offer very competitive prices for their services. I highly recommend All Scaffolding Services for their professionalism and great value.',
  },
  {
    id: 'archie-bye',
    name: 'Archie Bye',
    date: 'December 2025',
    text: "I had a few quotes the first time I used Stewart and his team and admittedly sceptical when I heard he returned very competitive price! I was not disappointed when I arrived. The guys had erected the scaffold on the short notice I gave and the scaffold was spot on... They will always fit you in and go the extra mile by making sure it's up and down whenever asked. Ever since I continue to use Stewart and his team I don't think there is another company out there that can compete with their prices and quality of work!",
  },
  {
    id: 'chairman-destiny',
    name: 'Chairman destiny',
    date: 'November 2025',
    text: 'All Scaff is the best ever company i have used since 20yrs of being a Contractor! They are friendly, great prices and very professional. Always on time and prompt. Scafftags always in date and never uses old materials. I will strongly recommend their services to you!!',
  },
];

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < full;
        const half = !filled && hasHalf && i === full;
        return (
          <svg
            key={i}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="w-4 h-4"
            aria-hidden="true"
          >
            {half ? (
              <>
                <defs>
                  <linearGradient id={`half-${i}`}>
                    <stop offset="50%" stopColor="hsl(var(--primary))" />
                    <stop offset="50%" stopColor="transparent" />
                  </linearGradient>
                </defs>
                <path
                  fill={`url(#half-${i})`}
                  stroke="hsl(var(--primary))"
                  strokeWidth={1.5}
                  d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                />
              </>
            ) : (
              <path
                fill={filled ? 'hsl(var(--primary))' : 'none'}
                stroke="hsl(var(--primary))"
                strokeWidth={1.5}
                d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
              />
            )}
          </svg>
        );
      })}
    </div>
  );
}

/** Google "G" logo — rendered inline as SVG, no external dependency */
function GoogleLogo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className="w-4 h-4 shrink-0"
      aria-hidden="true"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export default function TestimonialsSection() {
  return (
    <section className="py-20 bg-card border-y border-border" aria-labelledby="testimonials-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-3 block">
              Customer Reviews
            </span>
            <h2
              id="testimonials-heading"
              className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Verified Customer Reviews Across Kent & South East London
            </h2>
          </div>

          {/* Google rating badge */}
          <a
            href="https://maps.google.com/maps?cid=13243803471925585921"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-background border border-border rounded-lg px-5 py-3 hover:border-primary transition-colors self-start md:self-auto shrink-0"
            aria-label={`${GOOGLE_RATING} stars from ${GOOGLE_REVIEW_COUNT} Google reviews — view on Google`}
          >
            <GoogleLogo />
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span
                  className="text-xl font-extrabold text-foreground leading-none"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {GOOGLE_RATING}
                </span>
                <StarRating rating={GOOGLE_RATING} />
              </div>
              <span className="text-xs text-muted-foreground mt-0.5">
                {GOOGLE_REVIEW_COUNT} reviews on Google
              </span>
            </div>
          </a>
        </div>

        {/* Review cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="bg-background border border-border rounded-lg p-6 flex flex-col gap-4"
              style={{ borderTop: '3px solid hsl(var(--primary))' }}
            >
              {/* Stars + date */}
              <div className="flex items-center justify-between gap-4">
                <StarRating rating={5} />
                <span className="text-xs text-muted-foreground shrink-0">{review.date}</span>
              </div>

              {/* Review text — verbatim */}
              <blockquote className="text-muted-foreground text-sm leading-relaxed flex-1">
                <p>"{review.text}"</p>
              </blockquote>

              {/* Reviewer + Google attribution */}
              <footer className="flex items-center justify-between gap-4 pt-2 border-t border-border">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0"
                    style={{ background: 'hsl(var(--primary))' }}
                    aria-hidden="true"
                  >
                    {review.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-foreground font-semibold text-sm">{review.name}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <GoogleLogo />
                  <span>Google Review</span>
                </div>
              </footer>
            </article>
          ))}
        </div>

        {/* CTA to Google */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="https://maps.google.com/maps?cid=13243803471925585921"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-6 py-3 rounded text-sm hover:border-primary hover:text-primary transition-colors"
          >
            <GoogleLogo />
            Read all {GOOGLE_REVIEW_COUNT} reviews on Google
          </a>
          <a
            href="https://g.page/r/CYGhkqFGDGvBEBM/review"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
            Leave Us a Google Review
          </a>
        </div>

      </div>
    </section>
  );
}
