// Phone navigation: a disclosure for the main nav under 760 px (design audit F-16).
// Without JavaScript the links simply wrap, as before; the CSS only collapses them
// under `scripting: enabled`, so nothing shifts while this file loads.
(() => {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('site-nav');
  if (!toggle || !menu) return;
  const set = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      set(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 761px)').addEventListener('change', (e) => { if (e.matches) set(false); });
})();

// Activation checklist in MERCH.md. Only a public Storefront token belongs here.
async function readShop() {
  const response = await fetch('/merch/config.json', {
    cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error('Store configuration unavailable');
  return response.json();
}

readShop().then(async shop => {
  if (shop.approved !== true || !shop.token || !shop.checkoutHost ||
      !shop.collections.length || !shop.currencies.length) return;
  const link = document.createElement('a');
  link.href = '/merch/';
  link.textContent = 'Merch';
  const store = document.querySelector('.shop');
  if (store) link.setAttribute('aria-current', 'page');
  document.querySelector('#site-nav .btn')?.before(link);
  if (store || location.pathname === '/') {
    const module = await import('/merch/store.js');
    await module.start(shop, readShop);
  }
}).catch(() => {
  const notice = document.querySelector('.shop #notice');
  if (notice) notice.textContent = 'Please reload to try again.';
});
