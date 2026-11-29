/**
 * /scaffolding-in-dartford — redirect shim
 *
 * The canonical Dartford page is /scaffolding-dartford.
 * This file exists so that if this route is ever accidentally re-registered
 * in routes.tsx, it performs a client-side redirect rather than serving
 * duplicate content with a self-referencing canonical.
 *
 * The primary redirect is handled server-side in entry.ts:
 *   app.get("/scaffolding-in-dartford", ...) → 301 /scaffolding-dartford
 *
 * This component is a belt-and-braces fallback only.
 * Do NOT add this page to routes.tsx — the Express redirect handles it.
 * Do NOT add Helmet, title, meta or H1 — this is a redirect shim, not a page.
 *
 * Kept outside src/pages/ intentionally so the SEO validator does not flag it.
 * The 301 redirect in entry.ts means this component is never served to users.
 */
import { Navigate } from 'react-router';

export default function ScaffoldingInDartfordRedirect() {
  return <Navigate to="/scaffolding-dartford" replace />;
}
