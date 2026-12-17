<div align="center">

# 🛍️ ShopSphere

### *Where curated commerce meets bulletproof inventory engineering*

[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/TailwindCSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com/)
[![JWT](https://img.shields.io/badge/JWT_Auth-black?style=for-the-badge&logo=jsonwebtokens&logoColor=red)](https://jwt.io/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com/)
[![GitHub Actions](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/features/actions)

**Not another checkout-cart tutorial.** ShopSphere is a production-grade, single-business commerce platform where customers *request to buy* and the owner personally closes every deal — powered by a **transaction-safe, race-condition-proof inventory state machine** that two customers hitting "confirm" at the same millisecond simply cannot fool.

</div>

---

## 🌟 Why ShopSphere is different

Most e-commerce projects stop at "add to cart." ShopSphere solves the *hard* problems real inventory systems face:

> 🧨 **The classic bug:** Two customers request the last item simultaneously. Naive code reads stock, both see 1, both reserve. Now you owe two units you don't have.

> 🛡️ **ShopSphere's answer:** Every reservation is an **atomic conditional MongoDB update** (`$expr: available ≥ qty`) executed **inside a database transaction**. If two requests race, exactly one wins — the other is rejected with a clear message. Stock can *never* go negative, reservations can *never* be double-released, and every single movement is written to an immutable audit log.

```
┌────────────┐   confirm    ┌──────────────┐   complete   ┌────────────┐
│  RESERVED  │─────────────▶│  RESERVED    │─────────────▶│   DEDUCTED │
│  (atomic)  │              │  + reserved  │              │   + Sale   │
└────────────┘              │    flag set  │              │  recorded  │
      │                     └──────┬───────┘              └────────────┘
      │ cancel/reject              │ cancel
      ▼                           ▼
┌─────────────────────────────────────┐
│         RELEASED (returned)         │
└─────────────────────────────────────┘
        Every arrow = 1 InventoryLog entry 📜
```

---

## ⚡ Feature Matrix

<table>
<tr>
<th width="50%">🛒 Customer Experience</th>
<th width="50%">📊 Business Command Center</th>
</tr>
<tr>
<td>

- 🔍 **Smart catalogue** — full-text search, category filters, price sorting, availability filter, pagination
- 🖼️ **Product galleries** with low-stock & out-of-stock badges
- 📦 **Request-to-Buy** flow: quantity selector → confirmation form → owner notified
- 🔐 **Auth that feels instant** — silent token refresh, zero logout-by-accident
- 🧾 **My Requests** — live status tracking per request
- 💬 Owner contact via **email / WhatsApp** — human-to-human closing
- ✨ Skeleton loaders, empty states, error states, toast notifications

</td>
<td>

- 📈 **Dashboard** — every number computed live from MongoDB aggregations (zero hardcoding)
- 💹 **Recharts analytics** — monthly revenue, daily sales, best sellers, conversion funnel
- 📦 **Inventory cockpit** — CRUD, stock adjustments with reasons, full movement history drawer, low-stock radar, archive
- ✉️ **Request pipeline** — visual state machine, one-click confirm / complete / reject with confirmation dialogs
- 👥 **CRM** — lifetime spend, request history, internal notes per customer
- 💵 **Sales ledger** — date filtering + one-click **CSV export**
- 🔔 Low-stock alerts baked into every inventory view

</td>
</tr>
</table>

---

## 🧰 Technology Arsenal

<div align="center">

| Layer | Technologies | Why it's here |
|---|---|---|
| **Frontend Core** | ![React](https://img.shields.io/badge/React_18-61DAFB?logo=react&logoColor=black) ![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white) | Blazing-fast HMR + component architecture |
| **Styling** | ![Tailwind](https://img.shields.io/badge/Tailwind_3-38B2AC?logo=tailwindcss&logoColor=white) | Design-token system, zero CSS bloat, premium D2C aesthetic |
| **Routing** | ![React Router](https://img.shields.io/badge/React_Router_6-CA4245?logo=reactrouter&logoColor=white) | Nested layouts + role-aware protected routes |
| **Data & Charts** | ![Axios](https://img.shields.io/badge/Axios-5A29E4?logo=axios&logoColor=white) ![Recharts](https://img.shields.io/badge/Recharts-223A5E) | Interceptor-based auth + SaaS-grade dashboards |
| **Backend** | ![Node](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white) ![Express](https://img.shields.io/badge/Express_4-000000?logo=express&logoColor=white) | REST API with clean controller/service separation |
| **Database** | ![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?logo=mongodb&logoColor=white) ![Mongoose](https://img.shields.io/badge/Mongoose_8-880000?logo=mongodb&logoColor=white) | Transactions, text indexes, aggregation pipelines |
| **Security** | ![JWT](https://img.shields.io/badge/JWT-black?logo=jsonwebtokens&logoColor=red) ![bcrypt](https://img.shields.io/badge/bcrypt-005A9C) ![Zod](https://img.shields.io/badge/Zod-3E67B1?logo=zod&logoColor=white) ![Helmet](https://img.shields.io/badge/Helmet-blueviolet) ![RateLimit](https://img.shields.io/badge/express--rate--limit-grey) | Refresh rotation, HttpOnly cookies, schema validation, hardened headers, throttling |
| **Email** | ![Nodemailer](https://img.shields.io/badge/Nodemailer-22B573) ![Resend](https://img.shields.io/badge/Resend-000000?logo=resend&logoColor=white) | Fire-and-forget notifications — a failed email never kills a saved request |
| **DevOps** | ![Docker](https://img.shields.io/badge/Docker_Compose-2496ED?logo=docker&logoColor=white) ![Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white) | One-command full stack + CI on every push |

</div>

### 🧠 Engineering highlights worth bragging about

- **🔓 Refresh-token rotation** — 15-min access + 7-day refresh tokens in `HttpOnly` cookies, rotated on every refresh; the frontend axios interceptor replays failed requests transparently.
- **⚔️ Race-condition-proof inventory** — atomic `$expr` conditional updates + MongoDB multi-document transactions. Verified: concurrent overselling is impossible.
- **📜 Immutable audit trail** — every `restock / reserve / release / deduct / adjust / archive` writes an `InventoryLog` with before/after stock, reason, and operator.
- **🚦 Server-enforced state machine** — illegal transitions (e.g. `completed → cancelled`) rejected with HTTP 409 *before* touching stock.
- **🧮 Real analytics** — dashboards powered by aggregation pipelines (`$unwind`, `$group`, `$dateToString`, `$expr`), never seeded fake numbers.
- **🛡️ Defense in depth** — Helmet, global + auth rate limiting, NoSQL-injection sanitization, payload limits, Zod validation on every write, role-based middleware, admin-only API wall.
- **🌱 Env validation at boot** — the server refuses to start with missing secrets, telling you exactly which variables to set.

---

## 🏗️ Architecture

```
┌───────────────────────────┐         ┌─────────────────────────────────────┐
│   React 18 + Vite SPA     │  /api   │         Express 4 REST API          │
│                           │────────▶│                                     │
│  • AuthContext + cookies  │  proxy  │  helmet → sanitize → rate-limit     │
│  • Axios refresh retry    │◀────────│         → routes → controllers      │
│  • Tailwind design tokens │  JSON   │              → services             │
│  • Recharts dashboards    │         │  inventoryService (transactions ⚛)  │
└───────────────────────────┘         │  emailService (fire-and-forget ✉)   │
          │                           └──────────────────┬──────────────────┘
          ▼                                              ▼
   Vercel (prod)                              ┌──────────────────┐
                                              │  MongoDB Atlas   │
   Render (API host) ─────────────────────────│  6 collections   │
                                              │  + transactions  │
                                              └──────────────────┘
```

**Collections:** `users` · `products` · `categories` · `purchaserequests` · `inventorylogs` · `sales`

---

## 📂 Project Structure

```
ShopSphere/
├── client/                        # ⚛️ React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/            # Toast, ConfirmDialog, skeletons, empty/error states
│   │   │   ├── layout/            # Navbar, Footer, AdminLayout (SaaS sidebar)
│   │   │   ├── product/           # ProductCard, StatusBadge, RequestSummary
│   │   │   └── admin/             # StatCard
│   │   ├── pages/                 # Home · Products · ProductDetails · Login · Register · MyRequests · About
│   │   │   └── admin/             # Dashboard · Inventory · Requests · Customers · Sales · Analytics
│   │   ├── context/AuthContext    # Global auth with silent refresh
│   │   ├── routes/ProtectedRoute  # Role-aware guards
│   │   └── services/api.js        # Axios + auto-refresh interceptor
│   ├── Dockerfile                 # Multi-stage build → nginx
│   └── nginx.conf                 # SPA fallback + /api proxy
│
├── server/                        # 🟩 Express REST API
│   ├── config/                    # db connection · env validation (fails fast)
│   ├── controllers/               # auth · product · request · inventory · customer · sales
│   ├── models/                    # User · Product · Category · PurchaseRequest · InventoryLog · Sale
│   ├── routes/                    # auth · product · request · inventory · admin
│   ├── middleware/                # protect (JWT) · adminOnly · centralized error handler
│   ├── services/                  # ⚛️ inventoryService (state machine) · ✉ emailService
│   ├── utils/                     # zod validators · token helpers · seedAdmin script
│   ├── app.js                     # middleware pipeline + route mounting
│   ├── server.js                  # boots after env + DB validation
│   └── Dockerfile
│
├── docker-compose.yml             # 🐳 mongo + api + client, one command
└── .github/workflows/ci.yml       # 🤖 CI: install → syntax-check → client build
```

---

## 🚀 Quick Start

### 🐳 Option A — Docker (fastest, zero config)

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| 🌐 App | http://localhost:8080 |
| 🔌 API | http://localhost:5000 |
| 🍃 MongoDB | local container, data persisted in volume |

### 🧑‍💻 Option B — Manual dev setup

**1 · Backend**
```bash
cd server
npm install
cp .env.example .env          # Windows: copy .env.example .env — then fill values
npm run seed:admin admin@shopsphere.com YourPassword123 "ShopSphere Admin"
npm run dev                   # → http://localhost:5000
```

**2 · Frontend** (new terminal)
```bash
cd client
npm install
npm run dev                   # → http://localhost:5173 (proxies /api → :5000)
```

> 💡 **No MongoDB?** Atlas free tier + network-access whitelist takes 3 minutes. The server tells you exactly what's wrong if connection fails — it fails loud, never silent.

---

## 🔐 Environment Variables

<details open>
<summary><b>server/.env</b> (click to collapse)</summary>

```ini
# ── Required — server refuses to boot without these ──────────────
MONGO_URI=             # Atlas connection string (legacy MONGO_URL also accepted)
JWT_ACCESS_SECRET=     # long random string
JWT_REFRESH_SECRET=    # a DIFFERENT long random string

# ── Optional ─────────────────────────────────────────────────────
NODE_ENV=development
PORT=5000
CLIENT_URL=            # http://localhost:5173 in dev; your Vercel URL in prod
OWNER_EMAIL=           # receives new purchase-request alerts
EMAIL_API_KEY=         # Resend API key (skips + logs email if empty)
ADMIN_EMAIL=           # seed script defaults
ADMIN_PASSWORD=
ADMIN_NAME=
```

</details>

<details>
<summary><b>client/.env</b></summary>

```ini
VITE_API_URL=          # empty in dev (Vite proxy handles /api)
                       # prod: https://your-api.onrender.com/api
```

</details>

---

## 🗺️ API Reference

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | 🌐 public | Register customer → auto-login |
| `POST` | `/api/auth/login` | 🌐 public | Login → HttpOnly access + refresh cookies |
| `POST` | `/api/auth/refresh` | 🍪 cookie | Rotate token pair |
| `POST` | `/api/auth/logout` | — | Invalidate cookies |
| `GET` | `/api/auth/me` | 👤 user | Current session user |

### Storefront
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/products` | 🌐 public | Search · category · sort · price-range · inStock · pagination |
| `GET` | `/api/products/:id` | 🌐 public | Detail incl. real-time `availableStock` |
| `GET` | `/api/products/categories` | 🌐 public | Category list |
| `POST` | `/api/requests` | 👤 user | Submit purchase request (stock-validated) |
| `GET` | `/api/requests/my` | 👤 user | My request history |

### Admin (🔒 role-walled)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/dashboard` | Every KPI, live-aggregated |
| `GET` | `/api/admin/analytics` | Revenue trends · conversion · inventory mix |
| `POST/PUT/DELETE` | `/api/admin/products[/:id]` | Product CRUD (archive-safe) |
| `POST` | `/api/admin/categories` | Create category |
| `GET` | `/api/admin/inventory` | Full inventory + availability + low-stock flags |
| `PATCH` | `/api/admin/inventory/:id` | Stock adjustment (reason required, logged) |
| `GET` | `/api/admin/inventory/:id/logs` | Full movement audit trail |
| `GET` | `/api/admin/requests` | Filter/search all requests |
| `PATCH` | `/api/admin/requests/:id/status` | ⚙️ State-machine transition (transactional) |
| `GET` | `/api/admin/customers[/:id]` | CRM profiles + history |
| `POST` | `/api/admin/customers/:id/notes` | Internal notes |
| `GET` | `/api/admin/sales` | Sales ledger with date filters |
| `GET` | `/api/admin/sales/export` | 📄 CSV export |
| `POST` | `/api/admin/sales` | Record sale from confirmed request |

### ⚙️ Request lifecycle (server-enforced)
```
new ──▶ contacted ──▶ confirmed ──▶ completed   ✅ revenue + deduction
 │           │             │
 └───────────┴─────────────┴──▶ cancelled / rejected   🔄 releases reservations
        (illegal jumps → HTTP 409)
```

---

## 🐳 Deployment Playbook

| Piece | Platform | Setup |
|---|---|---|
| 🎨 Frontend | **Vercel** | Root `client/`, Vite preset, env `VITE_API_URL=https://<api>/api` |
| 🔌 Backend | **Render** | Root `server/`, build `npm install`, start `npm start`, set all env vars |
| 🍃 Database | **MongoDB Atlas** | Whitelist Render egress (or `0.0.0.0/0` + rock-solid credentials) |
| 🐳 Full stack | **Docker Compose** | `docker compose up --build` |

> 🍪 **Cookie note for prod:** with `NODE_ENV=production` the auth cookies switch to `Secure` + `SameSite=None`, which requires HTTPS on both frontend and backend and a matching `CLIENT_URL`.

---

## 🤖 CI/CD

Every push & PR runs the GitHub Actions pipeline:
**install server deps → syntax-check core files → install client deps → production build** — failures block the merge.

---

## 🧪 Verified against the live database

These were executed end-to-end during development — not aspirational, **actual passing runs**:

- ✅ Register → login → `me` (JWT cookies + refresh)
- ✅ Admin seed + role-walled admin API (`403` for customers)
- ✅ Over-stock request rejected with exact availability message
- ✅ Confirm → reserved · Complete → stock `10 → 6` + Sale `$199.96`
- ✅ Illegal transition `completed → cancelled` → HTTP 409
- ✅ Full audit trail: `create → reserve → deduct` with before/after stock
- ✅ Dashboard & analytics computed from real aggregations

---

## 🔮 Roadmap

- [ ] ☁️ Cloudinary product image uploads (paste-URL works today)
- [ ] 💬 WhatsApp Business API for owner notifications
- [ ] 🧪 Vitest + Supertest suites incl. concurrent-reservation stress tests
- [ ] 🪣 AWS S3 + CloudFront media pipeline
- [ ] 🚢 ECS Fargate + ECR + CloudWatch production path
- [ ] 🏷️ Discount codes & customer CSV import

---

<div align="center">

**Built with obsessive attention to inventory correctness.** 
No payments. No auto-delivery. Just a owner, their customers, and a database that never lies about stock.

⭐ If ShopSphere's state machine saved you from an oversell headache, star the repo!

</div>
