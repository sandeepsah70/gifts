/* ==========================================================================
   GiftBasket — Mobile Luxury Storefront Logic
   WhatsApp Business Number: +91 96258 91997 (919625891997)
   ========================================================================== */

const WHATSAPP_NUMBER = '919625891997';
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
  { id: 'all', label: 'All Gifts', icon: 'fa-gift' },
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
    desc: 'Seamlessly combine separate family photos into one realistic framed portrait with studio lighting and digital preview approval.'
  },
  oil: {
    name: 'Royal Oil Painting',
    badge: 'Oil Art',
    desc: 'Handcrafted digital oil brushwork with rich canvas depth and luxury finish — tailored from your photo.'
  },
  royal: {
    name: 'Royal Portrait Edition',
    badge: 'Royal Edition',
    desc: 'Regal portrait styling ideal for anniversaries, parents, and luxury milestone gifting.'
  },
  framed: {
    name: 'Luxury Framed Gift',
    badge: 'Framed Gift',
    desc: 'Ready-to-gift premium framed artwork with crisp print quality and safe protective packaging.'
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
    tags: `${code} #${id} ${meta.name} ${meta.badge} ${cat} ${isBestseller ? 'bestseller top popular' : ''} giftbasket giftgallery portrait frame gift`
  };
});

