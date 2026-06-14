# نظام إدارة المستودع والمخزون

مشروع تخرج - نظام متكامل لإدارة المستودعات والمخزون مبني باستخدام Node.js و Express و MySQL.

---

## وصف المشروع

نظام خلفي (Backend) متكامل يتيح إدارة:
- **المنتجات والمخزون** — تتبع الكميات، حالة المخزون، والتنبيه عند انخفاضه
- **الموردين** — إدارة بيانات الموردين وتقييماتهم
- **الموظفين** — بيانات الموظفين، الأقسام، والرواتب
- **الطلبات والمبيعات** — تسجيل الطلبات وتتبع حالتها مع الجدول الزمني لكل طلب
- **لوحة التحكم** — إحصائيات شاملة عن المنتجات، الإيرادات، والطلبات

---

## متطلبات التشغيل

- Node.js v18 أو أحدث
- MySQL 8.0 أو أحدث
- npm

---

## خطوات الإعداد والتشغيل

### 1. تثبيت المتطلبات

```bash
npm install
```

### 2. إعداد متغيرات البيئة

انسخ ملف `.env.example` وأعد تسميته `.env`، ثم عدّل القيم حسب بيئتك:

```bash
cp .env.example .env
```

محتوى `.env`:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=كلمة_المرور
DB_NAME=warehouse_db
JWT_SECRET=مفتاح_سري_قوي
PORT=5000
NODE_ENV=development
```

### 3. إنشاء قاعدة البيانات

افتح MySQL وشغّل:

```sql
CREATE DATABASE warehouse_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. تهيئة قاعدة البيانات وزرع البيانات

```bash
npm run seed
```

سيقوم هذا الأمر بـ:
- إنشاء جميع الجداول تلقائياً
- إدراج جميع البيانات التجريبية (المنتجات، الموردين، الموظفين، الطلبات، المستخدم الافتراضي)

**بيانات الدخول الافتراضية:**
- البريد الإلكتروني: `abdofathy531@gmail.com`
- كلمة المرور: `password123`

### 5. تشغيل الخادم

```bash
# وضع الإنتاج
npm start

# وضع التطوير (مع إعادة التشغيل التلقائي)
npm run dev
```

الخادم يعمل على: `http://localhost:5000`

---

## نقاط النهاية (API Endpoints)

### المصادقة `/api/auth`

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| POST | `/api/auth/register` | تسجيل مستخدم جديد |
| POST | `/api/auth/login` | تسجيل الدخول والحصول على JWT |
| GET | `/api/auth/profile` | عرض الملف الشخصي (محمي) |
| PUT | `/api/auth/profile` | تحديث الملف الشخصي (محمي) |

### المنتجات `/api/products`

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| GET | `/api/products` | قائمة المنتجات (دعم الترشيح والصفحات) |
| POST | `/api/products` | إضافة منتج جديد |
| GET | `/api/products/:id` | عرض منتج محدد |
| PUT | `/api/products/:id` | تحديث منتج |
| DELETE | `/api/products/:id` | حذف منتج |

**معاملات الترشيح:** `?category=Electronics&status=active&search=mouse&page=1&limit=10`

### المخزون `/api/inventory`

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| GET | `/api/inventory` | قائمة المخزون |
| GET | `/api/inventory/low-stock` | العناصر منخفضة المخزون |
| PATCH | `/api/inventory/:id/stock` | تحديث كمية المخزون |
| GET | `/api/inventory/:id` | عرض عنصر محدد |
| PUT | `/api/inventory/:id` | تحديث عنصر |
| DELETE | `/api/inventory/:id` | حذف عنصر |

**تحديث المخزون:** `{ "quantity": 10, "operation": "add" }` — العمليات: `set` / `add` / `subtract`

### الموردين `/api/suppliers`

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| GET | `/api/suppliers` | قائمة الموردين |
| POST | `/api/suppliers` | إضافة مورد جديد |
| GET | `/api/suppliers/:id` | عرض مورد محدد مع منتجاته |
| PUT | `/api/suppliers/:id` | تحديث مورد |
| DELETE | `/api/suppliers/:id` | حذف مورد |

**معاملات الترشيح:** `?status=Active&search=ahmed`

### الموظفين `/api/employees`

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| GET | `/api/employees` | قائمة الموظفين |
| POST | `/api/employees` | إضافة موظف جديد |
| GET | `/api/employees/:id` | عرض موظف محدد |
| PUT | `/api/employees/:id` | تحديث موظف |
| DELETE | `/api/employees/:id` | حذف موظف |

