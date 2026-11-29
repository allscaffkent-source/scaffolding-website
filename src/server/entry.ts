import express, { type Express, type NextFunction, type Request, type Response } from "express";
import { fileURLToPath } from "node:url";
import { dirname, extname, join } from "node:path";
import { readFileSync } from "node:fs";

// <api-imports>
import adviser__address_search__get from "./api/adviser/address-search/GET";
import adviser__reason__post from "./api/adviser/reason/POST";
import analytics__config__get from "./api/analytics/config/GET";
import contact__auto_reply__post from "./api/contact/auto-reply/POST";
import contact__commercial_enquiry__post from "./api/contact/commercial-enquiry/POST";
import contact__survey__post from "./api/contact/survey/POST";
import contact__trade__post from "./api/contact/trade/POST";
import contact__formName__post from "./api/contact/[formName]/POST";
import health__get from "./api/health/GET";
import seo__diff__get from "./api/seo/diff/GET";
import seo__gsc_test__get from "./api/seo/gsc-test/GET";
import seo__inspect__post from "./api/seo/inspect/POST";
import seo__login__post from "./api/seo/login/POST";
import seo__logout__post from "./api/seo/logout/POST";
import seo__report__get from "./api/seo/report/GET";
import seo__run__post from "./api/seo/run/POST";
import seo__upload__post from "./api/seo/upload/POST";
// </api-imports>
import { seoRoutes } from "../lib/seo-routes";
import {
	loadAdSenseRuntimeConfig,
	resolveAdSenseTextFile,
	type AdSenseRuntimeConfig,
} from "./adsense-manifest";
import { loadIndexNowKey } from "./indexnow-key";
import { isSystemHost } from "./seo-host";
import { llmsTxtHandler } from "./llms-txt";

export interface SsrRenderResult {
	html: string;
	head: string;
	status: number;
	redirect?: string;
}

export function registerAdSenseTextRoutes(app: Express, config: AdSenseRuntimeConfig): void {
	app.get("/ads.txt", (_req, res) => {
		const content = resolveAdSenseTextFile(config, "adsTxt");
		if (content === null) {
			res
				.status(404)
				.type("text/plain")
				.set("Cache-Control", "no-cache")
				.send("Not found\n");
			return;
		}
		res.type("text/plain").set("Cache-Control", "no-cache").send(content);
	});

	app.get("/app-ads.txt", (_req, res) => {
		const content = resolveAdSenseTextFile(config, "appAdsTxt");
		if (content === null) {
			res
				.status(404)
				.type("text/plain")
				.set("Cache-Control", "no-cache")
				.send("Not found\n");
			return;
		}
		res.type("text/plain").set("Cache-Control", "no-cache").send(content);
	});
}

export function renderSsrDocument(
	template: string,
	result: Pick<SsrRenderResult, "head" | "html">,
	adSenseConfig: Pick<AdSenseRuntimeConfig, "scriptHtml">,
): string {
	const head = [result.head, adSenseConfig.scriptHtml].filter(Boolean).join("\n");
	return template
		.replace("<!--app-head-->", () => head)
		.replace("<!--app-html-->", () => result.html);
}

