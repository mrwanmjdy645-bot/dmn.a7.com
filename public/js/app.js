const fallbackProducts = [
  {
    id: 1,
    name: 'ساعة ذكية برو',
    category: 'الأجهزة',
    price: 699,
    oldPrice: 899,
    discount: 22,
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
    description: 'ساعة ذكية عصرية بتصميم أنيق ومزايا متقدمة.',
    featured: true,
    rating: 4.8,
    stock: 25,
  },
  {
    id: 2,
    name: 'سماعات لاسلكية X',
    category: 'الإلكترونيات',
    price: 459,
    oldPrice: 599,
    discount: 23,
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80',
    description: 'سماعات صوت ممتازة مع بطارية طويلة وتصميم أنيق.',
    featured: true,
    rating: 4.9,
    stock: 40,
  },
  {
    id: 3,
    name: 'حقيبة فاخرة',
    category: 'الأزياء',
    price: 329,
    oldPrice: 430,
    discount: 24,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
    description: 'حقيبة أنيقة ومريحة مع تفاصيل فاخرة.',
    featured: false,
    rating: 4.7,
    stock: 15,
  },
  {
    id: 4,
    name: 'كاميرا تصوير احترافية',
    category: 'الكاميرات',
    price: 1499,
    oldPrice: 1899,
    discount: 21,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
    description: 'كاميرا متقدمة لالتقاط الصور بدقة عالية.',
    featured: true,
    rating: 4.9,
    stock: 8,
  },
  {
    id: 5,
    name: 'إضاءة ذكية',
    category: 'الديكور',
    price: 189,
    oldPrice: 249,
    discount: 24,
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    description: 'إضاءة ذكية تضيف جواً أنيقاً للمساحات الداخلية.',
    featured: false,
    rating: 4.6,
    stock: 22,
  },
  {
    id: 6,
    name: 'مفكرة جلدية',
    category: 'القرطاسية',
    price: 120,
    oldPrice: 180,
    discount: 33,
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
    description: 'مفكرة فاخرة مناسبة للأعمال اليومية.',
    featured: false,
    rating: 4.5,
    stock: 30,
  }
];

let products = fallbackProducts;
let categories = ['الكل', ...new Set(products.map((product) => product.category))];
const COUPONS = { A7: 0.1, VIP: 0.15, NEW: 0.2 };
const CART_KEY = 'a7_cart';
const LANGUAGE_KEY = 'a7_language';
const languages = [
  ['en', 'English', 'ltr'], ['ar', 'العربية', 'rtl'], ['fr', 'Français', 'ltr'],
  ['es', 'Español', 'ltr'], ['tr', 'Türkçe', 'ltr'], ['de', 'Deutsch', 'ltr'],
  ['pt', 'Português', 'ltr'], ['it', 'Italiano', 'ltr'], ['zh', '中文', 'ltr'],
  ['ja', '日本語', 'ltr'], ['ko', '한국어', 'ltr'], ['ru', 'Русский', 'ltr']
];
const translations = {
  en: { home: 'Home', products: 'Products', offers: 'Offers', contact: 'Contact', login: 'Log in', search: 'Search products', heroTitle: 'Thoughtful products. A better way to shop.', heroDescription: 'Discover standout technology, fashion, and everyday essentials with a smooth shopping experience.', shopNow: 'Shop Now', viewOffers: 'View Offers' },
  ar: { home: 'الرئيسية', products: 'المنتجات', offers: 'العروض', contact: 'تواصل معنا', login: 'تسجيل الدخول', search: 'ابحث عن منتج', heroTitle: 'منتجات مختارة. تجربة تسوق أفضل.', heroDescription: 'اكتشف التقنية والأزياء والمنتجات اليومية المميزة مع تجربة تسوق سلسة.', shopNow: 'تسوق الآن', viewOffers: 'عرض العروض' },
  fr: { home: 'Accueil', products: 'Produits', offers: 'Offres', contact: 'Contact', login: 'Connexion', search: 'Rechercher des produits', heroTitle: 'Des produits choisis. Une meilleure façon de faire vos achats.', heroDescription: 'Découvrez technologie, mode et essentiels du quotidien dans une expérience fluide.', shopNow: 'Acheter maintenant', viewOffers: 'Voir les offres' },
  es: { home: 'Inicio', products: 'Productos', offers: 'Ofertas', contact: 'Contacto', login: 'Iniciar sesión', search: 'Buscar productos', heroTitle: 'Productos elegidos. Una mejor forma de comprar.', heroDescription: 'Descubre tecnología, moda y básicos diarios en una experiencia sencilla.', shopNow: 'Comprar ahora', viewOffers: 'Ver ofertas' },
  de: { home: 'Startseite', products: 'Produkte', offers: 'Angebote', contact: 'Kontakt', login: 'Anmelden', search: 'Produkte suchen', heroTitle: 'Ausgewählte Produkte. Besser einkaufen.', heroDescription: 'Entdecke Technik, Mode und Dinge für jeden Tag in einem reibungslosen Einkaufserlebnis.', shopNow: 'Jetzt einkaufen', viewOffers: 'Angebote ansehen' }
};
const state = {
  cart: JSON.parse(localStorage.getItem(CART_KEY) || '[]'),
  coupon: '',
};

