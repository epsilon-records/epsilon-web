function el(tag, text, props = {}) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  return Object.assign(node, props);
}
const link = (text, href) => el("a", text, { href, className: "link" });
const button = (text, onclick, label = text) =>
  el("button", text, { onclick, ariaLabel: label, className: "btn" });
const optionName = (v) =>
  [v.attributes?.color?.name, v.attributes?.size?.name]
    .filter(Boolean)
    .join(" / ") || v.name;
const stock = (v) =>
  v.stock?.type === "UNLIMITED"
    ? Infinity
    : v.stock?.type === "LIMITED"
      ? v.stock.inStock
      : 0;
function photo(image, alt) {
  if (!image?.url?.startsWith("https://imgproxy.fourthwall.com/"))
    return el("span", "Image unavailable");
  const img = el("img", null, { alt, loading: "lazy", src: image.url });
  img.onerror = () => img.replaceWith(el("span", "Image unavailable"));
  return img;
}

export async function start(shop, readShop) {
  const catalog = document.querySelector("#catalog");
  const cart = document.querySelector("#cart");
  const notice = document.querySelector("#notice");
  const key = "merch:" + shop.checkoutHost;
  let currency = shop.currencies[0],
    lines = [],
    products = [];
  const currencyKey = key + ":currency";
  let persistent = Boolean(navigator.locks);
  function readLines() {
    if (!persistent) return lines;
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(key));
    } catch {
      return lines;
    }
    const seen = new Set();
    if (!Array.isArray(saved?.lines)) return [];
    return saved.lines.filter((line) => {
      if (
        typeof line?.id !== "string" ||
        seen.has(line.id) ||
        !Number.isInteger(line.quantity) ||
        line.quantity < 1 ||
        line.quantity > 99
      )
        return false;
      seen.add(line.id);
      return true;
    });
  }
  try {
    const savedCurrency = localStorage.getItem(currencyKey);
    if (shop.currencies.includes(savedCurrency)) currency = savedCurrency;
  } catch {
    persistent = false;
  }
  lines = readLines();

  const money = (value) =>
    new Intl.NumberFormat("en", { style: "currency", currency }).format(value);
  async function api(path, items) {
    const query = new URLSearchParams({
      storefront_token: shop.token,
      currency,
    });
    const response = await fetch(
      "https://storefront-api.fourthwall.com/v1/" +
        path +
        (path.includes("?") ? "&" : "?") +
        query,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
        ...(items && {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
        }),
      },
    );
    if (!response.ok) throw Error("Store unavailable");
    return response.json();
  }
  async function collect(handle) {
    const list = [];
    for (let page = 0; page < 100; page++) {
      const { results, paging } = await api(
        "collections/" +
          encodeURIComponent(handle) +
          "/products?page=" +
          page +
          "&size=50",
      );
      for (const p of results) {
        if (p.type !== "PRODUCT" || p.access?.type !== "PUBLIC") continue;
        for (const v of p.variants) {
          if (
            v.unitPrice.currency !== currency ||
            !Number.isFinite(v.unitPrice.value) ||
            v.unitPrice.value < 0
          )
            throw Error("Invalid price");
        }
        if (p.variants.length) list.push(p);
      }
      if (!paging.hasNextPage) return list;
    }
    throw Error("Collection too large");
  }
  async function load() {
    const lists = await Promise.all(shop.collections.map(collect));
    products = [...new Map(lists.flat().map((p) => [p.id, p])).values()];
  }
  const available = (p, v) => (p.state.type === "AVAILABLE" ? stock(v) : 0);
  const detailURL = (p) => "/merch/product/?slug=" + encodeURIComponent(p.slug);
  function cards(list) {
    const grid = el("div", null, { className: "merch-grid" });
    for (const p of list) {
      const a = el("a", null, { href: detailURL(p) });
      const prices = p.variants
        .filter((v) => available(p, v) > 0)
        .map((v) => v.unitPrice.value);
      const price = prices.length
        ? (new Set(prices).size > 1 ? "From " : "") + money(Math.min(...prices))
        : "Sold out";
      a.append(photo(p.images[0], ""), el("strong", p.name), el("span", price));
      grid.append(a);
    }
    return grid;
  }
  if (!catalog) {
    await load();
    if (!products.length) return;
    const section = el("section", null, { className: "wrap section rule" });
    section.append(
      el("h2", "Merch"),
      cards(products.slice(0, 3)),
      link("View all merch", "/merch/"),
    );
    document.querySelector("#newsletter")?.closest("section").before(section);
    for (const a of document.querySelectorAll("main a")) {
      const p = products.find((p) => p.slug === shop.releases[a.href]);
      if (p && p.variants.some((v) => available(p, v) > 0))
        a.closest("p")?.after(link("Shop " + p.name, detailURL(p)));
    }
    return;
  }

  // A history snapshot may predate edits on another product page.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) location.reload();
  });

  const toolbar = el("div", null, { className: "merch-row" });
  const selector = el("select", null, { ariaLabel: "Currency" });
  for (const code of shop.currencies)
    selector.add(new Option(code, code, false, code === currency));
  selector.onchange = () => {
    currency = selector.value;
    try {
      localStorage.setItem(currencyKey, currency);
    } catch {
      notice.textContent = "Currency cannot be saved on this device.";
    }
    refresh();
  };
  const jump = link("Cart", "#cart");
  toolbar.append(link("All merch", "/merch/"), selector, jump);
  catalog.before(toolbar);
  cart.tabIndex = -1;

  function detail(p) {
    document.title = p.name + " — Epsilon Records";
    document.querySelector("h1").textContent = p.name;
    document.querySelector("link[rel=canonical]").href = detailURL(p);
    const panel = el("div", null, { className: "merch-detail" });
    const gallery = el("div"),
      info = el("div");
    const variants = el("select", null, { ariaLabel: "Colour and size" });
    for (const v of p.variants)
      variants.add(
        new Option(
          optionName(v) + (available(p, v) > 0 ? "" : " — Sold out"),
          v.id,
        ),
      );
    variants.selectedIndex = Math.max(
      0,
      p.variants.findIndex((v) => available(p, v) > 0),
    );
    const price = el("p", null, { role: "status" });
    const add = button("Add to cart", async () => {
      const v = p.variants[variants.selectedIndex];
      await change(v.id, 1);
      cart.focus();
    });
    add.classList.add("btn-primary");
    function choose() {
      const v = p.variants[variants.selectedIndex];
      const count = available(p, v);
      price.textContent =
        money(v.unitPrice.value) +
        " · " +
        (count > 0 ? "In stock" : "Sold out");
      add.disabled = !(count > 0);
      const images = [
        ...new Map(
          [...(v.images || []), ...p.images].map((i) => [i.url, i]),
        ).values(),
      ];
      const controls = el("div", null, { className: "merch-row" });
      const frame = el("div");
      const show = (i) =>
        frame.replaceChildren(photo(images[i], p.name + " — view " + (i + 1)));
      if (images.length > 1)
        images.forEach((_, i) =>
          controls.append(button(i + 1, () => show(i), "Show view " + (i + 1))),
        );
      show(0);
      gallery.replaceChildren(frame, controls);
    }
    variants.onchange = choose;
    choose();
    const label = el("label", "Colour and size");
    label.append(variants);
    info.append(
      label,
      price,
      add,
      el("p", p.description.replace(/<[^>]*>/g, " ")),
    );
    panel.append(gallery, info);
    catalog.replaceChildren(panel);
  }
  function render() {
    if (location.pathname.includes("/product/")) {
      const slug = new URLSearchParams(location.search).get("slug");
      const p = products.find((p) => p.slug === slug);
      if (p) detail(p);
      else catalog.textContent = "This item is no longer available.";
    } else if (products.length) catalog.replaceChildren(cards(products));
    else catalog.textContent = "No merch available yet.";
    drawCart();
  }
  const quantity = (id) => lines.find((l) => l.id === id)?.quantity || 0;
  function resolve({ id, quantity }) {
    const p = products.find((p) => p.variants.some((v) => v.id === id));
    const v = p?.variants.find((v) => v.id === id);
    return {
      id,
      quantity,
      v,
      name: v ? p.name + " · " + optionName(v) : "Unavailable item",
      limit: v ? Math.min(99, available(p, v)) : 0,
    };
  }
  // Serialize edits across tabs. Apply deltas to the current saved lines,
  // never to the quantities captured when a button was rendered.
  function change(id, delta) {
    function edit() {
      lines = readLines();
      const n = delta === 0 ? 0 : quantity(id) + delta;
      if (n < 0 || (delta > 0 && n > resolve({ id }).limit)) {
        notice.textContent = "No more available.";
        drawCart();
        return;
      }
      const line = lines.find((l) => l.id === id);
      if (!n) lines = lines.filter((l) => l.id !== id);
      else if (line) line.quantity = n;
      else lines.push({ id, quantity: n });
      if (persistent) {
        try {
          localStorage.setItem(key, JSON.stringify({ lines }));
        } catch {
          persistent = false;
        }
      }
      notice.textContent = persistent
        ? "Cart updated."
        : "Cart saved on this page only.";
      drawCart();
    }
    return persistent ? navigator.locks.request(key, edit) : edit();
  }
  function syncCart() {
    const latest = readLines();
    if (JSON.stringify(lines) === JSON.stringify(latest)) return false;
    lines = latest;
    drawCart();
    notice.textContent = "Cart changed in another tab. Review your cart.";
    return true;
  }
  window.addEventListener("storage", (event) => {
    if (
      (event.key === key || event.key === null) &&
      !cart.inert &&
      !cart.hidden
    )
      syncCart();
  });
  function drawCart() {
    cart.hidden = false;
    jump.textContent =
      "Cart (" + lines.reduce((sum, l) => sum + l.quantity, 0) + ")";
    cart.replaceChildren(el("h2", "Cart"));
    if (!lines.length) {
      cart.append(el("p", "Your cart is empty."));
      return;
    }
    let subtotal = 0,
      valid = true;
    for (const { id, quantity: n, name, limit, v } of lines.map(resolve)) {
      const row = el("div", null, { className: "merch-row" });
      const edit = (text, label, next) => {
        const b = button(
          text,
          async () => {
            await change(id, next === 0 ? 0 : next - n);
            const target = [...cart.querySelectorAll("button")].find(
              (x) => x.ariaLabel === b.ariaLabel && !x.disabled,
            );
            (target || cart).focus();
          },
          label + " " + name,
        );
        b.disabled = next > n ? next > limit : next === 0 && text !== "Remove";
        return b;
      };
      const total = v ? n * v.unitPrice.value : 0;
      subtotal += total;
      if (!(n <= limit)) valid = false;
      row.append(
        el("strong", name),
        edit("−", "Decrease", n - 1),
        el("span", n),
        edit("+", "Increase", n + 1),
        el("span", n <= limit ? money(total) : "Quantity unavailable"),
        edit("Remove", "Remove", 0),
      );
      cart.append(row);
    }
    const pay = button("Checkout", checkout);
    pay.classList.add("btn-primary");
    pay.disabled = !valid;
    cart.append(
      el(
        "p",
        valid
          ? "Subtotal " +
              money(subtotal) +
              " · Shipping and taxes calculated at checkout."
          : "Adjust or remove unavailable items.",
      ),
      pay,
    );
  }
  function busy(on) {
    cart.inert = catalog.inert = selector.disabled = on;
    catalog.ariaBusy = String(on);
  }
  // Recheck the deployed approval and collection list at both handoff boundaries.
  async function stillCurrent() {
    const latest = await readShop();
    if (JSON.stringify(latest) !== JSON.stringify(shop)) {
      notice.textContent =
        "Store settings changed. Reload before checking out.";
      return false;
    }
    return !syncCart();
  }
  async function checkout() {
    busy(true);
    notice.textContent = "Checking prices and availability…";
    try {
      if (!(await stillCurrent())) return;
      const before = lines.map(resolve);
      await load();
      const current = lines.map(resolve);
      if (
        current.some(
          ({ v, quantity, limit }, i) =>
            !(quantity <= limit) ||
            !v ||
            v.unitPrice.value !== before[i].v.unitPrice.value,
        )
      ) {
        render();
        notice.textContent =
          "Prices or availability changed. Review your cart.";
        return;
      }
      if (!(await stillCurrent())) return;
      const order = await api(
        "carts",
        lines.map((l) => ({ variantId: l.id, quantity: l.quantity })),
      );
      if (
        !order.id ||
        order.items.length !== lines.length ||
        !current.every(({ v, quantity }) =>
          order.items.some(
            (item) =>
              item.variant.id === v.id &&
              item.quantity === quantity &&
              item.variant.unitPrice.currency === currency &&
              item.variant.unitPrice.value === v.unitPrice.value &&
              stock(item.variant) >= quantity,
          ),
        )
      )
        throw Error("Cart mismatch");
      const url = new URL("/checkout/", "https://" + shop.checkoutHost);
      url.search = new URLSearchParams({
        cartId: order.id,
        cartCurrency: currency,
      });
      if (await stillCurrent()) location.assign(url);
    } catch {
      notice.textContent =
        "Checkout unavailable. Reload to review your cart and try again.";
    } finally {
      busy(false);
    }
  }
  async function refresh() {
    busy(true);
    catalog.textContent = "Loading merch…";
    cart.hidden = true;
    try {
      await load();
      lines = readLines();
      render();
    } catch {
      catalog.replaceChildren(
        el("p", "Could not load merch. Your cart has been kept."),
        button("Try again", refresh),
      );
    } finally {
      busy(false);
    }
  }
  await refresh();
}