**معاملات الترشيح:** `?department=Engineering&status=Active`

### المبيعات والطلبات `/api/sales`

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| GET | `/api/sales` | قائمة الطلبات |
| POST | `/api/sales` | إنشاء طلب جديد |
| GET | `/api/sales/:id` | عرض طلب محدد مع جدوله الزمني |
| PUT | `/api/sales/:id` | تحديث طلب |
| DELETE | `/api/sales/:id` | حذف طلب |
| POST | `/api/sales/:id/timeline` | إضافة حدث للجدول الزمني |

**معاملات الترشيح:** `?status=Completed&dateFrom=2024-01-01&dateTo=2024-12-31`

### لوحة التحكم `/api/dashboard`

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| GET | `/api/dashboard` | إحصائيات شاملة |

**الاستجابة تتضمن:**
- `totalProducts` — إجمالي المنتجات
- `totalRevenue` — إجمالي الإيرادات (الطلبات المكتملة)
- `totalOrders` — إجمالي الطلبات
- `lowStockCount` — عدد المنتجات منخفضة المخزون
- `topSellingProducts` — أكثر 5 منتجات مبيعاً
- `recentOrders` — آخر 5 طلبات
- `ordersByStatus` — توزيع الطلبات حسب الحالة

---

## صيغة الاستجابة

جميع نقاط النهاية تُرجع JSON بالصيغة التالية:

**نجاح:**
```json
{
  "success": true,
  "message": "رسالة النجاح",
  "data": { ... }
}
```

**خطأ:**
```json
{
  "success": false,
  "message": "رسالة الخطأ",
  "errors": []
}
```

**استجابة مُقسّمة:**
```json
{
  "success": true,
  "message": "تم الجلب.",
  "data": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

---

## المصادقة

جميع المسارات (عدا `/api/auth/login` و `/api/auth/register`) تتطلب JWT في رأس الطلب:

```
Authorization: Bearer <your_token>
```

---

## التقنيات المستخدمة

| التقنية | الإصدار | الغرض |
|---------|---------|-------|
| Node.js | v18+ | بيئة التشغيل |
| Express.js | 4.x | إطار عمل الخادم |
| MySQL | 8.x | قاعدة البيانات |
| Sequelize | 6.x | ORM لقاعدة البيانات |
| JWT (jsonwebtoken) | 9.x | المصادقة والتفويض |
| bcryptjs | 2.x | تشفير كلمات المرور |
| express-validator | 7.x | التحقق من صحة البيانات |
| cors | 2.x | سياسة مشاركة الموارد |
| dotenv | 16.x | إدارة متغيرات البيئة |

---

## هيكل المشروع

```
warehouse-backend/
├── config/
│   └── database.js          # إعداد Sequelize
├── controllers/
│   ├── authController.js    # منطق المصادقة
│   ├── productController.js # منطق المنتجات
│   ├── inventoryController.js # منطق المخزون
│   ├── supplierController.js # منطق الموردين
│   ├── employeeController.js # منطق الموظفين
│   ├── salesController.js   # منطق الطلبات
│   └── dashboardController.js # منطق لوحة التحكم
├── middleware/
│   ├── auth.js              # التحقق من JWT
│   ├── errorHandler.js      # معالجة الأخطاء المركزية
│   └── validate.js          # معالجة أخطاء التحقق
├── models/
│   ├── index.js             # تحميل النماذج والعلاقات
│   ├── User.js
│   ├── Product.js
│   ├── Supplier.js
│   ├── Employee.js
│   ├── Order.js
│   └── OrderTimeline.js
├── routes/
│   ├── authRoutes.js
│   ├── productRoutes.js
│   ├── inventoryRoutes.js
│   ├── supplierRoutes.js
│   ├── employeeRoutes.js
│   ├── salesRoutes.js
│   └── dashboardRoutes.js
├── seeders/
│   └── index.js             # زرع بيانات JSON
├── utils/
│   └── helpers.js           # دوال مساعدة
├── server.js                # نقطة الدخول
├── package.json
├── .env.example
└── README.md
```

---

## ملاحظات للمطور

- استخدم `npm run dev` أثناء التطوير للحصول على إعادة تشغيل تلقائي عند تغيير الملفات.
- لا تنسَ إنشاء ملف `.env` من `.env.example` قبل التشغيل.
- أعد تشغيل `npm run seed` فقط عند الحاجة لإعادة تهيئة قاعدة البيانات بالكامل (سيحذف البيانات الموجودة).
