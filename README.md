<div align="center">

<img width="320" alt="M.CHA logo" src="https://github.com/user-attachments/assets/75605516-009b-422f-8a4b-5c2631bf8097" />

# 🍵 M.CHA Website


*CSC 190/191 · Team Code Blooded · California State University, Sacramento*

<br />

[![Node](https://img.shields.io/badge/Node.js-22_LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8+-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Square](https://img.shields.io/badge/Payments-Square_(CSC_191)-3E4348?style=for-the-badge&logo=square&logoColor=white)](https://squareup.com/)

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
- See where the pop-up stand will be on the schedule page.
- Request a private event booking and check its status with a reference number.

### 🏪 For wholesale buyers

- Send a wholesale inquiry from the site.
- Once an admin approves the account, see wholesale pricing.

### 🧑‍💼 For staff and admins

- Manage products, prices, stock, and availability.
- Manage orders from "pending" through "fulfilled".
- See what needs attention on the admin dashboard.
- Manage the pop-up calendar (weekly repeats, cancellations).
- Review event booking requests and wholesale inquiries.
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
| **Shop** | Product browsing with hidden wholesale pricing | ✅ |
| **Shop** | Cart and checkout API (server-side pricing, stock locking) | ✅ |
| **Shop** | Square card payments | 🗓 |
| **Orders** | Order history, order status tracking, status history | ✅ |
| **Orders** | Admin orders page with search, filters, and status tabs | ✅ |
| **Wholesale** | Inquiry form, saved and emailed to the owner, follow-up status | ✅ |
| **Wholesale** | Admin wholesale inquiries page (search, status, internal notes) | ✅ |
| **Wholesale** | Wholesale account approval screen (still sample data) | 🚧 |
| **Admin** | Add, edit, delete/hide products, price and stock updates | ✅ |
| **Admin** | Dashboard: open orders, sales, inquiries, event requests, pop-ups, low stock | ✅ |
| **Staff** | Employee schedules, My Schedule, clock in/out | ✅ |
| **Customers** | Profile page | ✅ |
| **Customers** | Rewards wallet (still sample data) | 🚧 |
| **Pop-ups** | Public pop-up schedule loaded from the database | ✅ |
| **Pop-ups** | Admin pop-up calendar: add, edit, weekly repeats, cancel/restore | ✅ |
| **Events** | Event booking form with reference number and status check | ✅ |
| **Events** | Admin event requests: approve/decline, notes, search and filters | ✅ |
| **Ops** | Staging and production hosting | 🗓 |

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
| **Tooling** | Jira (SCRUM board), GitHub Pull Requests, oxlint, Node built-in test runner |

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

Generated from the tables described in `backend/db/schema.sql`. If you add tables or columns, update this diagram too.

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
    USERS ||--o{ SHIFTS : "works"
    USERS ||--o{ TIME_ENTRIES : "clocks"
    SHIFTS |o--o{ TIME_ENTRIES : "for"
    POPUPS |o--o{ SHIFTS : "staffed by"
    USERS |o--o{ POPUPS : "created"
    USERS |o--o{ EVENT_BOOKINGS : "requests (if signed in)"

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
        string admin_note
    }
    SHIFTS {
        int id PK
        int user_id FK
        date shift_date
        time start_time
        time end_time
        string type "Stand, Pop-up, Prep, Event"
        int popup_id FK "optional"
        boolean published
    }
    TIME_ENTRIES {
        int id PK
        int user_id FK
        int shift_id FK "optional"
        datetime clock_in
        datetime clock_out
    }
    POPUPS {
        int id PK
        string name
        string area
        string address
        date event_date
        time start_time
        time end_time
        int staff_needed
        string status "scheduled, cancelled"
        string series_id "links weekly repeats"
    }
    EVENT_BOOKINGS {
        int id PK
        string reference "8 characters, shown to customer"
        int user_id FK "optional"
        string contact_name
        string email
        date event_date
        int guests
        string event_type
        string status "pending, approved, declined"
        string admin_note
    }
```

</details>

---

## 🛠 Developer Instructions

The full step-by-step guide lives here. Each route file in `backend/routes/` has a comment listing its endpoints.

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
│   ├── tests/             # Backend tests (node --test)
│   ├── db/
│   │   ├── pool.js        # MySQL connection pool (reads DATABASE_URL)
│   │   ├── schema.sql     # Database tables
│   │   └── seed.sql       # Sample products and pop-ups
│   └── .env.example       # Template for backend/.env
├── frontend/
│   ├── vite.config.js     # Dev server :5173, proxies /api to :3000
│   └── src/
│       ├── App.jsx        # Page routes
│       ├── pages/         # One component per page
│       ├── components/    # Shared components
│       └── api/           # Functions that call the backend
└── .github/               # Pull request template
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
| `JWT_EXPIRES_IN` | *Optional.* How long a login lasts, e.g. `2h` or `7d`. |
| `FORCE_HTTPS` | *Optional.* Leave `false` locally. Hosting turns HTTPS redirects on. |
| `WHOLESALE_INBOX` | *Optional.* Where wholesale inquiries are emailed. Locally, any address works and the email prints in the terminal. |

> [!WARNING]
> Never commit `.env`. If you add a variable, add it to `.env.example` with a placeholder.

```bash
npm run db:setup   # create the database and tables (safe to re-run)
npm run db:seed    # optional: 7 sample products and weekly pop-ups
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
| `backend/` | `npm run db:seed` | Same as `db:setup`, plus sample products and pop-ups |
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
| Request an event booking, check its status | ✅ | ✅ | ✅ | ✅ | ✅ |
| Own account, order history | | ✅ | ✅ | ✅ | ✅ |
| See wholesale prices | | | ✅ | ✅ | ✅ |
| View own staff schedule | | | | ✅ | ✅ |
| View admin dashboard, pop-up calendar, event requests | | | | ✅ | ✅ |
| Approve/decline event requests | | | | ✅ | ✅ |
| Add, change, cancel pop-ups | | | | | ✅ |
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
| `adminOrders.test.js` | Admin orders list, search and filters | SCRUM-105 |
| `orderStatus.test.js` | Order status tracking and status changes | SCRUM-103 |
| `checkout.test.js` | Cart quote and checkout (prices, stock) | SCRUM-85, 86 |
| `dbSetup.test.js` | `db:setup` creates and upgrades tables | |
| `popups.test.js` | Public pop-up schedule and admin pop-up calendar | SCRUM-23, 125 to 130 |
| `eventBookings.test.js` | Event booking form, status check, admin review | SCRUM-70, 71, 73 |
| `adminDashboard.test.js` | Admin dashboard summary | |

> [!CAUTION]
> The tests use the database in `backend/.env` and create/delete their own `example.com` users. **Never run them against the production database.**

**To do in CSC 191:**

- [ ] Tests for staff schedules and clock in/out (no test file yet)
- [ ] Frontend component and page tests
- [ ] End-to-end tests for the main flows (browse → cart → checkout; admin product management)
- [ ] Square sandbox payment tests
- [ ] Run tests automatically on every PR with GitHub Actions
- [ ] Test plan and coverage report
- [ ] User acceptance testing with the M.CHA owner

---

## 🚀 Deployment

> [!NOTE]
> 🚧 **Placeholder:** to be completed in CSC 191 (Jira: SCRUM-121, hosting and deployment).

| Item | Plan |
| :-- | :-- |
| **Hosting** | Render *(suggested)* |
| **Environments** | Staging (deploys from `develop`) and Production (deploys from `main`) |
| **Database** | Hosted MySQL, `DATABASE_SSL=true` |
| **Secrets** | Environment variables on the host, never committed |
| **Payments** | Square sandbox on staging, live keys on production only |
| **Domain and HTTPS** | TBD |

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

> [!NOTE]
> Sprint dates are estimates and will be updated once the CSC 191 calendar is set.

```mermaid
gantt
    title CSC 191 plan (estimated dates)
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d
    section Sprint 1
    Square payments and order confirmation         :s1, 2027-01-25, 14d
    section Sprint 2
    Wholesale account approval, rewards wallet     :s2, after s1, 14d
    section Sprint 3
    Product image upload                           :s3, after s2, 14d
    section Sprint 4
    Payroll link, schedule tests                   :s4, after s3, 14d
    section Sprint 5
    Staging and production deployment              :s5, after s4, 14d
    section Sprint 6
    Testing, bug fixes, polish                     :s6, after s5, 14d
    section Final
    Demo and handoff                               :milestone, after s6, 1d
```

| # | Milestone | Key work (Jira) | Target |
| :-: | :-- | :-- | :-- |
| **M0** | ✅ CSC 190 baseline | Auth and roles, admin products, shop, cart/checkout API, orders and status, wholesale inquiries, staff schedules and clock in/out, admin dashboard, pop-up calendar, event booking and requests, profile | Done |
| **M1** | Payments | Square card payments (SCRUM-87), mark orders paid, restore stock on cancelled or unpaid orders | Sprint 1 |
| **M2** | Wholesale and rewards | Wholesale account approval with real data, rewards wallet with real data | Sprint 2 |
| **M3** | Media | Product image upload | Sprint 3 |
| **M4** | Staff tools | Payroll link, schedule and clock in/out tests | Sprint 4 |
| **M5** | Go live | Hosting, staging and production (SCRUM-121), domain, HTTPS | Sprint 5 |
| **M6** | Quality | Automated tests in CI, bug bash, accessibility and performance pass, owner UAT | Sprint 6 |
| **M7** | 🎓 Final demo and handoff | Demo, final docs, handoff to M.CHA | End of semester |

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
