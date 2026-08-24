const products = [
  {
    id: 1,
    name: 'ساعة ذكية متطورة',
    category: 'الأجهزة',
    price: 699,
    oldPrice: 899,
    discount: 22,
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
    description: 'ساعة ذكية عالية الأداء بميزات صحية، تتبع النشاط، والإشعارات السريعة.',
    featured: true,
    rating: 4.8,
  },
  {
    id: 2,
    name: 'سماعات لاسلكية فاخرة',
    category: 'الالكترونيات',
    price: 459,
    oldPrice: 599,
    discount: 23,
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80',
    description: 'صوت نقي، بطارية طويلة، وتصميم أنيق يناسب كل بيئة.',
    featured: true,
    rating: 4.9,
  },
  {
    id: 3,
    name: 'حقيبة فاخرة',
    category: 'الأزياء',
    price: 329,
    oldPrice: 430,
    discount: 24,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
    description: 'حقيبة أنيقة ومريحة بتفاصيل فاخرة ومناسبة للاستخدام اليومي.',
    featured: false,
    rating: 4.7,
  },
  {
    id: 4,
    name: 'كاميرا تصوير احترافية',
    category: 'الكاميرات',
    price: 1499,
    oldPrice: 1899,
    discount: 21,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
    description: 'كاميرا متقدمة لالتقاط الصور بدقة عالية وتسجيل فيديو احترافي.',
    featured: true,
    rating: 4.9,
  },
  {
    id: 5,
    name: 'إضاءة ذكية',
    category: 'الديكور',
    price: 189,
    oldPrice: 249,
    discount: 24,
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    description: 'إضاءة ذكية تضيف جوًا أنيقًا ومنظمًا للمساحات المنزلية.',
    featured: false,
    rating: 4.6,
  },
  {
    id: 6,
    name: 'مفكرة جلدية',
    category: 'القرطاسية',
    price: 120,
    oldPrice: 180,
    discount: 33,
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
    description: 'مفكرة فاخرة بتصميم أنيق مناسبة للأعمال والمهام اليومية.',
    featured: false,
    rating: 4.5,
  },
  {
    id: 7,
    name: 'شاشة حاسب محمولة',
    category: 'الأجهزة',
    price: 2499,
    oldPrice: 3099,
    discount: 19,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
    description: 'شاشة فاخرة ذات دقة عالية ومناسبة للبرمجة والعمل اليومي.',
    featured: true,
    rating: 4.8,
  },
  {
    id: 8,
    name: 'حزام فخم',
    category: 'الأزياء',
    price: 180,
    oldPrice: 240,
    discount: 25,
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80',
    description: 'حزام أنيق يلائم الستايل العصري مع تفاصيل مميزة.',
    featured: false,
    rating: 4.4,
  }
];

const categories = ['الكل', ...new Set(products.map((product) => product.category))];
const CURRENCY = 'ر.س';
const CART_KEY = 'a7_cart';
const COUPONS = {
  A7: 0.1,
  VIP: 0.15,
  NEW: 0.2,
};

const state = {
  cart: JSON.parse(localStorage.getItem(CART_KEY) || '[]'),
  coupon: '',
};

function formatPrice(value) {
  return `${Number(value).toLocaleString('en-US')} ${CURRENCY}`;
}

function getCartItems() {
  return state.cart.map((item) => {
    const product = products.find((p) => p.id === item.id);
    return { ...item, product };
  }).filter((item) => item.product);
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
  updateCartCount();
}

