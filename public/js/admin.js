const adminProducts = [
  { id: 1, name: 'ساعة ذكية متطورة', category: 'الأجهزة', price: 699, discount: 22 },
  { id: 2, name: 'سماعات لاسلكية فاخرة', category: 'الالكترونيات', price: 459, discount: 23 },
  { id: 3, name: 'حقيبة فاخرة', category: 'الأزياء', price: 329, discount: 24 },
  { id: 4, name: 'كاميرا تصوير احترافية', category: 'الكاميرات', price: 1499, discount: 21 }
];

const adminOrders = [
  { id: 'A701', customer: 'سارة م.', status: 'تم التوصيل' },
  { id: 'A702', customer: 'محمد خ.', status: 'قيد التجهيز' },
  { id: 'A703', customer: 'ريم أ.', status: 'قيد التحضير' }
];

function bindAdminMenu() {
  document.querySelectorAll('.admin-menu a').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const sectionId = link.getAttribute('href').replace('#', '');
      document.querySelectorAll('.admin-section').forEach((section) => {
        section.classList.toggle('active', section.id === sectionId);
      });
      document.querySelectorAll('.admin-menu a').forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

function renderAdminTables() {
  const tableBody = document.getElementById('adminProductsTable');
  if (tableBody) {
    tableBody.innerHTML = adminProducts.map((product) => `
      <tr>
        <td>${product.name}</td>
        <td>${product.category}</td>
        <td>${product.price} ر.س</td>
        <td>${product.discount}%</td>
        <td>
          <button class="secondary-btn" type="button">تعديل</button>
        </td>
      </tr>
    `).join('');
  }

  const ordersList = document.getElementById('adminOrdersList');
  if (ordersList) {
    ordersList.innerHTML = adminOrders.map((order) => `
      <div class="order-item">
        <strong>الطلب ${order.id}</strong>
        <p>العميل: ${order.customer}</p>
        <select>
          <option ${order.status === 'تم التوصيل' ? 'selected' : ''}>تم التوصيل</option>
          <option ${order.status === 'قيد التجهيز' ? 'selected' : ''}>قيد التجهيز</option>
          <option ${order.status === 'قيد التحضير' ? 'selected' : ''}>قيد التحضير</option>
        </select>
      </div>
    `).join('');
  }
}

function initAdmin() {
  bindAdminMenu();
  renderAdminTables();

  document.getElementById('addProductBtn')?.addEventListener('click', () => {
    alert('يجب ربط هذا النموذج بواجهة Backend حقيقية لإضافة المنتجات فعليًا.');
  });

  document.getElementById('addCategoryBtn')?.addEventListener('click', () => {
    alert('هذا النموذج يعمل كواجهة أولية فقط، يحتاج إلى API لإضافة تصنيف فعلي.');
  });

  document.getElementById('addCouponBtn')?.addEventListener('click', () => {
    alert('إضافة كوبون فعلي يحتاج إلى Backend وقاعدة بيانات.');
  });

  document.getElementById('storeSettingsForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    alert('تم حفظ الإعدادات في الواجهة فقط. لا تنس ربطها بـ Backend حقيقي في الإنتاج.');
  });
}

document.addEventListener('DOMContentLoaded', initAdmin);
