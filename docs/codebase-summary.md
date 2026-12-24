# Codebase summary

## Routes (`src/app`)

| Route | File | Notes |
| --- | --- | --- |
| `/` | `page.tsx` | Composes the home sections from `src/components/home/`; the products teaser has a card per app and game |
| `/products/` | `products/page.tsx` | Hero chips + Duoly, Kim Tài, Earlier work sections (`src/components/products/`) |
| `/about/` | `about/page.tsx` | Statements, four rules, tool list, contact CTA |
| `/contact/` | `contact/page.tsx` | `ContactForm` (mailto) + channels |
| `/faq/` | `faq/page.tsx` | `FaqList` accordion fed by `src/content/faq.ts`; a group can carry an anchor, as Rutbreak's does (`#rutbreak`, its Help page) |
| `/privacy/`, `/terms/` | `privacy/page.tsx`, `terms/page.tsx` | Clauses rendered by `LegalDocument`; each page ends with Garage to AGI's own text in full (`#garage-to-agi`), word for word from the game repo's `docs/legal/privacy-policy.md` and `docs/legal/terms-of-service.md` (`content/garage-to-agi-privacy.ts`, `content/garage-to-agi-terms.ts`), rendered by `components/legal-text.tsx` from the small Markdown subset `lib/legal-markdown.ts` parses at build time. Rutbreak has clauses of its own like Duoly's, and shares the studio's general ones; the app and its store listings link them by the anchors in `rutbreakAnchors` (`lib/routes.ts`), and Google Play's account deletion field takes `/privacy/#rutbreak-delete-account` |
| `/idle-ai-tycoon/` | `idle-ai-tycoon/page.tsx` | Garage to AGI landing page: hero with its facts strip, gameplay, worlds, moments, collect, weekend events, questions, the closing download section (`src/components/idle-ai-tycoon/`), the home page's `NewsletterSection`, and the install bar; `install-bar.tsx` and `gameplay-video.tsx` (the hero's loop and its pause button) are its client components |
| `/idle-ai-tycoon/invite/` | `idle-ai-tycoon/invite/page.tsx` | The page a Garage to AGI invite link opens, unlisted (`unlistedRoutes`). `idle-ai-tycoon-invite/invite-actions.tsx` is its client component: it reads `?c=` and the device, and shows the buttons, the code and, on a computer, a QR code |
| 404 | `not-found.tsx` | Exported as `out/404.html` |
| `sitemap.xml`, `robots.txt` | `sitemap.ts`, `robots.ts` | Forced static for the export |
| `app-ads.txt` | `public/app-ads.txt` | Plain file for Google AdMob, copied to the site root as it is |
| `.well-known/assetlinks.json`, `.well-known/apple-app-site-association` | `public/.well-known/` | Let `https://dantech.app/duoly` open Duoly in Love where it is installed; see App links in the deployment guide |

`layout.tsx` loads the text fonts, preloads the self-hosted icon font, sets default metadata, and renders `SiteHeader`, the page,
`SiteFooter` and `ScrollOnNavigate`.

## Navigation and scrolling

URLs end with a slash (`trailingSlash: true`; route constants in `src/lib/routes.ts`), so the export is
`about/index.html` and works on any static host. `isSamePath` compares paths with or without the slash.

`SiteLink` wraps `next/link` with `scroll={false}`:

- to another page: records a scroll intent for that path (`src/lib/scroll.ts`); `ScrollOnNavigate` applies it
  after the new page renders — top of page instantly, or a smooth scroll to the anchor just below the header;
- to the current page: cancels the navigation, updates the URL with `history.replaceState`, smooth-scrolls.

The clearance is 72 px on desktop and the measured header height + 3 px when the nav wraps on phones.
`ScrollOnNavigate` keeps it in `--anchor-offset` (used by `html { scroll-padding-top }`) and re-aligns a
section opened directly by URL hash. Smooth scrolling becomes instant under reduced motion. Back/forward
navigation finds no intent for its path, so the browser's own scroll restoration applies.

`src/lib/metadata.ts` builds each page's title, description, canonical URL and Open Graph/Twitter cards. A page about
one product passes its own `image` for the share card (the game page uses the app icon); the others share the studio mark.

## SEO and structured data

All of it is produced at build time and lands in the static HTML.

