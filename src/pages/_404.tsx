import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';

/**
 * 404 Not Found page component
 *
 * Displays a user-friendly error page when a route is not found.
 * The layout (header/footer) is handled by RootLayout in App.tsx.
 */
export default function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title>Page Not Found | All Scaffolding Services Kent Ltd</title>
        <meta name="description" content="The page you are looking for does not exist. Return to the homepage or call us on 07956 491594." />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://allscaff.uk/404" />
      </Helmet>
      <main className="flex items-center justify-center py-32 px-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="space-y-4">
          <p
            className="text-8xl font-extrabold text-primary"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            404
          </p>
          <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
            Page Not Found
          </h1>
          <p className="text-muted-foreground text-base">
            Sorry, the page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="flex justify-center gap-4 flex-wrap">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-7 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
          >
            Go to Homepage
          </Link>
          <button
            className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-7 py-3 rounded text-sm hover:border-primary hover:text-primary transition-colors"
            onClick={() => window.history.back()}
          >
            Go Back
          </button>
        </div>

        <div className="pt-4 border-t border-border">
          <p className="text-muted-foreground text-sm">
            Need scaffolding? Call us on{' '}
            <a href="tel:07956491594" className="text-primary font-semibold hover:underline">
              07956 491594
            </a>
          </p>
        </div>
        </div>
      </main>
    </>
  );
}
