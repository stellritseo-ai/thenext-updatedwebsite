import { NextRequest, NextResponse } from "next/server";

/**
 * Countries allowed to access the site (ISO 3166-1 alpha-2).
 * US = United States, NP = Nepal
 */
const ALLOWED_COUNTRIES = new Set(["US", "NP"]);

/**
 * Legitimate search engines & social link-preview crawlers allowed for SEO/sharing.
 */
const ALLOWED_GOOD_BOTS =
  /(googlebot|google-inspectiontool|adsbot-google|mediapartners-google|bingbot|msnbot|applebot(?!-extended)|duckduckbot|facebookexternalhit|facebot|twitterbot|linkedinbot|whatsapp|slackbot)/i;

/**
 * Unwanted bots, AI scrapers, SEO crawlers, vulnerability scanners, and automated HTTP clients.
 */
const BLOCKED_BOTS =
  /(gptbot|chatgpt-user|oai-searchbot|ccbot|claudebot|claude-web|anthropic-ai|bytespider|perplexitybot|amazonbot|meta-externalagent|meta-externalfetcher|applebot-extended|diffbot|cohere-ai|imagesiftbot|youbot|omgili|petalbot|baiduspider|yandexbot|yandeximages|sogou|seznambot|360spider|ahrefsbot|semrushbot|mj12bot|dotbot|blexbot|dataforseobot|rogerbot|screaming frog|megaindex|barkrowler|zoominfobot|seekport|serpstatbot|turnitinbot|censys|shodan|zgrab|masscan|nmap|nikto|sqlmap|dirbuster|gobuster|wpscan|nuclei|acunetix|nessus|python-requests|python-urllib|aiohttp|scrapy|libwww-perl|go-http-client|java\/|apache-httpclient|axios\/|node-fetch|undici|curl\/|wget\/|headlesschrome|phantomjs|selenium|puppeteer|playwright|httrack|webcopier|teleport|offline explorer|siteexplorer|emailcollector|emailsiphon|webbandit|harvest|extract|crawler|spider|scraper|bot\b)/i;

/**
 * Common vulnerability / WordPress / secret probe paths to block immediately.
 */
const BLOCKED_PROBE_PATHS =
  /(\.php$|^\/wp-admin|^\/wp-content|^\/wp-includes|^\/wp-login|^\/xmlrpc|^\/\.env|^\/\.git|^\/phpmyadmin|^\/pma|^\/adminer|^\/cgi-bin|^\/vendor\/phpunit)/i;

function buildBlockedResponse(
  request: NextRequest,
  title: string,
  detail: string,
  reason: string
): NextResponse {
  const isApi = request.nextUrl.pathname.startsWith("/api/");
  const headers = new Headers({
    "Cache-Control": "no-store, max-age=0",
    "X-Robots-Tag": "noindex, nofollow",
    "X-Block-Reason": reason,
  });

  if (isApi) {
    headers.set("Content-Type", "application/json; charset=utf-8");
    return new NextResponse(
      JSON.stringify({ ok: false, message: detail }),
      { status: 403, headers }
    );
  }

  headers.set("Content-Type", "text/html; charset=utf-8");
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="robots" content="noindex,nofollow" />
    <title>403 — ${title}</title>
    <style>
      body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0F172A;color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding:24px}
      .card{max-width:480px;width:100%;background:#1E293B;border:1px solid rgba(255,107,0,.35);border-radius:20px;padding:34px 28px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.4)}
      .badge{display:inline-block;padding:5px 12px;border-radius:999px;background:rgba(255,107,0,.15);color:#FF8C38;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;margin-bottom:14px}
      h1{margin:0 0 10px;font-size:24px;line-height:1.25}
      p{margin:0;font-size:14.5px;line-height:1.65;color:#CBD5E1}
    </style>
  </head>
  <body>
    <div class="card">
      <div class="badge">Access Restricted</div>
      <h1>${title}</h1>
      <p>${detail}</p>
    </div>
  </body>
</html>`;

  return new NextResponse(html, { status: 403, headers });
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host") || "";
  const isLocalhost =
    host.startsWith("localhost") || host.startsWith("127.0.0.1");

  // 1. Block vulnerability scanners & legacy WordPress/PHP probe paths
  if (BLOCKED_PROBE_PATHS.test(pathname)) {
    return buildBlockedResponse(
      request,
      "Access Denied",
      "This resource is not available.",
      "probe-path"
    );
  }

  // 2. Country Geo-Blocking (Allow ONLY United States & Nepal)
  // Vercel automatically sets `x-vercel-ip-country` on every production request.
  const rawCountry =
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    "";
  const country = rawCountry.trim().toUpperCase();

  if (country) {
    if (!ALLOWED_COUNTRIES.has(country)) {
      return buildBlockedResponse(
        request,
        "Region Not Supported",
        "This website is currently available only to visitors in the United States and Nepal.",
        `geo-blocked:${country}`
      );
    }
  } else if (!isLocalhost && process.env.VERCEL === "1") {
    // On Vercel production, block requests with missing/unknown country
    return buildBlockedResponse(
      request,
      "Region Not Supported",
      "This website is currently available only to visitors in the United States and Nepal.",
      "geo-blocked:unknown"
    );
  }

  // 3. Unwanted Bot & Automated Robot Blocking
  const userAgent = (request.headers.get("user-agent") || "").trim();

  if (!userAgent && !isLocalhost) {
    return buildBlockedResponse(
      request,
      "Automated Traffic Blocked",
      "Requests without a valid browser User-Agent are not permitted.",
      "empty-ua"
    );
  }

  if (userAgent) {
    const isGoodBot = ALLOWED_GOOD_BOTS.test(userAgent);
    if (!isGoodBot && BLOCKED_BOTS.test(userAgent)) {
      return buildBlockedResponse(
        request,
        "Automated Traffic Blocked",
        "Unwanted bots, scrapers, and automated crawlers are not permitted on this website.",
        "blocked-bot"
      );
    }
  }

  // 4. Extra protection on API endpoints: disallow any bot on POST /api/*
  if (pathname.startsWith("/api/") && userAgent && ALLOWED_GOOD_BOTS.test(userAgent)) {
    return buildBlockedResponse(
      request,
      "Automated Traffic Blocked",
      "Automated submissions are not allowed.",
      "api-bot"
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Run on all pages, API routes, and probe paths,
     * while skipping Next.js internal static chunks, images, and robots.txt.
     */
    "/((?!_next/static|_next/image|images/|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)",
  ],
};
