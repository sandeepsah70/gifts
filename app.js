/* ==========================================================================
   GiftBasket — Luxury Mobile Storefront Application Logic
   WhatsApp Business Number: +91 96258 91997 (919625891997)
   ========================================================================== */

const WHATSAPP_NUMBER = '919625891997';
const WHATSAPP_DISPLAY = '+91 96258 91997';
const BRAND_NAME = 'GiftBasket';

// All 94 verified catalog images (5..99 excluding missing 88)
const IMAGE_IDS = [
  5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
  25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43,
  44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62,
  63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81,
  82, 83, 84, 85, 86, 87, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99
];

const CATEGORIES = [
  { id: 'all', label: 'All Gifts', icon: 'fa-gem' },
  { id: 'bestseller', label: 'Top Picks', icon: 'fa-crown' },
  { id: 'merge', label: 'Photo Merge', icon: 'fa-people-group' },
  { id: 'oil', label: 'Oil Painting', icon: 'fa-palette' },
  { id: 'royal', label: 'Royal Art', icon: 'fa-award' },
  { id: 'framed', label: 'Framed', icon: 'fa-image' }
];

const FRAME_SIZES = [
  '8×12 in (Desk)',
  '12×18 in (Popular)',
  '16×24 in (Wall)',
  '20×30 in (Royal)'
];

const FINISH_STYLES = [
  'Digital Oil Art',
  'Photo Merge Frame',
  'Luxury Gold Frame',
  'Matte Black Frame',
  'Gallery Canvas'
];

const BESTSELLER_IDS = new Set([5, 10, 14, 20, 26, 35, 41, 52, 60, 65, 75, 85, 96, 99]);

const CATEGORY_META = {
  merge: {
    name: 'Merge Portrait Gift',
    badge: 'Photo Merge',
    desc: 'Seamlessly blend separate individual photos into one timeless framed masterpiece with natural studio lighting and free WhatsApp preview.'
  },
  oil: {
    name: 'Royal Oil Painting',
    badge: 'Oil Art',
    desc: 'Handcrafted digital oil brushstrokes with rich canvas warmth and museum-grade detail — approved by you on WhatsApp before framing.'
  },
  royal: {
    name: 'Signature Royal Portrait',
    badge: 'Royal Edition',
    desc: 'Regal editorial portrait styling crafted for anniversaries, parents, and luxury milestone gifting with protective pan-India delivery.'
  },
  framed: {
    name: 'Luxury Framed Keepsake',
    badge: 'Framed Gift',
    desc: 'Ready-to-gift premium framed artwork printed on archival matte stock and packed in multi-layer protective gift boxing.'
  }
};

function assignCategory(id) {
  if ([5, 20, 35, 52, 75, 76, 77, 78, 79, 80].includes(id)) return 'merge';
  if ([10, 12, 14, 16, 18, 22, 24, 26, 28, 30, 34, 36, 38, 41, 43, 45, 48, 51, 54, 57, 61, 65, 68, 71, 73, 82].includes(id)) return 'oil';
  if ([60, 85, 86, 87, 89, 90, 91, 92, 93, 94].includes(id)) return 'royal';
  if ([95, 96, 97, 98, 99, 6, 8, 11, 15, 19, 25, 31, 40, 50, 66, 70].includes(id)) return 'framed';
  return ['merge', 'oil', 'royal', 'framed'][id % 4];
}

const PRODUCTS = IMAGE_IDS.map((id) => {
  const cat = assignCategory(id);
  const meta = CATEGORY_META[cat];
  const code = `GB-${String(id).padStart(2, '0')}`;
  const isBestseller = BESTSELLER_IDS.has(id);
  return {
    id,
    code,
    title: `${meta.name} #${String(id).padStart(2, '0')}`,
    category: cat,
    categoryLabel: meta.badge,
    isBestseller,
    image: `images/${id}.jpeg`,
    desc: meta.desc,
    tags: `${code} #${id} ${meta.name} ${meta.badge} ${cat} ${isBestseller ? 'bestseller top popular' : ''} giftbasket portrait frame gift`
  };
});

// ==========================================================================
// State Management
// ==========================================================================
const state = {
  activeTab: 'shop', // 'shop' | 'custom' | 'cart' | 'saved' | 'concierge'
  activeCategory: 'all',
  searchQuery: '',
  visibleCount: 20,
  favorites: loadStorage('giftbasket_favs', []),
  cart: loadStorage('giftbasket_cart', []),
  modalProduct: null,
  modalSize: FRAME_SIZES[1],
  modalFinish: FINISH_STYLES[0],
  modalQty: 1
};

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore quota issues
  }
}

function waUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==========================================================================
// Bottom Tab Navigation (Native Mobile App Switching)
// ==========================================================================
function switchTab(tabName) {
  state.activeTab = tabName;

  document.querySelectorAll('[data-tab-view]').forEach((el) => {
    el.classList.toggle('hidden', el.getAttribute('data-tab-view') !== tabName);
  });

  document.querySelectorAll('[data-nav-btn]').forEach((btn) => {
    const isActive = btn.getAttribute('data-nav-btn') === tabName;
    btn.classList.toggle('active', isActive);
  });

  // Show search bar only on Shop tab
  const searchWrap = document.getElementById('header-search-wrap');
  if (searchWrap) {
    searchWrap.classList.toggle('hidden', tabName !== 'shop');
  }

  if (tabName === 'cart') renderCartView();
  if (tabName === 'saved') renderSavedView();

  const scroller = document.getElementById('app-scroll');
  if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================================================
// Shop Tab Rendering (Filters + 2-Col Luxury Grid)
// ==========================================================================
function getCategoryCount(catId) {
  if (catId === 'all') return PRODUCTS.length;
  if (catId === 'bestseller') return PRODUCTS.filter((p) => p.isBestseller).length;
  return PRODUCTS.filter((p) => p.category === catId).length;
}

function renderCategories() {
  const wrap = document.getElementById('category-pills');
  if (!wrap) return;

  wrap.innerHTML = CATEGORIES.map((c) => {
    const active = state.activeCategory === c.id ? 'active' : 'bg-white text-stone-700 border-stone-200/90';
    return `
      <button
        type="button"
        onclick="selectCategory('${c.id}')"
        class="cat-pill ${active} inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 cursor-pointer"
      >
        <i class="fa-solid ${c.icon} text-[10px] opacity-80"></i>
        <span>${c.label}</span>
        <span class="opacity-60">(${getCategoryCount(c.id)})</span>
      </button>
    `;
  }).join('');
}

function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();
  return PRODUCTS.filter((p) => {
    const matchCat =
      state.activeCategory === 'all' ||
      (state.activeCategory === 'bestseller' ? p.isBestseller : p.category === state.activeCategory);
    if (!matchCat) return false;
    if (!q) return true;
    return p.tags.toLowerCase().includes(q) || p.title.toLowerCase().includes(q);
  });
}

