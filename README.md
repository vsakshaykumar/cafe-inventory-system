# Cafe Inventory Replenishment and Supply Chain Automation System

A full-stack, browser-based inventory and procurement system for a single-outlet cafe. It tracks stock levels, raises low-stock alerts automatically, and manages the complete purchase-order cycle from a staff restock request to supplier invoice, with separate Admin and Staff roles.

**Stack:** React · Node.js · Express · MySQL · JWT

---

## Table of Contents

1. [Project Overview and Problem Statement](#1-project-overview-and-problem-statement)
2. [Objectives](#2-objectives)
3. [Key Features](#3-key-features)
4. [Technology Stack](#4-technology-stack)
5. [System Architecture](#5-system-architecture)
6. [Application Workflow](#6-application-workflow)
7. [User Roles and Permissions](#7-user-roles-and-permissions)
8. [Inventory Management Logic](#8-inventory-management-logic)
9. [Purchase Order Management and Workflow](#9-purchase-order-management-and-workflow)
10. [Database Design and Schema](#10-database-design-and-schema)
11. [API Structure and Important Endpoints](#11-api-structure-and-important-endpoints)
12. [Authentication and Security](#12-authentication-and-security)
13. [Project Folder Structure](#13-project-folder-structure)
14. [Prerequisites](#14-prerequisites)
15. [Installation and Setup](#15-installation-and-setup)
16. [Environment Variable Configuration](#16-environment-variable-configuration)
17. [Database Setup](#17-database-setup)
18. [Running the Application](#18-running-the-application)
19. [Application Screenshots](#19-application-screenshots)
20. [Known Limitations and Future Enhancements](#20-known-limitations-and-future-enhancements)
21. [Author and Academic Project Information](#21-author-and-academic-project-information)

---

## 1. Project Overview and Problem Statement

Small cafes commonly track stock in manual registers or spreadsheets. This causes three recurring problems:

- Low stock is noticed late, often only when an item has already run out.
- Reorder timing is inconsistent because nobody is watching thresholds.
- Manual entry produces errors, and there is no record of who changed what.

This system replaces that process with a centralised database, an automated safety-stock check that runs on every stock change, and a structured request, approval and receipt workflow for restocking. The scope is deliberately limited to a single outlet and a web interface only. Multi-branch support and a mobile app are out of scope.

## 2. Objectives

- Centralise inventory data for items, categories and suppliers.
- Give staff and management real-time visibility of stock status.
- Monitor safety-stock thresholds automatically and raise alerts without manual checking.
- Reduce manual procurement effort through a staff request and admin approval workflow.
- Keep a complete, auditable history of every stock movement.
- Enforce role-based access so staff can operate the stock but only admins can spend or configure.

## 3. Key Features

**Authentication and access control**
- Login with JWT-based sessions and bcrypt-hashed passwords.
- Role-based access control (Admin and Staff) enforced in both the API and the UI.
- Admin-only account creation. There is no public self-registration.

**Inventory management**
- Item management with category and supplier links, unit price, current stock and a mandatory safety-stock threshold.
- Category creation directly from the item form.
- Supplier management (contact person, phone, email, address).
- Role-specific dashboards with colour-coded stock status (red, orange, green).
- Stock updates from the dashboard (add stock or record usage) and a bulk stock-add page for deliveries.
- Server-side limits: stock cannot go below 0 or above 1,000 units, and a threshold greater than 0 is required.

**Automation and alerts**
- Low-stock alerts are created automatically when stock reaches or falls below the threshold, and resolved automatically when stock recovers.
- Alert banner on the dashboard.

**Procurement**
- Staff can send one-click restock requests, either per item or for all low-stock items at once. Items are grouped into one purchase order per supplier.
- Admins can create purchase orders directly, approve or reject requests, mark approved orders as received, and generate invoices for completed orders.
- Receiving an order increases stock, logs the movement and re-evaluates alerts in one step.

**Audit and reporting**
- Stock transaction history showing item, change, type, user, note and time.
- Reports page with a "Products Managed Per Day" chart and a "Top 5 Fastest-Moving Items" chart.

## 4. Technology Stack

| Layer | Technology | Why it is used |
|---|---|---|
| Frontend | React (Vite) | Component-based UI. Role-aware rendering lets one Dashboard component serve both roles. |
| Routing | React Router | Client-side navigation with protected, role-gated routes. |
| HTTP client | Axios | One configured instance attaches the JWT to every request through an interceptor. |
| Charts | Recharts | Declarative bar charts for the Reports page. |
| Backend | Node.js, Express | Lightweight REST API with middleware for authentication and authorisation. |
| Database | MySQL (via XAMPP) | Relational data with foreign keys and transactions suits inventory records. |
| DB driver | mysql2 (promise API) | Pooled connections and explicit transaction control without an ORM. |
| Authentication | jsonwebtoken, bcrypt | Stateless sessions and secure password hashing. |
| Configuration | dotenv | Keeps credentials and secrets out of source code. |
| Tooling | nodemon, VS Code, phpMyAdmin, Git | Development workflow. |

Exact package versions are in `server/package.json` and `client/package.json`.

## 5. System Architecture

The system is a three-tier architecture: a React single-page application, an Express REST API, and a MySQL database.

```mermaid
flowchart LR
  subgraph Client["React Frontend (Vite, port 5173)"]
    UI["Pages and components"]
    CTX["AuthContext"]
    AX["Axios instance with JWT interceptor"]
    UI --> CTX
    UI --> AX
  end

  subgraph Server["Express API (port 5000)"]
    MW["authMiddleware and roleMiddleware"]
    RT["Routes"]
    CT["Controllers"]
    TC["thresholdCheck utility"]
    MW --> RT --> CT
    CT --> TC
  end

  DB[("MySQL: cafe_inventory_db")]

  AX -->|"JSON over HTTP with Bearer token"| MW
  CT -->|"mysql2 connection pool"| DB
  TC --> DB
```

## 6. Application Workflow

The core operational loop connects stock changes, alerts and procurement:

```mermaid
flowchart TD
  A["Staff updates stock on the dashboard"] --> B["API validates and records the change"]
  B --> C{"Stock at or below threshold?"}
  C -->|Yes| D["Open alert created and shown on dashboard"]
  C -->|No| E["Any open alert is resolved"]
  D --> F["Staff sends a restock request"]
  F --> G["Pending purchase order created"]
  G --> H["Admin approves or rejects"]
  H -->|Approved| I["Admin marks order as received"]
  I --> J["Stock increased, transaction logged, alerts re-checked"]
  J --> K["Admin generates invoice"]
```

## 7. User Roles and Permissions

| Capability | Staff | Admin |
|---|---|---|
| Log in | Yes | Yes |
| View dashboard, stock status and alerts | Yes | Yes |
| Add or use stock from the dashboard | Yes | No (summary view instead) |
| Bulk stock add | Yes | Yes |
| View items | Yes | Yes |
| Add, edit or delete items; add categories | No | Yes |
| View and manage suppliers | No | Yes |
| Send restock requests from the dashboard | Yes | No (creates orders directly) |
| Create a purchase order with the order form | No | Yes |
| View purchase orders and their status | Yes | Yes |
| Approve or reject purchase orders | No | Yes |
| Mark orders as received and generate invoices | No | Yes |
| View stock transaction history | Yes | Yes |
| View reports | No | Yes |
| Create staff or admin accounts | No | Yes |

The table describes the interface. Some endpoints are less restrictive than the UI. Stock update, bulk add and purchase-order creation require only a valid login, not a specific role (see [Section 11](#11-api-structure-and-important-endpoints)).

## 8. Inventory Management Logic

### Stock status

Each item has `current_stock` and `safety_stock_threshold`. The dashboard colours each item:

| Colour | Condition |
|---|---|
| Red | stock is at or below the threshold |
| Orange | stock is above the threshold but at or below 1.5 times the threshold |
| Green | otherwise |

### Stock updates

`POST /api/stock/update` runs inside a database transaction:

1. Start a transaction and read the item's current stock with `SELECT ... FOR UPDATE`, which locks that row.
2. Calculate the new stock. Reject the request if it would be below 0 (`Not enough stock`) or above 1,000.
3. Update `items.current_stock`.
4. Insert a row in `stock_transactions` recording the change, type, user and note.
5. Commit, then run the threshold check.

### Automatic alerts

After every stock change, `checkAndCreateAlert(itemId)` runs:

```mermaid
flowchart TD
  A["Stock change committed"] --> B{"Stock at or below threshold?"}
  B -->|Yes| C{"Open alert already exists for this item?"}
  C -->|No| D["Insert open alert"]
  C -->|Yes| E["Do nothing"]
  B -->|No| F["Mark any open alert as resolved"]
```

Alerts are event-driven. They are created when a stock-changing API call runs, not by a timer. An item that was seeded below its threshold will show a red status dot immediately, but its alert row appears only after the next stock change for that item.

### How it works (interview notes)

- **Why `FOR UPDATE`:** without the row lock, two simultaneous updates could both read the same stock value and overwrite each other. The lock makes the second request wait until the first commits.
- **Why a transaction:** the stock change and its audit row must succeed or fail together, otherwise the ledger and the live count would drift apart.
- **Why `parseFloat`:** `mysql2` returns `DECIMAL` columns as strings. Comparing `"5.00"` with `"10.00"` as strings gives the wrong answer, so numeric comparisons convert values first. This was a real bug found during development.
- **Why an append-only ledger:** `stock_transactions` rows are never edited. A correction is recorded as a new opposing transaction, as in accounting.

## 9. Purchase Order Management and Workflow

### Lifecycle

```mermaid
stateDiagram-v2
  [*] --> pending: Staff or Admin creates order
  pending --> approved: Admin approves
  pending --> rejected: Admin rejects
  approved --> completed: Admin marks received
  rejected --> [*]
  completed --> [*]
```

An invoice can be generated once an order is `completed`.

### Details

- **Creation:** `POST /api/purchase-orders` inserts the order and its line items in one transaction. The total is the sum of quantity times unit price.
- **Staff restock requests:** the dashboard builds an order from the item's own supplier and unit price. The suggested quantity is `max(1, ceil(threshold × 2 − current stock))`. "Request Restock for All" groups low-stock items by supplier and creates one order per supplier. Items without a supplier cannot be requested.
- **Approval:** `PATCH /api/purchase-orders/:id/status` accepts only `approved` or `rejected`, and records the approving admin and time. It is admin-only.
- **Receiving:** `PATCH /api/purchase-orders/:id/receive` works only on `approved` orders. In one transaction it increases stock for every line item, logs a `po_receipt` transaction for each, and sets the order to `completed`. After the commit it re-runs the threshold check for each item, so alerts resolve automatically.
- **Invoicing:** `POST /api/purchase-orders/:id/invoice` works only on `completed` orders. It creates an invoice number in the form `INV-<order id, 5 digits>-<5 digits from the timestamp>` and stores the order total. Calling it again returns the existing invoice.

Staff request, admin approval and goods receipt are deliberately separate steps. Staff notice shortages first, but only an admin can commit the cafe's money.

## 10. Database Design and Schema

Database name: `cafe_inventory_db`. The SQL is in `database/schema.sql`.

```mermaid
erDiagram
  categories ||--o{ items : classifies
  suppliers ||--o{ items : "default supplier"
  items ||--o{ stock_transactions : "has movements"
  users ||--o{ stock_transactions : performs
  items ||--o{ alerts : triggers
  suppliers ||--o{ purchase_orders : "receives"
  users ||--o{ purchase_orders : creates
  purchase_orders ||--|{ purchase_order_items : contains
  items ||--o{ purchase_order_items : "ordered as"
  purchase_orders ||--o| invoices : generates
```

| Table | Purpose and key columns |
|---|---|
| `users` | `id`, `name`, `email` (unique), `password_hash`, `role` (`admin` or `staff`), `created_at` |
| `categories` | `id`, `name` (unique) |
| `suppliers` | `id`, `name`, `contact_person`, `phone`, `email`, `address`, `created_at` |
| `items` | `id`, `name`, `category_id`, `supplier_id`, `unit`, `unit_price`, `current_stock`, `safety_stock_threshold`, `created_at`, `updated_at` |
| `stock_transactions` | `id`, `item_id`, `change_qty` (positive adds, negative removes), `transaction_type`, `performed_by`, `note`, `created_at` |
| `alerts` | `id`, `item_id`, `message`, `status` (`open` or `resolved`), `created_at`, `resolved_at` |
| `purchase_orders` | `id`, `supplier_id`, `created_by`, `approved_by`, `status`, `total_amount`, `created_at`, `approved_at` |
| `purchase_order_items` | `id`, `po_id`, `item_id`, `quantity`, `unit_price`, `subtotal` (generated column: quantity × unit price) |
| `invoices` | `id`, `po_id` (unique), `invoice_number` (unique), `amount`, `generated_at` |

**Notes**

- `transaction_type` is an enum: `manual_update`, `bulk_add`, `po_receipt`, `sale_usage`. The value `sale_usage` is reserved in the schema but not used by the current application.
- Deleting a category or supplier sets the matching `items` column to `NULL`. Deleting an item removes its transactions and alerts.
- Deleting a purchase order removes its line items and invoice. To remove a test order cleanly, delete the row in `purchase_orders`, not in `purchase_order_items`.
- Orders reference suppliers, users and items without cascade rules, so a supplier or item that appears in an order cannot be deleted until the order is removed.
- Indexes exist on `items(current_stock)`, `alerts(status)` and `purchase_orders(status)`.

## 11. API Structure and Important Endpoints

Base URL: `http://localhost:5000/api`. All routes except login and health require the header `Authorization: Bearer <token>`.

| Area | Method and path | Access |
|---|---|---|
| Health | `GET /health` | Public |
| Auth | `POST /auth/login` | Public |
| Auth | `POST /auth/register` (create an account) | Admin |
| Items | `GET /items`, `GET /items/:id` | Any logged-in user |
| Items | `POST /items`, `PUT /items/:id`, `DELETE /items/:id` | Admin |
| Categories | `GET /categories` | Any logged-in user |
| Categories | `POST /categories` | Admin |
| Suppliers | `GET /suppliers` | Any logged-in user |
| Suppliers | `POST /suppliers`, `PUT /suppliers/:id`, `DELETE /suppliers/:id` | Admin |
| Stock | `POST /stock/update`, `POST /stock/bulk-add` | Any logged-in user |
| Stock | `GET /stock/transactions` | Any logged-in user |
| Stock | `GET /stock/report` (used and added per item) | Any logged-in user |
| Stock | `GET /stock/daily-activity` (quantity moved per day) | Any logged-in user |
| Alerts | `GET /alerts?status=open` | Any logged-in user |
| Purchase orders | `GET /purchase-orders`, `GET /purchase-orders/:id` | Any logged-in user |
| Purchase orders | `POST /purchase-orders` | Any logged-in user |
| Purchase orders | `PATCH /purchase-orders/:id/status` | Admin |
| Purchase orders | `PATCH /purchase-orders/:id/receive` | Admin |
| Purchase orders | `POST /purchase-orders/:id/invoice` | Admin |
| Purchase orders | `GET /purchase-orders/:id/invoice` | Any logged-in user |

Example login request:

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "admin@cafe.com", "password": "your-password" }
```

Example response:

```json
{
  "token": "<jwt>",
  "user": { "id": 1, "name": "Admin", "role": "admin" }
}
```

Express matches routes in order, so specific paths must be registered before parameterised ones such as `/:id`.

## 12. Authentication and Security

### Implemented

- **Password hashing:** bcrypt with a cost factor of 10. Plain-text passwords are never stored.
- **JWT sessions:** the token carries `id`, `role` and `name` and expires after 8 hours, signed with `JWT_SECRET`.
- **Authentication middleware:** `authMiddleware` reads the Bearer token, verifies it and places the decoded user on `req.user`. Missing or invalid tokens receive `401`.
- **Role middleware:** `requireRole('admin')` returns `403` when the user's role is not allowed. It is applied per route.
- **Parameterised queries:** every SQL statement uses `?` placeholders, which prevents SQL injection.
- **Server-side validation:** stock limits, the required threshold and approval rules are enforced in the API, not only in the browser.
- **Secrets:** credentials and the JWT secret are read from `.env`, which is excluded from Git.
- **No public registration:** only an authenticated admin can create accounts.

### How it works (interview notes)

- **JWT and role checks:** after login the server returns a signed token. The frontend stores it and the Axios interceptor sends it on every request. The server does not keep session state. It verifies the signature and reads the role from the token. Hiding a button in React is only a convenience, and the role middleware is what actually protects the route.
- **Connection pooling:** `mysql2` keeps a pool of up to 10 reusable connections (`connectionLimit: 10`). Requests borrow a connection and return it, which avoids the cost of opening a new connection each time. Transactional code takes a dedicated connection with `getConnection()` and releases it in a `finally` block so the pool is never exhausted.
- **Why raw SQL:** direct control over queries and transactions on the critical stock operations, without an ORM layer.

## 13. Project Folder Structure

```
cafe-inventory-system/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── itemController.js
│   │   ├── categoryController.js
│   │   ├── supplierController.js
│   │   ├── stockController.js
│   │   ├── alertController.js
│   │   └── purchaseOrderController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── roleMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── itemRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── supplierRoutes.js
│   │   ├── stockRoutes.js
│   │   ├── alertRoutes.js
│   │   └── purchaseOrderRoutes.js
│   ├── utils/
│   │   └── thresholdCheck.js
│   ├── .env                 (not committed)
│   ├── server.js
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/axiosInstance.js
│   │   ├── context/AuthContext.jsx
│   │   ├── components/      (Navbar.jsx, ProtectedRoute.jsx)
│   │   ├── pages/           (Login, Dashboard, Items, Suppliers, ManageUsers,
│   │   │                     PurchaseOrders, Transactions, BulkStockAdd, Reports)
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── docs/
│   └── screenshots/         (add your screenshots here)
└── README.md
```

## 14. Prerequisites

- **Node.js** (LTS). Developed and tested on Node v24.
- **XAMPP** with MySQL and phpMyAdmin.
- **Git** and a terminal. PowerShell, Command Prompt and Git Bash all work.
- A modern browser.

## 15. Installation and Setup

```bash
git clone <your-repository-url>
cd cafe-inventory-system
```

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

If `npm install` in `client` reports an `ERESOLVE` peer-dependency conflict (it can happen with `recharts` and newer React versions), run:

```bash
npm install --legacy-peer-deps
```

## 16. Environment Variable Configuration

Create `server/.env`. This file holds secrets and must not be committed.

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=cafe_inventory_db
JWT_SECRET=replace_with_a_long_random_string
PORT=5000
```

| Variable | Meaning |
|---|---|
| `DB_HOST` | MySQL host. `localhost` for XAMPP. |
| `DB_USER` | MySQL user. XAMPP's default is `root`. |
| `DB_PASSWORD` | Password for that user. XAMPP's default root password is empty. |
| `DB_NAME` | Database name, `cafe_inventory_db`. |
| `JWT_SECRET` | Secret used to sign tokens. Use a long random value. |
| `PORT` | API port. Defaults to 5000 if unset. |

The frontend API address is set in `client/src/api/axiosInstance.js` as `http://localhost:5000/api`. If you change the backend port, update that file too.

## 17. Database Setup

1. Open the XAMPP Control Panel and start **MySQL**.
2. Create the schema and sample data, using either method.

**Option A: phpMyAdmin.** Open `http://localhost/phpmyadmin`, choose **Import**, run `database/schema.sql`, then select `cafe_inventory_db` and import `database/seed.sql`.

**Option B: command line** (requires `mysql` on your PATH):

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

The seed file adds four categories (Beverages, Bakery, Dairy, Packaging), one supplier and three sample items. It does **not** create any user accounts.

If you need to run `schema.sql` again, drop `cafe_inventory_db` first. The script uses plain `CREATE TABLE` statements and fails on tables that already exist.

### Creating the first admin account

Because registration is admin-only, the first admin must be inserted directly. Generate a bcrypt hash from the `server` folder:

```bash
cd server
node -e "require('bcrypt').hash('ChangeMe123', 10).then(console.log)"
```

Copy the printed hash, then run this in phpMyAdmin's SQL tab, replacing the hash:

```sql
USE cafe_inventory_db;
INSERT INTO users (name, email, password_hash, role)
VALUES ('Admin', 'admin@cafe.com', 'PASTE_HASH_HERE', 'admin');
```

Log in with that account, open **Manage Staff**, and create staff accounts from there.

## 18. Running the Application

Run the backend and frontend in two separate terminals, with MySQL already running.

**Terminal 1: backend**

```bash
cd server
npm run dev
```

Use `node server.js` if you do not have nodemon installed. The API starts on `http://localhost:5000`. Check it at `http://localhost:5000/api/health`, which should return `{"status":"ok","db":"connected"}`.

**Terminal 2: frontend**

```bash
cd client
npm run dev
```

Open `http://localhost:5173` and log in.

## 19. Application Screenshots

Will be added in the future.
<!--
Place screenshots in `docs/screenshots/` using the file names below, then they will display here.

| Screen | File |
|---|---|
| Login | `docs/screenshots/01-login.png` |
| Admin dashboard | `docs/screenshots/02-admin-dashboard.png` |
| Staff dashboard | `docs/screenshots/03-staff-dashboard.png` |
| Items management | `docs/screenshots/04-items.png` |
| Suppliers | `docs/screenshots/05-suppliers.png` |
| Low-stock alert banner | `docs/screenshots/06-alert-banner.png` |
| Purchase orders | `docs/screenshots/07-purchase-orders.png` |
| Stock transactions | `docs/screenshots/08-transactions.png` |
| Bulk stock add | `docs/screenshots/09-bulk-stock-add.png` |
| Reports | `docs/screenshots/10-reports.png` |
| Manage staff | `docs/screenshots/11-manage-staff.png` |


![Login](docs/screenshots/01-login.png)
![Admin dashboard](docs/screenshots/02-admin-dashboard.png)
![Staff dashboard](docs/screenshots/03-staff-dashboard.png)
![Items management](docs/screenshots/04-items.png)
![Suppliers](docs/screenshots/05-suppliers.png)
![Low-stock alert banner](docs/screenshots/06-alert-banner.png)
![Purchase orders](docs/screenshots/07-purchase-orders.png)
![Stock transactions](docs/screenshots/08-transactions.png)
![Bulk stock add](docs/screenshots/09-bulk-stock-add.png)
![Reports](docs/screenshots/10-reports.png)
![Manage staff](docs/screenshots/11-manage-staff.png)
-->

## 20. Known Limitations and Future Enhancements

### Known limitations

These describe the current implementation and are listed openly.

- **Bulk stock add is not transactional.** Entries are applied one at a time. If one entry fails the cap check, earlier entries in the same request stay applied.
- **Receiving a purchase order does not apply the 1,000-unit cap.** The cap is enforced on item creation, stock updates and bulk add only.
- **Editing an item does not change its stock.** Stock changes go through the audited stock endpoints and purchase-order receipts. Initial stock entered when creating an item is not logged as a transaction.
- **Some endpoints accept any logged-in role.** Stock update, bulk add and purchase-order creation are restricted in the UI but not by role in the API.
- **The "Requested" marker and invoice labels are held in browser state** and reset on refresh. Generating an invoice again returns the existing invoice.
- **The JWT is stored in `localStorage`, and expiry is not handled.** After 8 hours the user must log in again manually. Storage in an httpOnly cookie would reduce exposure to cross-site scripting.
- **CORS is open to all origins** and there is no rate limiting. This suits local development, not production.
- **Alerts are created only when stock changes through the API.** Editing the database directly does not trigger them.
- **No automated tests** are included.
- **Server-side input validation is minimal.** Database constraints cover required columns, but there is no validation library.
- **The maximum stock value (1,000) is hard-coded** in the item and stock controllers.

### Proposed enhancements (not implemented)

- Printable or PDF invoices, and a purchase-order detail view. The `GET /purchase-orders/:id` endpoint already returns line items.
- Search, filtering and pagination on items and orders.
- Password change and reset, and refresh tokens.
- Request validation (for example Joi or Zod), security headers, rate limiting and restricted CORS.
- Wrapping bulk add and PO receipt in single transactions with cap checks.
- Automated unit and API tests.
- Email or push notifications for new alerts and order status changes.
- A sales or point-of-sale module that records customer purchases and reduces stock (the `sale_usage` transaction type is already reserved).
- Deployment configuration, such as Docker.
- A configurable maximum stock per item.
- Multi-branch support.

## 21. Author and Academic Project Information

| | |
|---|---|
| **Project** | Cafe Inventory Replenishment and Supply Chain Automation System |
| **Course** | MCA Semester 3, Mini Project (A250201/CA330V) |
| **Student** | Akshaykumar VS |
| **Register No.** | MITS25PMCA006 |
| **Batch** | MCA 2025–2027 |
| **Institution** | Muthoot Institute of Technology and Science (MITS), Kochi |
| **Project Guide** | Dr. Geethu S |

GitHub: [github.com/vsakshaykumar](https://github.com/vsakshaykumar) · LinkedIn: [linkedin.com/in/akshay-kumar-vs-079a902a3](https://www.linkedin.com/in/akshay-kumar-vs-079a902a3)
