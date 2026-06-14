# Smart Inventory Management System

A full-stack warehouse management system with QR/barcode scanning, inventory tracking, sales management, and role-based access control.

## Features

- **Dashboard** — Real-time stats, inventory charts (stacked by status), monthly sales trends
- **Inventory** — Track stock levels, low-stock alerts, out-of-stock items
- **Products** — CRUD operations, QR/barcode generation, bulk import/export
- **Scan** — Live camera QR & barcode scanner with auto lookup
- **Sales** — Order management with timeline, payment tracking
- **Suppliers & Employees** — Manage vendors and team members
- **Users & Roles** — Login system with manager/employee role-based access
- **Notifications** — Email reports, low-stock alerts

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 19, React-Bootstrap, Recharts |
| Backend  | Node.js, Express, Sequelize ORM     |
| Database | MySQL 8.4                           |
| Auth     | JWT (JSON Web Tokens)               |
| Scanner  | html5-qrcode (QR & barcode)         |

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.4 (running on port 3307)

### Setup

1. Clone the repo
   ```bash
   git clone https://github.com/AbdoFathy6/Smart-inventory-management-system.git
   cd Smart-inventory-management-system
   ```

2. Install dependencies
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   cd ..
   ```

3. Configure environment
   ```bash
   cp backend/.env.example backend/.env
   ```
   Edit `.env` with your MySQL credentials.

4. Import database schema
   ```bash
   mysql -u root -p -P 3307 < database/schema.sql
   ```

5. Start the app
   ```bash
   start-all.bat
   ```
   Or manually:
   ```bash
   # Terminal 1
   cd backend && node server.js    # Runs on :5000

   # Terminal 2
   cd frontend && npm start        # Runs on :3000
   ```

### Default Login
- **Email:** `abdo.fathy531@gmail.com`
- **Password:** `password123`

## Project Structure

```
├── backend/          # Express API server
│   ├── controllers/  # Route handlers
│   ├── models/       # Sequelize models
│   ├── routes/       # API routes
│   ├── middleware/    # Auth & validation
│   └── seeders/      # Sample data
├── frontend/         # React SPA
│   └── src/
│       ├── Pages/    # Page components
│       ├── Components/ # Shared components
│       ├── services/ # API client (axios)
│       └── utils/    # Auth helpers
├── database/         # Schema & migrations
└── docs/             # Documentation
```
