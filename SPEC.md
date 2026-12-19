# Rebuilding Epsilon Records and the Storybook hub

Target the tree of `epsilon-records/epsilon-web` at local `origin/HEAD → origin/main` **b9fff581d049da3e5f73a7d497ce28db460e76fd**. This describes repository behaviour, with no assertion about current production settings. Deliver two independently publishable sites and the offline checks. The public site helps listeners find music, artists submit demos, and producers and labels find software. The hub lets visitors browse independently published component libraries.

## Scope and source order

Use the tree above for observable parity. Keep its Git history. There was no root SPEC.md there. The earlier knowledge snapshot (`epsilon-web/spec.md`, based on 54f5738) and parts of README.md predate LabelKit, new pages and styling. Use 16 HTML documents, 13 sitemap URLs and 12 analytics paths. There is no /erms/ document or redirect. Keep AudioKit here even though its own communications are independent.

Decision references in `epsilon-records/knowledge` at 9d8ebee0ad616c6107044c47e25668520acf24e3 explain intent. Under `epsilon-web/decisions/`, 0001–0005 and 0008 cover the static site, cutover, badge removal and guide, 0009–0012 cover the home page, email and product scope, and 0013 covers publishing. Under `shared/decisions/`, see 0005 for derived specs, 0011 for manual analytics, 0012–0015 and 0025–0027 for privacy and subscriptions, 0062–0066 for public composition, 0078 for crawlers and 0113–0114 and 0117 for the light redesign. Preserve the static stack from 0002 and the label-first layout from 0009. The old dark design and previous host are historical. Treat this repo as public per AGENTS.md.

**Outside this rebuild** are future LabelKit demo intake, native merchandise and cart work on other branches, a layout generator, product applications, remote stories and vendor administration. There are no local accounts, authenticated routes, database, payments, file uploads, API endpoints, scheduled jobs or CMS.

## Rebuild inputs and order

1. Save the original public content and assets before changing templates. From a checkout with history, use the following read-only export into a new temporary directory. It supplies exact editorial copy, accessible names, links, metadata, legal wording, illustration geometry, tokens, fonts and binary artwork. Keep it outside both output directories.

   ```sh
   base=b9fff581d049da3e5f73a7d497ce28db460e76fd
   reference=$(mktemp -d)
   git archive "$base" public storybook-hub scripts netlify.toml .github | tar -x -C "$reference"
   ```

2. Serve static UTF-8 English HTML at the origin root. Write each page directly in public/, repeating the head, header and footer. Use one authored styles.css plus fonts.css, three small classic scripts and native links. No framework, CSS generator, build step or runtime template fetch. Preserve document order and each main element's text, heading levels, IDs, hrefs, images and alt text from the corresponding export. Carry over preformatted examples literally. Keep the approved price and privacy copy intact. For edits follow AGENTS.md, including metric units, European dates, 24-hour time and restrictions on new vendor copy.
3. Recreate navigation, interactions, metadata and delivery rules below. Build the hub separately. Validate both outputs before an authorised switch. The export can be discarded after comparison. Without history, obtain approved copy, artwork, font files and the hub lockfile from the owner before claiming exact parity.

## Public routes and content

GET a listed directory for a 200 HTML document at `public/<path>/index.html`, with home at `public/index.html`. The first twelve rows are the exact tracked set. Use HTTPS for outbound hosts unless the approved href specifies otherwise. Music links go to `https://epsilonrecords.bandcamp.com`.

