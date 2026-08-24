# A7 Store

هذا مشروع متجر إلكتروني عربي كامل تم بناءه باستخدام HTML5، CSS3، وJavaScript من الصفر كواجهة أمامية جاهزة للتطوير لاحقاً إلى Backend حقيقي.

## هيكل المشروع

- `index.html` — الصفحة الرئيسية.
- `products.html` — صفحة المنتجات مع البحث والتصفية والترتيب.
- `product.html` — صفحة تفاصيل المنتج.
- `cart.html` — صفحة السلة والتخفيضات.
- `checkout.html` — صفحة الدفع والتأكيد.
- `login.html` — صفحة تسجيل الدخول.
- `account.html` — صفحة حساب العميل والطلبات والمفضلة.
- `public/admin/login.html` — تسجيل دخول المدير المنفصل.
- `public/admin/dashboard.html` — لوحة الإدارة المحمية.
- `style.css` — التنسيقات العامة والمتجر.
- `public/css/admin.css` — التنسيقات الأساسية للوحة الإدارة.
- `public/css/admin-auth.css` و`public/css/admin-dashboard.css` — تنسيقات Admin المنفصلة.
- `script.js` — منطق المتجر والمنتجات والسلة والدفع.
- `public/admin/js/admin-auth.js` و`public/admin/js/admin-dashboard.js` — منطق Admin.

## التشغيل

1. انسخ `.env.example` إلى `.env` وضع قيمة قوية لـ `JWT_SECRET` و`ADMIN_PASSWORD`.
2. ثبّت الحزم: `npm install`.
3. هيّئ قاعدة البيانات: `npm run seed`.
4. شغّل الخادم: `npm start`.
5. المتجر: `http://localhost:5000/`.
6. الإدارة: `http://localhost:5000/admin/`.

### استخدام خادم محلي بسيط

للمعاينة الثابتة فقط، من داخل مجلد `public` يمكنك تشغيل:

```bash
python -m http.server 8000
```

ثم افتح الرابط التالي:

```text
http://localhost:8000/
```

## ملاحظات الأمان والتطوير الحقيقي

- لا يتم تخزين أي بيانات حساسة داخل HTML أو JavaScript في الواجهة.
- Admin منفصل تحت `/admin` ولا يوجد رابط له في واجهة العملاء.
- صفحة Dashboard محمية من الخادم، وكل `/api/admin/*` يتطلب جلسة Cookie آمنة ودور `admin` أو `super_admin`.
- كلمة مرور المدير تُقرأ من `ADMIN_PASSWORD` أثناء seed ولا تُحفظ في ملفات الواجهة.
- لا يوجد ربط فعلي لبوابة الدفع، ولا يتم الادعاء بأنها تعمل في بيئة الإنتاج.
- لبيئة حقيقية تحتاج إلى:
  - Backend: Node.js/Express أو Laravel أو ASP.NET Core
  - قاعدة بيانات: MySQL أو PostgreSQL أو MongoDB
  - نظام مصادقة: JWT أو sessions
  - إدارة ملفات الصور: Cloudinary أو S3
  - بوابة دفع: Stripe / Tap / MyFatoorah
  - API REST أو GraphQL

## الخطة المقترحة للBackend

```text
server/
  api/
  controllers/
  models/
  routes/
  middleware/
  config/
  uploads/
```

هذا المشروع مصمم ليكون أساسيًا قابلًا للتطوير لاحقًا، مع تقسيم واضح للصفحات والملفات.
