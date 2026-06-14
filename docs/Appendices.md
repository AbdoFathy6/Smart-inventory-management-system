# Appendices

---

## Appendix A: Database Schema

### A.1 Entity-Relationship Diagram (Description)

The database consists of **7 tables** with the following relationships:

- **Supplier 1───★ Product**: One supplier can provide many products.
- **Product ★───1 Supplier**: Each product belongs to one supplier.
- **Order 1───★ OrderTimeline**: One order can have many timeline events.
- **OrderTimeline ★───1 Order**: Each timeline event belongs to one order.
- **User**, **Employee**, **Activity** are independent tables.

### A.2 Tables

#### Table: `users`

| Column        | Type             | Constraints              |
|---------------|------------------|--------------------------|
| id            | INTEGER          | PRIMARY KEY, AUTO_INCREMENT |
| firstName     | VARCHAR(100)     | NOT NULL                 |
| lastName      | VARCHAR(100)     | NOT NULL                 |
| email         | VARCHAR(255)     | NOT NULL, UNIQUE         |
| password      | VARCHAR(255)     | NOT NULL                 |
| phone         | VARCHAR(30)      | NULLABLE                 |
| jobTitle      | VARCHAR(150)     | NULLABLE                 |
| department    | VARCHAR(100)     | NULLABLE                 |
| bio           | TEXT             | NULLABLE                 |
| companyName   | VARCHAR(200)     | NULLABLE                 |
| industry      | VARCHAR(100)     | NULLABLE                 |
| city          | VARCHAR(100)     | NULLABLE                 |
| country       | VARCHAR(100)     | NULLABLE                 |
| createdAt     | DATETIME         | AUTO                     |
| updatedAt     | DATETIME         | AUTO                     |

#### Table: `suppliers`

| Column        | Type             | Constraints              |
|---------------|------------------|--------------------------|
| id            | INTEGER          | PRIMARY KEY, AUTO_INCREMENT |
| name          | VARCHAR(200)     | NOT NULL                 |
| email         | VARCHAR(255)     | NOT NULL                 |
| phone         | VARCHAR(30)      | NULLABLE                 |
| location      | VARCHAR(255)     | NULLABLE                 |
| productsCount | INTEGER          | DEFAULT 0                |
| status        | ENUM('Active','Pending','Inactive') | DEFAULT 'Active' |
| rating        | DECIMAL(3,1)     | DEFAULT 0.0              |
| createdAt     | DATETIME         | AUTO                     |
| updatedAt     | DATETIME         | AUTO                     |

#### Table: `products`

| Column        | Type             | Constraints              |
|---------------|------------------|--------------------------|
| id            | INTEGER          | PRIMARY KEY, AUTO_INCREMENT |
| name          | VARCHAR(200)     | NOT NULL                 |
| sku           | VARCHAR(50)      | NOT NULL, UNIQUE         |
| category      | VARCHAR(100)     | NOT NULL                 |
| price         | DECIMAL(10,2)    | NOT NULL, CHECK(min: 0)  |
| cost          | DECIMAL(10,2)    | DEFAULT 0.0              |
| stock         | INTEGER          | DEFAULT 0, CHECK(min: 0) |
| minStock      | INTEGER          | DEFAULT 0                |
| supplierId    | INTEGER          | FOREIGN KEY → suppliers(id), NULLABLE |
| status        | ENUM('active','low_stock','out_of_stock','discontinued') | DEFAULT 'active' |
| rating        | DECIMAL(3,1)     | DEFAULT 0.0              |
| sales         | INTEGER          | DEFAULT 0                |
| createdAt     | DATETIME         | AUTO                     |
| updatedAt     | DATETIME         | AUTO                     |

#### Table: `employees`

| Column        | Type             | Constraints              |
|---------------|------------------|--------------------------|
| id            | INTEGER          | PRIMARY KEY, AUTO_INCREMENT |
| name          | VARCHAR(200)     | NOT NULL                 |
| email         | VARCHAR(255)     | NOT NULL                 |
| phone         | VARCHAR(30)      | NULLABLE                 |
| position      | VARCHAR(150)     | NOT NULL                 |
| department    | VARCHAR(100)     | NOT NULL                 |
| salary        | DECIMAL(12,2)    | NOT NULL, CHECK(min: 0)  |
| joinDate      | DATE             | NOT NULL                 |
| status        | ENUM('Active','Inactive','On Leave') | DEFAULT 'Active' |
| location      | VARCHAR(255)     | NULLABLE                 |
| employeeId    | VARCHAR(20)      | NOT NULL, UNIQUE         |
| createdAt     | DATETIME         | AUTO                     |
| updatedAt     | DATETIME         | AUTO                     |

