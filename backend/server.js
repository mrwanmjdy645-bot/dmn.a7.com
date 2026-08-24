require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const db = require('./config/db');
const { authenticateToken } = require('./middleware/auth');
const { requireRole, requirePermission } = require('./middleware/permissions');

const app = express();
const port = process.env.PORT || 5000;
const publicPath = path.join(__dirname, '../public');

app.use(helmet({
  crossOriginResourcePolicy: false,
}));

const allowedOrigins = (process.env.FRONTEND_URL || '').split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || !allowedOrigins.length || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed'));
  },
  credentials: true
}));

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests' }
});

app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'A7 API', timestamp: new Date().toISOString() });
});

app.get('/api/products', (req, res) => {
  const stmt = db.prepare(`
    SELECT p.*, c.slug AS category_slug, COALESCE(en.name, ar.name, p.slug) AS name,
           COALESCE(en.description, ar.description, '') AS description
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    LEFT JOIN product_translations en ON en.product_id = p.id AND en.language_code = 'en'
    LEFT JOIN product_translations ar ON ar.product_id = p.id AND ar.language_code = 'ar'
    WHERE p.is_hidden = 0 AND p.status = 'published'
    ORDER BY p.created_at DESC
  `);

  const rows = stmt.all();
  res.json({ products: rows });
});