| URL | Main content and actions in reading order |
| --- | --- |
| / | Amsterdam kicker, “Beautiful Techno, built in Amsterdam.”, silent bar and 124 BPM caption, introduction, Hear the label to music and Explore the software to #software. Cards 01–03 link to the next three pages. #studio pairs About with label history and the hand-edited weekly archive link to /album/impervious on the music host (Rich Sibley, four tracks, February 2024). Follow with #newsletter and “Music first, always.” listening band. |
| /labelkit/ | Catalogue and rights for independent labels, Free · Label €12/month. Cover releases and recordings, credits, ownership and agreements, consents and analysis, workflow and read-only public API. Both acquisition links open https://labelkit.co. |
| /audiokit/ | Early access audio ML API, webhook or poll. Present analysis, identification, processing and provenance, quickstart and LabelKit relationship. Link to https://audiokit.ai for access and https://audiokit.ai/docs for docs. No job submission here. |
| /epsilon-audio/ | Fifteen free MIT plugins, three instruments and twelve effects, formats and platforms, examples, source and studio story, About, hardware at https://eurorack.epsilonrecords.com, #newsletter, final plugin link. Plugin links go to https://plugins.epsilonrecords.com. |
| /about/ | Founding, late nights, parties, gear, name, software studio with all three product links, community, contact and listening band. |
| /contact/ | Say hello, contact grid for hello@epsilonrecords.com, Discord, /demos/ and press@epsilonrecords.com, nine social destinations matching the home profiles and listening band. |
| /demos/ | Send us your music, email CTA, four instructions at #what-to-send and music links. Use one private stream or download link, artist name, optional real name, location and brief background. No attachments. |
| /nieuwe-groove-collectief/ | Amsterdam sublabel launched in 2024, organic electronic music through funky house, mailto:mari@epsilonrecords.com and logo. |
| /diverse-records/ | Experimental, pop and fusion music, advocacy and equal representation, wordmark and neon artwork. |
| /collective/ | Values, origins, underground artists, community resources and social links. |
| /partners/ | Industry directory of 44 ordered external links from 7digital through iHeartRadio plus plain AS Distro Reporting and Rights 360, preserved from public/partners/index.html. |
| /anr-guide/ | Public onboarding. Keep all ten steps from role and label through networking, tools, administration, goals, learning, involvement, reflection and culture, resource links, welcome and /contact/. |
| /privacy/ | Indexable, untracked notice. Preserve controller and contact, hosting, fonts, analytics, DNS, downloads, local storage, newsletter, emails, outbound links, legal bases, retention, transfers, rights and changes with policy links verbatim. |
| /check-your-inbox/ | Pending confirmation instructions, home and plugins actions. |
| /subscribed/ | Confirmation, monthly frequency and unsubscribe information, same two exits. |
| Missing path | Return 404 with public/404.html, locked-groove static SVG and caption, “There's no page at this address.” and links to home, LabelKit, AudioKit and Contact. |

### Shared shell and responsive behaviour

- Put a focus-revealed skip link to #main first. Header has a decorative inline E mark and Epsilon Records home link, Menu button and Main navigation in order LabelKit, AudioKit, Epsilon Audio, About, Contact and primary Try LabelKit to https://labelkit.co. Mark active main links with aria-current=page. On the five rows from Nieuwe Groove Collectief through the guide, add a Label pages subnav in that order with current state and finish with the releases band (guide uses a contact band).
- Footer repeats brand, Amsterdam descriptor, theme control, first five main links, Demos, Privacy (current on its page), Bandcamp, https://www.instagram.com/epsilonrecords/ and https://discord.gg/srS5ztY, then © 2015–2026 Epsilon Records and a quiet full-width line linking https://epsilonchess.org, “Epsilon Chess, from the Epsilon Records software studio”, with a decorative pawn (not on the disabled merch shells). Keep native keyboard order, visible focus rings, labelled sections, semantic lists and real anchors.
- Match public/styles.css including its final overrides and mirrored shared/design/tokens.css and components.md conventions. Root data-product=label-site. Lime #c6f432, 18% accent mixed into white ground, white surfaces, black ink, 2 px outlines, 5 px corners and 4 px hard shadows on both axes. Dark ground #17191d and surface #2a2e36. Keep black on accent. Use Space Grotesk body/headings and JetBrains Mono labels, uppercase kickers, numbered pills, underlined links and full-width lime action bands. Hover/press buttons translate into their shadow and lose it.
- Centre a 1200 px wrapper with 32 px side padding. Product heroes pair copy and fact lists 7:5. Home poster spans the width with a 14ch heading scaled by clamp(2.375rem, -0.3rem + 9.2vw, 8rem), then two-column lede/actions. Cards and footer use three columns, features and splits two. Keep prose within 72ch. At ≤1000 px stack heroes, hero foot, cards, content grids, partner and value lists and footer. At ≤760 px stack features, splits and contact cells. At ≤640 px use 20 px gutters, 44/48 px hero vertical padding, 56 px section padding, 18 px lede, home heading clamp(2.125rem, 9.75vw, 2.375rem) and 160 px groove illustration. Allow CTA and signup rows to wrap.
- Home bar is aria-hidden with 16 bordered 48 px high cells. First stays lime, later cells flash lime once for 242 ms each, starting at zero-based index × 121 ms, fading after 45%. At ≤640 px show only the first eight at 28 px high with 6 px gaps. Reduced motion leaves a static first accent, removes animation and smooth scrolling and zeros transition durations.
- Load /nav.js deferred. Only at ≤760 px with scripting enabled collapse #site-nav and show .nav-toggle controlling it. Start aria-expanded=false, click toggles that string and .is-open together. Escape while open closes and focuses Menu. Entering ≥761 px resets closed state while CSS shows desktop links. With scripting disabled links wrap. No persistence or modal trap.
- Load /theme.js synchronously in head before paint. Read localStorage key `theme`. Missing, invalid or unreadable means light even on a dark OS. Remove root data-theme for light, otherwise set dark or system, with system following prefers-color-scheme dynamically. On DOMContentLoaded insert a Theme fieldset into [data-theme-switch] with labelled Light, Dark and System radios named theme, lowercase values, current checked, 44 px minimum targets. Apply on change then try to save that word only. Failed writes leave the page usable. No initial write, no cookies, no switch without JS.

