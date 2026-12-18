// Run against a local static server only. See MERCH.md.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
fs.mkdirSync("/tmp/fwshots", { recursive: true });
const base = "http://127.0.0.1:8117";
const img = "https://imgproxy.fourthwall.com/";
const images = [{ url: img + "front" }, { url: img + "back" }];
const browserTest = async (browser) => {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  let active = false,
    mode = "",
    price = 25,
    left = 3,
    requests = 0;
  const config = {
    approved: true,
    token: "fixture",
    collections: ["label"],
    checkoutHost: "mock.invalid",
    currencies: ["USD", "GBP"],
    releases: { "https://epsilonrecords.bandcamp.com/album/impervious": "tee" },
  };
  const products = (currency) =>
    ["tee", "cap"].map((slug, i) => ({
      id: slug,
      slug,
      name: i ? "Studio cap" : "Archive tee",
      description: "Test fixture · Cotton",
      type: "PRODUCT",
      state: { type: "AVAILABLE" },
      access: { type: "PUBLIC" },
      images,
      variants: ["S", "M", "L"].map((size, j) => ({
        id: slug + j,
        name: size,
        unitPrice: {
          value: price + i + j + (currency === "GBP" ? -3 : 0),
          currency,
        },
        stock: { type: "LIMITED", inStock: j === 2 ? 0 : left },
        attributes: {
          size: { name: size },
          color: { name: j ? "Ink" : "Lime" },
        },
        images: [images[j % 2]],
      })),
    }));
  const csp = fs
    .readFileSync("netlify.toml", "utf8")
    .match(/Content-Security-Policy = "(.+)"/)[1];
  await page.route("**/*", async (r) => {
    const u = new URL(r.request().url());
    if (u.origin === base) {
      const response = await r.fetch();
      if (active && u.pathname === "/nav.js")
        return r.fulfill({
          response,
          body: (await response.text()).replace(
            /const shop = \{[\s\S]*?\n  \};/,
            "const shop = " + JSON.stringify(config) + ";",
          ),
        });
      return r.fulfill({
        response,
        headers: { ...response.headers(), "content-security-policy": csp },
      });
    }
    if (u.href.startsWith(img))
      return r.fulfill({
        path:
          u.pathname === "/front"
            ? "public/images/logo.png"
            : "public/icon-512.png",
      });
    if (u.hostname === "mock.invalid")
      return r.fulfill({ body: "Mock checkout" });
    if (u.hostname !== "storefront-api.fourthwall.com") return r.abort();
    requests++;
    const currency = u.searchParams.get("currency");
    assert.equal(u.searchParams.get("storefront_token"), "fixture");
    const list = products(currency);
    const headers = { "access-control-allow-origin": "*" };
    if (u.pathname === "/v1/carts") {
      const items = r
        .request()
        .postDataJSON()
        .items.map(({ variantId, quantity }) => ({
          quantity,
          variant: list
            .flatMap((p) => p.variants)
            .find((v) => v.id === variantId),
        }));
      if (mode === "mismatch") items.pop();
      return r.fulfill({ headers, json: { id: "test", items } });
    }
    assert.equal(u.pathname, "/v1/collections/label/products");
    if (mode === "error") return r.fulfill({ headers, status: 503 });
    const n = Number(u.searchParams.get("page"));
    return r.fulfill({
      headers,
      json: {
        results: mode === "empty" ? [] : [list[n]],
        paging: { hasNextPage: n === 0 },
      },
    });
  });
  async function check(name) {
    await page.evaluate(() => window.scrollTo({top: 0, behavior: "instant"}));
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({
      path: "/tmp/fwshots/" + name + ".png",
      fullPage: true,
    });
    const axe = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
    await page.evaluate(axe);
    const violations = await page.evaluate(async () =>
      (await axe.run()).violations.map((v) => [
        v.id,
        v.nodes.map((n) => n.target),
      ]),
    );
    console.log(name, JSON.stringify(violations));
    assert.deepEqual(violations, []);
  }
  const click = (text) => page.getByText(text, { exact: true }).first().click();
  const wait = (text) =>
    page.getByText(text, { exact: false }).first().waitFor();
  const goto = (path) => page.goto(base + path);
  await goto("/merch/");
  assert.equal(requests, 0);
  assert.equal(await page.locator('#site-nav a[href="/merch/"]').count(), 0);
  active = true;
  await goto("/");
  await wait("Shop Archive tee");
  await click("View all merch");
  await wait("Studio cap");
  await check("catalog");
  await page.getByLabel("Currency").selectOption("GBP");
  await wait("£22.00");
  await click("Archive tee");
  await page.getByLabel("Show view 2").click();
  assert(
    (await page.locator(".merch-detail img").getAttribute("src")).endsWith(
      "back",
    ),
  );
  await page.locator(".merch-detail select").selectOption("tee2");
  assert(await page.getByText("Add to cart").isDisabled());
  await page.locator(".merch-detail select").selectOption("tee1");
  await check("detail");
  await click("Add to cart");
  await click("All merch");
  await click("Studio cap");
  await click("Add to cart");
  await page.reload();
  await click("+");
  await wait("Subtotal £69.00");
  await page.setViewportSize({ width: 360, height: 800 });
  await check("mobile");
  left = 1;
  await click("Checkout");
  await wait("Quantity unavailable");
  await click("−");
  price++;
  await click("Checkout");
  await wait("Subtotal £48.00");
  mode = "mismatch";
  await click("Checkout");
  await wait("Checkout unavailable");
  await click("Remove");
  mode = "";
  await click("Checkout");
  await page.waitForURL(
    "https://mock.invalid/checkout/?cartId=test&cartCurrency=GBP",
  );
  mode = "error";
  await goto("/merch/");
  await wait("Try again");
  mode = "empty";
  await click("Try again");
  await wait("No merch available yet");
  await click("Remove");
  await wait("Your cart is empty");
  assert.deepEqual(errors, []);
  console.log("Mock checkout and recovery passed");
};
chromium
  .launch({ executablePath: process.env.CHROMIUM })
  .then(async (browser) => {
    try {
      await browserTest(browser);
    } finally {
      await browser.close();
    }
  });