async function loadStoreProducts() {
  const apiBase = (window.A7_API_BASE || localStorage.getItem('a7_api_base') || '').replace(/\/$/, '');
  try {
    const response = await fetch(`${apiBase}/api/products`);
    const result = await response.json();
    if (!response.ok || !Array.isArray(result.products) || !result.products.length) return;
    products = result.products.map((product) => ({
      ...product,
      name: product.name || product.slug,
      category: product.category_slug || 'General',
      oldPrice: product.compare_price,
      featured: Boolean(product.is_featured),
      discount: product.compare_price ? Math.round((1 - product.price / product.compare_price) * 100) : 0,
      rating: 0,
    }));
    categories = ['الكل', ...new Set(products.map((product) => product.category))];
  } catch (error) {
    // Keep the existing storefront preview available without the API.
  }
}

function applyLanguage(languageCode) {
  const language = languages.find(([code]) => code === languageCode) || languages[0];
  const [code, , direction] = language;
  const dictionary = translations[code] || translations.en;
  document.documentElement.lang = code;
  document.documentElement.dir = direction;
  localStorage.setItem(LANGUAGE_KEY, code);

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.dataset.i18n;
    if (dictionary[key]) element.textContent = dictionary[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    if (dictionary[key]) element.placeholder = dictionary[key];
  });

  document.querySelectorAll('.language-switch').forEach((control) => {
    if (control.tagName === 'SELECT') control.value = code;
    else control.textContent = code === 'ar' ? 'English' : 'العربية';
  });
}

function bindLanguageControls() {
  document.querySelectorAll('.language-switch').forEach((control) => {
    if (control.tagName !== 'SELECT') return;
    control.innerHTML = languages.map(([code, name]) => `<option value="${code}">${name}</option>`).join('');
    control.addEventListener('change', () => applyLanguage(control.value));
  });
  applyLanguage(localStorage.getItem(LANGUAGE_KEY) || 'en');
}

const formatPrice = (value) => `${Number(value).toLocaleString('en-US')} ر.س`;

function updateCartCount() {
  const total = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.cart-count').forEach((el) => {
    el.textContent = total;
  });
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
  updateCartCount();
}

function addToCart(productId) {
  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ id: productId, quantity: 1 });
  }
  saveCart();
  renderCart();
  renderCheckoutSummary();
  alert('تمت إضافة المنتج إلى السلة بنجاح.');
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
  renderCheckoutSummary();
}

function updateCartQuantity(productId, change) {
  const item = state.cart.find((p) => p.id === productId);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter((p) => p.id !== productId);
  }
  saveCart();
  renderCart();
  renderCheckoutSummary();
}

function getCartSummary() {
  const cartItems = state.cart.map((item) => {
    const product = products.find((p) => p.id === item.id);
    return product ? { ...item, product } : null;
  }).filter(Boolean);

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = subtotal * (state.coupon ? COUPONS[state.coupon] || 0 : 0);
  const total = subtotal - discount;
  return { cartItems, subtotal, discount, total };
}