// ==========================================================================
// State
// ==========================================================================
const state = {
  activeCategory: 'all',
  searchQuery: '',
  visibleCount: 20,
  favorites: loadStorage('giftbasket_favs', []),
  cart: loadStorage('giftbasket_cart', []),
  modalProduct: null,
  modalSize: FRAME_SIZES[1],
  modalFinish: FINISH_STYLES[0],
  modalQty: 1,
  activeDrawer: null // 'cart' | 'saved' | null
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
    // ignore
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
// Category Pills & 2-Column Mobile Grid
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
    const active = state.activeCategory === c.id
      ? 'active'
      : 'bg-white text-[#122333] border-slate-200 hover:border-[#122333]/40';
    return `
      <button
        type="button"
        onclick="selectCategory('${c.id}')"
        class="cat-pill ${active} inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 cursor-pointer"
      >
        <i class="fa-solid ${c.icon} text-[10px]"></i>
        <span>${c.label}</span>
        <span class="opacity-65">(${getCategoryCount(c.id)})</span>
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
  const pager = document.getElementById('catalog-pager');
  const loadBtn = document.getElementById('btn-load-more');
  const allBtn = document.getElementById('btn-show-all');
  if (!grid) return;

  const filtered = getFilteredProducts();
  const visible = filtered.slice(0, state.visibleCount);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-2 bg-white rounded-3xl border border-slate-200 p-8 text-center">
        <div class="w-12 h-12 mx-auto rounded-2xl bg-red-50 text-[#d60c0c] flex items-center justify-center mb-3">
          <i class="fa-solid fa-magnifying-glass text-base"></i>
        </div>
        <h3 class="font-luxury text-2xl font-bold text-[#122333]">No Designs Found</h3>
        <p class="text-xs text-slate-500 mt-1">Try searching a code like <strong>#52</strong> or browse all gifts.</p>
        <button type="button" onclick="resetSearch()" class="mt-4 px-5 py-2.5 bg-[#122333] text-white text-xs font-bold rounded-full cursor-pointer">
          View All Gifts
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
        <div class="relative aspect-[4/5] bg-slate-100 overflow-hidden cursor-pointer" onclick="openProductSheet(${p.id})">
          <img
            src="${p.image}"
            alt="${p.title}"
            loading="lazy"
            decoding="async"
            class="w-full h-full object-cover object-top"
          />
          <div class="absolute top-2 left-2 right-2 flex items-start justify-between gap-1 pointer-events-none">
            <span class="px-2 py-0.5 rounded-full bg-[#122333]/85 text-white text-[9px] font-bold tracking-wider uppercase backdrop-blur-sm">
              ${p.code}
            </span>
            <button
              type="button"
              onclick="event.stopPropagation(); toggleFavorite(${p.id})"
              aria-label="Save ${p.code}"
              class="pointer-events-auto w-7 h-7 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow-sm active:scale-90 transition cursor-pointer"
            >
              <i class="${isFav ? 'fa-solid fa-heart text-[#d60c0c]' : 'fa-regular fa-heart text-[#122333]/70'} text-xs"></i>
            </button>
          </div>
          ${p.isBestseller ? `
            <span class="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-[#d60c0c] text-white text-[9px] font-extrabold uppercase tracking-wide shadow-sm">
              <i class="fa-solid fa-crown text-[8px] mr-0.5"></i> Bestseller
            </span>
          ` : ''}
        </div>

        <div class="p-2.5 flex flex-col flex-1 justify-between gap-2">
          <div onclick="openProductSheet(${p.id})" class="cursor-pointer">
            <p class="text-[9px] font-bold uppercase tracking-[0.14em] text-[#d60c0c]">${p.categoryLabel}</p>
            <h3 class="text-[12px] font-bold text-[#122333] leading-snug line-clamp-1 mt-0.5">${p.title}</h3>
          </div>

          <div class="flex items-center gap-1.5">
            <a
              href="${waUrl(directMsg)}"
              target="_blank"
              rel="noopener noreferrer"
              class="flex-1 crimson-btn text-[11px] font-bold py-2 px-2 rounded-xl active:scale-95 transition flex items-center justify-center gap-1"
            >
              <i class="fa-brands fa-whatsapp text-xs"></i>
              <span>Order Now</span>
            </a>
            <button
              type="button"
              onclick="openProductSheet(${p.id})"
              aria-label="Customize ${p.code}"
              class="w-8 h-8 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#122333] flex items-center justify-center shrink-0 cursor-pointer"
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

function scrollToTop() {
  const scroller = document.getElementById('app-scroll');
  if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================================================
// Favorites & Bag Sheet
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
  if (state.activeDrawer === 'saved') renderDrawer();
  if (state.modalProduct && state.modalProduct.id === id) updateSheetFavIcon();
}

function updateBadges() {
  const cartQty = state.cart.reduce((s, i) => s + i.qty, 0);
  const favQty = state.favorites.length;

  const cartBadge = document.getElementById('hdr-cart-badge');
  if (cartBadge) {
    cartBadge.textContent = cartQty;
    cartBadge.classList.toggle('hidden', cartQty === 0);
  }

  const favBadge = document.getElementById('hdr-saved-badge');
  if (favBadge) {
    favBadge.textContent = favQty;
    favBadge.classList.toggle('hidden', favQty === 0);
  }
}

function openListSheet(type) {
  state.activeDrawer = type;
  document.getElementById('list-sheet').classList.remove('hidden');
  renderDrawer();
}

function closeListSheet() {
  state.activeDrawer = null;
  document.getElementById('list-sheet').classList.add('hidden');
}

function renderDrawer() {
  const titleEl = document.getElementById('list-sheet-title');
  const bodyEl = document.getElementById('list-sheet-body');
  const footEl = document.getElementById('list-sheet-footer');
  if (!titleEl || !bodyEl || !footEl) return;

  if (state.activeDrawer === 'cart') {
    titleEl.textContent = 'Your Gift Bag';
    if (state.cart.length === 0) {
      bodyEl.innerHTML = `
        <div class="text-center py-10 px-4">
          <div class="w-12 h-12 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <i class="fa-solid fa-bag-shopping text-lg"></i>
          </div>
          <p class="font-bold text-sm text-[#122333]">Your Gift Bag Is Empty</p>
          <p class="text-xs text-slate-500 mt-1">Tap any gift design to customize &amp; add it here.</p>
        </div>
      `;
      footEl.innerHTML = '';
      return;
    }

    const totalQty = state.cart.reduce((s, i) => s + i.qty, 0);
    bodyEl.innerHTML = `
      <div class="space-y-2.5">
        ${state.cart.map((item, idx) => `
          <div class="bg-slate-50 rounded-2xl border border-slate-200 p-2.5 flex gap-3">
            <img src="${item.image}" alt="${item.title}" class="w-14 h-18 rounded-xl object-cover object-top bg-white shrink-0" />
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <span class="text-[9px] font-bold uppercase tracking-wider text-[#d60c0c]">${item.code}</span>
                  <h4 class="text-xs font-bold text-[#122333] truncate">${item.title}</h4>
                </div>
                <button type="button" onclick="removeCartItem(${idx})" class="text-slate-400 hover:text-[#d60c0c] p-1 cursor-pointer" aria-label="Remove">
                  <i class="fa-solid fa-trash-can text-xs"></i>
                </button>
              </div>
              <p class="text-[11px] text-slate-500 mt-0.5">${item.size} &bull; ${item.finish}</p>
              ${item.note ? `<p class="text-[10px] text-slate-500 italic mt-0.5 line-clamp-1">"${escapeHtml(item.note)}"</p>` : ''}
              <div class="flex items-center gap-2 mt-2">
                <button type="button" onclick="adjustCartQty(${idx}, -1)" class="w-6 h-6 rounded-lg bg-white border border-slate-200 text-[#122333] font-bold text-xs cursor-pointer">-</button>
                <span class="text-xs font-bold text-[#122333] min-w-[18px] text-center">${item.qty}</span>
                <button type="button" onclick="adjustCartQty(${idx}, 1)" class="w-6 h-6 rounded-lg bg-[#122333] text-white font-bold text-xs cursor-pointer">+</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    footEl.innerHTML = `
      <div class="space-y-2">
        <button type="button" onclick="checkoutCartWhatsApp()" class="w-full crimson-btn font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer">
          <i class="fa-brands fa-whatsapp text-base"></i>
          <span>Order All on WhatsApp (${totalQty})</span>
        </button>
        <button type="button" onclick="clearCart()" class="w-full py-1.5 text-[11px] font-semibold text-slate-400 hover:text-[#122333] cursor-pointer">
          Clear Gift Bag
        </button>
      </div>
    `;
  } else if (state.activeDrawer === 'saved') {
    titleEl.textContent = 'Saved Favorites';
    const saved = PRODUCTS.filter((p) => state.favorites.includes(p.id));
    if (saved.length === 0) {
      bodyEl.innerHTML = `
        <div class="text-center py-10 px-4">
          <div class="w-12 h-12 mx-auto rounded-2xl bg-red-50 text-[#d60c0c] flex items-center justify-center mb-3">
            <i class="fa-regular fa-heart text-lg"></i>
          </div>
          <p class="font-bold text-sm text-[#122333]">No Saved Designs Yet</p>
          <p class="text-xs text-slate-500 mt-1">Tap the heart icon on any gift to bookmark it here.</p>
        </div>
      `;
      footEl.innerHTML = '';
      return;
    }

    bodyEl.innerHTML = `
      <div class="grid grid-cols-2 gap-2.5">
        ${saved.map((p) => `
          <div class="gb-card rounded-2xl overflow-hidden flex flex-col">
            <div class="relative aspect-[4/5] bg-slate-100 cursor-pointer" onclick="closeListSheet(); openProductSheet(${p.id})">
              <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover object-top" />
              <button type="button" onclick="event.stopPropagation(); toggleFavorite(${p.id})" class="absolute top-2 right-2 w-7 h-7 rounded-full bg-white text-[#d60c0c] flex items-center justify-center shadow cursor-pointer">
                <i class="fa-solid fa-heart text-xs"></i>
              </button>
            </div>
            <div class="p-2">
              <p class="text-[9px] font-bold uppercase text-[#d60c0c]">${p.code}</p>
              <button type="button" onclick="closeListSheet(); openProductSheet(${p.id})" class="mt-1.5 w-full py-1.5 bg-[#122333] text-white text-[11px] font-bold rounded-lg cursor-pointer">
                Customize
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    footEl.innerHTML = '';
  }
}

function adjustCartQty(idx, delta) {
  const item = state.cart[idx];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart.splice(idx, 1);
  saveStorage('giftbasket_cart', state.cart);
  updateBadges();
  renderDrawer();
}

function removeCartItem(idx) {
  state.cart.splice(idx, 1);
  saveStorage('giftbasket_cart', state.cart);
  updateBadges();
  renderDrawer();
}

function clearCart() {
  state.cart = [];
  saveStorage('giftbasket_cart', state.cart);
  updateBadges();
  renderDrawer();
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
      class="sheet-chip ${state.modalSize === sz ? 'selected' : 'bg-slate-50 text-[#122333] border-slate-200'} px-2.5 py-2 rounded-xl border text-[11px] font-semibold text-left cursor-pointer"
    >
      ${sz}
    </button>
  `).join('');

  document.getElementById('sheet-finishes').innerHTML = FINISH_STYLES.map((fn) => `
    <button
      type="button"
      onclick="pickSheetFinish('${fn.replace(/'/g, "\\'")}')"
      class="sheet-chip ${state.modalFinish === fn ? 'selected' : 'bg-slate-50 text-[#122333] border-slate-200'} px-2.5 py-1.5 rounded-full border text-[11px] font-semibold cursor-pointer"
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
    icon.className = isFav ? 'fa-solid fa-heart text-[#d60c0c] text-sm' : 'fa-regular fa-heart text-[#122333]/70 text-sm';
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
    `I want to order this custom gift:`,
    `• Design: ${p.title} (${p.code})`,
    `• Frame Size: ${state.modalSize}`,
    `• Finish: ${state.modalFinish}`,
    `• Quantity: ${state.modalQty}`
  ];
  if (note) lines.push(`• Gift Note: ${note}`);
  lines.push(`Please share pricing & next steps.`);
  window.open(waUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
}

// ==========================================================================
// Toast & Init
// ==========================================================================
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
  if (e.key === 'Escape') {
    closeProductSheet();
    closeListSheet();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  renderCategories();
  renderCatalog();
  updateBadges();
});