function renderCatalog() {
  const grid = document.getElementById('catalog-grid');
  const countEl = document.getElementById('catalog-count');
  const pager = document.getElementById('catalog-pager');
  const loadBtn = document.getElementById('btn-load-more');
  const allBtn = document.getElementById('btn-show-all');
  if (!grid) return;

  const filtered = getFilteredProducts();
  const visible = filtered.slice(0, state.visibleCount);

  if (countEl) {
    countEl.textContent = `${visible.length} of ${filtered.length} designs`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-2 bg-white rounded-3xl border border-stone-200/80 p-8 text-center">
        <div class="w-12 h-12 mx-auto rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mb-3">
          <i class="fa-solid fa-magnifying-glass text-base"></i>
        </div>
        <h3 class="font-luxury text-2xl font-bold text-stone-900">No Designs Found</h3>
        <p class="text-xs text-stone-500 mt-1">Try searching a code like <strong>#52</strong> or browse our full collection.</p>
        <button type="button" onclick="resetSearch()" class="mt-4 px-5 py-2.5 bg-stone-950 text-amber-200 text-xs font-bold rounded-full cursor-pointer">
          View All 94 Gifts
        </button>
      </div>
    `;
    if (pager) pager.classList.add('hidden');
    return;
  }

  grid.innerHTML = visible.map((p) => {
    const isFav = state.favorites.includes(p.id);
    const directMsg = `Hello ${BRAND_NAME}! I want to order *${p.title}* (Code: ${p.code}). Please share size & pricing details.`;
    return `
      <article class="gb-card rounded-2xl overflow-hidden flex flex-col">
        <div class="relative aspect-[4/5] bg-stone-100 overflow-hidden cursor-pointer" onclick="openProductSheet(${p.id})">
          <img
            src="${p.image}"
            alt="${p.title}"
            loading="lazy"
            decoding="async"
            class="w-full h-full object-cover object-top"
          />
          <div class="absolute top-2 left-2 right-2 flex items-start justify-between gap-1 pointer-events-none">
            <span class="px-2 py-0.5 rounded-full bg-stone-950/75 text-amber-200 text-[9px] font-bold tracking-wider uppercase backdrop-blur-sm">
              ${p.code}
            </span>
            <button
              type="button"
              onclick="event.stopPropagation(); toggleFavorite(${p.id})"
              aria-label="Save ${p.code}"
              class="pointer-events-auto w-7 h-7 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm active:scale-90 transition cursor-pointer"
            >
              <i class="${isFav ? 'fa-solid fa-heart text-rose-500' : 'fa-regular fa-heart text-stone-600'} text-xs"></i>
            </button>
          </div>
          ${p.isBestseller ? `
            <span class="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-amber-300/95 text-stone-950 text-[9px] font-extrabold uppercase tracking-wide shadow-sm">
              <i class="fa-solid fa-crown text-[8px] mr-0.5"></i> Bestseller
            </span>
          ` : ''}
        </div>

        <div class="p-2.5 flex flex-col flex-1 justify-between gap-2">
          <div onclick="openProductSheet(${p.id})" class="cursor-pointer">
            <p class="text-[9px] font-bold uppercase tracking-[0.14em] text-amber-700">${p.categoryLabel}</p>
            <h3 class="text-[12px] font-bold text-stone-900 leading-snug line-clamp-1 mt-0.5">${p.title}</h3>
          </div>

          <div class="flex items-center gap-1.5">
            <a
              href="${waUrl(directMsg)}"
              target="_blank"
              rel="noopener noreferrer"
              class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-2 px-2 rounded-xl shadow-sm active:scale-95 transition flex items-center justify-center gap-1"
            >
              <i class="fa-brands fa-whatsapp text-xs"></i>
              <span>Order Now</span>
            </a>
            <button
              type="button"
              onclick="openProductSheet(${p.id})"
              aria-label="Customize ${p.code}"
              class="w-8 h-8 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <i class="fa-solid fa-sliders text-[11px]"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  if (pager) {
    if (visible.length < filtered.length) {
      pager.classList.remove('hidden');
      const rem = filtered.length - visible.length;
      if (loadBtn) loadBtn.textContent = `Load ${Math.min(20, rem)} More`;
      if (allBtn) allBtn.textContent = `View All (${filtered.length})`;
    } else {
      pager.classList.add('hidden');
    }
  }
}

function selectCategory(catId) {
  state.activeCategory = catId;
  state.visibleCount = 20;
  renderCategories();
  renderCatalog();
}

function handleSearch(val) {
  state.searchQuery = val;
  state.visibleCount = 20;
  renderCatalog();
}

function resetSearch() {
  state.activeCategory = 'all';
  state.searchQuery = '';
  state.visibleCount = 20;
  const input = document.getElementById('mobile-search');
  if (input) input.value = '';
  renderCategories();
  renderCatalog();
}

function loadMore() {
  state.visibleCount += 20;
  renderCatalog();
}

function showAll() {
  state.visibleCount = PRODUCTS.length;
  renderCatalog();
}

// ==========================================================================
// Favorites & Cart (Shortlist)
// ==========================================================================
function toggleFavorite(id) {
  const idx = state.favorites.indexOf(id);
  if (idx >= 0) {
    state.favorites.splice(idx, 1);
    showToast('Removed from Saved');
  } else {
    state.favorites.push(id);
    showToast('Saved to Favorites');
  }
  saveStorage('giftbasket_favs', state.favorites);
  updateBadges();
  renderCatalog();
  if (state.activeTab === 'saved') renderSavedView();
  if (state.modalProduct && state.modalProduct.id === id) updateSheetFavIcon();
}

function updateBadges() {
  const cartQty = state.cart.reduce((s, i) => s + i.qty, 0);
  const favQty = state.favorites.length;

  const cartBadge = document.getElementById('nav-cart-badge');
  if (cartBadge) {
    cartBadge.textContent = cartQty;
    cartBadge.classList.toggle('hidden', cartQty === 0);
  }

  const favBadge = document.getElementById('nav-saved-badge');
  if (favBadge) {
    favBadge.textContent = favQty;
    favBadge.classList.toggle('hidden', favQty === 0);
  }
}