#### Table: `orders`

| Column        | Type             | Constraints              |
|---------------|------------------|--------------------------|
| id            | INTEGER          | PRIMARY KEY, AUTO_INCREMENT |
| orderNo       | VARCHAR(50)      | NOT NULL, UNIQUE         |
| customer      | VARCHAR(200)     | NOT NULL                 |
| date          | DATE             | NOT NULL                 |
| amount        | DECIMAL(12,2)    | NOT NULL, CHECK(min: 0)  |
| itemCount     | INTEGER          | DEFAULT 0                |
| paymentMethod | VARCHAR(50)      | NULLABLE                 |
| status        | ENUM('Completed','Processing','Pending') | DEFAULT 'Pending' |
| notes         | TEXT             | NULLABLE                 |
| processedBy   | VARCHAR(200)     | NULLABLE                 |
| createdAt     | DATETIME         | AUTO                     |
| updatedAt     | DATETIME         | AUTO                     |

#### Table: `order_timelines`

| Column        | Type             | Constraints              |
|---------------|------------------|--------------------------|
| id            | INTEGER          | PRIMARY KEY, AUTO_INCREMENT |
| orderId       | INTEGER          | FOREIGN KEY → orders(id), NOT NULL |
| label         | VARCHAR(200)     | NOT NULL                 |
| at            | DATETIME         | NOT NULL                 |
| createdAt     | DATETIME         | AUTO                     |
| updatedAt     | DATETIME         | AUTO                     |

#### Table: `activities`

| Column        | Type             | Constraints              |
|---------------|------------------|--------------------------|
| id            | INTEGER          | PRIMARY KEY, AUTO_INCREMENT |
| type          | VARCHAR(50)      | NOT NULL                 |
| action        | VARCHAR(100)     | NOT NULL                 |
| description   | VARCHAR(500)     | NOT NULL                 |
| entityType    | VARCHAR(50)      | NOT NULL                 |
| entityId      | INTEGER          | NULLABLE                 |
| entityName    | VARCHAR(200)     | NULLABLE                 |
| performedBy   | VARCHAR(200)     | NULLABLE                 |
| createdAt     | DATETIME         | AUTO                     |
| updatedAt     | DATETIME         | AUTO                     |

---

## Appendix B: API Endpoints Reference

Base URL: `http://localhost:5000`

All endpoints (except Auth) require `Authorization: Bearer <token>` header.

### B.1 Authentication (`/api/auth`)

| Method | Endpoint          | Auth | Description                    |
|--------|-------------------|------|--------------------------------|
| POST   | /api/auth/register | No   | Register a new user            |
| POST   | /api/auth/login    | No   | Login and receive JWT token    |
| GET    | /api/auth/profile  | Yes  | Get logged-in user profile     |
| PUT    | /api/auth/profile  | Yes  | Update logged-in user profile  |
| GET    | /api/auth/users    | Yes  | List all users (admin)         |
| PUT    | /api/auth/users/:id| Yes  | Update a user by ID (admin)    |
| DELETE | /api/auth/users/:id| Yes  | Delete a user by ID (admin)    |

### B.2 Products (`/api/products`)

| Method | Endpoint                | Auth | Description                    |
|--------|-------------------------|------|--------------------------------|
| GET    | /api/products           | Yes  | List products (paginated)      |
| POST   | /api/products           | Yes  | Create a new product           |
| GET    | /api/products/lookup/:sku | Yes | Lookup product by SKU (QR)    |
| GET    | /api/products/:id       | Yes  | Get product by ID              |
| PUT    | /api/products/:id       | Yes  | Update product by ID           |
| DELETE | /api/products/:id       | Yes  | Delete product by ID           |

### B.3 Inventory (`/api/inventory`)

| Method | Endpoint               | Auth | Description                    |
|--------|------------------------|------|--------------------------------|
| GET    | /api/inventory         | Yes  | List inventory (paginated)     |
| GET    | /api/inventory/low-stock | Yes | Get low-stock products        |
| GET    | /api/inventory/:id     | Yes  | Get product by ID              |
| POST   | /api/inventory/:id     | Yes  | Create product (admin)         |
| PUT    | /api/inventory/:id     | Yes  | Update product (admin)         |
| DELETE | /api/inventory/:id     | Yes  | Delete product (admin)         |
| PATCH  | /api/inventory/:id/stock | Yes | Adjust stock (set/add/subtract)|

### B.4 Suppliers (`/api/suppliers`)

