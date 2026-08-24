const API_BASE = (window.A7_API_BASE || localStorage.getItem('a7_api_base') || '').replace(/\/$/, '');

async function adminFetch(path, options = {}) {
  const response = await fetch(`${API_BASE}/api/admin${path}`, { ...options, credentials: 'include' });
  if (response.status === 401 || response.status === 403) {
    window.location.href = './login.html';
    throw new Error('Admin session expired');
  }
  if (!response.ok) throw new Error('Request failed');
  return response.json();
}

function bindAdminNavigation() {
  document.querySelectorAll('.admin-menu a').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const sectionId = link.getAttribute('href').slice(1);
      document.querySelectorAll('.admin-section').forEach((section) => section.classList.toggle('active', section.id === sectionId));
      document.querySelectorAll('.admin-menu a').forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
      document.getElementById('currentSection').textContent = link.textContent;
    });
  });
}

async function loadAdminDashboard() {
  const [stats, products] = await Promise.all([adminFetch('/stats'), adminFetch('/products')]);
  document.getElementById('totalRevenue').textContent = `${Number(stats.revenue).toLocaleString('en-US')} SAR`;
  document.getElementById('totalOrders').textContent = stats.orders;
  document.getElementById('totalCustomers').textContent = stats.customers;
  document.getElementById('totalProducts').textContent = stats.products;
  document.getElementById('adminProductsTable').innerHTML = products.products.map((product) => `<tr><td>${product.name || product.slug}</td><td>${product.category_slug || '-'}</td><td>${product.price} SAR</td><td>${product.stock}</td><td>${product.status}</td></tr>`).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  bindAdminNavigation();
  document.getElementById('adminLogout')?.addEventListener('click', async () => {
    await fetch(`${API_BASE}/api/auth/admin-logout`, { method: 'POST', credentials: 'include' });
    window.location.href = './login.html';
  });
  try {
    const result = await adminFetch('/me');
    document.getElementById('adminProfile').textContent = result.user.email;
    await loadAdminDashboard();
  } catch (error) {
    console.error(error);
  }
});
