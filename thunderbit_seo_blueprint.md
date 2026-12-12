# Thunderbit SEO Reverse-Engineering Blueprint & ScrapeCraft Adaptation Plan

**Audit Date:** 2026-12-11  
**Target Audited:** `https://thunderbit.com/` (Homepage, `robots.txt`, `sitemap.xml`, `en-template.xml`, `en-tool.xml`, `en-blog.xml`, `en-misc.xml`, and 6 representative pages across templates, tools, extensions, pricing, and competitor-alternative blogs)  
**Target Implementation:** `https://scrapecraft.shipflowlab.com/` (Zero-key instant scraping + BYOK AI mode, one-time **$29** lifetime/one-time purchase vs. Thunderbit's **$15–$249/mo** recurring subscription)

---

## Executive Summary

Thunderbit runs an aggressive **Next.js (SSR) + Strapi headless CMS** programmatic SEO (pSEO) engine spanning **84 sitemaps across 21 languages** (~1,972 English URLs; **~41,000+ total localized URLs**). Their organic acquisition flywheel rests on four pillars:

1. **749 Site-Specific Scraper Templates** (`/template/<site>-scraper`) capturing high-intent "scrape [website]" queries.
2. **185 Free Micro-Tools** (`/tool/<tool-slug>`) with `BreadcrumbList` + `SoftwareApplication` (`AggregateRating`) + `FAQPage` rich-result schema that funnel users into the Chrome extension.
3. **950 Blog Posts** (`/blog/*`) heavily weighted toward **BOFU comparisons** (`*-review-and-alternative`, `*-vs-*`, `best-*`) and link-bait statistics posts (`*-stats`).
4. **High-Intent Product & Vertical Hubs** (`/web-scraper-chrome-extension`, `/ai-web-scraper`, `/extension/<vertical>`, `/docs/integrations/*`).

**Strategic Wedge for ScrapeCraft:** Thunderbit's pricing starts at **$15/mo** ($108/yr) and scales to **$249/mo** ($2,304/yr) with strict credit limits, and routes scraped data through Thunderbit's cloud. ScrapeCraft can mirror Thunderbit's highest-ROI SEO architecture while owning the **"No Subscription / $29 One-Time / Zero-Key + BYOK Privacy-First"** positioning—especially on comparison (`/alternatives/thunderbit-alternative`) and high-intent Chrome extension queries.

---

## 1. On-Page Meta, Canonical, OpenGraph, Twitter & Crawl Directives

### 1.1 Exact Tags Observed Across Page Types

| Page Type | URL Inspected | `<title>` | `<meta name="description">` | `robots` / `canonical` / `hreflang` |
|---|---|---|---|---|
| **Homepage** | `/` | `Thunderbit: Agentic Web Scraper - Scrape any website in 1 click` (64 chars) | `Turn any webpage into a spreadsheet with AI agents. No setup or technical skills required—built for non-technical teams.` (120 chars) | `max-image-preview:large` · self-canonical `https://thunderbit.com/` · 22 `hreflang` tags (21 locales + `x-default`) |
| **Core Feature Hub** | `/web-scraper-chrome-extension` | `Web Scraper Chrome Extension \| Thunderbit` (41 chars) | `Thunderbit lets you extract web data with AI. Capture leads, SKUs, and more - supports pagination, bulk and subpage. Free tier available.` (136 chars) | `max-image-preview:large` · self-canonical · 22 `hreflang` tags |
| **Scraper Template** | `/template/amazon-product-scraper` | `Amazon Product Scraper: Export Product Data to Excel` (52 chars) | `Scrape Amazon titles, prices, ratings, ASINs, images, and reviews in a no-code Chrome workflow. Export product data to Excel, Sheets, Airtable, or Notion.` (154 chars) | `max-image-preview:large` · self-canonical · 22 `hreflang` tags |
| **Free Micro-Tool** | `/tool/amazon-price-scraper` | `Free Amazon Price Scraper: Export Prices to Excel` (49 chars) | `Scrape Amazon prices, seller names, ratings, ASINs, availability, and product URLs into a spreadsheet. No code required; export to Excel, Sheets, Airtable, or Notion.` (166 chars) | `max-image-preview:large` · self-canonical · 22 `hreflang` tags |
| **Competitor Alt Blog** | `/blog/bardeen-review-and-alternative` | `Thunderbit or Bardeen? Hands-On Comparison for AI Web Automation丨Thunderbit` (75 chars) | `Compare Bardeen and Thunderbit for AI automation and web scraping. Discover which tool is best for your needs in this 2025 review.` (130 chars) | `max-image-preview:large` · self-canonical · 20 `hreflang` tags |
| **Vertical Extension Hub** | `/extension/lead-generation` | `Lead generation Chrome extension` (32 chars) | Targeted vertical copy | Self-canonical · `hreflang` |
| **Pricing** | `/pricing` | `Pricing Plans \| Thunderbit` (26 chars) | Subscription pricing overview | Self-canonical |

### 1.2 OpenGraph & Twitter Card Pattern (Consistent Site-Wide)

```html
<meta name="robots" content="max-image-preview:large" />
<meta name="referrer" content="strict-origin-when-cross-origin" />
<meta property="og:type" content="website" />
<meta property="og:url" content="https://thunderbit.com/" />
<meta property="og:title" content="Thunderbit: Agentic Web Scraper - Scrape any website in 1 click" />
<meta property="og:description" content="Turn any webpage into a spreadsheet with AI agents. No setup or technical skills required—built for non-technical teams." />
<meta property="og:image" content="https://storage.googleapis.com/thunderbit-public-resources/thunderbit_image.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Thunderbit: Agentic Web Scraper - Scrape any website in 1 click" />
<meta name="twitter:description" content="Turn any webpage into a spreadsheet with AI agents. No setup or technical skills required—built for non-technical teams." />
<meta name="twitter:image" content="https://storage.googleapis.com/thunderbit-public-resources/thunderbit_image.png" />
```

**Notable Observations & Gaps We Can Beat:**
- **Smart:** `max-image-preview:large` maximizes Google Discover and rich SERP thumbnail eligibility.
- **Smart:** Every template/tool title pairs the exact head term + outcome (`Amazon Product Scraper: Export Product Data to Excel`), while meta descriptions explicitly list extractable fields (`titles, prices, ratings, ASINs, images, and reviews`) + export destinations (`Excel, Sheets, Airtable, or Notion`).
- **Weakness to beat:** Thunderbit reuses a single generic `og:image` across homepage, templates, tools, and blogs (and has duplicate `og:*` tags on `/web-scraper-chrome-extension`). ScrapeCraft should generate clean page-specific OG images (or crisp template-specific OG cards) and ensure zero duplicate meta tags.

### 1.3 `robots.txt` Crawl-Budget Engineering

```text
User-agent: *
Allow: /
Disallow: /auth/*
Disallow: /internal/*
Disallow: /product/*
Disallow: /products/*
Disallow: /pricing/subscription
Disallow: /pricing/next
Disallow: /chrome-extension
Disallow: /support
Disallow: /onboarding
Disallow: /playground
Disallow: /uploads
Disallow: /login
Disallow: /blog/all-articles/*
Disallow: /*/blog/all-articles/*
Disallow: /byte/*

# Allow Google Ads and Bing Ads crawlers to access /byte/
User-agent: AdsBot-Google
Allow: /byte/*
User-agent: AdsBot-Google-Mobile
Allow: /byte/*
User-agent: adidxbot
Allow: /byte/*

Sitemap: https://thunderbit.com/sitemap.xml
```

**Key Tactics in `robots.txt`:**
- Blocks thin/paginated archives (`/blog/all-articles/*` across all locales) and app/auth states (`/auth/*`, `/onboarding`, `/playground`, `/login`) to preserve crawl budget.
- Isolates paid-ad landing pages under `/byte/*` — disallowed from organic search (`User-agent: *`) to prevent keyword cannibalization, while explicitly whitelisting `AdsBot-Google`, `AdsBot-Google-Mobile`, and `adidxbot` so PPC Quality Score isn't harmed.

---

## 2. JSON-LD Schema.org Architecture

Thunderbit deploys **page-type-specific JSON-LD graphs** (bundled as a JSON array inside a single `<script type="application/ld+json">` tag):

| Page Type | Schema `@type`s Present | Key Properties Used | Rich Result Impact |
|---|---|---|---|
| **Homepage (`/`) & `/ai-web-scraper`** | `Organization` + `WebSite` + `SoftwareApplication` + `FAQPage` | `Organization`: `logo`, `sameAs` (X, ProductHunt), `contactPoint`, `knowsAbout` (7 topical entities), `slogan`.<br>`WebSite`: `potentialAction` (`SearchAction` → `/search?q={search_term_string}`).<br>`SoftwareApplication`: `operatingSystem`, `applicationCategory: "BusinessApplication"`, 6 `Offer` tiers with `UnitPriceSpecification` (`P1M` / `P1Y`).<br>`FAQPage`: 9 `Question`/`Answer` pairs. | Brand knowledge panel signals, topical authority (`knowsAbout`), sitelinks searchbox, pricing context, FAQ visibility in AI Overviews / LLMs. |
| **Free Micro-Tool (`/tool/*`)** | `BreadcrumbList` + `SoftwareApplication` + `FAQPage` | `BreadcrumbList`: `Home > Thunderbit Tools > [Tool]` + rich nested `publisher` (`Organization` with `legalName`, `foundingDate`, `founders`, `PostalAddress`, `sameAs`).<br>`SoftwareApplication`: `applicationCategory: "UtilityApplication"`, `applicationSubCategory: "DataExtractionTool"`, **`AggregateRating` (`4.9` / `11,363`)**, `Offer` (`price: 0`).<br>`FAQPage`: 6 tool-specific Qs. | **Highest SERP CTR combo:** Breadcrumbs + Star ratings + "Free" badge + FAQ rich snippets. |
| **Chrome Extension Hub (`/web-scraper-chrome-extension`)** | `SoftwareApplication` | **`AggregateRating` (`5.0` / `15,339`)**, `isAccessibleForFree: true`, `downloadUrl`, `installUrl`, `featureList`, `softwareVersion`, `author`, `publisher`. | Star ratings + Chrome extension install metadata. |
| **Scraper Template (`/template/*`)** | `SoftwareApplication` | `operatingSystem`, `applicationCategory`, `offers`, `url`, `softwareVersion`, `creator`, `publisher`, `downloadUrl`, `featureList`, `image`, `datePublished`, `dateModified`. *(Notably missing `BreadcrumbList`, `FAQPage`, and `AggregateRating`!)* | Software entity freshness (`dateModified`), but leaves SERP real estate on the table. |
| **Blog / Alternatives (`/blog/*`)** | `Article` | `headline`, `image`, `datePublished`, `dateModified`, `author` (`@type: "Person"`, `name: "Shuai Guan"`, `url: "https://www.linkedin.com/in/shuaiguan"`), `mainEntityOfPage`, `publisher`. | Strong **E-E-A-T** (real founder author with LinkedIn profile URL) + freshness signals. |
| **Pricing (`/pricing`)** | *(None)* | No JSON-LD present. | Missed opportunity — ScrapeCraft should add `SoftwareApplication` + `FAQPage` on `/pricing`. |

**Important Schema Gaps in Thunderbit (Opportunities for ScrapeCraft):**
1. Thunderbit does **not** use `HowTo` schema anywhere we inspected, and omits `BreadcrumbList` + `FAQPage` on `/template/*` pages (even though those pages visually contain FAQs!).
2. Thunderbit puts `AggregateRating` on `/tool/*` and `/web-scraper-chrome-extension` (only use real, verifiable ratings on ScrapeCraft once Chrome Web Store reviews exist — never fabricate `ratingCount`, as Google penalizes fake review schema).
3. Thunderbit's `knowsAbout` array on `Organization` is a clever GEO/AEO (AI Engine Optimization) signal that helps ChatGPT/Perplexity/Google AI Overviews associate the brand with core category entities.

---

## 3. Heading Hierarchy, Keyword Strategy & CTA Placement

### 3.1 Heading Hierarchy Patterns

#### A. Homepage (`/`) — 58 Headings (1 `H1`, 6 `H2`, 51 `H3`)
- `<h1>` `The Agentic Web Scraper` *(short, category-defining positioning)*
- `<h2>` `Trusted by 200,000+ users worldwide` *(immediate social proof)*
- `<h2>` `Turn Web Data into Ready-to-Use Results` → 5 `<h3>` capability pillars (`Pre-built Templates`, `Summarize / Categorize / Translate`, `Scrape Articles / Transcripts`, `Format / Calculate Data`, `Data Export`)
- `<h2>` `How Teams Use Thunderbit` → 4 `<h3>` personas (`Sales`, `Real Estate`, `Operations`, `Marketing`)
- `<h2>` `Instant Data Scraper Templates` → **30 `<h3>` template cards** (Amazon, Zillow, AliExpress, Etsy, eBay, Shopify, Apollo, Tracxn, Craigslist, Pinterest, Slack, etc.) — injects 30 high-volume target-site keywords directly into homepage semantic structure and distributes PageRank to `/template/*`.
- `<h2>` `Recent Articles` → 3 `<h3>` fresh blog links (crawl-depth booster for new content)
- `<h2>` `Frequently asked questions` → **9 `<h3>` FAQ items** mirroring `FAQPage` JSON-LD.

#### B. Core Landing Page (`/web-scraper-chrome-extension`) — 18 Headings
- `<h1>` `AI Web Scraper Chrome Extension`
- `<h2>` sections intentionally target **adjacent head/mid-tail keywords** as H2s:
  - `AI-Powered Web Scraping Tool`
  - `Data Scraping Right on the Browser`
  - `Pagination / Multiple URLs Scraping`
  - `Screen Scraping Made Simple`
  - `Instant Data Scraper` *(direct competitor/category keyword)*
  - `Scrape Any Web Data, Visible or Hidden`
  - `Scrape Website Data into Excel / Airtable / Notion`
  - `Scrape and Format Data Simultaneously`
- `<h2>` `Frequently Asked Questions` → 8 `<h3>` questions.

#### C. Programmatic Template Page (`/template/amazon-product-scraper`) — 24 Headings
Follows a **repeatable conversion + SEO template**:
1. `<h1>`: `[Site] Scraper for [Field 1], [Field 2], and [Field 3]`
2. `<h2>`: Value prop ("Bring the whole [Site] page into one table") + 3 `<h3>` workflow benefits
3. `<h2>`: Pain-point contrast ("Product research breaks when the scraper only knows one layout") + 2 `<h3>` ("Traditional rules" vs. "AI fields")
4. `<h2>`: **"What data can you extract with an [Site] scraper?"** *(table/schema of extractable columns — huge long-tail keyword magnet)*
5. `<h2>`: Social proof / video demo ("Watch real users put Thunderbit to work")
6. `<h2>`: Site-specific FAQ ("What to expect from an [Site] scrape") + 5 `<h3>` site-specific questions
7. `<h2>`: **Related Templates Cluster** ("Split product research into the [Site] task you need") → 6 `<h3>` internal links to sibling scrapers (Amazon Review, Amazon Price, Amazon ASIN, plus cross-category e-commerce scrapers)
8. `<h2>`: Bottom CTA banner ("Ready to supercharge your data extraction?")

#### D. Competitor Alternative Blog (`/blog/bardeen-review-and-alternative`) — 19 Headings
Follows a **structured BOFU conversion funnel**:
1. `<h1>` `Thunderbit or [Competitor]? Hands-On Comparison for [Category]`
2. `<h2>` `What is [Competitor]?` + `<h3>` `Key Products and Features`
3. `<h2>` `Who is [Competitor] For?`
4. `<h2>` `[Competitor] Pricing Plans` *(pain-point setup)*
5. `<h2>` `User Feedback for [Competitor]` (`Ratings at a Glance`, `What Users Like`, `Where [Competitor] Falls Short`, `Real-World Example`)
6. `<h2>` `Key Takeaways from the [Competitor] Review`
7. `<h2>` `Introducing Thunderbit: [Positioning]` (`What Makes Thunderbit Different?`, `Thunderbit Pricing Plans`)
8. `<h2>` `Thunderbit vs [Competitor]: Side-by-Side Comparison` *(comparison table)*
9. `<h2>` `Conclusion` → `<h2>` `FAQs` → `<h2>` Bottom CTA (`Extract data from any page in 1 click`)

### 3.2 Primary & Long-Tail Keyword Architecture

- **Head / Category Terms:** `ai web scraper`, `agentic web scraper`, `web scraper chrome extension`, `scrape any website`, `instant data scraper`, `no-code web scraper`
- **Export-Intent Modifiers:** `scrape website data into excel`, `export [site] data to excel / google sheets / csv / airtable / notion`
- **Programmatic Site Modifiers (749+):** `[site] scraper`, `no-code [site] scraper`, `[site] product scraper`, `[site] price scraper`, `[site] email/lead scraper`
- **Free Tool Modifiers (185+):** `free [site] scraper`, `free [metric] calculator`, `[site] image downloader`, `free online pdf to excel converter`
- **BOFU Competitor Modifiers (130+):** `[competitor] review`, `[competitor] alternative`, `thunderbit vs [competitor]`, `best free data scraper tools`, `best [site] scraper chrome extension`

### 3.3 CTA Placement & Attribution

- **Primary CTA Target:** Direct link to Chrome Web Store (`https://chromewebstore.google.com/detail/<id>?utm_source=landing_page&utm_medium=landing_page`) — zero signup friction on the marketing site; the extension *is* the signup funnel.
- **CTA Frequency:**
  - **Homepage:** Hero CTA ("Add to Chrome — Free tier available"), sticky navbar CTA, mid-page section CTAs, bottom CTA.
  - **Template Pages:** **4 Chrome Web Store CTAs** per page (Hero, post-field-table, mid-page demo, bottom banner).
  - **Tool & Blog Pages:** **2 Chrome Web Store CTAs** per page (top/inline contextual + bottom conversion banner).
- **Micro-copy Risk Reversal:** Consistently pairs "Add to Chrome" with **"Free tier available"** / **"No code required"**.

---

## 4. Programmatic SEO & Internal Linking Architecture

### 4.1 Sitemap Inventory (`https://thunderbit.com/sitemap.xml`)

Thunderbit splits its sitemap index into **4 content silos × 21 languages = 84 child sitemaps**:

| English Sitemap | URL Count | URL Pattern | Strategic Role |
|---|---:|---|---|
| `en-template.xml` | **749** | `/template/<site>-scraper` | Programmatic site-specific scraper pages (e-commerce, real estate, directories, job boards, social, local markets worldwide). |
| `en-tool.xml` | **185** | `/tool/<free-tool>` | Free browser/SEO micro-tools (scrapers, calculators, image downloaders, converters) with aggressive internal cross-linking (23 `/tool` links per tool page!). |
| `en-blog.xml` | **950** | `/blog/<slug>` | Content engine: **143** `best-*` listicles, **113** scraping guides, **98** `*-stats` link-bait articles, **69** `how-to-*` tutorials, **48** `*-vs-*` comparisons, **42** `*-review-and-alternative` BOFU posts, **437** topical/AI/lead-gen posts. |
| `en-misc.xml` | **88** | `/`, `/pricing`, `/ai-web-scraper`, `/web-scraper-chrome-extension`, `/extension/*` (9 vertical hubs), `/docs/*` (64 API/SDK/integration/recipe pages) | Core commercial money pages + developer ecosystem SEO (`/docs/integrations/n8n`, `zapier`, `make`, `langchain`, `mcp`, `crewai`, etc.). |
| **Total (English)** | **1,972** | — | Multiplied across 21 locales (`en, es, fr, de, it, ja, ko, nl, pt, zh-Hans, zh-Hant, ar, ru, pl, he, sv, cs, tr, id, th, vi`) = **~41,000+ URLs**. |

### 4.2 Internal Linking Topology

Thunderbit uses a **hub-and-spoke + tight sibling mesh** to keep crawl depth ≤ 3 clicks from the homepage:

```mermaid
flowchart TD
    Home["Homepage (/)"] -->|30 H3 cards| Templates["/template/* (749)"]
    Home -->|4 links| Tools["/tool/* (185)"]
    Home -->|11 links| Blog["/blog/* (950)"]
    Home -->|1 link| ExtHub["/web-scraper-chrome-extension"]
    Home -->|1 link| Pricing["/pricing"]
    Home -->|3 links| Docs["/docs/* (64)"]

    Templates -->|6-7 sibling links| Templates
    Templates -->|4 links| Tools
    Templates -->|7 links| Blog
    Templates -->|4x UTM CTAs| CWS["Chrome Web Store"]

    Tools -->|23 sibling tool links| Tools
    Tools -->|7 links| Blog
    Tools -->|2x UTM CTAs| CWS

    Blog -->|4 template links| Templates
    Blog -->|4 tool links| Tools
    Blog -->|11 related posts| Blog
    Blog -->|2x UTM CTAs| CWS
```

**Why this works so well:**
- **Homepage distributes authority directly to 30 top commercial templates** (`Amazon`, `Zillow`, `AliExpress`, `Etsy`, `eBay`, `Shopify`, `Apollo`, etc.), not buried 4 clicks deep.
- **Tool pages link to 23 sibling tools** (`Discover More Free Tools`), creating a dense internal link mesh that boosts indexing speed and PageRank flow across all 185 tools.
- **Blog comparison posts link upward to money pages** (`/`, `/ai-web-scraper`, `/web-scraper-chrome-extension`, `/pricing`) and sideways to relevant `/template/*` and `/tool/*` pages.

---

## 5. Actionable SEO Checklist for `scrapecraft.shipflowlab.com`

Adapted cleanly to ScrapeCraft's **Zero-Key Instant Scraping (free / local heuristics) + BYOK AI Mode (OpenAI / Gemini / Anthropic / Ollama) + One-Time $29 Pro License (no monthly subscription, no credit tax, local-first privacy)**.

### Phase 1: Launch-Day Technical & On-Page SEO (Do Immediately)

- [ ] **Homepage `<head>` Meta Tags (Copy-Ready):**
  ```html
  <title>ScrapeCraft: AI Web Scraper Chrome Extension — $29 One-Time, No Subscription</title>
  <meta name="description" content="Scrape any website into CSV, JSON, or Excel in 1 click. Works instantly with zero API key, or bring your own AI key (BYOK). Free tier + $29 one-time Pro—no monthly fees." />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="https://scrapecraft.shipflowlab.com/" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://scrapecraft.shipflowlab.com/" />
  <meta property="og:title" content="ScrapeCraft: AI Web Scraper Chrome Extension — $29 One-Time" />
  <meta property="og:description" content="Turn any webpage into clean CSV, JSON, or Excel. Zero-key instant extraction + BYOK AI mode. Pay $29 once—never pay monthly scraping credits again." />
  <meta property="og:image" content="https://scrapecraft.shipflowlab.com/og-image.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="ScrapeCraft: AI Web Scraper Chrome Extension — $29 One-Time" />
  <meta name="twitter:description" content="Zero-key instant web scraping + BYOK AI mode in Chrome. One-time $29 Pro license. No subscriptions, no cloud lock-in." />
  <meta name="twitter:image" content="https://scrapecraft.shipflowlab.com/og-image.png" />
  ```
- [ ] **Homepage JSON-LD Bundle (4 Schemas — Beats Thunderbit on Clarity & Pricing Differentiation):**
  - `Organization` (`ScrapeCraft` / `ShipFlowLab`, `logo`, `sameAs`, `knowsAbout`: `["AI web scraping", "Chrome extension web scraper", "BYOK AI scraper", "No-code data extraction", "One-time payment web scraper", "HTML table to CSV"]`)
  - `WebSite` (`name: "ScrapeCraft"`, `url: "https://scrapecraft.shipflowlab.com/"`)
  - `SoftwareApplication` (`name: "ScrapeCraft AI Web Scraper"`, `operatingSystem: "Chrome, Windows, macOS, Linux"`, `applicationCategory: "BrowserApplication"` / `"BusinessApplication"`, `isAccessibleForFree: true`, `featureList`, and 2 crisp `Offer` items:
    - **Free Tier:** `price: "0"`, `priceCurrency: "USD"` (Zero-key instant table/list extraction + CSV/JSON export)
    - **Pro Lifetime / One-Time:** `price: "29"`, `priceCurrency: "USD"` — *no `billingDuration` recurring trap!*
    - *(Add `AggregateRating` ONLY after real Chrome Web Store reviews accumulate, synced to actual CWS numbers.)*
  - `FAQPage` (8–10 high-intent Q&As covering: *What is zero-key mode?*, *How does BYOK work and which AI models are supported?*, *Why $29 one-time instead of a monthly subscription?*, *Does ScrapeCraft send my scraped data to third-party servers?*, *Can it scrape pagination and behind logins?*, *How does it compare to Thunderbit / Instant Data Scraper?*).
- [ ] **Homepage Heading Hierarchy & Keyword Placement:**
  - `<h1>`: `The No-Subscription AI Web Scraper` (or `Scrape Any Website in 1 Click — Zero-Key or BYOK`)
  - `<h2>` Sections:
    1. `Two Modes: Zero-Key Instant Extraction & BYOK AI` (core differentiator)
    2. `Stop Paying $38–$249/Month for Scraping Credits` (price-anchor comparison table vs. Thunderbit, Bardeen, Browse AI, Apify)
    3. `How ScrapeCraft Works in 3 Steps` (add `HowTo` JSON-LD here — Thunderbit lacks it!)
    4. `Export Clean Data to CSV, Excel, JSON, or Google Sheets`
    5. `Built for Sales, E-Commerce, Recruiting & Research` (4 `<h3>` persona cards)
    6. `Popular Scraper Templates` (link directly to 12–16 high-intent `/templates/*` pages via `<h3>` cards)
    7. `Simple One-Time Pricing — Free Forever or $29 Once`
    8. `Frequently Asked Questions` (8–10 `<h3>` items matching `FAQPage` JSON-LD)
- [ ] **CTA Strategy & Attribution:**
  - Place **3–4 Chrome Web Store CTAs** on the homepage and every landing/template page with UTM tracking (`?utm_source=scrapecraft_web&utm_medium=<page_type>&utm_campaign=<slug>`).
  - Pair every primary button with risk-reversal micro-copy: **"Add to Chrome — Free, No Account Required"** + secondary **"Upgrade Once for $29"** anchor.
- [ ] **Technical Crawl Hygiene:**
  - Ship a clean `/robots.txt` allowing `/` and pointing to `https://scrapecraft.shipflowlab.com/sitemap.xml`; disallow `/api/*`, `/auth/*`, `/checkout/*`, `/license/*`.
  - Generate an automated `/sitemap.xml` (start with a single clean sitemap; split into `sitemap-templates.xml`, `sitemap-alternatives.xml`, `sitemap-tools.xml`, `sitemap-blog.xml` once > 100 URLs).
  - Ensure **SSR / Static HTML rendering** (Next.js SSG/ISR or Astro) so Googlebot and LLM crawlers see full H1–H3, copy, and JSON-LD without executing JS.
  - Ensure **100% unique, non-duplicated `<meta>` and `og:*` tags** and fast Core Web Vitals (LCP < 1.8s, CLS < 0.05).

---

### Phase 2: High-Intent BOFU & Programmatic Templates (Weeks 2–6 — Highest ROI)

Do **not** try to copy Thunderbit's 41,000-page / 21-language sprawl on day one. Capture the **top 20% of commercial intent** with 10x better positioning:

- [ ] **Competitor Alternative Pages (`/alternatives/*`) — Start with 8–10 Pages:**
  - `/alternatives/thunderbit-alternative` *(Priority #1: "Thunderbit Alternative Without Monthly Credits — $29 One-Time + BYOK")*
  - `/alternatives/instant-data-scraper-alternative`
  - `/alternatives/bardeen-alternative`
  - `/alternatives/browse-ai-alternative`
  - `/alternatives/octoparse-alternative`
  - `/alternatives/apify-alternative`
  - `/alternatives/web-scraper-io-alternative`
  - `/alternatives/simplescraper-alternative`
  - **Structure to replicate & improve:** Include a transparent side-by-side pricing calculator ("12-Month Cost: Thunderbit $108–$2,304/yr vs. ScrapeCraft $29 once"), privacy/local-first comparison, `Article` + `BreadcrumbList` + `FAQPage` JSON-LD, and named founder/author E-E-A-T bio.
- [ ] **Top 25–30 High-Volume Scraper Template Pages (`/templates/*`):**
  - Focus on evergreen, high-CTR sites first: `amazon-product-scraper`, `google-maps-scraper`, `zillow-scraper`, `linkedin-jobs-scraper`, `ebay-scraper`, `etsy-scraper`, `shopify-store-scraper`, `craigslist-scraper`, `indeed-jobs-scraper`, `yelp-scraper`, `airbnb-scraper`, `yellow-pages-scraper`, `product-hunt-scraper`, `github-repo-scraper`, `reddit-scraper`, `g2-reviews-scraper`, `trustpilot-scraper`, `apollo-scraper`, `crunchbase-scraper`, `aliexpress-scraper`.
  - **Beat Thunderbit's template pages on Schema:** Include **`BreadcrumbList` + `SoftwareApplication` + `FAQPage` + `HowTo`** on every `/templates/*` page (Thunderbit only includes `SoftwareApplication` on `/template/*`).
  - Include a **"What fields can you extract?"** table (zero-key auto-detected columns vs. BYOK AI-enriched columns) + **6 related template cards** at the bottom for tight internal linking.
- [ ] **Core Feature Hub Pages (3–5 Money Pages):**
  - `/chrome-extension` (targets `web scraper chrome extension`, `ai web scraper chrome extension`)
  - `/byok-ai-scraper` (owns the `BYOK web scraper` / `use your own OpenAI/Claude/Gemini key to scrape` niche)
  - `/zero-key-web-scraper` (targets `free no-login web scraper`, `instant data scraper`)
  - `/pricing` (include `SoftwareApplication` + `FAQPage` JSON-LD — Thunderbit forgot this!)

---

### Phase 3: Free Micro-Tools & Link-Bait Expansion (Months 2–4)

- [ ] **10–15 Browser-Based Free Micro-Tools (`/tools/*`):**
  - Replicate Thunderbit's highest-performing schema trifecta (`BreadcrumbList` + `SoftwareApplication` + `FAQPage`) plus sibling tool cross-links (`Discover More Free Tools`).
  - High-relevance zero-backend tools for ScrapeCraft's audience:
    - `/tools/html-table-to-csv`
    - `/tools/json-to-csv-converter`
    - `/tools/css-selector-tester`
    - `/tools/xpath-tester`
    - `/tools/robots-txt-checker`
    - `/tools/sitemap-url-extractor`
    - `/tools/scraping-cost-calculator` *(Interactive calculator comparing Thunderbit/Apify/Browse AI monthly costs vs. ScrapeCraft $29 one-time + BYOK API token cost — huge shareability & BOFU conversion!)*
    - `/tools/amazon-asin-extractor`
    - `/tools/email-extractor-from-text`
    - `/tools/schema-markup-extractor`
- [ ] **Selective Localization (Only After English Traction):**
  - Once English pages rank and convert, localize only the top 5–6 ROI languages (`es`, `de`, `fr`, `ja`, `pt`) with strict `hreflang` + `x-default` reciprocity rather than blindly translating into 21 languages.

---

### Quick Summary: Where ScrapeCraft Can Outrank & Out-Convert Thunderbit

| Dimension | Thunderbit Today | ScrapeCraft Advantage |
|---|---|---|
| **Pricing Hook in Title/Meta** | "Free tier available" (hides $15–$249/mo recurring plans) | Put **"$29 One-Time · No Subscription"** & **"Zero-Key + BYOK"** directly in Title, Meta Description, and `SoftwareApplication` `Offer` schema |
| **Privacy / Local-First Angle** | Cloud-processed credits | Emphasize **local browser extraction + direct-to-LLM BYOK** (zero middleman markup or data storage) |
| **Template Schema Completeness** | Only `SoftwareApplication` on `/template/*` | Ship `BreadcrumbList` + `SoftwareApplication` + `FAQPage` + `HowTo` on every `/templates/*` page |
| **Pricing Page Schema** | None | Ship `SoftwareApplication` (Free + $29 One-Time) + `FAQPage` on `/pricing` |
| **OG Images** | Single generic PNG reused across 41,000 pages | Dynamic/tailored OG cards per template & alternative page for higher social & Discover CTR |