function normalizeCommerceApiBaseUrlEnv() {
	if (process.env.GODADDY_API_BASE_URL) return;
	const hostOnly = process.env.VITE_GODADDY_API_HOST;
	if (!hostOnly) return;
	const normalizedHost = hostOnly.replace(/^https?:\/\//, "").trim();
	if (!normalizedHost) return;
	process.env.GODADDY_API_BASE_URL = `https://${normalizedHost}`;
}

normalizeCommerceApiBaseUrlEnv();

const app = express();

// Honour x-forwarded-* from the platform load balancer so req.protocol/req.hostname
// reflect the public-facing values. "1" trusts exactly one proxy hop (the load
// balancer immediately in front of this process) — safer than `true` which would
// trust any IP, making the app vulnerable to X-Forwarded-For spoofing (proxy-addr CVE).
app.set("trust proxy", 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// <api-registrations>
app.get("/api/adviser/address-search", adviser__address_search__get);
app.post("/api/adviser/reason", adviser__reason__post);
app.get("/api/analytics/config", analytics__config__get);
app.post("/api/contact/auto-reply", contact__auto_reply__post);
app.post("/api/contact/commercial-enquiry", contact__commercial_enquiry__post);
app.post("/api/contact/survey", contact__survey__post);
app.post("/api/contact/trade", contact__trade__post);
app.post("/api/contact/:formName", contact__formName__post);
app.get("/api/health", health__get);
app.get("/api/seo/diff", seo__diff__get);
app.get("/api/seo/gsc-test", seo__gsc_test__get);
app.post("/api/seo/inspect", seo__inspect__post);
app.post("/api/seo/login", seo__login__post);
app.post("/api/seo/logout", seo__logout__post);
app.get("/api/seo/report", seo__report__get);
app.post("/api/seo/run", seo__run__post);
app.post("/api/seo/upload", seo__upload__post);
// </api-registrations>

// www → non-www permanent redirect.
// Ensures https://www.allscaff.uk/* is always redirected to
// https://allscaff.uk/* before any other handler runs, eliminating
// the competing www canonical signal reported in Google Search Console.
app.use((req: Request, res: Response, next: NextFunction) => {
	if (req.hostname === "www.allscaff.uk") {
		const target = `${CANONICAL_ORIGIN}${req.originalUrl}`;
		res.set("Cache-Control", "no-store");
		res.redirect(301, target);
		return;
	}
	next();
});

// Permanent redirect: /scaffolding-bromley → canonical /scaffolding-in-bromley
// Cache-Control: no-store ensures CDN does not cache this redirect response
app.get("/scaffolding-bromley", (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.redirect(301, "/scaffolding-in-bromley");
});

// Permanent redirect: orphaned /scaffolding-chislehurst → canonical /scaffolding-in-chislehurst
app.get("/scaffolding-chislehurst", (_req, res) => {
  res.redirect(301, "/scaffolding-in-chislehurst");
});


// Permanent redirect: /// Unicode-dash alias → canonical /builders-scaffold-kent
app.get("/builders-scaffold-\u2013-kent", (_req, res) => {
  res.redirect(301, "/builders-scaffold-kent");
});

// Permanent redirects: non-canonical slugs → canonical URLs
app.get("/roofing-scaffolding", (_req, res) => {
	res.redirect(301, "/scaffolding-for-roofers");
});
// /scaffold-for-bricklayers (non-canonical) → /scaffolding-for-bricklayers (canonical)
app.get("/scaffold-for-bricklayers", (_req, res) => {
	res.redirect(301, "/scaffolding-for-bricklayers");
});
// /scaffolding-for-loft-conversions (non-canonical) → /loft-conversion-scaffolding (canonical)
app.get("/scaffolding-for-loft-conversions", (_req, res) => {
	res.redirect(301, "/loft-conversion-scaffolding");
});
// /scaffolding-for-rendering (non-canonical) → /rendering-scaffolding (canonical)
app.get("/scaffolding-for-rendering", (_req, res) => {
	res.redirect(301, "/rendering-scaffolding");
});
// /scaffolding-services-1 (non-canonical) → /core-services (canonical)
app.get("/scaffolding-services-1", (_req, res) => {
	res.redirect(301, "/core-services");
});
// /areas-we-cover (non-canonical) → /scaffolding-areas (canonical)
app.get("/areas-we-cover", (_req, res) => {
	res.redirect(301, "/scaffolding-areas");
});


// Permanent redirect: /contact → homepage contact section (no standalone contact page exists;
// all internal navigation uses /#contact anchor)
app.get("/contact", (_req, res) => {
	res.set("Cache-Control", "no-store");
	res.redirect(301, "/#contact");
});

// Permanent redirect: /roofer-scaffolding-kent → canonical /scaffolding-for-roofers
app.get("/roofer-scaffolding-kent", (_req, res) => {
  res.redirect(301, "/scaffolding-for-roofers");
});

// Permanent redirect: unicode-dash alias → canonical /scaffolding-for-roofers (single hop)
app.get("/roofer-scaffolding-\u2013-kent", (_req, res) => {
  res.redirect(301, "/scaffolding-for-roofers");
});

// Permanent redirect: /temporary-roof-scaffolding → canonical /temporary-roof-systems
// Consolidates ranking power into the single authoritative hub page.
app.get("/temporary-roof-scaffolding", (_req, res) => {
  res.redirect(301, "/temporary-roof-systems");
});


// Permanent redirect: /scaffolding-in-dartford → canonical /scaffolding-dartford
// Cache-Control: no-store ensures CDN does not cache this redirect response
app.get("/scaffolding-in-dartford", (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.redirect(301, "/scaffolding-dartford");
});

// Permanent redirect: /scaffolding-swanley → canonical /scaffolding-in-swanley
// Consolidates a legacy URL variant into the established canonical hub page.
app.get("/scaffolding-swanley", (_req, res) => {
  res.redirect(301, "/scaffolding-in-swanley");
});

// Permanent redirect: /commercial-scaffolding-kent → canonical /commercial-scaffolding
app.get("/commercial-scaffolding-kent", (_req, res) => {
  res.redirect(301, "/commercial-scaffolding");
});

// Permanent redirect: /scaffolding-for-insurance-work (old) → /scaffolding-for-insurance-works (canonical)
// Consolidates duplicate pages; canonical is /scaffolding-for-insurance-works
app.get("/scaffolding-for-insurance-work", (_req, res) => {
  res.redirect(301, "/scaffolding-for-insurance-works");
});

// Permanent redirect: /guides/scaffolding-costs-and-permit-rules-kent → canonical /scaffolding-prices-kent
app.get("/guides/scaffolding-costs-and-permit-rules-kent", (_req, res) => {
  res.redirect(301, "/scaffolding-prices-kent");
});
// Error middleware must be registered AFTER the routes it protects; Express
// only passes errors to middleware defined later in the stack.
app.use("/api", (err: unknown, req: Request, res: Response, _next: NextFunction) => {
	// Always respond JSON on /api so clients parsing response.json() don't
	// receive Express's default HTML error page for non-Error throws.
	console.error("ssr.api.error", {
		url: req.url,
		error: err instanceof Error ? err.stack : String(err),
	});
	res.status(500).json({ error: "Internal server error" });
});

// The single preferred domain for all canonical URLs and sitemap entries.
// Using a hardcoded value ensures www.allscaff.uk requests never produce
// www-prefixed canonicals or sitemap URLs — the root cause of the GSC
// "Duplicate, Google chose different canonical than user" reports.
const CANONICAL_ORIGIN = "https://allscaff.uk";

function baseUrl(_req: Request): string {
	return CANONICAL_ORIGIN;
}

function escapeXml(s: string): string {
	return s.replace(/[&<>"']/g, (c) =>
		({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!,
	);
}

app.get("/robots.txt", (req, res) => {
	if (isSystemHost(req)) {
		res
			.type("text/plain")
			.set("Cache-Control", "public, max-age=60, must-revalidate").set("Vary", "Host")
			.send("User-agent: *\nDisallow: /\n");
		return;
	}
	const body = [
		// All crawlers: allow public pages, block API endpoints and private tools
		"User-agent: *",
		"Allow: /",
		"Disallow: /api/",
		"Disallow: /seo-monitor",
		"",
		// Googlebot: explicitly allowed
		"User-agent: Googlebot",
		"Allow: /",
		"Disallow: /api/",
		"",
		// Google-Extended (Gemini / Bard AI): explicitly allowed
		"User-agent: Google-Extended",
		"Allow: /",
		"Disallow: /api/",
		"",
		// OpenAI GPTBot training crawler: explicitly allowed
		"User-agent: GPTBot",
		"Allow: /",
		"Disallow: /api/",
		"",
		// OpenAI search crawler (ChatGPT Search): explicitly allowed
		"User-agent: OAI-SearchBot",
		"Allow: /",
		"Disallow: /api/",
		"",
		// ChatGPT user-triggered browsing: explicitly allowed
		"User-agent: ChatGPT-User",
		"Allow: /",
		"Disallow: /api/",
		"",
		// Anthropic Claude crawler: explicitly allowed
		"User-agent: ClaudeBot",
		"Allow: /",
		"Disallow: /api/",
		"",
		// Perplexity AI crawler: explicitly allowed
		"User-agent: PerplexityBot",
		"Allow: /",
		"Disallow: /api/",
		"",
		// Bing crawler: explicitly allowed
		"User-agent: Bingbot",
		"Allow: /",
		"Disallow: /api/",
		"",
		"Sitemap: https://allscaff.uk/sitemap.xml",
		"",
	].join("\n");
	res.type("text/plain").set("Cache-Control", "public, max-age=60, must-revalidate").set("Vary", "Host").send(body);
});

app.get("/sitemap.xml", (req, res) => {
	if (isSystemHost(req)) {
		const empty = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>\n`;
		res.type("application/xml").set("Cache-Control", "public, max-age=60, must-revalidate").set("Vary", "Host").send(empty);
		return;
	}
	const base = baseUrl(req);
	const urls = seoRoutes
		.filter((r) => typeof r.path === "string" && r.path.startsWith("/") && !r.noSitemap)
		.map((r) => {
			const loc = `${base}${r.path}`;
			const parts = [`    <loc>${escapeXml(loc)}</loc>`];
			if (r.lastmod) parts.push(`    <lastmod>${escapeXml(r.lastmod)}</lastmod>`);
			if (r.changefreq) parts.push(`    <changefreq>${r.changefreq}</changefreq>`);
			if (r.priority !== undefined)
				parts.push(`    <priority>${r.priority.toFixed(1)}</priority>`);
			return `  <url>\n${parts.join("\n")}\n  </url>`;
		})
		.join("\n");
	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	res.type("application/xml").set("Cache-Control", "public, max-age=60, must-revalidate").set("Vary", "Host").send(body);
});

app.get("/llms.txt", llmsTxtHandler);

if (import.meta.env.PROD) {
	const __dirname = dirname(fileURLToPath(import.meta.url));
	const clientDir = join(__dirname, "client");
	const adSenseRuntimeConfig = loadAdSenseRuntimeConfig(__dirname);
	const indexNowKey = loadIndexNowKey(__dirname);

	registerAdSenseTextRoutes(app, adSenseRuntimeConfig);

	if (indexNowKey !== null) {
		app.get(`/${indexNowKey}.txt`, (_req, res) => {
			res.type("text/plain").set("Cache-Control", "public, max-age=86400").send(indexNowKey);
		});
	}

	app.use(
		express.static(clientDir, {
			index: false,
			setHeaders(res, filePath) {
				res.set(
					"Cache-Control",
					filePath.includes("/assets/")
						? "public, max-age=31536000, immutable"
						: "no-cache",
				);
			},
		}),
	);

	app.use((_req, res, next) => {
		res.set("Cache-Control", "no-cache");
		next();
	});

	let template: string;
	try {
		template = readFileSync(join(clientDir, "index.html"), "utf-8");
	} catch (err) {
		console.error("ssr.template.load-failed", {
			path: join(clientDir, "index.html"),
			error: err instanceof Error ? err.message : String(err),
		});
		process.exit(1);
	}
	if (!template.includes("<!--app-head-->") || !template.includes("<!--app-html-->")) {
		// Fail fast at boot, same as a template load failure above: without
		// markers, every .replace() call on the render path is a no-op and we
		// would serve a shell with no <head> content and no rendered body on
		// every request. Preferring process.exit over a degraded mode ensures
		// an operator notices and fixes the build rather than serving broken
		// SEO-invisible pages indefinitely.
		console.error("ssr.template.markers-missing", {
			hasHead: template.includes("<!--app-head-->"),
			hasHtml: template.includes("<!--app-html-->"),
		});
		process.exit(1);
	}
	const fallbackShell = template
		.replace("<!--app-head-->", "")
		.replace("<!--app-html-->", "");

	// Resolve the SSR module once into a stable render function. A failed
	// load is unrecoverable at runtime - exiting lets the container
	// scheduler restart with a clean slate rather than leaving the server
	// to serve silent 503s indefinitely against a single startup log.
	let renderFn: ((url: string, siteOrigin?: string) => Promise<SsrRenderResult>) | null = null;
	const SSR_MODULE_LOAD_TIMEOUT_MS = 30_000;
	const loadTimeout = setTimeout(() => {
		if (renderFn !== null) return;
		console.error("ssr.module.load-timeout", {
			timeoutMs: SSR_MODULE_LOAD_TIMEOUT_MS,
		});
		process.exit(1);
	}, SSR_MODULE_LOAD_TIMEOUT_MS);
	loadTimeout.unref();
	import("../entry-server").then(
		(mod) => {
			clearTimeout(loadTimeout);
			renderFn = mod.render;
		},
		(err) => {
			clearTimeout(loadTimeout);
			console.error("ssr.module.load-failed", {
				error: err instanceof Error ? err.stack : String(err),
			});
			process.exit(1);
		},
	);

	app.get(/.*/, async (req, res, next) => {
		if (req.method !== "GET") return next();
		if (req.path.startsWith("/api")) return next();
		if (extname(req.path)) return next();
		const sendFallback = () =>
			res
				.status(503)
				.set("Content-Type", "text/html; charset=utf-8")
				.set("Cache-Control", "no-store")
				.send(fallbackShell);
		if (renderFn === null) {
			// Module not yet resolved; fall back without logging to avoid startup
			// noise before the first render is even possible. A terminal load
			// failure (import reject or 30s timeout) process.exit(1)s from the
			// loader above, so this branch is only the brief warmup window.
			return sendFallback();
		}
		try {
			const result = await renderFn(
				req.url,
				`${req.protocol}://${req.hostname}`,
			);
			if (result.redirect) {
				// Redirect thrown from a loader/action surfaces as a Response.
				// Forward it so the browser actually navigates to the new URL
				// instead of seeing an empty shell with a stale status.
				res.redirect(result.status, result.redirect);
				return;
			}
			if (!result.html) {
				// A non-redirect Response was thrown from a loader (e.g.
				// `throw new Response(null, { status: 404 })`). renderToString
				// produced no markup, so we have a real status but no body.
				// Log so the case is observable in ops dashboards, and mark
				// no-store so CDNs don't cache an empty page as a valid hit.
				// User-visible 404 / error pages should come from a route
				// errorElement, not from this fallback path.
				console.error("ssr.render.error-response", {
					url: req.url,
					status: result.status,
				});
				res
					.status(result.status)
					.set("Content-Type", "text/html; charset=utf-8")
					.set("Cache-Control", "no-store")
					.send(fallbackShell);
				return;
			}
			// Per-host SEO injection. System URLs get a noindex meta so
			// crawlers drop them from the index over time. Canonical tags are
			// emitted by each page component via Helmet — no server-side
			// canonical is injected here to avoid duplicate canonical tags
			// in the rendered HTML (one from here, one from Helmet).
			const seoHead = isSystemHost(req)
				? `<meta name="robots" content="noindex,nofollow">`
				: ``;
			// Function replacements disable String.replace's $-special sequences
			// ($&, $', $`, $$) so user-authored titles / JSON-LD like
			// "Save $& today" insert literally instead of being interpolated.
			const out = renderSsrDocument(
				template,
				{ ...result, head: seoHead + result.head },
				adSenseRuntimeConfig,
			);
			res
				.status(result.status)
				.set("Content-Type", "text/html; charset=utf-8")
				.set("Cache-Control", "no-cache")
				.send(out);
		} catch (err) {
			// 503 surfaces the failure in CDN/monitoring without caching a broken
			// page as success. console.error (not warn) puts it at the right log
			// level for the observability pipeline to alert on.
			console.error("ssr.render.failed", {
				url: req.url,
				// Log the full stack — React's renderToString annotates it with
				// the failing component's call tree, which the message alone
				// discards.
				error: err instanceof Error ? err.stack : String(err),
			});
			sendFallback();
		}
	});

	const shutdown = async (signal: string) => {
		console.log(`Got ${signal}, shutting down gracefully...`);
		// Scope the ERR_MODULE_NOT_FOUND suppression to the import() only.
		// A closeConnection() failure that happens to carry the same code
		// (unlikely but possible for wrapped errors) must not be silently
		// swallowed - it indicates a real db-close failure worth logging.
		let mod: { closeConnection?: () => Promise<void> | void } | null = null;
		try {
			const dbClient = "./db/client" + ".js";
			// Source-literal optional module path; no request, environment, or user input reaches import().
			// eslint-disable-next-line no-unsanitized/method
			mod = await import(/* @vite-ignore */ dbClient);
		} catch (error: unknown) {
			const code = (error as { code?: string } | null)?.code;
			if (code !== "ERR_MODULE_NOT_FOUND") {
				console.error("ssr.shutdown.db-import-failed", {
					error: error instanceof Error ? error.message : String(error),
				});
			}
		}
		if (mod && typeof mod.closeConnection === "function") {
			try {
				await mod.closeConnection();
				console.log("Database connections closed");
			} catch (error: unknown) {
				console.error("ssr.shutdown.db-close-failed", {
					error: error instanceof Error ? error.message : String(error),
				});
			}
		}
		process.exit(0);
	};

	(["SIGTERM", "SIGINT"] as const).forEach((signal) => {
		process.once(signal, () => {
			void shutdown(signal);
		});
	});

	const rawPort = process.env.PORT || "3000";
	const port = parseInt(rawPort, 10);
	if (!Number.isInteger(port) || port <= 0 || port > 65535) {
		// parseInt("abc") returns NaN; passing that to app.listen throws
		// synchronously before the server.on("error") handler below can catch
		// it. Fail fast with an actionable log rather than a cryptic crash.
		console.error("ssr.server.invalid-port", { rawPort });
		process.exit(1);
	}
	const host = process.env.HOST || "0.0.0.0";
	const server = app.listen(port, host, () => {
		console.log(`Server listening on http://${host}:${port}`);
	});
	server.on("error", (err: NodeJS.ErrnoException) => {
		console.error("ssr.server.listen-failed", {
			port,
			host,
			code: err.code,
			error: err.message,
		});
		process.exit(1);
	});
}

export default app;
