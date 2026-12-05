/* ==========================================================================
   Sandeep Art & Gifts Studio — Interactive Storefront Logic
   WhatsApp Business Number: +91 96258 91997 (919625891997)
   ========================================================================== */

const WHATSAPP_NUMBER = '919625891997';
const WHATSAPP_DISPLAY = '+91 96258 91997';
const STORE_NAME = 'Sandeep Art & Gifts Studio';

// All 94 verified catalog image IDs (5..99 excluding missing 88)
const IMAGE_IDS = [
  5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
  25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43,
  44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62,
  63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81,
  82, 83, 84, 85, 86, 87, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99
];

const CATEGORIES = [
  { id: 'all', label: 'All Designs', icon: 'fa-border-all' },
  { id: 'bestseller', label: 'Best Sellers', icon: 'fa-fire' },
  { id: 'merge', label: 'Merge & Family', icon: 'fa-people-group' },
  { id: 'oil', label: 'Digital Oil Art', icon: 'fa-palette' },
  { id: 'royal', label: 'Royal & Couple', icon: 'fa-crown' },
  { id: 'framed', label: 'Framed Gifts', icon: 'fa-image' }
];

const FRAME_SIZES = [
  '8×12 in (Desk / Gift)',
  '12×18 in (Popular)',
  '16×24 in (Wall Statement)',
  '20×30 in (Royal Large)'
];

const FINISH_STYLES = [
  'Digital Oil Painting',
  'Photo Merge Portrait',
  'Premium Matte Frame',
  'Royal Gold Frame',
  'Gallery Canvas Print'
];

// Deterministic rich metadata per catalog image so every design is distinct & searchable
const BESTSELLER_IDS = new Set([5, 10, 14, 20, 26, 35, 41, 52, 60, 65, 75, 85, 96, 99]);

const CATEGORY_MAP = {
  merge: {
    name: 'Merge Family Portrait',
    badge: 'Photo Merge',
    desc: 'Seamlessly combine separate individual photographs into one natural, heartfelt framed portrait with realistic lighting and studio background.'
  },
  oil: {
    name: 'Digital Oil Painting',
    badge: 'Oil Painting',
    desc: 'Hand-painted digital oil brushwork on your cherished photo, bringing rich texture, warm tones, and timeless gallery elegance.'
  },
  royal: {
    name: 'Royal Portrait Edition',
    badge: 'Royal Edition',
    desc: 'Regal studio styling with warm golden lighting, classic drapery, and bespoke finishing — ideal for anniversaries, parents, and milestone gifts.'
  },
  framed: {
    name: 'Luxury Framed Gift',
    badge: 'Framed Gift',
    desc: 'Ready-to-hang custom framed artwork crafted with crisp museum-grade print finish and protective packaging for safe pan-India delivery.'
  }
};

function assignCategory(id) {
  if ([5, 20, 35, 52, 75, 76, 77, 78, 79, 80].includes(id)) return 'merge';
  if ([10, 12, 14, 16, 18, 22, 24, 26, 28, 30, 34, 36, 38, 41, 43, 45, 48, 51, 54, 57, 61, 65, 68, 71, 73, 82].includes(id)) return 'oil';
  if ([60, 85, 86, 87, 89, 90, 91, 92, 93, 94].includes(id)) return 'royal';
  if ([95, 96, 97, 98, 99, 6, 8, 11, 15, 19, 25, 31, 40, 50, 66, 70].includes(id)) return 'framed';
  const cycle = ['merge', 'oil', 'royal', 'framed'];
  return cycle[id % cycle.length];
}

const PRODUCTS = IMAGE_IDS.map((id) => {
  const cat = assignCategory(id);
  const meta = CATEGORY_MAP[cat];
  const code = `GFT-${String(id).padStart(2, '0')}`;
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
    tags: `${code} #${id} ${meta.name} ${meta.badge} ${cat} ${isBestseller ? 'bestseller popular top' : ''} portrait gift frame custom`
  };
});

