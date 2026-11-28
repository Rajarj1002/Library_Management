# Smart Library Management System - REST API Specification
**Base URL**: `http://localhost:5000/api/v1`
**Authentication**: Bearer Token in `Authorization: Bearer <JWT_ACCESS_TOKEN>` header.

---

## 1. Authentication & User Management (`/auth`)

### `POST /auth/login`
Authenticates a user and returns a signed JWT access token.
- **Request Body**:
  ```json
  {
    "email": "student1@college.edu",
    "password": "Student@123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "access_token": "eyJhbGciOi...",
      "user": {
        "user_id": 3,
        "email": "student1@college.edu",
        "role": "student",
        "student_profile": {
          "student_id": 1,
          "register_number": "STU2026001",
          "student_name": "Rajaraman K."
        }
      }
    }
  }
  ```

### `POST /auth/register`
Self-service registration for enrolled students.
- **Request Body**:
  ```json
  {
    "student_name": "Jane Doe",
    "register_number": "STU2026105",
    "email": "jane@college.edu",
    "password": "Password@123",
    "department": "Computer Science & Engineering",
    "course": "B.E. CSE",
    "year_of_study": 2,
    "phone": "+91 9876543210"
  }
  ```
- **Response (201 Created)**

### `GET /auth/me` *(Authenticated)*
Returns the current active user profile and permissions.

### `POST /auth/librarians` *(Admin Only)*
Creates a new staff account with circulation permissions.
- **Request Body**: `employee_id`, `full_name`, `email`, `password`, `phone`.

---

## 2. Book Catalogue & Copies (`/books`)

### `GET /books`
Lists catalogued titles with support for query filters and pagination.
- **Query Parameters**:
  - `search`: Matches title, subtitle, author name, or ISBN.
  - `category_id`: Filter by specific category ID.
  - `available_only`: Boolean, return only titles with `available_copies > 0`.
  - `page`: Page index (default: 1).
  - `per_page`: Page size (default: 12).

### `GET /books/{id}`
Returns complete book metadata along with individual physical copies and accession numbers.

### `POST /books` *(Staff Only)*
Adds a new book title and automatically generates physical copy records and accession codes.
- **Request Body**: `title`, `isbn`, `category_id`, `edition`, `publication_year`, `shelf_location`, `copies_count`.

---

## 3. Circulation Desk (`/circulation`)

### `POST /circulation/issue` *(Staff Only)*
Issues a physical copy to a student.
- **Request Body**:
  ```json
  {
    "accession_number": "ACC-PY-001",
    "register_number": "STU2026001",
    "notes": "Semester loan"
  }
  ```

### `POST /circulation/return` *(Staff Only)*
Processes the physical return of a copy, checks due date, and automatically computes overdue fines.
- **Request Body**:
  ```json
  {
    "accession_number": "ACC-PY-001",
    "notes": "Good condition"
  }
  ```

### `POST /circulation/renew/{issue_id}` *(Authenticated)*
Renews an eligible, non-overdue loan by extending the due date by 14 days.

### `GET /circulation/my-loans` *(Student Only)*
Lists active loans and historical borrowing ledger for the authenticated student.

### `GET /circulation/active` *(Staff Only)*
Lists all active institution-wide loans with due dates and overdue statuses.

---

## 4. Reservations & Waitlist Queue (`/reservations`)

### `POST /reservations` *(Student Only)*
Places a waitlist hold on an out-of-stock title.
- **Request Body**: `{"book_id": 1}`

### `GET /reservations/my-reservations` *(Student Only)*
Lists active waitlist queue positions for the authenticated student.

### `DELETE /reservations/{id}` *(Authenticated)*
Cancels an existing reservation and re-indexes queue positions.

---

## 5. Overdue Fines & Fee Settlement (`/fines`)

### `GET /fines` *(Staff Only)*
Lists fine records across all student accounts.

### `GET /fines/my-fines` *(Student Only)*
Returns outstanding fine balances and payment history for the calling student.

### `POST /fines/{id}/pay` *(Authenticated)*
Records a cash or online payment towards an overdue balance and generates a receipt number.

### `POST /fines/{id}/waive` *(Admin Only)*
Administratively waives an overdue fine balance.

---

## 6. Reports & System Analytics (`/reports`)

- `GET /reports/summary`: Circulation KPIs (total volume, active, returned, overdue).
- `GET /reports/popular-books`: Top 10 most borrowed titles.
- `GET /reports/category-distribution`: Inventory breakdown across categories.
- `GET /reports/overdue`: Roster of loans currently past their return date.

---

## 7. System Policies & Governance

- `GET /settings`: Lists global library rules (`borrow_period_days`, `fine_per_day`, etc.).
- `PUT /settings` *(Admin Only)*: Updates operational policy values.
- `GET /audit-logs` *(Admin Only)*: Retrieves activity audit trail.
- `GET /notifications`: Fetches in-app alerts for the current user.