app.post('/api/auth/register', (req, res) => {
  const { first_name, last_name, email, password } = req.body;

  if (!first_name || !last_name || !email || !password) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const bcrypt = require('bcryptjs');
  const jwt = require('jsonwebtoken');

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) {
    return res.status(409).json({ message: 'Email already exists' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db.prepare(`
    INSERT INTO users (first_name, last_name, email, password_hash, role)
    VALUES (?, ?, ?, ?, 'customer')
  `).run(first_name, last_name, email.toLowerCase(), passwordHash);

  const token = jwt.sign({ id: result.lastInsertRowid, role: 'customer', email }, process.env.JWT_SECRET || 'a7-super-secret', { expiresIn: '7d' });

  res.setHeader('Set-Cookie', `a7_user_token=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`);
  return res.status(201).json({ token, user: { id: result.lastInsertRowid, email, role: 'customer' } });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const bcrypt = require('bcryptjs');
  const jwt = require('jsonwebtoken');

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get((email || '').toLowerCase());
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET || 'a7-super-secret', { expiresIn: '7d' });

  res.setHeader('Set-Cookie', `a7_user_token=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`);
  return res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

app.post('/api/orders', (req, res) => {
  const { fullName, email, phone = '', city = '', address = '', paymentMethod = 'cash', items } = req.body;
  if (!fullName || !email || !Array.isArray(items) || !items.length) return res.status(400).json({ message: 'Customer details and items are required' });
  try {
    const order = db.transaction(() => {
      const resolvedItems = items.map((item) => {
        const product = db.prepare(`SELECT p.id, p.price, COALESCE(en.name, ar.name, p.slug) AS name FROM products p LEFT JOIN product_translations en ON en.product_id = p.id AND en.language_code = 'en' LEFT JOIN product_translations ar ON ar.product_id = p.id AND ar.language_code = 'ar' WHERE p.id = ? AND p.is_hidden = 0 AND p.status = 'published'`).get(item.id);
        if (!product || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) throw new Error('Invalid product in order');
        return { ...product, quantity: Number(item.quantity), total: product.price * Number(item.quantity) };
      });
      const subtotal = resolvedItems.reduce((sum, item) => sum + item.total, 0);
      const orderNumber = `A7-${Date.now()}`;
      const result = db.prepare(`INSERT INTO orders (order_number, subtotal, total, status, payment_method, notes) VALUES (?, ?, ?, 'pending', ?, ?)`)
        .run(orderNumber, subtotal, subtotal, paymentMethod, JSON.stringify({ fullName, email, phone, city, address }));
      const insertItem = db.prepare(`INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?)`);
      resolvedItems.forEach((item) => insertItem.run(result.lastInsertRowid, item.id, item.name, item.quantity, item.price, item.total));
      return orderNumber;
    })();
    res.status(201).json({ orderNumber: order });
  } catch (error) { res.status(400).json({ message: error.message }); }
});

app.post('/api/messages', (req, res) => {
  const { fullName, email, phone = '', content } = req.body;
  if (!fullName || !email || !content) return res.status(400).json({ message: 'Name, email and message are required' });
  const result = db.prepare('INSERT INTO messages (full_name, email, phone, content) VALUES (?, ?, ?, ?)').run(fullName, email, phone, content);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.post('/api/auth/admin-login', (req, res) => {
  const { email, password, remember } = req.body;
  const bcrypt = require('bcryptjs');
  const jwt = require('jsonwebtoken');
  const login = (email || '').trim().toLowerCase();
  const user = db.prepare(`
    SELECT * FROM users
    WHERE lower(email) = ?
       OR (role IN ('admin', 'super_admin') AND lower(substr(email, 1, instr(email, '@') - 1)) = ?)
  `).get(login, login);

  if (!user || !user.is_active || !['admin', 'super_admin'].includes(user.role) || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }

  const maxAge = remember ? 30 * 24 * 60 * 60 : 8 * 60 * 60;
  const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET || 'a7-super-secret', { expiresIn: remember ? '30d' : '8h' });
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `a7_admin_token=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`);
  return res.json({ user: { id: user.id, email: user.email, role: user.role } });
});

app.post('/api/auth/admin-logout', (req, res) => {
  res.setHeader('Set-Cookie', 'a7_admin_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
  return res.status(204).end();
});

app.use('/api/admin', authenticateToken, requireRole('super_admin', 'admin'));

app.get('/api/admin/me', (req, res) => {
  res.json({ user: req.user });
});

app.get('/api/admin/stats', (req, res) => {
  const customers = db.prepare('SELECT COUNT(*) AS total FROM users WHERE role = ?').get('customer');
  const products = db.prepare('SELECT COUNT(*) AS total FROM products').get();
  const orders = db.prepare('SELECT COUNT(*) AS total FROM orders').get();
  const sales = db.prepare('SELECT COALESCE(SUM(total), 0) AS total FROM orders').get();

  res.json({
    customers: customers.total,
    products: products.total,
    orders: orders.total,
    revenue: Number(sales.total || 0)
  });
});

app.get('/api/admin/products', (req, res) => {
  const products = db.prepare(`
    SELECT p.id, p.slug, p.price, p.compare_price, p.stock, p.status, p.image,
           c.slug AS category_slug, COALESCE(pt.name, p.slug) AS name, pt.description
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    LEFT JOIN product_translations pt ON pt.product_id = p.id AND pt.language_code = 'en'
    ORDER BY p.created_at DESC
  `).all();
  res.json({ products });
});

app.post('/api/admin/products', requirePermission('products.write'), (req, res) => {
  const { slug, name, description = '', category_id = null, price, compare_price = null, stock = 0, image = '', status = 'published', is_featured = 0 } = req.body;
  if (!slug || !name || !Number.isFinite(Number(price))) return res.status(400).json({ message: 'slug, name and price are required' });
  try {
    const result = db.transaction(() => {
      const product = db.prepare(`INSERT INTO products (slug, category_id, price, compare_price, stock, is_featured, status, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(slug, category_id || null, Number(price), compare_price === null ? null : Number(compare_price), Number(stock), Number(is_featured) ? 1 : 0, status, image);
      db.prepare(`INSERT INTO product_translations (product_id, language_code, name, description) VALUES (?, 'en', ?, ?)`).run(product.lastInsertRowid, name, description);
      return product.lastInsertRowid;
    })();
    res.status(201).json({ id: result });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/admin/products/:id', requirePermission('products.write'), (req, res) => {
  const { id } = req.params;
  const { name, description = '', category_id = null, price, compare_price = null, stock = 0, image = '', status = 'published', is_featured = 0 } = req.body;
  if (!name || !Number.isFinite(Number(price))) return res.status(400).json({ message: 'name and price are required' });
  const result = db.prepare(`UPDATE products SET category_id = ?, price = ?, compare_price = ?, stock = ?, image = ?, status = ?, is_featured = ? WHERE id = ?`).run(category_id || null, Number(price), compare_price === null ? null : Number(compare_price), Number(stock), image, status, Number(is_featured) ? 1 : 0, id);
  if (!result.changes) return res.status(404).json({ message: 'Product not found' });
  db.prepare(`INSERT INTO product_translations (product_id, language_code, name, description) VALUES (?, 'en', ?, ?) ON CONFLICT(product_id, language_code) DO UPDATE SET name = excluded.name, description = excluded.description`).run(id, name, description);
  res.json({ ok: true });
});

app.delete('/api/admin/products/:id', requirePermission('products.write'), (req, res) => {
  const result = db.prepare('UPDATE products SET is_hidden = 1, status = ? WHERE id = ?').run('archived', req.params.id);
  if (!result.changes) return res.status(404).json({ message: 'Product not found' });
  res.status(204).end();
});

app.get('/api/admin/categories', (req, res) => {
  res.json({ categories: db.prepare(`SELECT c.id, c.slug, COALESCE(ct.name, c.slug) AS name FROM categories c LEFT JOIN category_translations ct ON ct.category_id = c.id AND ct.language_code = 'en' WHERE c.is_active = 1 ORDER BY c.sort_order, c.id`).all() });
});

app.post('/api/admin/categories', requirePermission('categories.write'), (req, res) => {
  const { slug, name, description = '' } = req.body;
  if (!slug || !name) return res.status(400).json({ message: 'slug and name are required' });
  try {
    const result = db.transaction(() => {
      const category = db.prepare('INSERT INTO categories (slug, sort_order) VALUES (?, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM categories))').run(slug);
      db.prepare(`INSERT INTO category_translations (category_id, language_code, name, description) VALUES (?, 'en', ?, ?)`).run(category.lastInsertRowid, name, description);
      return category.lastInsertRowid;
    })();
    res.status(201).json({ id: result });
  } catch (error) { res.status(400).json({ message: error.message }); }
});

app.get('/api/admin/orders', (req, res) => {
  res.json({ orders: db.prepare(`SELECT o.*, u.email FROM orders o LEFT JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC`).all() });
});

app.patch('/api/admin/orders/:id/status', (req, res) => {
  const allowed = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid order status' });
  const result = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(req.body.status, req.params.id);
  if (!result.changes) return res.status(404).json({ message: 'Order not found' });
  res.json({ ok: true });
});

app.get('/api/admin/customers', (req, res) => {
  res.json({ customers: db.prepare(`SELECT id, first_name, last_name, email, phone, is_active, created_at FROM users WHERE role = 'customer' ORDER BY created_at DESC`).all() });
});

app.get('/api/admin/coupons', (req, res) => res.json({ coupons: db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all() }));
app.post('/api/admin/coupons', requirePermission('coupons.write'), (req, res) => {
  const { code, type = 'percentage', value } = req.body;
  if (!code || !Number.isFinite(Number(value))) return res.status(400).json({ message: 'code and value are required' });
  try {
    const result = db.prepare('INSERT INTO coupons (code, type, value) VALUES (?, ?, ?)').run(code.trim().toUpperCase(), type, Number(value));
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (error) { res.status(400).json({ message: error.message }); }
});
app.delete('/api/admin/coupons/:id', requirePermission('coupons.write'), (req, res) => {
  const result = db.prepare('UPDATE coupons SET is_active = 0 WHERE id = ?').run(req.params.id);
  if (!result.changes) return res.status(404).json({ message: 'Coupon not found' });
  res.status(204).end();
});
app.get('/api/admin/messages', (req, res) => res.json({ messages: db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all() }));
app.get('/api/admin/settings', (req, res) => res.json({ settings: db.prepare('SELECT key, value FROM settings ORDER BY key').all() }));
app.put('/api/admin/settings/:key', requirePermission('settings.write'), (req, res) => {
  if (!Object.prototype.hasOwnProperty.call(req.body, 'value')) return res.status(400).json({ message: 'value is required' });
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(req.params.key, String(req.body.value));
  res.json({ ok: true });
});

app.get('/admin', (req, res) => res.redirect('/admin/login.html'));
app.get('/admin/', (req, res) => res.redirect('/admin/login.html'));
app.get('/admin.html', (req, res) => res.redirect('/admin/login.html'));
app.get('/admin/dashboard.html', (req, res, next) => {
  authenticateToken(req, res, () => requireRole('super_admin', 'admin')(req, res, () => {
    res.sendFile(path.join(publicPath, 'admin/dashboard.html'));
  }));
});

app.use(express.static(publicPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(port, () => {
  console.log(`A7 API running on http://localhost:${port}`);
});