function updateCartCount() {
  const total = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.cart-count').forEach((el) => {
    el.textContent = total;
  });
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
          <button class="secondary-btn" data-action="detail" data-id="${product.id}">تفاصيل</button>
          <button class="primary-btn" data-action="add" data-id="${product.id}">أضف للسلة</button>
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
  const productGrid = document.getElementById('productsGrid');
  const categorySelect = document.getElementById('categoryFilter');
  const searchInput = document.getElementById('productSearch');
  const sortBy = document.getElementById('sortBy');
  if (!productGrid || !categorySelect) return;

  categorySelect.innerHTML = categories.map((category) => `
    <option value="${category === 'الكل' ? 'all' : category}">${category}</option>
  `).join('');

  const applyFilters = () => {
    const selectedCategory = categorySelect.value;
    const term = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const sortValue = sortBy ? sortBy.value : 'featured';

    let filtered = [...products];

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((product) => product.category === selectedCategory);
    }

    if (term) {
      filtered = filtered.filter((product) => {
        return product.name.toLowerCase().includes(term) || product.category.toLowerCase().includes(term);
      });
    }

    if (sortValue === 'price-low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'price-high') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'discount') {
      filtered.sort((a, b) => b.discount - a.discount);
    } else {
      filtered.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    productGrid.innerHTML = filtered.map((product) => `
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
            <button class="secondary-btn" data-action="detail" data-id="${product.id}">تفاصيل</button>
            <button class="primary-btn" data-action="add" data-id="${product.id}">أضف للسلة</button>
          </div>
        </div>
      </article>
    `).join('') || '<p>لا توجد منتجات مطابقة للبحث الحالي.</p>';
  };

  categorySelect.addEventListener('change', applyFilters);
  if (searchInput) searchInput.addEventListener('input', applyFilters);
  if (sortBy) sortBy.addEventListener('change', applyFilters);
  applyFilters();
}

function renderProductDetail() {
  const container = document.getElementById('productDetail');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get('id'));
  const product = products.find((item) => item.id === productId) || products[0];

  container.innerHTML = `
    <article class="product-detail-card">
      <div class="detail-image">
        <img src="${product.image}" alt="${product.name}" />
      </div>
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
          <button class="primary-btn" data-action="add" data-id="${product.id}">أضف للسلة</button>
          <a href="products.html" class="secondary-btn">العودة للمنتجات</a>
        </div>
      </div>
    </article>
  `;

  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  const relatedContainer = document.getElementById('relatedProducts');
  if (relatedContainer) {
    relatedContainer.innerHTML = related.map((item) => `
      <article class="product-card">
        <div class="thumb">
          <img src="${item.image}" alt="${item.name}" />
        </div>
        <div class="content">
          <div class="product-meta">
            <span>${item.category}</span>
            <span>★ ${item.rating}</span>
          </div>
          <h3 class="product-title">${item.name}</h3>
          <div class="price-row">
            <span class="price-now">${formatPrice(item.price)}</span>
            <span class="price-previous">${formatPrice(item.oldPrice)}</span>
          </div>
          <div class="product-actions">
            <button class="secondary-btn" data-action="detail" data-id="${item.id}">تفاصيل</button>
            <button class="primary-btn" data-action="add" data-id="${item.id}">أضف للسلة</button>
          </div>
        </div>
      </article>
    `).join('');
  }
}

function addToCart(productId) {
  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ id: productId, quantity: 1 });
  }
  saveCart();
  alert('تمت إضافة المنتج إلى السلة بنجاح.');
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

function updateCartQuantity(productId, change) {
  const item = state.cart.find((item) => item.id === productId);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter((cartItem) => cartItem.id !== productId);
  }
  saveCart();
  renderCart();
}

function getCartSummary() {
  const items = getCartItems();
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = subtotal * (state.coupon ? COUPONS[state.coupon] || 0 : 0);
  const total = subtotal - discount;
  return { items, subtotal, discount, total };
}

function renderCart() {
  const container = document.getElementById('cartItems');
  if (!container) return;

  const { items, subtotal, discount, total } = getCartSummary();

  if (!items.length) {
    container.innerHTML = '<p>السلة فارغة حاليًا.</p>';
    document.getElementById('subtotalValue').textContent = '0 ر.س';
    document.getElementById('discountValue').textContent = '0 ر.س';
    document.getElementById('totalValue').textContent = '0 ر.س';
    return;
  }

  container.innerHTML = items.map((item) => `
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
        <button class="remove-btn" data-action="remove" data-id="${item.product.id}">حذف</button>
      </div>
      <div class="price-box">
        <strong>${formatPrice(item.product.price * item.quantity)}</strong>
      </div>
    </article>
  `).join('');

  document.getElementById('subtotalValue').textContent = formatPrice(subtotal);
  document.getElementById('discountValue').textContent = `-${formatPrice(discount)}`;
  document.getElementById('totalValue').textContent = formatPrice(total);
}