function renderFeaturedProducts() {
  const container = document.getElementById('featuredProducts');
  if (!container) return;

  const featured = products.filter((product) => product.featured).slice(0, 4);
  container.innerHTML = featured.map((product) => `
    <article class="product-card">
      <div class="thumb">
        <img src="${product.image}" alt="${product.name}" />
        <span class="product-badge">-${product.discount}%</span>
      </div>
      <div class="content">
        <div class="product-meta">
          <span>${product.category}</span>
          <span>★ ${product.rating}</span>
        </div>
        <h3 class="product-title">${product.name}</h3>
        <div class="price-row">
          <span class="price-now">${formatPrice(product.price)}</span>
          <span class="price-previous">${formatPrice(product.oldPrice)}</span>
        </div>
        <div class="product-actions">
          <button class="secondary-btn" type="button" data-action="detail" data-id="${product.id}">تفاصيل</button>
          <button class="primary-btn" type="button" data-action="add" data-id="${product.id}">أضف للسلة</button>
        </div>
      </div>
    </article>
  `).join('');
}

function renderCategoriesGrid() {
  const container = document.getElementById('categoriesGrid');
  if (!container) return;

  const icons = ['📱', '🎧', '👜', '📷', '💡', '✒️'];
  container.innerHTML = categories.slice(1).map((category, index) => `
    <article class="category-card">
      <div class="category-icon">${icons[index % icons.length]}</div>
      <h3>${category}</h3>
      <p>${products.filter((product) => product.category === category).length} منتج</p>
    </article>
  `).join('');
}

function renderProductsPage() {
  const grid = document.getElementById('productsGrid');
  const filter = document.getElementById('categoryFilter');
  const search = document.getElementById('productSearch');
  const sortBy = document.getElementById('sortBy');
  if (!grid) return;

  if (filter) {
    filter.innerHTML = categories.map((category) => `
      <option value="${category === 'الكل' ? 'all' : category}">${category}</option>
    `).join('');
  }

  const apply = () => {
    const selectedCategory = filter ? filter.value : 'all';
    const term = search ? search.value.trim().toLowerCase() : '';
    const sortValue = sortBy ? sortBy.value : 'featured';

    let data = [...products];
    if (selectedCategory !== 'all') data = data.filter((product) => product.category === selectedCategory);
    if (term) data = data.filter((product) => product.name.toLowerCase().includes(term) || product.category.toLowerCase().includes(term));

    if (sortValue === 'price-low') data.sort((a, b) => a.price - b.price);
    if (sortValue === 'price-high') data.sort((a, b) => b.price - a.price);
    if (sortValue === 'newest') data.sort((a, b) => b.id - a.id);
    if (sortValue === 'popular') data.sort((a, b) => b.rating - a.rating);
    if (sortValue === 'featured') data.sort((a, b) => Number(b.featured) - Number(a.featured));

    grid.innerHTML = data.map((product) => `
      <article class="product-card">
        <div class="thumb">
          <img src="${product.image}" alt="${product.name}" />
          <span class="product-badge">-${product.discount}%</span>
        </div>
        <div class="content">
          <div class="product-meta">
            <span>${product.category}</span>
            <span>★ ${product.rating}</span>
          </div>
          <h3 class="product-title">${product.name}</h3>
          <div class="price-row">
            <span class="price-now">${formatPrice(product.price)}</span>
            <span class="price-previous">${formatPrice(product.oldPrice)}</span>
          </div>
          <div class="product-actions">
            <button class="secondary-btn" type="button" data-action="detail" data-id="${product.id}">تفاصيل</button>
            <button class="primary-btn" type="button" data-action="add" data-id="${product.id}">أضف للسلة</button>
          </div>
        </div>
      </article>
    `).join('') || '<p>لا توجد منتجات مطابقة للبحث الحالي.</p>';
  };

  filter?.addEventListener('change', apply);
  search?.addEventListener('input', apply);
  sortBy?.addEventListener('change', apply);
  apply();
}