| Method | Endpoint             | Auth | Description                    |
|--------|----------------------|------|--------------------------------|
| GET    | /api/suppliers       | Yes  | List suppliers (paginated)     |
| POST   | /api/suppliers       | Yes  | Create a new supplier          |
| GET    | /api/suppliers/:id   | Yes  | Get supplier by ID             |
| PUT    | /api/suppliers/:id   | Yes  | Update supplier by ID          |
| DELETE | /api/suppliers/:id   | Yes  | Delete supplier by ID          |

### B.5 Employees (`/api/employees`)

| Method | Endpoint             | Auth | Description                    |
|--------|----------------------|------|--------------------------------|
| GET    | /api/employees       | Yes  | List employees (paginated)     |
| POST   | /api/employees       | Yes  | Create a new employee          |
| GET    | /api/employees/:id   | Yes  | Get employee by ID             |
| PUT    | /api/employees/:id   | Yes  | Update employee by ID          |
| DELETE | /api/employees/:id   | Yes  | Delete employee by ID          |

### B.6 Sales (`/api/sales`)

| Method | Endpoint                | Auth | Description                    |
|--------|-------------------------|------|--------------------------------|
| GET    | /api/sales              | Yes  | List orders (paginated)        |
| POST   | /api/sales              | Yes  | Create a new order             |
| GET    | /api/sales/:id          | Yes  | Get order by ID                |
| PUT    | /api/sales/:id          | Yes  | Update order by ID             |
| DELETE | /api/sales/:id          | Yes  | Delete order by ID             |
| POST   | /api/sales/:id/timeline | Yes  | Add timeline event to order    |

### B.7 Dashboard (`/api/dashboard`)

| Method | Endpoint             | Auth | Description                    |
|--------|----------------------|------|--------------------------------|
| GET    | /api/dashboard       | Yes  | Get dashboard statistics       |

### B.8 Activities (`/api/activities`)

| Method | Endpoint             | Auth | Description                    |
|--------|----------------------|------|--------------------------------|
| GET    | /api/activities      | Yes  | Get recent activities (last 20)|

### B.9 Notifications (`/api/notifications`)

| Method | Endpoint                    | Auth | Description                    |
|--------|-----------------------------|------|--------------------------------|
| GET    | /api/notifications          | Yes  | Get low-stock/out-of-stock products |
| POST   | /api/notifications/send-email | Yes | Send low-stock report via email |

---

## Appendix C: Installation & Setup Guide

### C.1 Prerequisites

- Node.js v18+
- MySQL 8.4+ (or compatible)
- npm v9+

### C.2 Database Setup

Install MySQL 8.4 and start the server:

```bash
# Start MySQL on custom port 3307
"C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" \
  --datadir="C:\ProgramData\MySQL\MySQL Server 8.4\Data" \
  --port=3307 --bind-address=127.0.0.1
```

Create the database:

```sql
CREATE DATABASE IF NOT EXISTS project_edu;
```

### C.3 Backend Setup

```bash
cd backend
npm install
```

Configure `.env`:

```env
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=root
DB_PASS=
DB_NAME=project_edu
JWT_SECRET=your_super_secret_jwt_key_change_in_production
PORT=5000
NODE_ENV=development
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

Seed the database and start:

```bash
npm run seed
npm start
```

### C.4 Frontend Setup

```bash
cd ..
npm install
npm start
```

The app will open at `http://localhost:3000`.

### C.5 Quick Start (All-in-One)

Run `start-all.bat` to launch MySQL, Backend, and Frontend together.

---

## Appendix D: Environment Configuration

### D.1 Backend (.env)

| Variable    | Description                   | Default            |
|-------------|-------------------------------|--------------------|
| DB_HOST     | MySQL host address            | 127.0.0.1          |
| DB_PORT     | MySQL port                    | 3307               |
| DB_USER     | MySQL user                    | root               |
| DB_PASS     | MySQL password                | (empty)            |
| DB_NAME     | Database name                 | project_edu        |
| JWT_SECRET  | Secret key for JWT signing    | (required)         |
| PORT        | Backend server port           | 5000               |
| NODE_ENV    | Environment mode              | development        |
| SMTP_HOST   | SMTP server host              | smtp.gmail.com     |
| SMTP_PORT   | SMTP server port              | 587                |
| SMTP_USER   | SMTP email username           | (required)         |
| SMTP_PASS   | SMTP app password             | (required)         |

### D.2 Frontend (package.json proxy)

| Setting     | Value                    | Description              |
|-------------|--------------------------|--------------------------|
| proxy       | http://localhost:5000    | API proxy in development |

---

## Appendix E: Technology Stack

### E.1 Backend