## External interfaces and failure handling

**Email.** Use native mailto links. The demo CTA is `mailto:demos@epsilonrecords.com?subject=Demo%3A%20`. Ask for artist and track after the prefilled prefix. Show the plain address too so visitors can copy it without a configured client. Sending and delivery happen outside the site.

**Newsletter.** Only home and Epsilon Audio carry the following form. The opening tag is compared literally in scripts/check-analytics.mjs. Include nearby monthly frequency, unsubscribe and provider disclosure with /privacy/ link.

```html
<form id="signup-form" action="https://app.kit.com/forms/10170855/subscriptions" method="post" target="_blank" rel="noopener">
  <label class="sr-only" for="signup-email">Email address</label>
  <input type="email" name="email_address" id="signup-email" placeholder="you@example.com" required autocomplete="email">
  <button class="btn btn-primary" type="submit">Subscribe</button>
</form>
```

Empty or malformed email fails native validation. A valid test value `listener+demo@example.com` produces application/x-www-form-urlencoded body `email_address=listener%2Bdemo%40example.com` in a new browsing context. Original page remains. Kit must own the Epsilon list, double opt-in, unsubscribe, redirects to the apex /check-your-inbox/ after submission and /subscribed/ after email confirmation, and all provider errors. Pending page advises checking spam. These are static pages accessible directly, with no status verification, local email storage, AJAX, provider script, retry or success inference. Test by intercepting the request.

**Analytics.** Place exactly `<script src="/analytics.js" defer></script>` once on each tracked page, nowhere else. Mirror scripts/analytics-contract.mjs trackedPaths in public/analytics.js. Require manual installation only. Keep the approved public identifier in the single `token` slot, empty disables, otherwise exactly 32 hexadecimal characters. Never add keys to HTML. Run the following checks on load and silently return on any failure or exception.

1. Parse location.href and the name of the sole performance navigation entry independently. Both must be nonempty absolute HTTPS URLs on https://epsilonrecords.com, without credentials or raw ? or # even empty, and with parsed pathname exactly in the set. They need not equal each other. document.referrer must be a string, either empty or passing the same rules with any HTTPS origin.
2. Skip if window.__epsilonAnalyticsInstalled or an existing script with data-cf-beacon or src containing cloudflareinsights.com/ is present. Otherwise create a deferred script for https://static.cloudflareinsights.com/beacon.min.js with no-referrer and data-cf-beacon equal to JSON.stringify({token, spa:false}). Set the flag before appending to head. Beacon availability never gates content. No history rewriting, client routing or custom event pipeline.
3. With a synthetic valid identifier, current and original https://epsilonrecords.com/about/ and referrer https://example.org/ yield one append across two executions. Changing only original to the same URL with a trailing ? yields zero. A referrer ending /private/, missing timing API, localhost, preview, /privacy/ or direct /#software also yields zero. Following an in-page anchor does not reload the script.