function renderCartView() {
  const listEl = document.getElementById('cart-list');
  const actionEl = document.getElementById('cart-actions');
  if (!listEl || !actionEl) return;

  if (state.cart.length === 0) {
    listEl.innerHTML = `
      <div class="bg-white rounded-3xl border border-stone-200/80 p-9 text-center">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mb-3">
          <i class="fa-solid fa-bag-shopping text-xl"></i>
        </div>
        <h3 class="font-luxury text-2xl font-bold text-stone-900">Your Gift Bag Is Empty</h3>
        <p class="text-xs text-stone-500 mt-1.5 leading-relaxed">Tap any design in Shop to choose frame size &amp; add it here for one-tap WhatsApp checkout.</p>
        <button type="button" onclick="switchTab('shop')" class="mt-5 px-6 py-2.5 bg-stone-950 text-amber-200 text-xs font-bold rounded-full cursor-pointer">
          Browse Luxury Gifts
        </button>
      </div>
    `;
    actionEl.innerHTML = '';
    return;
  }

  const totalQty = state.cart.reduce((s, i) => s + i.qty, 0);

  listEl.innerHTML = state.cart.map((item, idx) => `
    <div class="bg-white rounded-2xl border border-stone-200/80 p-3 flex gap-3 shadow-sm">
      <img src="${item.image}" alt="${item.title}" class="w-16 h-20 rounded-xl object-cover object-top bg-stone-100 shrink-0" />
      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <span class="text-[9px] font-bold uppercase tracking-wider text-amber-700">${item.code}</span>
            <h4 class="text-xs font-bold text-stone-900 truncate">${item.title}</h4>
          </div>
          <button type="button" onclick="removeCartItem(${idx})" class="text-stone-400 hover:text-rose-500 p-1 cursor-pointer" aria-label="Remove">
            <i class="fa-solid fa-trash-can text-xs"></i>
          </button>
        </div>
        <p class="text-[11px] text-stone-500 mt-0.5">${item.size} &bull; ${item.finish}</p>
        ${item.note ? `<p class="text-[10px] text-stone-500 italic mt-0.5 line-clamp-1">"${escapeHtml(item.note)}"</p>` : ''}
        <div class="flex items-center gap-2 mt-2">
          <button type="button" onclick="adjustCartQty(${idx}, -1)" class="w-6 h-6 rounded-lg bg-stone-100 text-stone-700 font-bold text-xs cursor-pointer">-</button>
          <span class="text-xs font-bold text-stone-900 min-w-[18px] text-center">${item.qty}</span>
          <button type="button" onclick="adjustCartQty(${idx}, 1)" class="w-6 h-6 rounded-lg bg-stone-950 text-amber-200 font-bold text-xs cursor-pointer">+</button>
        </div>
      </div>
    </div>
  `).join('');

  actionEl.innerHTML = `
    <div class="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5 shadow-sm">
      <div class="flex items-center justify-between text-xs">
        <span class="text-stone-500 font-medium">Selected Items</span>
        <span class="font-bold text-stone-900">${totalQty} Custom Gift(s)</span>
      </div>
      <button type="button" onclick="checkoutCartWhatsApp()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2 active:scale-[0.99] transition cursor-pointer">
        <i class="fa-brands fa-whatsapp text-base"></i>
        <span>Order All on WhatsApp (+91 96258 91997)</span>
      </button>
      <button type="button" onclick="clearCart()" class="w-full py-1.5 text-[11px] font-semibold text-stone-400 hover:text-stone-700 cursor-pointer">
        Clear Gift Bag
      </button>
    </div>
  `;
}

function adjustCartQty(idx, delta) {
  const item = state.cart[idx];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart.splice(idx, 1);
  saveStorage('giftbasket_cart', state.cart);
  updateBadges();
  renderCartView();
}

function removeCartItem(idx) {
  state.cart.splice(idx, 1);
  saveStorage('giftbasket_cart', state.cart);
  updateBadges();
  renderCartView();
}

function clearCart() {
  state.cart = [];
  saveStorage('giftbasket_cart', state.cart);
  updateBadges();
  renderCartView();
  showToast('Gift bag cleared');
}