function renderProductDetail() {
  const container = document.getElementById('productDetail');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get('id')) || 1;
  const product = products.find((item) => item.id === productId) || products[0];

  container.innerHTML = `
    <article class="product-detail-card">
      <div class="detail-image"><img src="${product.image}" alt="${product.name}" /></div>
      <div class="detail-content">
        <div class="detail-top">
          <span class="detail-category">${product.category}</span>
          <span class="discount-tag">خصم ${product.discount}%</span>
        </div>
        <h2>${product.name}</h2>
        <div class="price-display">
          <span class="price-now">${formatPrice(product.price)}</span>
          <span class="price-previous">${formatPrice(product.oldPrice)}</span>
        </div>
        <p class="detail-description">${product.description}</p>
        <div class="detail-actions">
          <button class="primary-btn" type="button" data-action="add" data-id="${product.id}">أضف للسلة</button>
          <a class="secondary-btn" href="/products.html">العودة للمنتجات</a>
        </div>
      </div>
    </article>
  `;
}

function renderCart() {
  const container = document.getElementById('cartItems');
  if (!container) return;

  const { cartItems, subtotal, discount, total } = getCartSummary();

  if (!cartItems.length) {
    container.innerHTML = '<p>السلة فارغة حاليًا.</p>';
    document.getElementById('subtotalValue').textContent = '0 ر.س';
    document.getElementById('discountValue').textContent = '0 ر.س';
    document.getElementById('totalValue').textContent = '0 ر.س';
    return;
  }

  container.innerHTML = cartItems.map((item) => `
    <article class="cart-item">
      <img src="${item.product.image}" alt="${item.product.name}" />
      <div class="info">
        <h3>${item.product.name}</h3>
        <div class="item-meta">${item.product.category}</div>
        <div class="qty-control">
          <button type="button" data-action="decrease" data-id="${item.product.id}">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" data-id="${item.product.id}">+</button>
        </div>
        <button class="remove-btn" type="button" data-action="remove" data-id="${item.product.id}">حذف</button>
      </div>
      <div class="price-box"><strong>${formatPrice(item.product.price * item.quantity)}</strong></div>
    </article>
  `).join('');

  document.getElementById('subtotalValue').textContent = formatPrice(subtotal);
  document.getElementById('discountValue').textContent = `-${formatPrice(discount)}`;
  document.getElementById('totalValue').textContent = formatPrice(total);
}

function renderCheckoutSummary() {
  const checkoutItems = document.getElementById('checkoutItems');
  const subtotalEl = document.getElementById('checkoutSubtotal');
  const discountEl = document.getElementById('checkoutDiscount');
  const totalEl = document.getElementById('checkoutTotal');
  if (!checkoutItems || !subtotalEl || !discountEl || !totalEl) return;

  const { cartItems, subtotal, discount, total } = getCartSummary();

  if (!cartItems.length) {
    checkoutItems.innerHTML = '<p>لا توجد منتجات في السلة.</p>';
    subtotalEl.textContent = '0 ر.س';
    discountEl.textContent = '0 ر.س';
    totalEl.textContent = '0 ر.س';
    return;
  }

  checkoutItems.innerHTML = cartItems.map((item) => `
    <div class="checkout-item">
      <span>${item.product.name} × ${item.quantity}</span>
      <strong>${formatPrice(item.product.price * item.quantity)}</strong>
    </div>
  `).join('');

  subtotalEl.textContent = formatPrice(subtotal);
  discountEl.textContent = `-${formatPrice(discount)}`;
  totalEl.textContent = formatPrice(total);
}

function renderCustomerAccount() {
  const ordersContainer = document.getElementById('customerOrders');
  const favoritesContainer = document.getElementById('favoriteProducts');
  const statusContainer = document.getElementById('orderStatusList');
  if (!ordersContainer || !favoritesContainer || !statusContainer) return;

  const orders = [
    { id: 'A701', total: 699, status: 'تم التوصيل' },
    { id: 'A702', total: 120, status: 'قيد التجهيز' }
  ];

  ordersContainer.innerHTML = orders.map((order) => `
    <div class="history-item">
      <strong>الطلب ${order.id}</strong>
      <p>الإجمالي: ${formatPrice(order.total)}</p>
    </div>
  `).join('');

  favoritesContainer.innerHTML = products.slice(0, 3).map((product) => `
    <div class="history-item">
      <strong>${product.name}</strong>
      <p>${formatPrice(product.price)}</p>
    </div>
  `).join('');

  statusContainer.innerHTML = orders.map((order) => `
    <div class="status-item">
      <strong>${order.id}</strong>
      <span class="status-badge">${order.status}</span>
    </div>
  `).join('');
}

