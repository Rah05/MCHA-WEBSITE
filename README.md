<div align="center">

<img width="2390" height="1656" alt="mcha-logo" src="https://github.com/user-attachments/assets/75605516-009b-422f-8a4b-5c2631bf8097" />

# 🍵 M.CHA Website


*CSC 190/191 · Team Code Blooded · California State University, Sacramento*

<br />

[![Node](https://img.shields.io/badge/Node.js-22_LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8+-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Square](https://img.shields.io/badge/Payments-Square-3E4348?style=for-the-badge&logo=square&logoColor=white)](https://squareup.com/)

<br />

[📋 Jira board](https://codeblooded.atlassian.net/jira/software/projects/SCRUM/boards/1) ·
[📅 Timeline](#-timeline-csc-191) ·
[🛠 Developer guide](#-developer-instructions) ·
[🧪 Testing](#-testing) ·
[🚀 Deployment](#-deployment)

</div>

---

## 📖 Table of Contents

- [Synopsis](#-synopsis)
- [Screenshots and prototypes](#-screenshots-and-prototypes)
- [Features](#-features)
- [Tech stack](#-tech-stack)
- [Architecture and ERD](#-architecture-and-erd)
- [Developer instructions](#-developer-instructions)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Timeline (CSC 191)](#-timeline-csc-191)
- [Team](#-team)

---

## 🍵 Synopsis

M.CHA is a matcha and tea business that sells products, runs pop-up events, and supplies cafes wholesale. Today those jobs are handled by hand across DMs, spreadsheets, and in-person sales. **This project is one website that handles all of it.**

### 🛍 For customers

- Browse the shop, add items to a cart, and check out as a guest or a signed-in user.
- Track order status and view order history.
- Discover and book pop-up events.

### 🏪 For wholesale buyers

- Send a wholesale inquiry from the site.
- Once an admin approves the account, see wholesale pricing.

### 🧑‍💼 For staff and admins

- Manage products, prices, stock, and availability.
- Manage orders from "pending" through "fulfilled".
- Follow up on wholesale inquiries.
- Manage staff schedules, clock in/out, and user roles.

Built by **Team Code Blooded** for **CSC 190** (design and core build) and **CSC 191** (completion, testing, and deployment).

---

## 🖼 Screenshots and Prototypes

| Screen | Image |
| :-- | :-- |
| Home / landing | <img width="1828" height="1783" alt="image" src="https://github.com/user-attachments/assets/80dd68b4-66af-4365-a830-385411e8d729" /> |
| Shop | <img width="1823" height="1800" alt="image" src="https://github.com/user-attachments/assets/abb4fa3b-3fe6-4731-b464-5e67550676b7" /> |
| Product detail | <img width="1827" height="1685" alt="image" src="https://github.com/user-attachments/assets/e7a3a2c9-3c6d-468d-b5dd-fcb228e96b67" /> |
| Profile | <img width="1280" height="908" alt="image" src="https://github.com/user-attachments/assets/cb51840f-0c5f-405a-a01b-7342fbbfd606" /> |
| Profile Edit Details | <img width="1280" height="1069" alt="image" src="https://github.com/user-attachments/assets/80df9918-9e78-4efa-bf3c-3408f0e63250" /> |
| Tea info | <img width="857" height="1814" alt="image" src="https://github.com/user-attachments/assets/c86872d8-2ad9-4b03-a780-083242e8d15d" /> |
| About us | <img width="904" height="1816" alt="image" src="https://github.com/user-attachments/assets/42c521f9-911b-4604-b60b-b7593e0faa19" /> |
| Cart | <img width="1809" height="740" alt="image" src="https://github.com/user-attachments/assets/b2f9ab7d-31d8-4c72-a83e-3024e61a25a3" /> |
| Checkout | <img width="1797" height="1702" alt="image" src="https://github.com/user-attachments/assets/9c143c9b-62bf-4f11-ae84-9494cb3d51bd" /> |
| Payment | <img width="1764" height="1587" alt="image" src="https://github.com/user-attachments/assets/890fb96c-6e37-48db-9349-2c9813f8909c" /> |
| Order history | <img width="2646" height="686" alt="image" src="https://github.com/user-attachments/assets/a1d66755-5e37-4e42-a1f4-c1be59d46ee9" /> |
| Order status | <img width="2342" height="1544" alt="image" src="https://github.com/user-attachments/assets/fa8a7c70-3bfd-4da7-872a-c53834b7d6ba" /> |
| Wholesale | <img width="1846" height="1769" alt="image" src="https://github.com/user-attachments/assets/12a13b58-6eb1-4298-b352-98a43d9038df" /> |
| Wholesale inquiry form | <img width="1867" height="1737" alt="image" src="https://github.com/user-attachments/assets/1b97c511-d390-4049-9d5b-c681eecd6697" /> |
| Schedule | <img width="2656" height="1520" alt="image" src="https://github.com/user-attachments/assets/22b3b905-f9cd-4129-97fc-6a2f619851eb" /> |
| Events Home| <img width="2648" height="1530" alt="image" src="https://github.com/user-attachments/assets/1f67df9d-9510-4444-8d6d-6116dcf2006b" /> |
| Events | <img width="2606" height="1502" alt="image" src="https://github.com/user-attachments/assets/72033aa1-6c96-49d2-9aef-0b9ca5b0ea98" /> |
| Events Detail | <img width="2654" height="1506" alt="image" src="https://github.com/user-attachments/assets/ff83d408-ef11-4a31-b97a-ec26909a1b1c" /> |
| Schedule Details | <img width="2596" height="1482" alt="image" src="https://github.com/user-attachments/assets/7747fea8-73ae-407b-b821-81f281ef9469" /> |
| Rewards | <img width="1280" height="974" alt="image" src="https://github.com/user-attachments/assets/ced6aa00-6122-46e0-82fa-666d99464df0" /> |
| Rewards Profile | <img width="1280" height="1503" alt="image" src="https://github.com/user-attachments/assets/2e85b2a6-f979-467e-b8ae-b8b53edfd031" /> |
| Staff: My Schedule | <img width="2922" height="1648" alt="image" src="https://github.com/user-attachments/assets/83515817-8f8c-409f-b896-1a6a6d5964c7" /> |
| Admin: Wholesale Inquiries | <img width="1280" height="995" alt="image" src="https://github.com/user-attachments/assets/83c64fa2-0e80-4d57-9b1f-ddd7c45cb2a2" /> |
| Admin: Wholesale Accounts | <img width="1280" height="900" alt="image" src="https://github.com/user-attachments/assets/47530dfd-fe9a-468c-b8ab-b7b490747dd7" /> |
| Admin: employee schedules | <img width="2922" height="1648" alt="image" src="https://github.com/user-attachments/assets/0624a8e0-72c7-40db-bd64-30a03e72eada" /> |

**Design source:** Figma mockups https://www.figma.com/design/Kt8FN8Gi3izu1mlrxmAdxI/Untitled?node-id=16-2&t=0Qa7pSA7QOsUS6iV-0

---

## ✨ Features

**Status key:** ✅ built in CSC 190 · 🚧 in progress · 🗓 planned for CSC 191

| Area | Feature | Status |
| :-- | :-- | :-: |
| **Accounts** | Register, sign in (bcrypt + JWT), forgot/reset password | ✅ |
| **Accounts** | Role-based access: guest, customer, wholesale, staff, admin | ✅ |
| **Security** | HTTPS redirect and security headers | ✅ |
| **Shop** | Browse, search, filter, and in-stock status | ✅ |
| **Shop** | Cart and checkout (server-side pricing, stock locking) | ✅ |
| **Shop** | Square card payments | 🗓 |
| **Orders** | Order history, order status tracking, status history | ✅ |
| **Orders** | Admin orders page with search, filters, and status tabs | ✅ |
| **Wholesale** | Wholesale page, hidden pricing, inquiry form and follow-up status | ✅ |
| **Wholesale** | Admin wholesale inquiries and account approval screens | 🚧 |
| **Admin** | Add, edit, delete/hide products, price and stock updates | ✅ |
| **Events** | Event booking request, submission form, and admin approve/reject | ✅ |
| **Staff** | Employee schedules, My Schedule, clock in/out | 🚧 |
| **Customers** | Profile page and rewards wallet | 🚧 |
| **Gift cards** | Purchase and redeem gift cards | 🗓 |
| **Hosting** | Staging and production, auto-deploy from `main` | ✅ |
---

## 🧰 Tech Stack

| Part | Tech |
| :-- | :-- |
| **Frontend** | React 19 + Vite (`frontend/`) |
| **Backend** | Node.js + Express 5 (`backend/`) |
| **Database** | MySQL 8+ via `mysql2` |
| **Auth** | `bcrypt` for passwords, `jsonwebtoken` for login tokens |
| **Payments** | Square *(not Stripe)* |
| **Hosting** | Render *(suggested)* |
| **Tooling** | Jira (SCRUM board), GitHub Pull Requests, GitHub Actions, oxlint, Node built-in test runner |

---

## 🗺 Architecture and ERD

```mermaid
flowchart LR
    Browser["React + Vite<br/>:5173"] -- "/api (proxied)" --> API["Express API<br/>:3000"]
    API --> DB[("MySQL")]
    API -. "payments (CSC 191)" .-> Square["Square"]
    API -. "wholesale inquiries" .-> Email["Email to owner"]
```

### Entity Relationship Diagram

Generated from the tables described in `backend/db/schema.sql`. If you add columns, update this diagram too. You can also export an image of it into `docs/images/erd.png`.

<details>
<summary><b>Click to expand the ERD</b></summary>

```mermaid
erDiagram
    ROLES ||--o{ USERS : "has"
    USERS |o--o{ ORDERS : "places (NULL = guest)"
    USERS |o--o{ WHOLESALE_INQUIRIES : "sends (if signed in)"
    ORDERS ||--|{ ORDER_ITEMS : "contains"
    PRODUCTS ||--o{ ORDER_ITEMS : "sold as"
    ORDERS ||--o{ ORDER_STATUS_HISTORY : "tracks"

    ROLES {
        int id PK
        string name "admin, staff, customer, wholesale"
    }
    USERS {
        int id PK
        string email
        string password_hash
        int role_id FK
        string first_name
        string last_name
        string reset_token
    }
    PRODUCTS {
        int id PK
        string name
        string category
        decimal price
        decimal wholesale_price "NULL = not sold wholesale"
        int stock
        string stock_label
        boolean is_available
    }
    ORDERS {
        int id PK
        int user_id FK "NULL for guests"
        string order_type "retail or wholesale"
        string status
        decimal subtotal
        decimal shipping_cost
        decimal total
        string square_payment_id
    }
    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        string name "copied at checkout"
        decimal unit_price "copied at checkout"
        int quantity
    }
    ORDER_STATUS_HISTORY {
        int id PK
        int order_id FK
        string status
        datetime changed_at
    }
    WHOLESALE_INQUIRIES {
        int id PK
        int user_id FK "optional"
        string contact_name
        string email
        string business_name
        string status "new, contacted, closed"
    }
```

</details>

---

## 🛠 Developer Instructions

The full step-by-step guide lives here. The detailed API reference is in [`docs/API.md`](docs/API.md).

### Prerequisites

- **Node.js 22 LTS** (or 20.19+). Vite 8 will not run on Node 18. Check with `node --version`.
- **MySQL 8+** running locally, or a hosted MySQL URL.
- **Git**

### Project structure

```text
MCHA-WEBSITE/
├── backend/
│   ├── server.js          # Express app entry point
│   ├── routes/            # One file per feature
│   ├── controllers/       # Request handlers used by routes
│   ├── middleware/        # Auth checks, role guards
│   ├── db/
│   │   ├── pool.js        # MySQL connection pool (reads DATABASE_URL)
│   │   └── schema.sql     # Database tables
│   └── .env.example       # Template for backend/.env
├── frontend/
│   ├── vite.config.js     # Dev server :5173, proxies /api to :3000
│   └── src/
│       ├── App.jsx        # Page routes
│       ├── pages/         # One component per page
│       ├── components/    # Shared components
│       └── api/           # Functions that call the backend
└── docs/                  # Images, ERD, API reference
```

### 1. Clone and switch to `develop`

```bash
git clone https://github.com/Rah05/MCHA-WEBSITE.git
cd MCHA-WEBSITE
git checkout develop
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:

| Variable | What it is |
| :-- | :-- |
| `PORT` | Leave as `3000` (the frontend proxy expects it). |
| `DATABASE_URL` | e.g. `mysql://root:yourpassword@localhost:3306/mcha` |
| `DATABASE_SSL` | `false` for local, `true` for most hosted databases |
| `JWT_SECRET` | Any long random string: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `WHOLESALE_INBOX` | *Optional.* Where wholesale inquiries are emailed. Locally, any address works and the email prints in the terminal. |

> [!WARNING]
> Never commit `.env`. If you add a variable, add it to `.env.example` with a placeholder.

```bash
npm run db:setup   # create the database and tables (safe to re-run)
npm run db:seed    # optional: 7 sample products
npm run dev        # API with auto-restart (or: npm start)
```

**Check it:** open <http://localhost:3000/api/health>. You should see `"status": "ok"` and `"database": "connected"`.

### 3. Frontend

In a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173/>. Requests to `/api/...` are forwarded to the backend, so keep both running.

### Useful scripts

| Where | Command | What it does |
| :-- | :-- | :-- |
| `backend/` | `npm run dev` | Start the API with auto-restart |
| `backend/` | `npm start` | Start the API |
| `backend/` | `npm run db:setup` | Create the database and apply `db/schema.sql` |
| `backend/` | `npm run db:seed` | Same as `db:setup`, plus sample products |
| `backend/` | `npm test` | Run backend tests (needs the database set up) |
| `frontend/` | `npm run dev` | Start the dev server |
| `frontend/` | `npm run build` | Production build into `frontend/dist/` |
| `frontend/` | `npm run lint` | Lint with oxlint |

### Git workflow

1. Start from the latest `develop`:
   ```bash
   git checkout develop && git pull
   git checkout -b feature/scrum-<number>-short-description
   ```
2. Commit with the Jira key so commits show up on the ticket:
   ```bash
   git commit -m "SCRUM-81 add customer sign-in form"
   ```
3. Push and open a pull request into **`develop`** (not `main`). Fill in the PR template.
4. Get **at least one teammate** to review before merging.
5. `develop` is merged into `main` when the team is ready to release.

Before opening a PR, merge the latest `develop` into your branch and fix conflicts. `App.jsx` and `server.js` are shared by most features, so conflicts there are common:

```bash
git checkout develop && git pull
git checkout your-branch
git merge develop
```

### Adding a feature

| You want to add... | Do this |
| :-- | :-- |
| **API endpoint** | Add `backend/routes/<feature>.js` (plus a controller if it has logic), then register it in `server.js`. |
| **Page** | Add `frontend/src/pages/<Page>.jsx` and its route in `App.jsx`. |
| **API call from the frontend** | Add a helper in `frontend/src/api/<feature>.js`. |
| **Database table** | Add it to `backend/db/schema.sql` with `CREATE TABLE IF NOT EXISTS`. |

### Roles and permissions

Five kinds of visitor: **guest**, **customer**, **wholesale** (approved business), **staff**, **admin**.

| | Guest | Customer | Wholesale | Staff | Admin |
| :-- | :-: | :-: | :-: | :-: | :-: |
| Browse products, menu, events | ✅ | ✅ | ✅ | ✅ | ✅ |
| Send a wholesale inquiry | ✅ | ✅ | ✅ | ✅ | ✅ |
| Register / sign in | ✅ | – | – | – | – |
| Own account, order history, book events | | ✅ | ✅ | ✅ | ✅ |
| See wholesale prices | | | ✅ | ✅ | ✅ |
| View own staff schedule | | | | ✅ | ✅ |
| Manage events, view event requests | | | | ✅ | ✅ |
| Follow up on wholesale inquiries | | | | ✅ | ✅ |
| Manage products, prices, wholesale | | | | | ✅ |
| Create/edit schedules, manage users and roles | | | | | ✅ |

Protect backend routes with the middleware in `backend/middleware/auth.js` (`requireAuth`, `requireRole`, `optionalAuth`, `identifyUser`, `requireSelfOrRole`). Always put `requireAuth` **before** `requireRole`.

> [!IMPORTANT]
> Hiding a button in the frontend is not security. Every admin/staff route must use `requireRole`.

### Troubleshooting

<details>
<summary><b>Common problems and fixes</b></summary>

<br />

| Problem | Fix |
| :-- | :-- |
| `ECONNREFUSED ...:3306` | MySQL isn't running. **Windows:** start `MySQL80` in Services. **Mac:** `brew services start mysql` (or start it from System Settings if installed with the macOS installer). |
| `ER_ACCESS_DENIED_ERROR` | Wrong user/password in `DATABASE_URL`. URL-encode special characters (`@` becomes `%40`). |
| `Cannot find module 'xyz'` | A teammate added a package. Run `npm install` in `backend/` and `frontend/`. |
| `ENOENT ... package.json` | Wrong folder. Run npm commands from `backend/` or `frontend/`. |
| `mysql: command not found` | Use the full path to the `mysql` binary or add it to your `PATH`. |
| Frontend shows "API status: unreachable" | Backend isn't running. Start it in its own terminal. |
| `EADDRINUSE ... :3000` | Another process is using port 3000. Close the old backend terminal. |

</details>

> [!TIP]
> **After every pull:** run `npm install` in `backend/` and `frontend/`, restart both servers, and run `npm run db:setup` if `schema.sql` changed.
>
> **Windows:** use Git Bash, and clone outside OneDrive.

---

## 🧪 Testing

> [!NOTE]
> 🚧 **Placeholder:** to be completed in CSC 191.

**What exists today:** backend tests using Node's built-in test runner.

```bash
cd backend
npm run db:setup                   # first time, and after pulling database changes
npm test                           # a passing run ends with "# fail 0"
node --test tests/login.test.js    # a single file
```

| Test file | Covers | Tickets |
| :-- | :-- | :-- |
| `login.test.js` | Sign-in: valid, invalid, unknown email, missing fields | SCRUM-98 |
| `auth.test.js` | Role restrictions, tampered/expired tokens | SCRUM-55 |
| `passwordReset.test.js` | Forgot/reset password rules | SCRUM-100, 101 |
| `password.test.js` | bcrypt hashing | SCRUM-54 |
| `https.test.js` | HTTPS redirect and security headers | SCRUM-53, 56 |
| `orders.test.js` | Order history API | SCRUM-82, 83 |
| `schema.test.js` | Database rules for products and orders | SCRUM-120 |
| `adminProducts.test.js` | Admin add/edit product API | SCRUM-63, 64 |
| `products.test.js` | Shop products API and hidden wholesale pricing | SCRUM-89, 92 |
| `wholesaleInquiries.test.js` | Wholesale inquiry form and admin follow-up | SCRUM-90 to 92 |

> [!CAUTION]
> The tests use the database in `backend/.env` and create/delete their own `example.com` users. **Never run them against the production database.**

**To do in CSC 191:**

- [ ] Frontend component and page tests
- [ ] End-to-end tests for the main flows (browse → cart → checkout; admin product management)
- [ ] Square sandbox payment tests
- [ ] Run tests automatically on every PR with GitHub Actions
- [ ] Test plan and coverage report
- [ ] User acceptance testing with the M.CHA owner

---

## 🚀 Deployment

> [!NOTE]
> Hosting is already set up (Jira: SCRUM-121, SCRUM-137). Hardening and monitoring are completed in CSC 191.

| Item | Current state |
| :-- | :-- |
| **Environments** | Staging and production |
| **Deploys** | Automatic from `main` |
| **Hosting** | _add provider, e.g. Render_ |
| **Staging URL** | _add link_ |
| **Production URL** | _add link_ |
| **Database** | Hosted MySQL, `DATABASE_SSL=true` |
| **Secrets** | Environment variables on the host, never committed |

**To do in CSC 191:**

- [ ] Document every production environment variable
- [ ] Square sandbox keys on staging, live keys on production only
- [ ] Backup and rollback plan
- [ ] Uptime and error monitoring
- [ ] Custom domain and HTTPS check

**To do in CSC 191:**

- [ ] Create staging and production services
- [ ] Provision hosted MySQL and run `npm run db:setup`
- [ ] Document every production environment variable
- [ ] Automatic deploys from GitHub
- [ ] Backup and rollback plan
- [ ] Custom domain and HTTPS check

---

## 📅 Timeline (CSC 191)

This is the plan for what we expect to finish in CSC 191, built from the user stories and estimates in our [Jira backlog](https://codeblooded.atlassian.net/jira/software/projects/SCRUM/boards/1).

```mermaid
gantt
    title CSC 191 plan
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d
    section Sprint 1
    Square card payments (SCRUM-87)               :s1, 2027-01-25, 14d
    section Sprint 2
    Order payment flow, stock restore, receipts    :s2, after s1, 14d
    section Sprint 3
    Rewards wallet and gift cards                  :s3, after s2, 14d
    section Sprint 4
    Staff schedules and clock in/out               :s4, after s3, 14d
    section Sprint 5
    Image upload, CI tests, end-to-end tests       :s5, after s4, 14d
    section Sprint 6
    Hardening, monitoring, UAT, polish             :s6, after s5, 14d
    section Final
    Demo and handoff                               :milestone, after s6, 1d
```

| # | Milestone | Key work (Jira) | Target |
|---|---|---|---|
| **M0** | ✅ **CSC 190 baseline** | Accounts and roles, shop, cart and checkout, order status, wholesale, admin products, event booking, hosting | Done |
| **M1** | Payments | Square card payments (SCRUM-87), orders move `pending` to `paid`, Square sandbox tests | Sprint 1 |
| **M2** | Order lifecycle | Restore stock for cancelled or unpaid orders, refunds, order emails | Sprint 2 |
| **M3** | Loyalty | Rewards wallet (SCRUM-14), gift card purchase and redemption (SCRUM-15) | Sprint 3 |
| **M4** | Staff tools | Employee schedules (SCRUM-27), My Schedule, clock in/out | Sprint 4 |
| **M5** | Quality | Product image upload, automated tests in GitHub Actions, end-to-end tests | Sprint 5 |
| **M6** | Production-ready | Backups, monitoring, custom domain, security, accessibility, and performance pass, owner UAT | Sprint 6 |
| **M7** | 🎓 **Final demo and handoff** | Demo, final docs, handoff to M.CHA | End of semester |
---

## 👥 Team

**Team Code Blooded**, CSC 190/191, Sacramento State.

| GitHub | Role |
| :-- | :-- |
| [@Rah05](https://github.com/Rah05) | Backend Developer |
| [@NoahRamones](https://github.com/NoahRamones) | Team Leader / Backend Developer |
| [@4bdullahMahmood](https://github.com/4bdullahMahmood) | Backend Developer |
| [@leafmoon723](https://github.com/leafmoon723) | Frontend Developer |
| [@klessq](https://github.com/klessq) | Frontend Developer |
| [@farhan4444444](https://github.com/farhan4444444) | Frontend Developer |
| [@FarhanAlmajali](https://github.com/FarhanAlmajali) | Frontend Developer |

<br />

</div>