| Technology      | Version | Purpose                     |
|-----------------|---------|-----------------------------|
| Node.js         | v18+    | Runtime environment         |
| Express         | ^4.18   | Web framework               |
| Sequelize       | ^6.37   | ORM (Object-Relational Mapping) |
| MySQL2          | ^3.9    | MySQL database driver       |
| JSONWebToken    | ^9.0    | JWT authentication          |
| bcryptjs        | ^2.4    | Password hashing            |
| express-validator | ^7.0  | Request validation          |
| nodemailer      | ^8.0    | Email notifications         |
| dotenv          | ^16.4   | Environment variables       |
| nodemon         | ^3.1    | Development auto-reload     |

### E.2 Frontend

| Technology         | Version | Purpose                     |
|--------------------|---------|-----------------------------|
| React              | ^19.2   | UI framework                |
| React Router       | ^7.13   | Client-side routing         |
| React-Bootstrap    | ^2.10   | UI component library        |
| Bootstrap          | ^5.3    | CSS framework               |
| Axios              | ^1.13   | HTTP client                 |
| Recharts           | ^3.7    | Charts and graphs           |
| qrcode.react       | ^4.2    | QR code generation          |
| html5-qrcode       | ^2.3    | QR code scanning (camera)   |
| lucide-react       | ^0.563  | Icons library               |
| react-icons        | ^5.5    | Additional icons            |
| Material UI (MUI)  | ^7.3    | UI components               |
| styled-components  | ^6.3    | CSS-in-JS styling           |
| html2canvas        | ^1.4    | Screenshot capture          |
| jspdf              | ^4.2    | PDF generation              |

### E.3 Database

| Technology | Version | Purpose                     |
|------------|---------|-----------------------------|
| MySQL      | 8.4     | Relational database         |
| Sequelize  | ^6.37   | ORM / migration management  |

---

## Appendix F: Seed Data & Default Login

### F.1 Default Admin Account

| Field    | Value                          |
|----------|--------------------------------|
| Email    | abdofathy531@gmail.com         |
| Password | password123                    |
| Role     | Manager (full access)          |

### F.2 Sample Data Overview

| Entity    | Count | Details                                |
|-----------|-------|----------------------------------------|
| Suppliers | 6     | Various suppliers from Cairo, Egypt    |
| Products  | 15    | Electronics, Accessories, Furniture categories |
| Employees | 10    | Different departments and positions    |
| Orders    | 8     | Mixed statuses (Completed, Processing, Pending) |
| Users     | 1     | Admin user with Manager role           |

### F.3 Product Statuses

| Status       | Meaning                          |
|--------------|----------------------------------|
| active       | Stock > minStock                 |
| low_stock    | Stock > 0 but Stock <= minStock  |
| out_of_stock | Stock = 0                        |
| discontinued | Product no longer sold           |

---

## Appendix G: Frontend Pages & Components

### G.1 Pages (Routes)

| Route              | Page Component     | Description                    | Access         |
|--------------------|--------------------|--------------------------------|-----------------|
| /                  | Dashboard          | Statistics, charts, activity   | Authenticated   |
| /products          | Product.js         | Products CRUD + QR generation  | Authenticated   |
| /inventory         | Inventory.js       | Stock view + adjustments + QR  | Authenticated   |
| /suppliers         | suppliers.js       | Suppliers CRUD                 | Authenticated   |
| /employees         | Employees.js       | Employees CRUD                 | Manager only    |
| /users             | users.js           | Users management               | Manager only    |
| /sales             | sales.js           | Orders CRUD with timeline      | Authenticated   |
| /report            | report.js          | Sales and inventory reports    | Authenticated   |
| /scan              | Scan.js            | QR code scanner (camera/manual)| Authenticated   |
| /settings          | settings.js        | App settings                   | Authenticated   |
| /login             | Sign-In.js         | Login page                     | Public          |
| /register          | Sign-Up.js         | Registration page              | Public          |
| /forgot-password   | ForgotPassword.js  | Password reset page            | Public          |

### G.2 Shared Components

| Component      | Location (frontend/src/)     | Description                        |
|----------------|------------------------------|------------------------------------|
| Navbar         | Components/Navbar.js         | Top navigation with notifications  |
| Sidebar        | Components/Sidebar.js        | Left sidebar with navigation links |
| Recent         | Components/Recent.js         | Recent activity feed               |
| ProtectedRoute | Components/ProtectedRoute.js | Auth and role guard wrapper        |

### G.3 Custom Hooks & Context

