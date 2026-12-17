# ShopSphere

Premium E-commerce, Inventory Management & CRM platform. Customers browse a curated catalogue and submit **purchase requests** — no online payments. The business owner confirms requests, personally contacts customers (email / WhatsApp), and completes sales, with a fully transactional inventory system behind the scenes.

## Features

**Customer site**

- Browse, search, filter (category / price / availability), sort, paginate products
- Product detail pages with stock availability
- Register / login (JWT, HttpOnly cookies, refresh rotation)
- Request-to-Buy workflow → track request status in "My Requests"

**Admin dashboard** (`/admin`, role-protected)

- Live dashboard stats from real MongoDB aggregations (products, revenue, requests, low stock)
- Monthly revenue chart, best sellers, most requested products, recent requests
- Inventory CRUD, stock adjustments with reasons, full stock-movement history, low-stock alerts, archive
- Purchase-request management with a strict status state machine
- Customer CRM: history, spend totals, internal notes
- Sales history with date filters and CSV export
- Analytics: revenue trends, daily sales, conversion rate, inventory by category

**Inventory state machine** (transaction-safe, race-condition-proof)

| Transition                       | Inventory effect                                                       |
| -------------------------------- | ---------------------------------------------------------------------- |
| `new → confirmed`                | Stock **reserved** (`reservedStock += qty`, atomic conditional update) |
| `confirmed → cancelled/rejected` | Reservation **released**                                               |
| `confirmed → completed`          | Stock **permanently deducted** + `Sale` recorded                       |
| Every change                     | `InventoryLog` entry created                                           |

Concurrent requests cannot oversell: reservation uses an atomic `$expr: available >= qty` filter inside a MongoDB transaction.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Context API
- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT, bcrypt, Zod, Helmet, express-rate-limit
- **Email:** Nodemailer (SMTP or Resend relay) — fire-and-forget, never blocks request saving
- **DevOps:** Docker Compose, GitHub Actions CI

## Folder Structure

```
client/                 # React + Vite frontend
  src/pages/            # Home, Products, ProductDetails, Login, Register, MyRequests, About
  src/pages/admin/      # Dashboard, Inventory, Requests, Customers, Sales, Analytics
  src/components/       # common / layout / product / admin
  src/context/          # AuthContext
  src/services/api.js   # axios instance + refresh interceptor
server/                 # Express API
  config/               # db connection, env validation
  controllers/          # auth, product, request, inventory, customer, sales
  models/               # User, Product, Category, PurchaseRequest, InventoryLog, Sale
  routes/               # auth, product, request, inventory, admin
  middleware/           # auth (JWT), adminOnly, centralized errors
  services/             # inventoryService (state machine), emailService
  utils/                # validators (zod), tokens, seedAdmin
```

## Quick Start (local dev)

### 1. Backend

```powershell
cd server
npm install
copy .env.example .env        # then edit values
npm run seed:admin admin@shopsphere.com YourPassword123 "ShopSphere Admin"
npm run dev                   # API on http://localhost:5000
```

### 2. Frontend

```powershell
cd client
npm install
npm run dev                   # http://localhost:5173 (proxies /api → :5000)
```

### 3. Docker (alternative — includes local MongoDB)

```powershell
docker compose up --build
# app: http://localhost:8080   api: http://localhost:5000
```

## Environment Variables

**server/.env**

```
MONGO_URI=          # Atlas connection string (MONGO_URL also accepted)
JWT_ACCESS_SECRET=  # long random string
JWT_REFRESH_SECRET= # different long random string
CLIENT_URL=         # http://localhost:5173 in dev
PORT=5000
NODE_ENV=development
OWNER_EMAIL=        # receives new-request notifications
EMAIL_API_KEY=      # Resend API key (optional)
ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME   # for seed script
```

**client/.env**

```
VITE_API_URL=       # empty in dev (Vite proxy); e.g. https://api.example.com/api in prod
```

## API Overview

| Method          | Route                          | Auth   | Description                                         |
| --------------- | ------------------------------ | ------ | --------------------------------------------------- |
| POST            | /api/auth/register             | —      | Customer registration                               |
| POST            | /api/auth/login                | —      | Login (sets HttpOnly cookies)                       |
| POST            | /api/auth/refresh              | cookie | Refresh token rotation                              |
| POST            | /api/auth/logout               | —      | Clear cookies                                       |
| GET             | /api/auth/me                   | user   | Current user                                        |
| GET             | /api/products                  | —      | List (search, category, sort, price, inStock, page) |
| GET             | /api/products/:id              | —      | Product detail with availableStock                  |
| GET             | /api/products/categories       | —      | Public categories                                   |
| POST            | /api/requests                  | user   | Submit purchase request                             |
| GET             | /api/requests/my               | user   | My requests                                         |
| GET             | /api/admin/dashboard           | admin  | All dashboard stats                                 |
| GET             | /api/admin/analytics           | admin  | Trends + conversion                                 |
| POST/PUT/DELETE | /api/admin/products[/:id]      | admin  | Product CRUD                                        |
| POST            | /api/admin/categories          | admin  | Create category                                     |
| GET             | /api/admin/inventory           | admin  | Inventory incl. availableStock, lowStock flag       |
| PATCH           | /api/admin/inventory/:id       | admin  | Stock adjustment (logged)                           |
| GET             | /api/admin/inventory/:id/logs  | admin  | Stock movement history                              |
| GET             | /api/admin/requests            | admin  | All requests (filter/search)                        |
| PATCH           | /api/admin/requests/:id/status | admin  | State machine transition                            |
| GET             | /api/admin/customers[/:id]     | admin  | CRM                                                 |
| POST            | /api/admin/customers/:id/notes | admin  | Internal note                                       |
| GET/POST        | /api/admin/sales[/export]      | admin  | Sales + CSV export                                  |

## Status transitions

`new → contacted → confirmed → completed` (or `cancelled` / `rejected` from any non-final state). Inventory rules per the table above; transitions are validated server-side and run in transactions.

## Deployment

- **Backend → Render:** Node service, root `server/`, build `npm install`, start `npm start`, set env vars.
- **Frontend → Vercel:** root `client/`, framework Vite, set `VITE_API_URL` to the Render API URL. Enable cookies with `NODE_ENV=production` (Secure + SameSite=None) and matching `CLIENT_URL`.
- **DB → MongoDB Atlas:** whitelist Render egress IPs or use `0.0.0.0/0` + strong credentials.

## Test accounts (created during this setup)

- Admin: `admin@shopsphere.com` / `AdminPass123`
- Customer: `cust1@test.com` / `Passw0rd123`

> Change these credentials before any real deployment.

## Future improvements

Cloudinary image uploads, WhatsApp API integration, AWS S3 + CloudFront, ECS/Fargate deployment, Vitest/Supertest test suites, CSV customer import, discount codes.