## Discovery and assets

Use UTF-8, lang=en, device-width viewport at scale 1 with viewport-fit=cover, title, description, theme colour #f5fdda and absolute canonical matching the directory URL except on 404. Mark both newsletter result pages and 404 with robots noindex. The other 13 have website Open Graph and summary_large_image Twitter metadata including page-specific text, shared https://epsilonrecords.com/images/og.png (1200 × 630) and OG image alt. Preserve JSON-LD as data. Home Organization has id https://epsilonrecords.com/#organization, founder Nate Houk, 2015, Amsterdam NL, slogan Beautiful Techno, contact, logo and nine sameAs links. Other indexable pages have two-item BreadcrumbList (home then page). Products also have SoftwareApplication with publisher reference and external URL, including Epsilon Audio's zero EUR Offer.

- Keep public/robots.txt allowing * at / and naming https://epsilonrecords.com/sitemap.xml. List the 13 canonical URLs there in table order with lastmod 2026-11-14 for both sublabels, partners and guide, 2026-11-12 otherwise. Maintain dates by hand as content changes.
- Preserve public/llms.txt introduction, disambiguation, label and software entries and Elsewhere profiles. Use absolute links, internal destinations on canonical sitemap paths, e.g. `- [Contact](https://epsilonrecords.com/contact/): email, and the label on socials`. Elsewhere must match sameAs exactly. Reject empty or generic descriptions and over 30% unmatched distinct description words against page content (strip URLs, lowercase, match `[a-z&][a-z&-]{4,}`).
- Copy favicon.ico, favicon.svg, apple-touch-icon.png, icon-192.png, icon-512.png, images/logo.png, images/og.png and images/labels/{nieuwe-groove-collectief-logo,diverse-records-wordmark,diverse-records-neon}.png. Link site.webmanifest with Epsilon Records / Epsilon names, both square PNG sizes, browser display and theme/background #f5fdda.
- Load /fonts.css before /styles.css. Retain fonts/LICENSE.txt and eight local WOFF2 files from the original font packages, both families × weights 500 and 700 × latin and latin-ext, unicode ranges and swap fallback. scripts/selfhost-fonts.mjs is historical and would overwrite current declarations. Do not run it.

## HTTP delivery and migration

Root netlify.toml publishes public/ with empty build command. Preserve these 16 ordered rules, including distinction between forced and ordinary matches.