function renderCheckoutSummary() {
  const itemsContainer = document.getElementById('checkoutItems');
  const subtotalEl = document.getElementById('checkoutSubtotal');
  const discountEl = document.getElementById('checkoutDiscount');
  const totalEl = document.getElementById('checkoutTotal');
  if (!itemsContainer || !subtotalEl || !discountEl || !totalEl) return;

  const { items, subtotal, discount, total } = getCartSummary();

  if (!items.length) {
    itemsContainer.innerHTML = '<p>لا توجد منتجات في السلة.</p>';
    subtotalEl.textContent = '0 ر.س';
    discountEl.textContent = '0 ر.س';
    totalEl.textContent = '0 ر.س';
    return;
  }

  itemsContainer.innerHTML = items.map((item) => `
    <div class="checkout-item">
      <span>${item.product.name} × ${item.quantity}</span>
      <strong>${formatPrice(item.product.price * item.quantity)}</strong>
    </div>
  `).join('');

  subtotalEl.textContent = formatPrice(subtotal);
  discountEl.textContent = `-${formatPrice(discount)}`;
  totalEl.textContent = formatPrice(total);
}

function bindGlobalEvents() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const action = target.dataset.action;
    const productId = Number(target.dataset.id);

    if (action === 'add') addToCart(productId);
    if (action === 'detail') {
      window.location.href = `product.html?id=${productId}`;
    }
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
    if (!code) {
      alert('يرجى إدخال رمز الكوبون.');
      return;
    }

    if (!(code in COUPONS)) {
      alert('رمز الكوبون غير صالح.');
      return;
    }

    state.coupon = code;
    renderCart();
    renderCheckoutSummary();
    alert(`تم تطبيق كوبون ${code} بنجاح.`);
  });

  document.getElementById('checkoutForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const fullName = formData.get('fullName');
    const paymentMethod = formData.get('paymentMethod');

    if (!state.cart.length) {
      alert('السلة فارغة، لا يمكن إتمام الطلب.');
      return;
    }

    alert(`تم تقديم الطلب بنجاح من قبل ${fullName} عبر ${paymentMethod === 'cash' ? 'الدفع عند الاستلام' : 'الدفع الإلكتروني'}.\nملاحظة: هذا نموذج واجهة فقط، والربط الحقيقي للبوابة يحتاج Backend حقيقي.`);
    state.cart = [];
    state.coupon = '';
    saveCart();
    renderCart();
    renderCheckoutSummary();
    event.target.reset();
    window.location.href = 'index.html';
  });

  document.getElementById('contactForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    alert('تم إرسال رسالتك بنجاح. سيقوم فريق A7 بمعالجتها قريبًا.');
    event.target.reset();
  });

  document.getElementById('loginForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    alert('تم تسجيل الدخول بنجاح في هذا النموذج التجريبي.');
    window.location.href = 'account.html';
  });

  document.getElementById('registerForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    alert('تم إنشاء الحساب بنجاح.');
    window.location.href = 'login.html';
  });

  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    alert('تم تسجيل الخروج بنجاح.');
    window.location.href = 'login.html';
  });

  const globalSearch = document.getElementById('globalSearch');
  if (globalSearch) {
    globalSearch.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        const query = globalSearch.value.trim();
        if (query) {
          const url = new URL('products.html', window.location.href);
          url.searchParams.set('q', query);
          window.location.href = url.href;
        }
      }
    });
  }
}

function renderCustomerAccount() {
  const ordersContainer = document.getElementById('customerOrders');
  const favoritesContainer = document.getElementById('favoriteProducts');
  const statusContainer = document.getElementById('orderStatusList');
  if (!ordersContainer || !favoritesContainer || !statusContainer) return;

  const recentOrders = [
    { id: 'A701', total: 699, status: 'تم التوصيل' },
    { id: 'A702', total: 120, status: 'قيد التحضير' },
  ];

  const favorites = products.slice(0, 3);

  ordersContainer.innerHTML = recentOrders.map((order) => `
    <div class="history-item">
      <strong>الطلب ${order.id}</strong>
      <p>الإجمالي: ${formatPrice(order.total)}</p>
    </div>
  `).join('');

  favoritesContainer.innerHTML = favorites.map((product) => `
    <div class="history-item">
      <strong>${product.name}</strong>
      <p>${formatPrice(product.price)}</p>
    </div>
  `).join('');

  statusContainer.innerHTML = recentOrders.map((order) => `
    <div class="status-item">
      <strong>${order.id}</strong>
      <span class="status-badge">${order.status}</span>
    </div>
  `).join('');
}

function bindProductsLinks() {
  document.querySelectorAll('[data-action="detail"]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.id);
      window.location.href = `product.html?id=${id}`;
    });
  });
}