// ==========================================================================
// Application State (persisted favorites & shortlist cart)
// ==========================================================================
const state = {
  activeCategory: 'all',
  searchQuery: '',
  visibleCount: 24,
  favorites: loadStorage('sandeep_gifts_favs', []),
  cart: loadStorage('sandeep_gifts_cart', []),
  modalProduct: null,
  modalSize: FRAME_SIZES[1],
  modalFinish: FINISH_STYLES[0],
  modalQty: 1,
  activeDrawer: null // 'cart' | 'favorites' | null
};

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota issues
  }
}

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// ==========================================================================
// Rendering: Category Filters & Product Grid
// ==========================================================================
function renderFilters() {
  const container = document.getElementById('category-filters');
  if (!container) return;

  container.innerHTML = CATEGORIES.map((cat) => {
    const count = getCategoryCount(cat.id);
    const active = state.activeCategory === cat.id ? 'active' : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400';
    return `
      <button
        type="button"
        onclick="selectCategory('${cat.id}')"
        class="filter-pill ${active} inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border whitespace-nowrap cursor-pointer"
      >
        <i class="fa-solid ${cat.icon} text-[11px] opacity-80"></i>
        <span>${cat.label}</span>
        <span class="text-[11px] opacity-65">(${count})</span>
      </button>
    `;
  }).join('');
}

function getCategoryCount(catId) {
  if (catId === 'all') return PRODUCTS.length;
  if (catId === 'bestseller') return PRODUCTS.filter((p) => p.isBestseller).length;
  return PRODUCTS.filter((p) => p.category === catId).length;
}

function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();
  return PRODUCTS.filter((p) => {
    const catMatch =
      state.activeCategory === 'all' ||
      (state.activeCategory === 'bestseller' ? p.isBestseller : p.category === state.activeCategory);
    if (!catMatch) return false;
    if (!q) return true;
    return p.tags.toLowerCase().includes(q) || p.title.toLowerCase().includes(q);
  });
}

