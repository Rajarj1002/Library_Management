# Smart Library Management System (SLMS)
> **Pre-Final Year Academic Project | Advanced Full-Stack Web Application**

A modern, full-stack, enterprise-grade web application automating the end-to-end circulation, cataloguing, and management operations of an academic library.

---

## Key Highlights & Features
- **3 Dedicated User Roles**:
  - **Administrator**: System statistics, policy management, librarian provisioning, and audit logs.
  - **Librarian**: Real-time circulation desk (one-click issue & return by accession code), overdue fine assessment, and catalog management.
  - **Student**: Discovery catalogue, personal loan tracking, due date monitoring, self-service renewals, and fine ledger.
- **Copy-Level Physical Tracking**:
  - Differentiates book titles from individual physical copies using unique **Accession Numbers** (e.g. `ACC-PY-001`) and generated QR codes.
- **Automated Fine Engine**:
  - Automatically calculates overdue days and charges upon return based on configurable library policy (`fine_per_day`).
- **Modern Full-Stack Architecture**:
  - **Backend**: Python Flask 3.x REST API, SQLAlchemy 2.0 ORM, Flask-JWT-Extended, Flask-Cors, PyMySQL.
  - **Frontend**: React 18, Vite, Bootstrap 5, React Router v6, Axios, Lucide React icons, and Recharts.
  - **Database**: MySQL 8 (17 normalized relational tables with foreign keys and indexes).

---

## Project Structure
```text
Libarary_Management/
│
├── database/
│   ├── schema.sql                 # MySQL 8 DDL with all 17 tables, FKs, and indexes
│   └── sample_data.sql            # Seed dataset with admin, librarian, students, and catalog
│
├── backend/
│   ├── app/
│   │   ├── config.py              # Environment configuration loader
│   │   ├── extensions.py          # SQLAlchemy, JWT, CORS, Migrate instances
│   │   ├── models/                # 17 SQLAlchemy entity models
│   │   ├── routes/                # Blueprint routes (/api/v1/auth, /books, /circulation, /fines, /dashboard)
│   │   ├── services/              # Business logic (Issue, Return, Fine calculation, Auth)
│   │   └── utils/                 # RBAC decorators, QR code generator, Audit logger
│   ├── tests/                     # Pytest automated test suite (10 test cases)
│   ├── init_db.py                 # Single-command database creator and seeder
│   ├── requirements.txt           # Python backend dependencies
│   ├── run.py                     # Flask entrypoint (http://localhost:5000)
│   └── .env                       # Backend environment configuration
│
├── frontend/
│   ├── src/
│   │   ├── components/            # Navbar, Sidebar, ProtectedRoute
│   │   ├── context/               # AuthContext (JWT management & session recovery)
│   │   ├── layouts/               # MainLayout (responsive sidebar & topbar)
│   │   ├── pages/
│   │   │   ├── auth/              # Login (with 1-click Demo buttons), Student Registration
│   │   │   ├── admin/             # AdminDashboard, ManageLibrarians
│   │   │   ├── librarian/         # LibrarianDashboard, CirculationDesk, FinesManagement
│   │   │   ├── student/           # StudentDashboard, MyLoans, MyFines
│   │   │   └── books/             # BookList (search, filter, stock badge, add modal)
│   │   ├── services/              # Axios API client with JWT interceptor
│   │   ├── App.jsx                # Route definitions & guards
│   │   └── main.jsx               # React DOM root
│   ├── package.json
│   └── vite.config.js             # Vite config with backend proxy
│
└── README.md
```

---

## Default Login Credentials (Demo Accounts)

The login screen includes **1-Click Quick Fill Buttons** for seamless live demonstration:

| Role | Email Address | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@library.com` | `Admin@123` | Full system control, librarian provisioning, audit overview |
| **Librarian** | `librarian@library.com` | `Librarian@123` | Daily circulation desk, issue/return, fines collection |
| **Student** | `student1@college.edu` | `Student@123` | Self-service loans, catalog discovery, loan renewal |

---

## Quick Start Guide

### ⚡ 1-Click Launch Scripts (Recommended)

Automated runner scripts are provided for both operating systems to set up virtual environments, install dependencies, seed the database, launch both backend and frontend servers, and open the web application:

* **Windows (Double-Click or PowerShell)**:
  * Double-click `run_project.bat` *(or run `.\run_project.ps1` in PowerShell)*.
  * To stop all running servers: run `stop_project.bat`.

* **Linux / Ubuntu (Terminal)**:
  * Make executable and launch:
    ```bash
    chmod +x run_project.sh stop_project.sh
    ./run_project.sh
    ```
  * Press `Ctrl+C` at any time to gracefully stop all services.

---

### Manual Step-by-Step Setup

### 1. Database Setup (MySQL 8 or SQLite Fallback)
Open MySQL Shell or Workbench and create the database:
```sql
CREATE DATABASE smart_library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Import the schema and initial seed data:
```bash
mysql -u root -p smart_library_db < database/schema.sql
mysql -u root -p smart_library_db < database/sample_data.sql
```
*(Alternatively, navigate to `backend` and run `python init_db.py`)*.

### 2. Backend Setup (Flask API)
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Activate the virtual environment:
   - **Windows**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **Ubuntu/Linux**:
     ```bash
     source venv/bin/activate
     ```
3. Update `backend/.env` with your MySQL root password:
   ```env
   DB_PASSWORD=your_actual_mysql_password
   ```
4. Start the Flask server:
   ```bash
   python run.py
   ```
   *The backend will start at `http://localhost:5000`*.

### 3. Frontend Setup (React 18 + Vite)
1. Open a new terminal and navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
   *The React application will open at `http://localhost:5173`*.

---

## Running Automated Verification Tests

The test suite runs against an isolated in-memory test database and verifies authentication, authorization guards, catalog search, atomic issue/return workflows, and fine calculations:

```bash
cd backend
pytest tests -v
```

All 10 test cases pass with 100% success rate:
- `test_health_endpoint`
- `test_login_success`
- `test_login_invalid_password`
- `test_student_self_registration`
- `test_role_access_control` (prevents students from accessing staff endpoints)
- `test_list_books`
- `test_get_book_details`
- `test_create_book_by_librarian`
- `test_issue_and_return_cycle` (prevents duplicate issue of same copy)
- `test_overdue_fine_calculation` (accurately computes days * daily rate)