| Request | Expected response |
| --- | --- |
| HTTPS www.epsilonrecords.com/* or epsilonrecords.nl/* | Forced 301 to https://epsilonrecords.com/:splat preserving path and query |
| /epsilon-records | 301 to / |
| /about, /contact, /nieuwe-groove-collectief, /diverse-records, /collective, /partners, /anr-guide | 301 to same path with trailing slash |
| /merch and /merch/* | Forced 301 to https://epsilonrecords.bandcamp.com without product suffix |
| /join, /onboarding, /cart, /account/* | 410 Gone with / as configured target, no redirect |

Require external DNS, valid TLS, host attachment and www.epsilonrecords.nl alias handling (only bare .nl is explicit in the file). Keep host badge disabled. On /* send the following headers.

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self' https://cloudflareinsights.com; form-action 'self' https://app.kit.com; frame-ancestors 'none'; base-uri 'self'; object-src 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

Add Cache-Control `public, max-age=0, must-revalidate` for /styles.css (unchanged ETag may return 304) and `public, max-age=86400` for /favicon.svg. Keep executable JS, handlers and styles external.

## Storybook at storybook.epsilonrecords.com

Separate public Netlify site epsilon-storybook based in storybook-hub/. Keep package.json private ESM, package-lock.json and dev dependencies storybook and @storybook/html-vite ^10.6.7, vite ^8.3.8. Use Node 22.12.0 or later in the 22.x series for the locked Vite and Rolldown packages. Run `npm ci` there then `npm run storybook` for port 6007 or `npm run build` for dist/. Hosting runs `npm ci && npm run build` and publishes dist/. Never include that output in public/.

- .storybook/main.js uses @storybook/html-vite with empty options and ../stories/*.stories.js. Compose sidebar refs `labelkit` (LabelKit, https://storybook.labelkit.co) and `audiokit` (AudioKit, https://storybook.audiokit.ai).
- stories/welcome.stories.js exports Epsilon/Welcome with padded layout and Overview rendering an “Epsilon Storybook” main in system sans, 40em maximum and 1.5 line height. Explain separate builds, sidebar browsing and made-up data only. List links to both ref roots with trailing slash and target=_top to exit the preview iframe.
- External product owners supply live story indexes, previews and Access-Control-Allow-Origin for https://storybook.epsilonrecords.com. Missing or blocked refs produce sidebar errors. Welcome and direct links remain independent. Check availability before adding refs. No private data or password gate.
- storybook-hub/netlify.toml sets HSTS max-age=63072000 with includeSubDomains, nosniff and strict-origin-when-cross-origin as above and X-Robots-Tag noindex on /*.

## Operations and acceptance

From repo root, no package install for the label site. Use Node 22 as in .github/workflows/ci.yml. Python serves files only and cannot validate host routing, production headers or custom error handling.

```sh
node scripts/check.mjs
node scripts/check-analytics.mjs
node scripts/check.mjs --release
python3 -m http.server 8000 -d public
```

The middle command loads an exporting module. Both check.mjs runs actually invoke checkAnalytics(), scripts/check-csp.mjs with check-csp.test.mjs and description fixtures. Expect exit 0, analytics guard success, 34 bad and 12 good CSP fixtures classified and “check ok: 16 pages, 13 sitemap urls”. Broken local links, missing required assets or metadata, missing privacy footer, policy or discovery drift and conflicting redirects must fail. data-placeholder warns, data-required with a fact name warns normally and fails release. Optional scripts/analytics.browser.mjs needs PLAYWRIGHT_MODULE pointing at an existing Playwright entry and installed Chrome. Keep it separate from offline CI.

GitHub Actions runs the first and third commands on pull requests and main pushes with read-only contents on ubuntu-latest. Netlify's GitHub links handle publishing from main. Both ignore deploy previews unless branch ends -preview. For nonempty, different cached and current refs skip the label build if only storybook-hub changed and skip the hub if its directory is unchanged. Equal or absent cached refs permit uncached builds subject to preview policy. Configuration names are CONTEXT, HEAD, CACHED_COMMIT_REF, COMMIT_REF and hub NODE_VERSION. No runtime secrets required. Preserve monthly grouped npm and Actions updates in .github/dependabot.yml.

### Parity checklist for the replacement

- [ ] Run offline checks above. Compare all 16 pages' main text, anchors, forms, metadata, structured data and binary assets with the pinned export. In a disposable copy remove a footer privacy link and expect failure. Restore it, add a data-required marker and expect only release to fail.
- [ ] Compare at 1280, 1000, 761, 760, 640 and 390 px. Check no horizontal clipping, bar count and motion, skip link, focus order, phone open → Escape → focus, open → desktop → phone closed, script-disabled links and dark OS with no preference → light → System → dark. Reload and repeat with storage denied.
- [ ] Exercise the intercepted signup, direct status pages, demo subject and positive and negative analytics cases above. Confirm the only form locations and the four untracked documents independently of automated checks.
- [ ] On an authorised hosting replica verify www /about/?x=1 retains the query at apex, /partners redirects once, /merch/item loses its suffix, /account/example returns 410 and /missing returns custom 404. Verify header and cache rules and crawler files.
- [ ] Build the hub separately and check Welcome, sidebar loading, simulated missing ref and full-window links. Verify path-based build skips for label-only and hub-only changes.
- [ ] Before cutover have owners verify both site mappings, vendor redirects, mailboxes, beacon configuration and remote CORS. Keep URLs, theme key, lists and original Git history. No subscriber migration or database import. Retain prior outputs for independent rollback by the authorised operator if any route, integration or rendering regresses. Workers must not merge, deploy or change production settings. Price, privacy, analytics and newsletter changes require explicit scope under AGENTS.md.
