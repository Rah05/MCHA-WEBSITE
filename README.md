<div align="center">

<img src="/images/mcha-logo.png" alt="M.CHA logo" />

M.CHA Website

CSC 190/191 · Team Code Blooded · California State University, Sacramento

Node React Express MySQL Payments

Jira board · [Timeline](#-timeline-csc-191) · [Developer guide](#-developer-instructions) · [Testing](#-testing) · [Deployment](#-deployment)

</div>

📖 Table of contents
[Synopsis](#-synopsis)
[Screenshots and prototypes](#-screenshots-and-prototypes)
[Features](#-features)
[Tech stack](#-tech-stack)
[Architecture and ERD](#-architecture-and-erd)
[Developer instructions](#-developer-instructions)
[Testing](#-testing)
[Deployment](#-deployment)
[Timeline (CSC 191)](#-timeline-csc-191)
[Team](#-team)
🍵 Synopsis
M.CHA is a matcha and tea business that sells cafe products, runs pop-up events, and supplies wholesale to businesses. Today those jobs are handled by hand across DMs, spreadsheets, and in-person sales. This project is a website that combines all of these attributes in one place.

For customers

Browse the shop, add items to a cart, and check out as a guest or a signed-in user.
Track order status and view order history.
Discover and book pop-up events.

For wholesale buyers

Send a wholesale inquiry from the site.
Once an admin approves the account, see wholesale pricing.

For staff and admins

Manage products, prices, stock, and availability.
Manage orders from "pending" through "fulfilled".
Follow up on wholesale inquiries.
Manage staff schedules, clock in/out, and user roles.
Built by Team Code Blooded for CSC 190 (design and core build) and CSC 191 (completion, testing, and deployment).

🖼 Screenshots and prototypes

Screen	Image
Home / landing	![Home](<img width="1886" height="1800" alt="image" src="https://github.com/user-attachments/assets/05f96d12-251c-4734-8948-c6a68e26e468" />
)
Shop and product page	![Shop](<img width="1873" height="1820" alt="image" src="https://github.com/user-attachments/assets/100fa32d-9daf-474d-a6a4-670f89b53ec6" / <img width="1843" height="1830" alt="image" src="https://github.com/user-attachments/assets/3b9e1b91-29a2-4bed-87df-0a99f2d9cb55" />
>
)
Cart and checkout	![Checkout]<img width="1900" height="1016" alt="image" src="https://github.com/user-attachments/assets/bdec6a93-f143-4ac0-8670-fe416b79a651" /> <img width="1817" height="1708" alt="image" src="https://github.com/user-attachments/assets/c052bb39-06b3-48f8-8b75-490586d2a4d6" /> <img width="1786" height="1645" alt="image" src="https://github.com/user-attachments/assets/07795cef-915c-449e-81b6-2e669ee4f836" />
Order history and status	![Orders](<img width="2346" height="1120" alt="image" src="https://github.com/user-attachments/assets/1a27aa83-7c47-4e78-9ed8-56ae64139912" /> <img width="2646" height="686" alt="image" src="https://github.com/user-attachments/assets/6ca180fc-bf90-4b0c-9217-45648627e270" />

)
Wholesale inquiry form	![Wholesale](<img width="1878" height="1722" alt="image" src="https://github.com/user-attachments/assets/6861b30e-7f8d-4711-8ded-761b2dec38c7" />
)
Admin: products	![Admin products](docs/images/admin-products.png)
Admin: orders	![Admin orders](docs/images/admin-orders.png)
Admin: employee schedules (Figma prototype)	![Schedules](docs/images/admin-schedules.png)
Design source: Figma mockups [(add the Figma link here)](https://www.figma.com/design/Kt8FN8Gi3izu1mlrxmAdxI/Untitled?node-id=16-2&t=0Qa7pSA7QOsUS6iV-0).

✨ Features
Status key: ✅ built in CSC 190 · 🚧 in progress · 🗓 planned for CSC 191

Area	Feature	Status
Accounts	Register, sign in (bcrypt + JWT), forgot/reset password	✅
Accounts	Role-based access: guest, customer, wholesale, staff, admin	✅
Security	HTTPS redirect and security headers	✅
Shop	Product browsing with hidden wholesale pricing	✅
Shop	Cart and checkout API (server-side pricing, stock locking)	✅
Shop	Square card payments	🗓
Orders	Order history, order status tracking, status history	✅
Orders	Admin orders page with search, filters, and status tabs	✅
Wholesale	Inquiry form, saved and emailed to the owner, follow-up status	✅
Wholesale	Admin wholesale page and account approval screen	🚧
Admin	Add, edit, delete/hide products, price and stock updates	✅
Staff	Employee schedules, My Schedule, clock in/out	🚧
Customers	Profile page, rewards wallet	🚧
Events	Pop-up event booking	🗓
Ops	Staging and production hosting	🗓
🧰 Tech stack
Part	Tech
Frontend	React 19 + Vite (frontend/)
Backend	Node.js + Express 5 (backend/)
Database	MySQL 8+ via mysql2
Auth	bcrypt for passwords, jsonwebtoken for login tokens
Payments	Square (not Stripe)
Hosting	Render (suggested)
Tooling	Jira (SCRUM board), GitHub Pull Requests, GitHub Actions, oxlint, Node built-in test runner
🗺 Architecture and ERD
flowchart LR
    Browser["React + Vite<br/>:5173"] -- "/api (proxied)" --> API["Express API<br/>:3000"]
    API --> DB[("MySQL")]
    API -. "payments (CSC 191)" .-> Square["Square"]
    API -. "wholesale inquiries" .-> Email["Email to owner"]
Entity relationship diagram
Generated from the tables described in backend/db/schema.sql. If you add columns, update this diagram too. You can also export an image of it into docs/images/erd.png.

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
🛠 Developer instructions
The full step-by-step guide lives here. The detailed API reference is in [docs/API.md](docs/API.md).

Prerequisites
Node.js 22 LTS (or 20.19+). Vite 8 will not run on Node 18. Check with node --version.
MySQL 8+ running locally, or a hosted MySQL URL.
Git
Project structure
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
1. Clone and switch to develop
git clone https://github.com/Rah05/MCHA-WEBSITE.git
cd MCHA-WEBSITE
git checkout develop
3. Backend
cd backend
npm install
cp .env.example .env
Fill in backend/.env:

Variable	What it is
PORT	Leave as 3000 (the frontend proxy expects it).
DATABASE_URL	e.g. mysql://root:yourpassword@localhost:3306/mcha
DATABASE_SSL	false for local, true for most hosted databases
JWT_SECRET	Any long random string: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
WHOLESALE_INBOX	Optional. Where wholesale inquiries are emailed. Locally, any address works and the email prints in the terminal.
Never commit .env. If you add a variable, add it to .env.example with a placeholder.

npm run db:setup   # create the database and tables (safe to re-run)
npm run db:seed    # optional: 7 sample products
npm run dev        # API with auto-restart (or: npm start)
Check it: open http://localhost:3000/api/health. You should see "status": "ok" and "database": "connected".

3. Frontend
In a second terminal:

cd frontend
npm install
npm run dev
Open http://localhost:5173/. Requests to /api/... are forwarded to the backend, so keep both running.

Useful scripts
Where	Command	What it does
backend/	npm run dev	Start the API with auto-restart
backend/	npm start	Start the API
backend/	npm run db:setup	Create the database and apply db/schema.sql
backend/	npm run db:seed	Same as db:setup, plus sample products
backend/	npm test	Run backend tests (needs the database set up)
frontend/	npm run dev	Start the dev server
frontend/	npm run build	Production build into frontend/dist/
frontend/	npm run lint	Lint with oxlint
Git workflow
Start from the latest develop:
git checkout develop && git pull
git checkout -b feature/scrum-<number>-short-description
Commit with the Jira key so commits show up on the ticket: git commit -m "SCRUM-81 add customer sign-in form"
Push and open a pull request into develop (not main). Fill in the PR template.
Get at least one teammate to review before merging.
develop is merged into main when the team is ready to release.
Before opening a PR, merge the latest develop into your branch and fix conflicts. App.jsx and server.js are shared by most features, so conflicts there are common:

git checkout develop && git pull
git checkout your-branch
git merge develop
Adding a feature
API endpoint: add backend/routes/<feature>.js (plus a controller if it has logic), then register it in server.js.
Page: add frontend/src/pages/<Page>.jsx and its route in App.jsx.
Calling the API: add a helper in frontend/src/api/<feature>.js.
Database table: add it to backend/db/schema.sql with CREATE TABLE IF NOT EXISTS.
Roles and permissions
Five kinds of visitor: guest, customer, wholesale (approved business), staff, admin.

Guest	Customer	Wholesale	Staff	Admin
Browse products, menu, events	✅	✅	✅	✅	✅
Send a wholesale inquiry	✅	✅	✅	✅	✅
Register / sign in	✅	–	–	–	–
Own account, order history, book events		✅	✅	✅	✅
See wholesale prices			✅	✅	✅
View own staff schedule				✅	✅
Manage events, view event requests				✅	✅
Follow up on wholesale inquiries				✅	✅
Manage products, prices, wholesale					✅
Create/edit schedules, manage users and roles					✅
Protect backend routes with the middleware in backend/middleware/auth.js (requireAuth, requireRole, optionalAuth, identifyUser, requireSelfOrRole). Always put requireAuth before requireRole. Hiding a button in the frontend is not security: every admin/staff route must use requireRole.

Troubleshooting
Problem	Fix
ECONNREFUSED ...:3306	MySQL isn't running. Windows: start MySQL80 in Services. Mac: brew services start mysql (or start it from System Settings if installed with the macOS installer).
ER_ACCESS_DENIED_ERROR	Wrong user/password in DATABASE_URL. URL-encode special characters (@ becomes %40).
Cannot find module 'xyz'	A teammate added a package. Run npm install in backend/ and frontend/.
ENOENT ... package.json	Wrong folder. Run npm commands from backend/ or frontend/.
mysql: command not found	Use the full path to the mysql binary or add it to your PATH.
Frontend shows "API status: unreachable"	Backend isn't running. Start it in its own terminal.
EADDRINUSE ... :3000	Another process is using port 3000. Close the old backend terminal.
After every pull: run npm install in backend/ and frontend/, restart both servers, and run npm run db:setup if schema.sql changed.

Windows: use Git Bash, and clone outside OneDrive.

🧪 Testing
🚧 Placeholder: to be completed in CSC 191.

What exists today: backend tests using Node's built-in test runner.

cd backend
npm run db:setup   # first time, and after pulling database changes
npm test           # a passing run ends with "# fail 0"
node --test tests/login.test.js   # a single file
Test file	Covers	Tickets
login.test.js	Sign-in: valid, invalid, unknown email, missing fields	SCRUM-98
auth.test.js	Role restrictions, tampered/expired tokens	SCRUM-55
passwordReset.test.js	Forgot/reset password rules	SCRUM-100, 101
password.test.js	bcrypt hashing	SCRUM-54
https.test.js	HTTPS redirect and security headers	SCRUM-53, 56
orders.test.js	Order history API	SCRUM-82, 83
schema.test.js	Database rules for products and orders	SCRUM-120
adminProducts.test.js	Admin add/edit product API	SCRUM-63, 64
products.test.js	Shop products API and hidden wholesale pricing	SCRUM-89, 92
wholesaleInquiries.test.js	Wholesale inquiry form and admin follow-up	SCRUM-90 to 92
The tests use the database in backend/.env and create/delete their own example.com users. Never run them against the production database.

To do in CSC 191:

[ ] Frontend component and page tests
[ ] End-to-end tests for the main flows (browse → cart → checkout; admin product management)
[ ] Square sandbox payment tests
[ ] Run tests automatically on every PR with GitHub Actions
[ ] Test plan and coverage report
[ ] User acceptance testing with the M.CHA owner
🚀 Deployment
🚧 Placeholder: to be completed in CSC 191 (Jira: SCRUM-121, hosting and deployment).

Item	Plan
Hosting	Render (suggested)
Environments	Staging (deploys from develop) and Production (deploys from main)
Database	Hosted MySQL, DATABASE_SSL=true
Secrets	Environment variables on the host, never committed
Payments	Square sandbox on staging, live keys on production only
Domain and HTTPS	TBD
To do in CSC 191:

[ ] Create staging and production services
[ ] Provision hosted MySQL and run npm run db:setup
[ ] Document every production environment variable
[ ] Automatic deploys from GitHub
[ ] Backup and rollback plan
[ ] Custom domain and HTTPS check
📅 Timeline (CSC 191)
This is the plan for what we expect to finish in CSC 191, built from the user stories and estimates in our Jira backlog.

TODO: replace the sprint dates below with your real CSC 191 calendar, and make sure each milestone's tickets and story-point totals match Jira.

gantt
    title CSC 191 plan (adjust dates to the real semester)
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d
    section Sprint 1
    Finish staff tools (schedules, clock in/out)  :s1, 2027-01-25, 14d
    section Sprint 2
    Square payments and order confirmation         :s2, after s1, 14d
    section Sprint 3
    Wholesale admin, profile, rewards wallet       :s3, after s2, 14d
    section Sprint 4
    Event booking and image upload                 :s4, after s3, 14d
    section Sprint 5
    Staging and production deployment              :s5, after s4, 14d
    section Sprint 6
    Testing, bug fixes, polish                     :s6, after s5, 14d
    section Final
    Demo and handoff                               :milestone, after s6, 1d
#	Milestone	Key work (Jira)	Target
M0	✅ CSC 190 baseline	Auth and roles, admin products, shop, cart/checkout API, orders and status, wholesale inquiries	Done
M1	Staff tools	Admin employee schedules, My Schedule (staff), clock in/out, payroll link	Sprint 1
M2	Payments	Square card payments (SCRUM-87), mark orders paid, restore stock on cancelled or unpaid orders	Sprint 2
M3	Wholesale and accounts	Admin wholesale page and approval, profile page, rewards wallet	Sprint 3
M4	Events and media	Pop-up event booking (SCRUM-70), product image upload	Sprint 4
M5	Go live	Hosting, staging and production (SCRUM-121), domain, HTTPS	Sprint 5
M6	Quality	Automated tests in CI, bug bash, accessibility and performance pass, owner UAT	Sprint 6
M7	🎓 Final demo and handoff	Demo, final docs, handoff to M.CHA	End of semester
👥 Team
Team Code Blooded, CSC 190/191, Sacramento State.

GitHub	Role
@Rah05	Backend Dev
@NoahRamones	Team Lead/Backend
@4bdullahMahmood	Backend Dev
@leafmoon723	Frontend Dev
@klessq	Frontend Dev
@farhan4444444	Frontend Dev
@FarhanAlmajali	Frontend Dev
<div align="center">

</div>