function bindGlobalEvents() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const action = target.dataset.action;
    const productId = Number(target.dataset.id);

    if (action === 'add') addToCart(productId);
    if (action === 'detail') window.location.href = `/product.html?id=${productId}`;
    if (action === 'remove') removeFromCart(productId);
    if (action === 'increase') updateCartQuantity(productId, 1);
    if (action === 'decrease') updateCartQuantity(productId, -1);

    if (target.matches('.tab-btn')) {
      document.querySelectorAll('.tab-btn').forEach((btn) => btn.classList.remove('active'));
      target.classList.add('active');
      document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.remove('active'));
      const panel = document.getElementById(`panel-${target.dataset.tab}`);
      if (panel) panel.classList.add('active');
    }
  });

  document.getElementById('applyCouponBtn')?.addEventListener('click', () => {
    const input = document.getElementById('couponInput');
    const code = input.value.trim().toUpperCase();
    if (!code) return alert('يرجى إدخال الرمز.');
    if (!(code in COUPONS)) return alert('رمز الكوبون غير صالح.');
    state.coupon = code;
    renderCart();
    renderCheckoutSummary();
    alert(`تم تطبيق كوبون ${code} بنجاح.`);
  });

  document.getElementById('checkoutForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!state.cart.length) return alert('السلة فارغة.');
    const formData = Object.fromEntries(new FormData(event.target));
    const apiBase = (window.A7_API_BASE || localStorage.getItem('a7_api_base') || '').replace(/\/$/, '');
    const response = await fetch(`${apiBase}/api/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ ...formData, items: state.cart }) });
    const result = await response.json();
    if (!response.ok) return alert(result.message || 'تعذر تأكيد الطلب.');
    alert(`تم تأكيد الطلب ${result.orderNumber} بنجاح.`);
    state.cart = [];
    state.coupon = '';
    saveCart();
    renderCart();
    renderCheckoutSummary();
    event.target.reset();
    window.location.href = '/';
  });

  document.getElementById('contactForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = event.target.querySelectorAll('input, textarea');
    const [fullName, email, content] = [...fields].map((field) => field.value.trim());
    const apiBase = (window.A7_API_BASE || localStorage.getItem('a7_api_base') || '').replace(/\/$/, '');
    const response = await fetch(`${apiBase}/api/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fullName, email, content }) });
    if (!response.ok) return alert('تعذر إرسال الرسالة.');
    alert('تم إرسال رسالتك بنجاح.');
    event.target.reset();
  });

  document.getElementById('loginForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email: data.email, password: data.password }) });
    if (!response.ok) return alert('بيانات الدخول غير صحيحة.');
    alert('تم تسجيل الدخول بنجاح.');
    window.location.href = '/account.html';
  });

  document.getElementById('registerForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const response = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ first_name: data.firstName, last_name: data.lastName, email: data.email, password: data.password }) });
    if (!response.ok) return alert('تعذر إنشاء الحساب.');
    alert('تم إنشاء الحساب بنجاح.');
    window.location.href = '/login.html';
  });

  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    alert('تم تسجيل الخروج.');
    window.location.href = '/login.html';
  });

  document.getElementById('globalSearch')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      const q = event.target.value.trim();
      if (q) window.location.href = `/products.html?search=${encodeURIComponent(q)}`;
    }
  });
}