function renderCatalog() {
  const grid = document.getElementById('catalog-grid');
  const countEl = document.getElementById('results-count');
  const loadMoreWrap = document.getElementById('load-more-wrap');
  const loadMoreBtn = document.getElementById('load-more-btn');
  const showAllBtn = document.getElementById('show-all-btn');
  if (!grid) return;

  const filtered = getFilteredProducts();
  const visible = filtered.slice(0, state.visibleCount);

  if (countEl) {
    countEl.textContent = `Showing ${visible.length} of ${filtered.length} custom designs`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full bg-white border border-stone-200 rounded-3xl p-10 text-center">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
          <i class="fa-solid fa-magnifying-glass text-xl"></i>
        </div>
        <h3 class="font-serif-display text-2xl font-bold text-stone-900">No matching designs found</h3>
        <p class="text-sm text-stone-500 mt-1.5 max-w-md mx-auto">Try searching by design code (like <span class="font-semibold text-stone-700">#52</span>) or browse all 94 custom portrait styles.</p>
        <button onclick="resetFilters()" class="mt-5 px-5 py-2.5 bg-stone-900 text-white text-sm font-semibold rounded-xl hover:bg-stone-800 transition cursor-pointer">
          View All 94 Designs
        </button>
      </div>
    `;
    if (loadMoreWrap) loadMoreWrap.classList.add('hidden');
    return;
  }

  grid.innerHTML = visible.map((product) => {
    const isFav = state.favorites.includes(product.id);
    const directOrderMsg = `Hello ${STORE_NAME}! I want to order *${product.title}* (Design Code: ${product.code}). Please share size & pricing details.`;
    const waUrl = buildWhatsAppUrl(directOrderMsg);

    return `
      <article class="product-card bg-white rounded-2xl border border-stone-200/80 overflow-hidden flex flex-col">
        <!-- Artwork Preview -->
        <div class="relative aspect-[4/5] bg-stone-100 overflow-hidden group cursor-pointer" onclick="openProductModal(${product.id})">
          <img
            src="${product.image}"
            alt="${product.title}"
            loading="lazy"
            decoding="async"
            class="w-full h-full object-cover object-top"
          />
          <!-- Top Badges -->
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2 pointer-events-none">
            <div class="flex flex-col gap-1">
              <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase bg-stone-900/80 text-white backdrop-blur-sm">
                ${product.code}
              </span>
              ${product.isBestseller ? `
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-stone-950 shadow-sm">
                  <i class="fa-solid fa-star text-[9px]"></i> Top Pick
                </span>
              ` : ''}
            </div>
            <button
              type="button"
              onclick="event.stopPropagation(); toggleFavorite(${product.id})"
              aria-label="Save ${product.title} to favorites"
              class="pointer-events-auto w-9 h-9 rounded-full bg-white/90 hover:bg-white text-stone-700 shadow-sm backdrop-blur flex items-center justify-center transition active:scale-90 cursor-pointer"
            >
              <i class="${isFav ? 'fa-solid fa-heart text-rose-500' : 'fa-regular fa-heart text-stone-600'} text-sm"></i>
            </button>
          </div>

          <!-- Hover Quick Preview Overlay -->
          <div class="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-stone-950/75 via-stone-950/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-between">
            <span class="text-[11px] font-medium text-white/95">Tap to zoom &amp; customize</span>
            <span class="w-7 h-7 rounded-full bg-white/20 text-white flex items-center justify-center backdrop-blur-sm">
              <i class="fa-solid fa-expand text-[11px]"></i>
            </span>
          </div>
        </div>

        <!-- Card Content -->
        <div class="p-3 sm:p-3.5 flex flex-col flex-1 justify-between gap-3">
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-700">${product.categoryLabel}</span>
              <span class="text-[11px] text-stone-400 font-medium">Custom Frame</span>
            </div>
            <h3 class="text-sm sm:text-[15px] font-bold text-stone-900 mt-0.5 line-clamp-1 cursor-pointer hover:text-amber-800 transition" onclick="openProductModal(${product.id})">
              ${product.title}
            </h3>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-2">
            <a
              href="${waUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl shadow-sm transition active:scale-[0.98] flex items-center justify-center gap-1.5"
            >
              <i class="fa-brands fa-whatsapp text-sm"></i>
              <span>Order Now</span>
            </a>
            <button
              type="button"
              onclick="openProductModal(${product.id})"
              title="Customize Size & Frame"
              class="px-3 py-2.5 rounded-xl border border-stone-200 hover:border-stone-400 hover:bg-stone-50 text-stone-700 text-xs font-semibold transition cursor-pointer"
            >
              <i class="fa-solid fa-sliders"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  if (loadMoreWrap) {
    if (visible.length < filtered.length) {
      loadMoreWrap.classList.remove('hidden');
      const remaining = filtered.length - visible.length;
      if (loadMoreBtn) {
        loadMoreBtn.textContent = `Load More Designs (${Math.min(24, remaining)} more)`;
      }
      if (showAllBtn) {
        showAllBtn.textContent = `Show All ${filtered.length} Designs`;
      }
    } else {
      loadMoreWrap.classList.add('hidden');
    }
  }
}

// ==========================================================================
// Filters & Search Handlers
// ==========================================================================
function selectCategory(catId) {
  state.activeCategory = catId;
  state.visibleCount = 24;
  renderFilters();
  renderCatalog();
}

function handleSearchInput(value) {
  state.searchQuery = value;
  state.visibleCount = 24;
  renderCatalog();
}

function resetFilters() {
  state.activeCategory = 'all';
  state.searchQuery = '';
  state.visibleCount = 24;
  const searchEl = document.getElementById('catalog-search');
  if (searchEl) searchEl.value = '';
  renderFilters();
  renderCatalog();
}

function loadMoreDesigns() {
  state.visibleCount += 24;
  renderCatalog();
}

function showAllDesigns() {
  state.visibleCount = PRODUCTS.length;
  renderCatalog();
}

// ==========================================================================
// Favorites & Shortlist Cart Management
// ==========================================================================
function toggleFavorite(productId) {
  const idx = state.favorites.indexOf(productId);
  if (idx >= 0) {
    state.favorites.splice(idx, 1);
    showToast('Removed from Favorites');
  } else {
    state.favorites.push(productId);
    showToast('Saved to Favorites');
  }
  saveStorage('sandeep_gifts_favs', state.favorites);
  updateHeaderBadges();
  renderCatalog();
  if (state.modalProduct && state.modalProduct.id === productId) {
    updateModalFavIcon();
  }
  if (state.activeDrawer === 'favorites') {
    renderDrawerContent();
  }
}

function addToShortlist(product, size, finish, qty, note) {
  const existing = state.cart.find(
    (item) => item.id === product.id && item.size === size && item.finish === finish
  );
  if (existing) {
    existing.qty += qty;
    if (note) existing.note = note;
  } else {
    state.cart.push({
      id: product.id,
      code: product.code,
      title: product.title,
      image: product.image,
      size,
      finish,
      qty,
      note: note || ''
    });
  }
  saveStorage('sandeep_gifts_cart', state.cart);
  updateHeaderBadges();
  showToast(`${product.code} added to your Shortlist`);
}

function updateCartItemQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart.splice(index, 1);
  }
  saveStorage('sandeep_gifts_cart', state.cart);
  updateHeaderBadges();
  renderDrawerContent();
}

