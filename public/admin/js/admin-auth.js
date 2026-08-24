const API_BASE = (window.A7_API_BASE || localStorage.getItem('a7_api_base') || '').replace(/\/$/, '');
const ADMIN_LOGIN = `${API_BASE}/api/auth/admin-login`;

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('adminLoginForm');
  const message = document.getElementById('adminLoginMessage');

  document.getElementById('forgotPassword')?.addEventListener('click', (event) => {
    event.preventDefault();
    message.textContent = 'Password recovery must be configured by the system administrator.';
  });

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    message.textContent = '';
    const data = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch(ADMIN_LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: data.email, password: data.password, remember: data.remember === 'on' })
      });
      const contentType = response.headers.get('content-type') || '';
      const result = contentType.includes('application/json') ? await response.json() : {};
      if (!contentType.includes('application/json')) {
        throw new Error('Admin Backend is not connected. Deploy the Node.js server and configure its API URL.');
      }
      if (!response.ok) throw new Error(result.message || 'Login failed');
      window.location.href = './dashboard.html';
    } catch (error) {
      message.textContent = error.message;
    }
  });
});