function renderAdminDashboard() {
  const totalSales = document.getElementById('totalSales');
  const totalOrders = document.getElementById('totalOrders');
  const totalCustomers = document.getElementById('totalCustomers');
  const totalRevenue = document.getElementById('totalRevenue');
  const chart = document.getElementById('salesChart');
  const tableBody = document.getElementById('adminProductsTable');
  const categoryList = document.getElementById('categoryList');
  const orderList = document.getElementById('adminOrdersList');
  const customerList = document.getElementById('adminCustomersList');
  const couponList = document.getElementById('couponList');
  const reviewList = document.getElementById('reviewsList');
  const messageList = document.getElementById('messagesList');

  if (totalSales) totalSales.textContent = '24,500 ر.س';
  if (totalOrders) totalOrders.textContent = '188';
  if (totalCustomers) totalCustomers.textContent = '293';
  if (totalRevenue) totalRevenue.textContent = '18,200 ر.س';

  if (chart) {
    const data = [34, 48, 72, 58, 82, 96, 78, 110, 98, 140, 128, 165];
    chart.innerHTML = data.map((value, index) => `<div class="bar" style="height:${value}%" data-label="${index + 1}"></div>`).join('');
  }

  if (tableBody) {
    tableBody.innerHTML = products.slice(0, 5).map((product) => `
      <tr>
        <td>${product.name}</td>
        <td>${product.category}</td>
        <td>${formatPrice(product.price)}</td>
        <td>${product.discount}%</td>
        <td><button class="secondary-btn" type="button">تعديل</button></td>
      </tr>
    `).join('');
  }

  if (categoryList) {
    categoryList.innerHTML = categories.slice(1).map((category) => `<li class="admin-list-item">${category}</li>`).join('');
  }

  if (orderList) {
    orderList.innerHTML = [
      { id: 'A701', customer: 'سارة م.', status: 'تم التوصيل' },
      { id: 'A702', customer: 'محمد خ.', status: 'قيد التجهيز' },
      { id: 'A703', customer: 'ريم أ.', status: 'قيد التحضير' },
    ].map((order) => `
      <div class="order-item">
        <strong>الطلب ${order.id}</strong>
        <p>العميل: ${order.customer}</p>
        <span class="status-badge">${order.status}</span>
      </div>
    `).join('');
  }

  if (customerList) {
    customerList.innerHTML = ['سارة م.', 'محمد خ.', 'ريم أ.'].map((name) => `<div class="admin-list-item">${name}</div>`).join('');
  }

  if (couponList) {
    couponList.innerHTML = Object.entries(COUPONS).map(([code, value]) => `<li class="admin-list-item">${code} - ${value * 100}%</li>`).join('');
  }

  if (reviewList) {
    reviewList.innerHTML = ['سارة: المنتج ممتاز.', 'عبدالله: خدمة العملاء ممتازة.', 'ريم: تجربة شراء رائعة.'].map((review) => `<div class="review-item">${review}</div>`).join('');
  }

  if (messageList) {
    messageList.innerHTML = ['رسالة من عميل: هل يوجد توصيل للمدن الأخرى؟', 'رسالة من عميل: أحتاج تعديل على طلبي.'].map((message) => `<div class="message-item">${message}</div>`).join('');
  }
}

function bindAdminMenu() {
  document.querySelectorAll('.admin-menu a').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = link.getAttribute('href').replace('#', '');
      document.querySelectorAll('.admin-section').forEach((section) => {
        section.classList.toggle('active', section.id === targetId);
      });
      document.querySelectorAll('.admin-menu a').forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

function bindHiddenAdminEntry() {
  const entry = document.getElementById('adminEntry');
  if (!entry) return;
  let clicks = 0;
  let resetTimer;
  entry.addEventListener('click', (event) => {
    event.preventDefault();
    clicks += 1;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => { clicks = 0; }, 1500);
    if (clicks === 5) {
      window.location.href = window.location.pathname.includes('/public/')
        ? 'admin/login.html'
        : 'public/admin/login.html';
    }
  });
}

async function init() {
  await loadStoreProducts();
  renderFeaturedProducts();
  renderCategoriesGrid();
  renderProductsPage();
  renderProductDetail();
  renderCart();
  renderCheckoutSummary();
  renderCustomerAccount();
  renderAdminDashboard();
  bindAdminMenu();
  bindGlobalEvents();
  bindLanguageControls();
  bindHiddenAdminEntry();
  updateCartCount();

  const params = new URLSearchParams(window.location.search);
  const searchQuery = params.get('search');
  if (searchQuery && document.getElementById('productSearch')) {
    document.getElementById('productSearch').value = searchQuery;
    renderProductsPage();
  }
}

document.addEventListener('DOMContentLoaded', init);