function removeCartItem(index) {
  state.cart.splice(index, 1);
  saveStorage('sandeep_gifts_cart', state.cart);
  updateHeaderBadges();
  renderDrawerContent();
}

function clearShortlist() {
  state.cart = [];
  saveStorage('sandeep_gifts_cart', state.cart);
  updateHeaderBadges();
  renderDrawerContent();
  showToast('Shortlist cleared');
}

function updateHeaderBadges() {
  const favCount = state.favorites.length;
  const cartCount = state.cart.reduce((sum, item) => sum + item.qty, 0);

  document.querySelectorAll('[data-fav-badge]').forEach((el) => {
    el.textContent = favCount;
    el.classList.toggle('hidden', favCount === 0);
  });

  document.querySelectorAll('[data-cart-badge]').forEach((el) => {
    el.textContent = cartCount;
    el.classList.toggle('hidden', cartCount === 0);
  });
}

// ==========================================================================
// Product Quick-View & Frame Customizer Modal
// ==========================================================================
function openProductModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  state.modalProduct = product;
  state.modalSize = FRAME_SIZES[1];
  state.modalFinish = FINISH_STYLES[0];
  state.modalQty = 1;

  document.getElementById('modal-img').src = product.image;
  document.getElementById('modal-img').alt = product.title;
  document.getElementById('modal-code').textContent = product.code;
  document.getElementById('modal-category').textContent = product.categoryLabel;
  document.getElementById('modal-title').textContent = product.title;
  document.getElementById('modal-desc').textContent = product.desc;
  document.getElementById('modal-qty').textContent = '1';
  document.getElementById('modal-note').value = '';

  renderModalOptions();
  updateModalFavIcon();

  const modal = document.getElementById('product-modal');
  modal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeProductModal() {
  const modal = document.getElementById('product-modal');
  modal.classList.add('hidden');
  if (!state.activeDrawer) {
    document.body.classList.remove('overflow-hidden');
  }
}

function renderModalOptions() {
  const sizeWrap = document.getElementById('modal-sizes');
  const finishWrap = document.getElementById('modal-finishes');

  sizeWrap.innerHTML = FRAME_SIZES.map((sz) => `
    <button
      type="button"
      onclick="selectModalSize('${sz.replace(/'/g, "\\'")}')"
      class="option-chip ${state.modalSize === sz ? 'selected' : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'} px-3 py-2 rounded-xl border text-xs font-semibold text-left cursor-pointer"
    >
      ${sz}
    </button>
  `).join('');

  finishWrap.innerHTML = FINISH_STYLES.map((fn) => `
    <button
      type="button"
      onclick="selectModalFinish('${fn.replace(/'/g, "\\'")}')"
      class="option-chip ${state.modalFinish === fn ? 'selected' : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'} px-3 py-2 rounded-xl border text-xs font-semibold text-left cursor-pointer"
    >
      ${fn}
    </button>
  `).join('');
}

function selectModalSize(size) {
  state.modalSize = size;
  renderModalOptions();
}

function selectModalFinish(finish) {
  state.modalFinish = finish;
  renderModalOptions();
}

function adjustModalQty(delta) {
  state.modalQty = Math.max(1, Math.min(20, state.modalQty + delta));
  document.getElementById('modal-qty').textContent = String(state.modalQty);
}

function updateModalFavIcon() {
  if (!state.modalProduct) return;
  const isFav = state.favorites.includes(state.modalProduct.id);
  const icon = document.getElementById('modal-fav-icon');
  if (icon) {
    icon.className = isFav ? 'fa-solid fa-heart text-rose-500 text-base' : 'fa-regular fa-heart text-stone-600 text-base';
  }
}

function toggleModalFavorite() {
  if (!state.modalProduct) return;
  toggleFavorite(state.modalProduct.id);
}

function modalAddToShortlist() {
  if (!state.modalProduct) return;
  const note = document.getElementById('modal-note').value.trim();
  addToShortlist(state.modalProduct, state.modalSize, state.modalFinish, state.modalQty, note);
  closeProductModal();
  openDrawer('cart');
}

function modalOrderWhatsApp() {
  if (!state.modalProduct) return;
  const p = state.modalProduct;
  const note = document.getElementById('modal-note').value.trim();
  const lines = [
    `Hello ${STORE_NAME}!`,
    `I would like to order a custom portrait gift:`,
    `• Design: ${p.title} (${p.code})`,
    `• Frame Size: ${state.modalSize}`,
    `• Style / Finish: ${state.modalFinish}`,
    `• Quantity: ${state.modalQty}`
  ];
  if (note) lines.push(`• Gift Note / Instructions: ${note}`);
  lines.push(`Please share the price & next steps to send my photos.`);

  window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
}