function checkoutCartWhatsApp() {
  if (state.cart.length === 0) return;
  const lines = [`Hello ${BRAND_NAME}! I want to order these custom gifts:`];
  state.cart.forEach((item, i) => {
    lines.push(`${i + 1}. ${item.title} (${item.code}) — ${item.size}, ${item.finish} × ${item.qty}${item.note ? ` [Note: ${item.note}]` : ''}`);
  });
  lines.push(`Please share pricing & next steps.`);
  window.open(waUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
}

function renderSavedView() {
  const grid = document.getElementById('saved-grid');
  if (!grid) return;

  const saved = PRODUCTS.filter((p) => state.favorites.includes(p.id));
  if (saved.length === 0) {
    grid.innerHTML = `
      <div class="col-span-2 bg-white rounded-3xl border border-stone-200/80 p-9 text-center">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-400 flex items-center justify-center mb-3">
          <i class="fa-regular fa-heart text-xl"></i>
        </div>
        <h3 class="font-luxury text-2xl font-bold text-stone-900">No Saved Designs Yet</h3>
        <p class="text-xs text-stone-500 mt-1.5">Tap the heart on your favorite portrait styles to keep them handy here.</p>
        <button type="button" onclick="switchTab('shop')" class="mt-5 px-6 py-2.5 bg-stone-950 text-amber-200 text-xs font-bold rounded-full cursor-pointer">
          Explore Collection
        </button>
      </div>
    `;
    return;
  }

  grid.innerHTML = saved.map((p) => `
    <div class="gb-card rounded-2xl overflow-hidden flex flex-col">
      <div class="relative aspect-[4/5] bg-stone-100 cursor-pointer" onclick="openProductSheet(${p.id})">
        <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover object-top" />
        <button type="button" onclick="event.stopPropagation(); toggleFavorite(${p.id})" class="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 text-rose-500 flex items-center justify-center shadow cursor-pointer">
          <i class="fa-solid fa-heart text-xs"></i>
        </button>
      </div>
      <div class="p-2.5">
        <p class="text-[9px] font-bold uppercase tracking-wider text-amber-700">${p.code}</p>
        <p class="text-xs font-bold text-stone-900 truncate mt-0.5">${p.title}</p>
        <button type="button" onclick="openProductSheet(${p.id})" class="mt-2 w-full py-2 bg-stone-950 text-amber-200 text-[11px] font-bold rounded-xl cursor-pointer">
          Customize &amp; Order
        </button>
      </div>
    </div>
  `).join('');
}

// ==========================================================================
// Product Bottom Sheet (Quick-View & Frame Customizer)
// ==========================================================================
function openProductSheet(id) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;

  state.modalProduct = product;
  state.modalSize = FRAME_SIZES[1];
  state.modalFinish = FINISH_STYLES[0];
  state.modalQty = 1;

  document.getElementById('sheet-img').src = product.image;
  document.getElementById('sheet-img').alt = product.title;
  document.getElementById('sheet-code').textContent = product.code;
  document.getElementById('sheet-cat').textContent = product.categoryLabel;
  document.getElementById('sheet-title').textContent = product.title;
  document.getElementById('sheet-desc').textContent = product.desc;
  document.getElementById('sheet-qty').textContent = '1';
  document.getElementById('sheet-note').value = '';

  renderSheetOptions();
  updateSheetFavIcon();

  document.getElementById('product-sheet').classList.remove('hidden');
}

function closeProductSheet() {
  document.getElementById('product-sheet').classList.add('hidden');
}

function renderSheetOptions() {
  document.getElementById('sheet-sizes').innerHTML = FRAME_SIZES.map((sz) => `
    <button
      type="button"
      onclick="pickSheetSize('${sz.replace(/'/g, "\\'")}')"
      class="sheet-chip ${state.modalSize === sz ? 'selected' : 'bg-stone-50 text-stone-700 border-stone-200'} px-2.5 py-2 rounded-xl border text-[11px] font-semibold text-left cursor-pointer"
    >
      ${sz}
    </button>
  `).join('');

  document.getElementById('sheet-finishes').innerHTML = FINISH_STYLES.map((fn) => `
    <button
      type="button"
      onclick="pickSheetFinish('${fn.replace(/'/g, "\\'")}')"
      class="sheet-chip ${state.modalFinish === fn ? 'selected' : 'bg-stone-50 text-stone-700 border-stone-200'} px-2.5 py-1.5 rounded-full border text-[11px] font-semibold cursor-pointer"
    >
      ${fn}
    </button>
  `).join('');
}