function renderAdminDashboard() {
  const totalSales = document.getElementById('totalSales');
  const totalOrders = document.getElementById('totalOrders');
  const totalCustomers = document.getElementById('totalCustomers');
  const totalRevenue = document.getElementById('totalRevenue');
  if (!totalSales || !totalOrders || !totalCustomers || !totalRevenue) return;

  totalSales.textContent = formatPrice(24500);
  totalOrders.textContent = '188';
  totalCustomers.textContent = '293';
  totalRevenue.textContent = formatPrice(18200);

  const chart = document.getElementById('salesChart');
  if (chart) {
    const data = [34, 48, 72, 58, 82, 95, 80, 110, 98, 140, 128, 165];
    chart.innerHTML = data.map((value, index) => `
      <div class="bar" style="height:${value}%" data-label="${index + 1}"></div>
    `).join('');
  }

  const productsTable = document.getElementById('adminProductsTable');
  if (productsTable) {
    productsTable.innerHTML = products.slice(0, 5).map((product) => `
      <tr>
        <td>${product.name}</td>
        <td>${product.category}</td>
        <td>${formatPrice(product.price)}</td>
        <td>${product.discount}%</td>
        <td><button class="secondary-btn" data-action="admin-edit">تعديل</button></td>
      </tr>
    `).join('');
  }

  const categoryList = document.getElementById('categoryList');
  if (categoryList) {
    categoryList.innerHTML = categories.slice(1).map((category) => `
      <li class="admin-list-item">${category}</li>
    `).join('');
  }

  const couponList = document.getElementById('couponList');
  if (couponList) {
    couponList.innerHTML = Object.entries(COUPONS).map(([code, value]) => `
      <li class="admin-list-item">${code} - ${value * 100}%</li>
    `).join('');
  }

  const reviewsList = document.getElementById('reviewsList');
  if (reviewsList) {
    reviewsList.innerHTML = [
      'سارة: المنتج ممتاز من ناحية الجودة.',
      'عبدالله: تجربة الدفع واضحة جدًا.',
      'ريم: خدمة العملاء كانت سريعة.'
    ].map((review) => `<div class="review-item">${review}</div>`).join('');
  }

  const messagesList = document.getElementById('messagesList');
  if (messagesList) {
    messagesList.innerHTML = [
      'رسالة من عميل: هل يوجد توصيل للمدن الأخرى؟',
      'رسالة من عميل: أحتاج تعديل على الطلب الحالي.'
    ].map((message) => `<div class="message-item">${message}</div>`).join('');
  }

  const customersList = document.getElementById('adminCustomersList');
  if (customersList) {
    customersList.innerHTML = [
      'سارة م.',
      'محمد خ.',
      'ريم أ.'
    ].map((customer) => `<div class="admin-list-item">${customer}</div>`).join('');
  }

  const ordersList = document.getElementById('adminOrdersList');
  if (ordersList) {
    ordersList.innerHTML = [
      { id: 'A701', customer: 'سارة م.', status: 'تم التوصيل' },
      { id: 'A702', customer: 'محمد خ.', status: 'قيد التجهيز' },
      { id: 'A703', customer: 'ريم أ.', status: 'قيد التحضير' }
    ].map((order) => `
      <div class="order-item">
        <strong>الطلب ${order.id}</strong>
        <p>العميل: ${order.customer}</p>
        <span class="status-badge">${order.status}</span>
      </div>
    `).join('');
  }
}

function initPage() {
  renderFeaturedProducts();
  renderCategoriesGrid();
  renderProductsPage();
  renderProductDetail();
  renderCart();
  renderCheckoutSummary();
  renderCustomerAccount();
  renderAdminDashboard();
  bindGlobalEvents();
  updateCartCount();
  bindProductsLinks();
  bindHiddenAdminEntry();

  const params = new URLSearchParams(window.location.search);
  const query = params.get('q');
  if (query && document.getElementById('productSearch')) {
    document.getElementById('productSearch').value = query;
  }

  const hash = window.location.hash;
  if (hash) {
    const sections = document.querySelectorAll('.admin-section');
    sections.forEach((section) => section.classList.remove('active'));
    const target = document.getElementById(hash.substring(1));
    if (target) target.classList.add('active');
  }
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
    if (clicks === 5) window.location.href = 'public/admin/login.html';
  });
}

document.addEventListener('DOMContentLoaded', initPage);