| Hook/Context     | Location (frontend/src/) | Description                          |
|------------------|--------------------------|--------------------------------------|
| useNotifications | hooks/useNotifications.js | Polls low-stock notifications every 30s |
| DataContext      | context/DataContext.js    | Shared data state                   |
| ProductContext   | context/ProductContext.js  | Product-specific state              |
| fakeAuth         | utils/fakeAuth.js         | JWT token helpers (get/set/remove)  |

### G.4 API Service

| File           | Path (frontend/src/) | Description                          |
|----------------|----------------------|--------------------------------------|
| api.js         | services/api.js      | Axios instance with all API calls    |

---

## Appendix H: Project Structure

```
project-edu/
├── backend/                      # Backend (Express + Sequelize + MySQL)
│   ├── config/
│   │   └── database.js           # Sequelize + MySQL connection
│   ├── controllers/
│   │   ├── authController.js     # Auth logic (register, login, profile, users CRUD)
│   │   ├── productController.js  # Products CRUD + SKU lookup
│   │   ├── inventoryController.js# Stock adjustments + low-stock alerts
│   │   ├── supplierController.js # Suppliers CRUD
│   │   ├── employeeController.js # Employees CRUD
│   │   ├── salesController.js    # Orders CRUD + timeline
│   │   ├── dashboardController.js# Dashboard statistics aggregation
│   │   ├── activityController.js # Activity log retrieval
│   │   └── notificationController.js # Low-stock alerts + email
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication verification
│   │   ├── errorHandler.js       # Global error handler
│   │   └── validate.js           # Request validation middleware
│   ├── models/
│   │   ├── index.js              # Model associations & exports
│   │   ├── User.js               # User model
│   │   ├── Product.js            # Product model
│   │   ├── Supplier.js           # Supplier model
│   │   ├── Employee.js           # Employee model
│   │   ├── Order.js              # Order model
│   │   ├── OrderTimeline.js      # Order timeline model
│   │   └── Activity.js           # Activity log model
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   ├── productRoutes.js      # Product endpoints
│   │   ├── inventoryRoutes.js    # Inventory endpoints
│   │   ├── supplierRoutes.js     # Supplier endpoints
│   │   ├── employeeRoutes.js     # Employee endpoints
│   │   ├── salesRoutes.js        # Sales endpoints
│   │   ├── dashboardRoutes.js    # Dashboard endpoint
│   │   ├── activityRoutes.js     # Activity endpoint
│   │   └── notificationRoutes.js # Notification endpoints
│   ├── seeders/
│   │   └── index.js              # Database seeder
│   ├── utils/
│   │   ├── helpers.js            # Pagination & response helpers
│   │   └── activityLogger.js     # Activity logging utility
│   ├── .env                      # Environment variables
│   ├── package.json
│   └── server.js                 # Express app entry point
├── frontend/                     # Frontend (React + React-Bootstrap)
│   ├── public/                   # Static files (index.html, favicon, etc.)
│   ├── src/
│   │   ├── assests/Style/        # CSS files
│   │   │   ├── SignIn.css
│   │   │   ├── SignUp.css
│   │   │   ├── ForgotPassword.css
│   │   │   └── product.css
│   │   ├── Auth/                 # Authentication pages
│   │   │   ├── Sign-In.js
│   │   │   ├── Sign-Up.js
│   │   │   └── ForgotPassword.js
│   │   ├── Components/           # Shared components
│   │   │   ├── Navbar.js
│   │   │   ├── Sidebar.js
│   │   │   ├── Recent.js
│   │   │   └── ProtectedRoute.js
│   │   ├── context/              # React contexts
│   │   │   ├── DataContext.js
│   │   │   └── ProductContext.js
│   │   ├── hooks/                # Custom hooks
│   │   │   └── useNotifications.js
│   │   ├── Pages/                # Page components
│   │   │   ├── Dashboard.js
│   │   │   ├── Product.js
│   │   │   ├── Inventory.js
│   │   │   ├── sales.js
│   │   │   ├── suppliers.js
│   │   │   ├── Employees.js
│   │   │   ├── users.js
│   │   │   ├── Scan.js
│   │   │   ├── report.js
│   │   │   └── settings.js
│   │   ├── services/
│   │   │   └── api.js            # Axios API service
│   │   └── utils/
│   │       └── fakeAuth.js       # JWT token management
│   ├── .gitignore
│   ├── package.json
│   └── package-lock.json
├── database/                     # Database scripts & documentation
│   └── schema.sql                # Full SQL schema script
├── docs/                         # Project documentation
│   ├── Appendices.md             # Appendices (this document)
│   ├── project-code.md           # Full source code (for project book)
│   └── README.md                 # Project overview
├── start-all.bat                 # One-click startup script
└── package.json                  # Root orchestrator (scripts for both backend & frontend)
```