- `src/app/sitemap.ts` lists `Object.values(routes)` (no `lastmod`, see the README) and `src/app/robots.ts` allows everything and names the sitemap. Both are `force-static`.
- `pageMetadata()` also sets the robots tags (`index, follow` and Googlebot's large-preview directives). Only pages built with it get them, so `not-found.tsx` keeps Next's lone `noindex`; setting robots in the root layout gave the 404 page two conflicting tags.
- `unlistedRoutes` (`src/lib/routes.ts`) holds the pages left out of all of it on purpose. `unlistedPageMetadata()` gives them noindex and a share card, and neither a canonical address nor `og:url`, since their query matters.
- `src/lib/structured-data.ts` builds the JSON-LD; `components/json-ld.tsx` writes it into a `<script type="application/ld+json">` (`toJsonLd` escapes `<`, so no value can close the tag). `layout.tsx` renders `siteGraph()` (Organization with its social profiles and the founder, plus WebSite) on every page, and pages add `breadcrumbs()`, `productsGraph()`, `faqPage()` or `gamePage()`. Page nodes refer to the studio by `@id`, which resolves on the same page.
- Share cards (Open Graph and Twitter) are 1200×630 pictures in `public/assets/share/`, rendered by `scripts/make-share-images.mjs` from the HTML templates in `scripts/share-images/` and committed; `pageMetadata()` defaults to the studio's card and adds `twitter:image` with the `summary_large_image` card. `tests/seo.spec.ts` decodes each card to check its size and weight.
- `src/app/llms.txt/route.ts` (`force-static`) writes `out/llms.txt` from `src/lib/llms.ts`, which reads the same content as the pages and the markup: `pageDescriptions` in `src/content/pages.ts` (each page's meta description and its line in llms.txt), `apps`, `game` and `storeLinks`. `public/_headers` sends it as `text/plain; charset=utf-8`, so the accented letters in it (Kim Tài) are read correctly.
- `pageNames` in `src/lib/routes.ts` names each page in breadcrumbs; a page's `<title>` starts with its name (a test checks it). `apps` in `content/products.ts` is where the apps' names and descriptions live: Duoly in Love and Kim Tài, read by the products page and by the markup, and 1010!, read by the home card and llms.txt. `gamePage()` links Garage to AGI's Google Play listing (`sameAs`, `installUrl`) and still states no offer or rating.

## Client components

`nav-links.tsx` (active-page dot), `site-link.tsx`, `scroll-on-navigate.tsx`, `current-year.tsx`,
`contact-form.tsx`, `faq-list.tsx`, `home/newsletter-form.tsx`. Everything else renders at build time.

## Styling

Global tokens and animation utilities live in `src/app/globals.css`; each area has a CSS Module
(`home/home.module.css`, `products/products.module.css`, `about.module.css`, `idle-ai-tycoon/game.module.css`, …) and
shared atoms are in `components/ui.module.css`. The static export ships one stylesheet to every page, so a module's rules
reach pages that do not use them. See [design-guidelines.md](design-guidelines.md).

## Content

Copy that repeats or is data-like sits in `src/content/` (`site.ts` links, store listings and socials, `home.ts`,
`products.ts` with the apps, `faq.ts`, `pages.ts` with each page's description, `idle-ai-tycoon.ts` for every word of the game page and its home card); one-off prose stays in the page components.

`components/store-button.tsx` is the light store badge (Google Play, App Store) used by the products sections, the 1010!
home card and the game page (hero, install bar, closing section). `lib/qr-code.ts` is a small QR Code encoder (byte mode,
level M, versions 1 to 6) that `idle-ai-tycoon/store-qr-codes.tsx` runs at build time, so the page ships finished SVGs.
The invite page alone runs it in the browser, where its code is known.

## Tests (`tests/`)

- `site.spec.ts` — every page renders without console errors (also with the clock a year past the build);
  per-page share metadata; active nav state; product deep links, same-page links and direct hash visits land
  below the sticky header (including the wrapped mobile header); reduced motion; new pages open at the top;
  FAQ accordion; the addresses the Rutbreak app links open on its own words; contact mailto contents and focus; newsletter fallback; 404 status, and that a miss is never served from a cache. The game page has its own group: share
  card and sitemap entry, both store links in the hero and closing section, the install bar's visibility, inertness and
  store (one on a phone, both on a computer), the QR codes
  (decoded with Chromium's `BarcodeDetector` where it exists, hidden on touch screens), the questions' answers in the page, no
  ads/purchase/upgrade words (text, alt texts, labels, file names, metadata, JSON-LD, the install bar), the hero link
  below the sticky header, every picture and the pixel font served, hard-edged pixel art, and the font preloaded on that page only.
  The home page's games group checks the marquee names, the 1010! store links (clickable over the tilted phone), the
  Garage to AGI card's link and that card's copy rules.
- `seo.spec.ts` — for every page the sitemap lists: canonical address, title and description length, share tags that match, unique titles, robots tags, valid JSON-LD that points at the studio, breadcrumbs named like the title, and the page-specific markup (apps, FAQ, game). Also `robots.txt` and the 404 `noindex`, that every page under `src/app` is in `routes` or `unlistedRoutes`, and that an unlisted page says noindex and is named by no list and no other page.
- `invite.spec.ts`, `invite.unit.spec.ts`: the invite page per device (buttons and their addresses, with a code, without one and with a bad one), without JavaScript and when the script never arrives, that the code reaches no other host but in the Google Play link and nothing is stored, the share card, the words, 320 to 1280px; and the code's parsing, symbols and links.
- `byte-range.unit.spec.ts` — the Worker script's answer to video range requests (206, 416, If-Range, pass-through).
- `legal-markdown.unit.spec.ts` — the legal Markdown parser, and that Garage to AGI's published policy has sections 1 to 15, its four tables, a date and none of the owner's blanks or notes.
- `structured-data.unit.spec.ts`, `llms.unit.spec.ts`, `qr-code.unit.spec.ts` and `mailto-and-newsletter.unit.spec.ts` — pure logic (no browser): the QR Code's structure (finder and timing patterns, both format copies), the JSON-LD builders and their escaping, the llms.txt layout and its rules (every page listed, no email, the game's line), the mailto builders and the endpoint client. `copy-rules.ts` holds the banned-word lists the game page's tests share.
- `hosting.unit.spec.ts` — the Cloudflare Worker's rule files: one 301 in `public/_redirects` for every folder route in
  `src/lib/routes.ts` (unlisted ones too), and the immutable caching and UTF-8 text rules in `public/_headers`.

Runs on desktop Chrome and a Pixel 7 profile against the static export.