function pickSheetSize(sz) {
  state.modalSize = sz;
  renderSheetOptions();
}

function pickSheetFinish(fn) {
  state.modalFinish = fn;
  renderSheetOptions();
}

function stepSheetQty(delta) {
  state.modalQty = Math.max(1, Math.min(20, state.modalQty + delta));
  document.getElementById('sheet-qty').textContent = String(state.modalQty);
}

function updateSheetFavIcon() {
  if (!state.modalProduct) return;
  const isFav = state.favorites.includes(state.modalProduct.id);
  const icon = document.getElementById('sheet-fav-icon');
  if (icon) {
    icon.className = isFav ? 'fa-solid fa-heart text-rose-500 text-sm' : 'fa-regular fa-heart text-stone-600 text-sm';
  }
}

function toggleSheetFavorite() {
  if (!state.modalProduct) return;
  toggleFavorite(state.modalProduct.id);
}

function sheetAddToCart() {
  if (!state.modalProduct) return;
  const p = state.modalProduct;
  const note = document.getElementById('sheet-note').value.trim();
  const existing = state.cart.find(
    (item) => item.id === p.id && item.size === state.modalSize && item.finish === state.modalFinish
  );
  if (existing) {
    existing.qty += state.modalQty;
    if (note) existing.note = note;
  } else {
    state.cart.push({
      id: p.id,
      code: p.code,
      title: p.title,
      image: p.image,
      size: state.modalSize,
      finish: state.modalFinish,
      qty: state.modalQty,
      note
    });
  }
  saveStorage('giftbasket_cart', state.cart);
  updateBadges();
  closeProductSheet();
  showToast(`${p.code} added to Gift Bag`);
}

function sheetOrderWhatsApp() {
  if (!state.modalProduct) return;
  const p = state.modalProduct;
  const note = document.getElementById('sheet-note').value.trim();
  const lines = [
    `Hello ${BRAND_NAME}!`,
    `I want to order this luxury custom gift:`,
    `• Design: ${p.title} (${p.code})`,
    `• Frame Size: ${state.modalSize}`,
    `• Finish: ${state.modalFinish}`,
    `• Quantity: ${state.modalQty}`
  ];
  if (note) lines.push(`• Gift Note: ${note}`);
  lines.push(`Please share pricing & how to send my photos.`);
  window.open(waUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
}

// ==========================================================================
// Custom Portrait Builder Form -> WhatsApp
// ==========================================================================
function submitCustomBrief(e) {
  e.preventDefault();
  const name = document.getElementById('c-name').value.trim();
  const city = document.getElementById('c-city').value.trim();
  const style = document.getElementById('c-style').value;
  const people = document.getElementById('c-people').value;
  const size = document.getElementById('c-size').value;
  const occasion = document.getElementById('c-occasion').value;
  const note = document.getElementById('c-note').value.trim();

  const lines = [
    `Hello ${BRAND_NAME}! I want a *Custom Portrait Gift*:`,
    name ? `• Name: ${name}` : null,
    city ? `• City: ${city}` : null,
    `• Style: ${style}`,
    `• People: ${people}`,
    `• Frame Size: ${size}`,
    `• Occasion: ${occasion}`,
    note ? `• Notes: ${note}` : null,
    `Sending my photos next on WhatsApp.`
  ].filter(Boolean);

  window.open(waUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
  showToast('Opening WhatsApp...');
}

// ==========================================================================
// FAQ Accordion & Toast
// ==========================================================================
function toggleFaq(btn) {
  const box = btn.closest('[data-faq]');
  const body = box.querySelector('[data-faq-body]');
  const icon = box.querySelector('[data-faq-icon]');
  const open = !body.classList.contains('hidden');

  document.querySelectorAll('[data-faq]').forEach((el) => {
    el.querySelector('[data-faq-body]').classList.add('hidden');
    el.querySelector('[data-faq-icon]').classList.remove('rotate-180');
  });

  if (!open) {
    body.classList.remove('hidden');
    icon.classList.add('rotate-180');
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('app-toast');
  const txt = document.getElementById('app-toast-text');
  if (!el || !txt) return;
  txt.textContent = msg;
  el.classList.add('toast-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('toast-show'), 2200);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeProductSheet();
});

document.addEventListener('DOMContentLoaded', () => {
  renderCategories();
  renderCatalog();
  updateBadges();
});