// ==========================================================================
// Slide-Over Drawer (Shortlist Cart & Favorites)
// ==========================================================================
function openDrawer(type) {
  state.activeDrawer = type;
  const overlay = document.getElementById('side-drawer');
  overlay.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  renderDrawerContent();
}

function closeDrawer() {
  state.activeDrawer = null;
  const overlay = document.getElementById('side-drawer');
  overlay.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

function renderDrawerContent() {
  const titleEl = document.getElementById('drawer-title');
  const subtitleEl = document.getElementById('drawer-subtitle');
  const bodyEl = document.getElementById('drawer-body');
  const footerEl = document.getElementById('drawer-footer');

  if (state.activeDrawer === 'cart') {
    const totalQty = state.cart.reduce((s, i) => s + i.qty, 0);
    titleEl.textContent = 'Your Order Shortlist';
    subtitleEl.textContent = totalQty > 0 ? `${totalQty} custom item(s) ready to send on WhatsApp` : 'Add designs to order together';

    if (state.cart.length === 0) {
      bodyEl.innerHTML = `
        <div class="text-center py-14 px-4">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mb-4">
            <i class="fa-solid fa-bag-shopping text-xl"></i>
          </div>
          <p class="font-bold text-stone-800">Your shortlist is empty</p>
          <p class="text-xs text-stone-500 mt-1.5 leading-relaxed">Click any portrait design to pick a frame size and add it here, or order directly on WhatsApp.</p>
          <button onclick="closeDrawer()" class="mt-5 px-5 py-2.5 bg-stone-900 text-white text-xs font-bold rounded-xl hover:bg-stone-800 transition cursor-pointer">
            Explore Collection
          </button>
        </div>
      `;
      footerEl.innerHTML = '';
      return;
    }

    bodyEl.innerHTML = `
      <div class="space-y-3">
        ${state.cart.map((item, idx) => `
          <div class="flex gap-3 p-3 bg-stone-50 rounded-2xl border border-stone-200/80">
            <img src="${item.image}" alt="${item.title}" class="w-16 h-20 rounded-xl object-cover object-top shrink-0 bg-white border border-stone-200" />
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <p class="text-xs font-bold text-stone-900 truncate">${item.title}</p>
                <button onclick="removeCartItem(${idx})" class="text-stone-400 hover:text-rose-600 transition cursor-pointer" aria-label="Remove item">
                  <i class="fa-solid fa-trash-can text-xs"></i>
                </button>
              </div>
              <p class="text-[11px] text-stone-500 mt-0.5">${item.size}</p>
              <p class="text-[11px] text-amber-800 font-medium">${item.finish}</p>
              ${item.note ? `<p class="text-[11px] text-stone-500 italic mt-1 line-clamp-2">"${escapeHtml(item.note)}"</p>` : ''}
              <div class="flex items-center gap-2 mt-2">
                <button onclick="updateCartItemQty(${idx}, -1)" class="w-6 h-6 rounded-lg bg-white border border-stone-200 text-stone-700 font-bold text-xs hover:bg-stone-100 cursor-pointer">-</button>
                <span class="text-xs font-bold text-stone-800 min-w-[20px] text-center">${item.qty}</span>
                <button onclick="updateCartItemQty(${idx}, 1)" class="w-6 h-6 rounded-lg bg-white border border-stone-200 text-stone-700 font-bold text-xs hover:bg-stone-100 cursor-pointer">+</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    footerEl.innerHTML = `
      <div class="space-y-2.5">
        <button onclick="checkoutShortlistWhatsApp()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 rounded-2xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer">
          <i class="fa-brands fa-whatsapp text-base"></i>
          <span>Order All on WhatsApp (${totalQty})</span>
        </button>
        <button onclick="clearShortlist()" class="w-full py-2 text-xs font-semibold text-stone-500 hover:text-stone-800 transition cursor-pointer">
          Clear Shortlist
        </button>
      </div>
    `;
  } else if (state.activeDrawer === 'favorites') {
    const favProducts = PRODUCTS.filter((p) => state.favorites.includes(p.id));
    titleEl.textContent = 'Saved Favorites';
    subtitleEl.textContent = `${favProducts.length} design(s) saved for quick comparison`;

    if (favProducts.length === 0) {
      bodyEl.innerHTML = `
        <div class="text-center py-14 px-4">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-400 flex items-center justify-center mb-4">
            <i class="fa-regular fa-heart text-xl"></i>
          </div>
          <p class="font-bold text-stone-800">No favorites saved yet</p>
          <p class="text-xs text-stone-500 mt-1.5">Tap the heart icon on any portrait style to bookmark it here.</p>
          <button onclick="closeDrawer()" class="mt-5 px-5 py-2.5 bg-stone-900 text-white text-xs font-bold rounded-xl hover:bg-stone-800 transition cursor-pointer">
            Browse Designs
          </button>
        </div>
      `;
      footerEl.innerHTML = '';
      return;
    }

    bodyEl.innerHTML = `
      <div class="grid grid-cols-2 gap-3">
        ${favProducts.map((p) => `
          <div class="bg-stone-50 border border-stone-200/80 rounded-2xl overflow-hidden flex flex-col">
            <div class="relative aspect-[4/5] cursor-pointer" onclick="closeDrawer(); openProductModal(${p.id})">
              <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover object-top" />
              <button onclick="event.stopPropagation(); toggleFavorite(${p.id})" class="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 text-rose-500 flex items-center justify-center shadow cursor-pointer">
                <i class="fa-solid fa-heart text-xs"></i>
              </button>
            </div>
            <div class="p-2.5">
              <p class="text-xs font-bold text-stone-900 truncate">${p.code}</p>
              <button onclick="closeDrawer(); openProductModal(${p.id})" class="mt-2 w-full py-1.5 bg-stone-900 text-white text-[11px] font-semibold rounded-lg hover:bg-stone-800 transition cursor-pointer">
                Customize
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    footerEl.innerHTML = '';
  }
}

function checkoutShortlistWhatsApp() {
  if (state.cart.length === 0) return;
  const lines = [`Hello ${STORE_NAME}! I want to order these custom portrait gifts:`];
  state.cart.forEach((item, i) => {
    lines.push(`${i + 1}. ${item.title} (${item.code}) — ${item.size}, ${item.finish} × ${item.qty}${item.note ? ` [Note: ${item.note}]` : ''}`);
  });
  lines.push(`Please share total pricing & delivery details.`);
  window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
}

// ==========================================================================
// Custom Portrait Builder Form -> Direct WhatsApp Brief
// ==========================================================================
function handleCustomOrderSubmit(event) {
  event.preventDefault();
  const name = document.getElementById('builder-name').value.trim();
  const city = document.getElementById('builder-city').value.trim();
  const style = document.getElementById('builder-style').value;
  const people = document.getElementById('builder-people').value;
  const size = document.getElementById('builder-size').value;
  const occasion = document.getElementById('builder-occasion').value;
  const details = document.getElementById('builder-details').value.trim();

  const lines = [
    `Hello ${STORE_NAME}! I want to place a *Custom Portrait Gift Order*:`,
    name ? `• Customer Name: ${name}` : null,
    city ? `• Delivery City: ${city}` : null,
    `• Portrait Style: ${style}`,
    `• Number of People: ${people}`,
    `• Preferred Frame Size: ${size}`,
    `• Occasion: ${occasion}`,
    details ? `• Special Notes: ${details}` : null,
    `I am ready to share my photos here on WhatsApp.`
  ].filter(Boolean);

  window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
  showToast('Opening WhatsApp with your custom brief...');
}

// ==========================================================================
// FAQ Accordion & Mobile Menu & Utilities
// ==========================================================================
function toggleFaq(button) {
  const item = button.closest('[data-faq-item]');
  const answer = item.querySelector('[data-faq-answer]');
  const icon = item.querySelector('[data-faq-icon]');
  const isOpen = !answer.classList.contains('hidden');

  document.querySelectorAll('[data-faq-item]').forEach((el) => {
    el.querySelector('[data-faq-answer]').classList.add('hidden');
    el.querySelector('[data-faq-icon]').classList.remove('rotate-180');
  });

  if (!isOpen) {
    answer.classList.remove('hidden');
    icon.classList.add('rotate-180');
  }
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (menu) menu.classList.toggle('hidden');
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast-notification');
  const text = document.getElementById('toast-text');
  if (!toast || !text) return;
  text.textContent = message;
  toast.classList.add('toast-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('toast-visible');
  }, 2400);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Close modals on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeProductModal();
    closeDrawer();
  }
});

// Initialize Storefront on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  renderFilters();
  renderCatalog();
  updateHeaderBadges();
});
