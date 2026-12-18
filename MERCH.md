# Merch activation

The checked-in configuration is off. Navigation reads the same-origin /merch/config.json with caching disabled. No store module, Fourthwall API calls, cart storage, navigation link or promotion runs until configured and approved. Direct visits to /merch/ and /merch/product/?slug=… show an unavailable message. Both shells remain untracked, noindex and outside the sitemap.

## Before launch

1. Obtain approval for a curated collection and every item, variant, description, image, price, release association and currency. Membership is the approval boundary. Keep unapproved items out of these collections, including after launch. Do not select the automatic all collection.
2. In an isolated local copy of public/merch/config.json set token to the **public Storefront token** from [developer settings](https://docs.fourthwall.com/storefront/getting-started). Anyone can read it. Never paste a platform key, secret, OAuth credential or payment credential here. Set checkoutHost to the shop’s verified bare checkout hostname, collections to an array of approved handles and currencies to supported ISO codes, default first. Optional releases maps exact album URLs on the homepage to product slugs. There are no individual release pages.
3. Enable approved locally only for authorised validation. Check [collection pagination](https://docs.fourthwall.com/storefront/products), [API schema](https://docs.fourthwall.com/open-api-docs/storefront.json) and [hosted checkout](https://docs.fourthwall.com/storefront/cart-checkout-tutorial). Confirm browser cross-origin access, image origins and checkout domain against the actual shop. Only imgproxy.fourthwall.com images are accepted. Review any necessary exact origin changes in both store.js and netlify.toml.
4. Verify public items only, descriptions, gallery, sizes, sold-out and limited stock. Check the mobile menu, keyboard focus, screen reader announcements, reload, back navigation, blocked storage and slow or offline requests. Confirm every supported currency against hosted checkout, including mixed quantities, changed stock and changed prices. Stop before payment or order submission. Check return links, shipping, tax and privacy requirements with the owner.
5. Review live image weight, layout shifts and loading time on mobile. Confirm indexing policy separately. Static social metadata is generic, product titles and canonical links update in JavaScript. Keep noindex until approved metadata and discovery are ready. Submit activation for separate review. Disable by publishing approved set to false through the normal review process. Existing pages check the entire configuration before refreshing listings at checkout, before creating a cart and before redirecting. A change or failed read stops the handoff and requires a reload. Old listings can remain visible until reload. Client checks cannot revoke issued carts, stop a request already in flight or prevent direct API access with a public token. Confirm provider-side controls separately.

## Behaviour and limits

The client reads all pages of the configured collections (50 per request, maximum 100 pages per collection), merges by ID and resolves detail links only inside that set. Intended for small catalogs. The homepage shows up to three items. Only regular products are supported. Size and colour share one selector to avoid impossible combinations. Descriptions display as text. No bundles, customisation, membership pricing or client-side exchange rates.

Storage contains currency and variant IDs with quantities up to 99 per line. Currency uses a separate storage key. Web Locks serialize line edits against the latest saved cart, and storage events refresh other tabs. Currency changes apply to the current tab and future loads. Without writable storage or Web Locks the cart lasts only on the current page. Missing variants require removal. Each checkout attempt fetches fresh listings and creates a fresh cart only after local checks. The API receives currency as a query parameter and items in the POST body per the OpenAPI contract. Mismatches stop the redirect. Checkout determines final amounts and stock. The local cart survives handoff because this static client cannot confirm purchase. Remove completed items manually.

## Local verification

Run the repository checks in AGENTS.md plus the release check. For optional browser tests install Playwright and axe-core outside the repository. No production dependencies or build step.

```sh
node scripts/check.mjs
node scripts/check-analytics.mjs
node scripts/check.mjs --release
npm install --prefix /tmp/fwtools playwright axe-core @netlify/dev@5.2.9
cp scripts/test-merch-routing.mjs /tmp/fwtools/
node /tmp/fwtools/test-merch-routing.mjs
/tmp/fwtools/node_modules/.bin/playwright install chromium
python3 -m http.server 8117 --bind 127.0.0.1 --directory public
# In another terminal
NODE_PATH=/tmp/fwtools/node_modules node scripts/test-merch.cjs
```

Run the routing test from the repo root with Node 22.12 or newer. It uses the Netlify emulator to exercise the actual redirect rules and static files. Existing catalog, product, module and configuration files take precedence over the non-forced legacy 301 fallback. The Python server alone cannot test redirects.

CHROMIUM can point to an existing executable. Browser interception supplies test configuration, product data, local logo images and a fake checkout. Screenshots go to /tmp/fwshots. No account is needed. The test applies the site CSP and checks horizontal overflow and axe findings at desktop and mobile widths. These checks do not measure real network performance or replace manual assistive technology testing.
