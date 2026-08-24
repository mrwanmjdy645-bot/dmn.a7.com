const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('../config/db');

const schemaPath = path.join(__dirname, '../../database/schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

db.exec(schema);

const languages = [
  ['ar', 'Arabic', 'العربية', 0, 'rtl'],
  ['en', 'English', 'English', 1, 'ltr'],
  ['fr', 'French', 'Français', 0, 'ltr'],
  ['es', 'Spanish', 'Español', 0, 'ltr'],
  ['tr', 'Turkish', 'Türkçe', 0, 'ltr'],
  ['de', 'German', 'Deutsch', 0, 'ltr'],
  ['pt', 'Portuguese', 'Português', 0, 'ltr'],
  ['it', 'Italian', 'Italiano', 0, 'ltr'],
  ['zh', 'Chinese', '中文', 0, 'ltr'],
  ['ja', 'Japanese', '日本語', 0, 'ltr'],
  ['ko', 'Korean', '한국어', 0, 'ltr'],
  ['ru', 'Russian', 'Русский', 0, 'ltr']
];

const insertLang = db.prepare(`INSERT OR IGNORE INTO languages (code, name, native_name, is_default, direction) VALUES (?, ?, ?, ?, ?)`);
languages.forEach(([code, name, nativeName, isDefault, direction]) => {
  insertLang.run(code, name, nativeName, isDefault, direction);
});
db.prepare(`UPDATE languages SET is_default = CASE WHEN code = 'en' THEN 1 ELSE 0 END`).run();

const currencies = [
  ['SAR', 'ر.س', 'Saudi Riyal', 1, 1],
  ['USD', '$', 'US Dollar', 0, 0.27],
  ['EUR', '€', 'Euro', 0, 0.24],
  ['AED', 'د.إ', 'UAE Dirham', 0, 1],
  ['TRY', '₺', 'Turkish Lira', 0, 9.2]
];

const insertCurrency = db.prepare(`INSERT OR IGNORE INTO currencies (code, symbol, name, is_default, rate_to_default) VALUES (?, ?, ?, ?, ?)`);
currencies.forEach(([code, symbol, name, isDefault, rate]) => {
  insertCurrency.run(code, symbol, name, isDefault, rate);
});

const defaultSettings = [
  ['store_name', 'A7'],
  ['store_description', 'A luxury Arabic ecommerce store'],
  ['store_email', 'hello@a7.store'],
  ['store_phone', '+966500000000'],
  ['default_language', 'en'],
  ['default_currency', 'SAR'],
  ['payment_provider', 'none']
];

const insertSetting = db.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`);
defaultSettings.forEach(([key, value]) => insertSetting.run(key, value));
db.prepare(`UPDATE settings SET value = 'en' WHERE key = 'default_language'`).run();

const adminEmail = (process.env.ADMIN_EMAIL || 'admin@a7.store').toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
const configuredAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
if (!configuredAdmin && adminPassword) {
  db.prepare(`
    INSERT INTO users (first_name, last_name, email, phone, password_hash, role)
    VALUES (?, ?, ?, ?, ?, 'super_admin')
  `).run('A7', 'Admin', adminEmail, '+966500000000', bcrypt.hashSync(adminPassword, 10));
} else if (configuredAdmin && adminPassword) {
  db.prepare(`
    UPDATE users SET password_hash = ?, role = 'super_admin', is_active = 1
    WHERE id = ?
  `).run(bcrypt.hashSync(adminPassword, 10), configuredAdmin.id);
}

const categories = [
  { slug: 'electronics', image: '', name: 'Electronics', description: 'Modern devices' },
  { slug: 'fashion', image: '', name: 'Fashion', description: 'Style essentials' },
  { slug: 'home', image: '', name: 'Home', description: 'Decor and living' }
];

const insertCategory = db.prepare(`INSERT OR IGNORE INTO categories (slug, image, sort_order) VALUES (?, ?, ?)`);
const insertCategoryTranslation = db.prepare(`INSERT OR IGNORE INTO category_translations (category_id, language_code, name, description) VALUES (?, ?, ?, ?)`);

categories.forEach((category, index) => {
  const result = insertCategory.run(category.slug, category.image, index + 1);
  const categoryId = result.lastInsertRowid;
  ['ar', 'en', 'fr', 'es'].forEach((lang) => {
    insertCategoryTranslation.run(categoryId, lang, category.name, category.description);
  });
});

const products = [
  {
    slug: 'smart-watch-pro',
    category_id: 1,
    sku: 'A7-WATCH-001',
    price: 699,
    compare_price: 899,
    stock: 25,
    is_featured: 1,
    is_digital: 0,
    status: 'published',
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
    translations: [
      { lang: 'ar', name: 'ساعة ذكية برو', description: 'ساعة ذكية عصرية بتصميم أنيق.' },
      { lang: 'en', name: 'Smart Watch Pro', description: 'A modern smartwatch with rich features.' },
      { lang: 'fr', name: 'Montre intelligente Pro', description: 'Une montre moderne avec des fonctions avancées.' }
    ]
  },
  {
    slug: 'wireless-headphones-x',
    category_id: 1,
    sku: 'A7-HP-002',
    price: 459,
    compare_price: 599,
    stock: 40,
    is_featured: 1,
    is_digital: 0,
    status: 'published',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80',
    translations: [
      { lang: 'ar', name: 'سماعات لاسلكية X', description: 'سماعات صوت ممتازة مع بطارية طويلة.' },
      { lang: 'en', name: 'Wireless Headphones X', description: 'Premium sound with long battery life.' },
      { lang: 'fr', name: 'Casque sans fil X', description: 'Un son premium avec une batterie longue durée.' }
    ]
  }
];

const insertProduct = db.prepare(`
  INSERT OR IGNORE INTO products (slug, category_id, sku, price, compare_price, stock, is_featured, is_digital, status, image)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertProductTranslation = db.prepare(`
  INSERT OR IGNORE INTO product_translations (product_id, language_code, name, description)
  VALUES (?, ?, ?, ?)
`);

products.forEach((product) => {
  const result = insertProduct.run(
    product.slug,
    product.category_id,
    product.sku,
    product.price,
    product.compare_price,
    product.stock,
    product.is_featured,
    product.is_digital,
    product.status,
    product.image
  );

  const productId = result.lastInsertRowid;
  product.translations.forEach((translation) => {
    insertProductTranslation.run(productId, translation.lang, translation.name, translation.description);
  });
});

console.log('Database seeded successfully.');
