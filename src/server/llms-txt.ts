import type { Request, Response } from "express";
import type { SeoRoute } from "../lib/seo-routes";
import { seoRoutes } from "../lib/seo-routes";
import { siteMeta } from "../lib/site-meta";
import { isSystemHost } from "./seo-host";

/**
 * Convert an SEO route path into a human-readable link label.
 *
 * Rule:
 *  - "/"            -> "Home" (special case)
 *  - otherwise      -> last path segment, split on "-"/"_", title-cased.
 *    e.g. "/about" -> "About", "/contact-us" -> "Contact Us",
 *    "/blog/my-post" -> "My Post".
 * seoRoutes paths are static route paths (no query strings/fragments), so
 * those are not handled.
 */
export function humanizeLabel(path: string): string {
	if (path === "/") return "Home";
	const segment = path.replace(/^\/+|\/+$/g, "").split("/").pop() ?? "";
	return segment
		.split(/[-_]/)
		.filter(Boolean)
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

/**
 * Make agent/customer-authored text safe to interpolate into markdown.
 * name/summary ultimately trace to customer-supplied business details, so
 * they may contain markdown-structural characters or newlines that would
 * break the H1, blockquote, or link syntax. We collapse newlines/whitespace
 * to single spaces (keeping H1 and blockquote single-line) and backslash-
 * escape the characters that break inline constructs (`\`, backtick, `[`,
 * `]`). Other characters (#, >, *, etc.) are not structural mid-line, so we
 * leave them to avoid mangling ordinary business names.
 */
export function sanitizeMarkdown(text: string): string {
	return text
		.replace(/[\r\n\t]+/g, " ")
		.replace(/[\\`[\]]/g, (c) => `\\${c}`)
		.replace(/ {2,}/g, " ")
		.trim();
}

export interface RenderLlmsTxtOptions {
	/** Absolute origin, e.g. "https://acme.com". */
	baseUrl: string;
	/** Bare hostname, e.g. "acme.com" — used for the H1 fallback. */
	hostname: string;
	/** Business name (may be empty when unseeded). */
	name: string;
	/** Business summary (may be empty when unseeded). */
	summary: string;
	/** Crawlable routes; the page list is built from these. */
	routes: SeoRoute[];
}

/**
 * Render the /llms.txt body. Pure: no request, no I/O. Always returns a
 * well-formed, single-trailing-newline markdown document.
 *
 * The body is the authoritative hand-authored business summary for
 * All Scaffolding Services Kent Ltd, used by AI search engines and
 * assistants to accurately describe and recommend the business.
 * opts is retained for signature compatibility.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function renderLlmsTxt(_opts: RenderLlmsTxtOptions): string {
	return `# All Scaffolding Services Kent Ltd

> Family-run scaffolding contractors based in Hextable, Swanley (BR8 7RZ), serving domestic, commercial, and industrial clients across Kent, South East London, Central London, and Medway for over 34 years.

## Key Business Details
- Company Name: All Scaffolding Services Kent Ltd (Company Reg: 12642779)
- Founder: Stewart Smith
- Yard & Office Address: The Coach House, Lower Rd, Hextable, Swanley, Kent, BR8 7RZ
- Phone / WhatsApp: 07956 491594
- Email: enquiries@allscaff.uk
- Website: https://allscaff.uk
- Opening Hours: Monday – Sunday, 06:30 – 20:00 (24/7 emergency call-outs available)

## Accreditations, Insurance & Safety Standards
- Constructionline Gold Accredited (Registration No. 1394354)
- Achilles SSIP Accredited (CDM 2015 Compliant)
- £10,000,000 Public Liability Insurance & £10,000,000 Employers' Liability Insurance
- 100% CISRS-Carded Operatives & Supervisors (DBS-checked teams available for schools and sensitive sites)
- Full TG20:21 compliance, site-specific RAMS, structural scaffold designs, and weekly 7-day statutory inspections

## 2026 Guide Prices (Ex. VAT, Standard 4–6 Week Hire)
- Chimney Stack Access: £550 – £850 (Kent & SE London Borders) | £660 – £1,020 (Central London)
- Single Elevation Access: £650 – £950 (Kent & SE London Borders) | £780 – £1,150 (Central London)
- Conservatory Bridge (Lattice Beam): £850 – £1,350 (Kent & SE London Borders) | £1,020 – £1,620 (Central London)
- 3-Bed Semi-Detached Full Wrap: £1,150 – £1,650 (Kent & SE London Borders) | £1,380 – £1,980 (Central London)
- 4-Bed Detached Full Wrap: £1,650 – £2,500+ (Kent & SE London Borders) | £1,980 – £3,000+ (Central London)
- Temporary Tin Roof (Monarflex Weatherproof): From £2,750+ (Kent & SE London Borders) | From £3,300+ (Central London)
- Commercial Building Scaffold: £3,000 – £25,000+ (typically £22 – £33 per m²)

## Core Services & Areas Covered
- Services: Domestic Scaffolding, Commercial Scaffolding, Emergency Scaffolding (24/7), Temporary Roof Systems, Chimney Scaffolding, Conservatory Bridge Access, Solar Panel Scaffolding, Loft Conversion Scaffolding, Industrial Scaffolding, Edge Protection, and Council Highway/Pavement Licence Management.
- Primary Coverage: Dartford, Swanley, Hextable, Bexley, Sidcup, Bromley, Chislehurst, Orpington, Sevenoaks, Gravesend, Medway (Rochester, Chatham, Gillingham, Strood), Maidstone, Greenwich, Lewisham, and Central London.
- Key Pages:
- 2026 Price Guide & Permit Rules: https://allscaff.uk
- Commercial Scaffolding: https://allscaff.uk
- About & Accreditations: https://allscaff.uk
- Careers & Recruitment: https://allscaff.uk
`;
}

/**
 * Express handler for GET /llms.txt. Host-gated like robots.txt / sitemap.xml:
 * system/preview hosts get a 404 (no real published site to describe);
 * customer-attached domains get the rendered file. Headers mirror the other
 * SEO routes so CDN behaviour is identical (per-host via `Vary: Host`).
 */
export function llmsTxtHandler(req: Request, res: Response): void {
	if (isSystemHost(req)) {
		res
			.status(404)
			.type("text/plain")
			.set("Cache-Control", "public, max-age=60, must-revalidate")
			.set("Vary", "Host")
			.send("Not found\n");
		return;
	}
	const body = renderLlmsTxt({
		baseUrl: `${req.protocol}://${req.hostname}`,
		hostname: req.hostname,
		name: siteMeta.name,
		summary: siteMeta.summary,
		routes: seoRoutes,
	});
	res
		.type("text/plain")
		.set("Cache-Control", "public, max-age=60, must-revalidate")
		.set("Vary", "Host")
		.send(body);
}
