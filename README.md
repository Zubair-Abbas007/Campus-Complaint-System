# Campus Complaint and Maintenance Management System

A full-stack web application for managing campus maintenance complaints. Students submit complaints; admins manage them through a Pending → In Progress → Resolved lifecycle.

---

## Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Backend  | Node.js, Express, Mongoose, JWT, bcryptjs        |
| Database | MongoDB Community (local) — `mongodb://127.0.0.1:27017/campus_complaints` |
| Frontend | React 18 (Vite), plain CSS, Axios, React Router v6 |

---

## Folder Structure

```
Campus Complaint System/
├── backend/
│   ├── config/db.js
│   ├── middleware/auth.js, role.js
│   ├── models/User.js, Category.js, Complaint.js, StatusHistory.js
│   ├── routes/auth.js, complaints.js, admin.js
│   ├── __tests__/complaints.test.js
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/Navbar.jsx, ProtectedRoute.jsx
│   │   ├── pages/Login, Register, StudentDashboard, SubmitComplaint,
│   │   │         ComplaintDetail, AdminDashboard, AdminComplaintDetail
│   │   ├── App.jsx
│   │   └── index.css
│   └── vite.config.js
├── requirements.md
├── design.md
├── tasks.md
└── README.md
```

---

## Prerequisites

- Node.js v18+
- MongoDB Community Server running locally on port 27017

Verify MongoDB is running:
```bash
# Windows — check service
Get-Service -Name MongoDB
```

---

## Setup & Run

### 1. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Seed the database

Creates the admin account and 5 complaint categories. Safe to run multiple times (idempotent).

```bash
cd backend
npm run seed
```

**Admin credentials:**
- Email: `admin@campus.com`
- Password: `Admin@123`

### 3. Start the backend

```bash
cd backend
npm run dev
```

The API server starts on **http://localhost:5000**

### 4. Start the frontend

```bash
cd frontend
npm run dev
```

The React app starts on **http://localhost:3000**

Open **http://localhost:3000** in your browser.

---

## Run the Automated Tests

```bash
cd backend
npm test
```

**4 tests run:**

| # | Test | Expected |
|---|------|----------|
| 1 | Valid complaint saved | Status = Pending, StatusHistory entry created |
| 2 | Admin updates status | Status = Resolved, StatusHistory entry created |
| 3 | NEGATIVE: empty description | HTTP 400 with descriptive error message |
| 4 | Student blocked from admin route | HTTP 403 |

Tests use a separate database (`campus_complaints_test`) and clean up after themselves.

---

## Roles & Access

| Action                        | Student | Admin |
|-------------------------------|---------|-------|
| Register / Login              | ✓       | Login only (no self-register) |
| Submit complaint              | ✓       | ✗ |
| View own complaints           | ✓       | ✗ |
| View all complaints + filters | ✗       | ✓ |
| Update status / add remarks   | ✗       | ✓ |
| View summary dashboard        | ✗       | ✓ |

---

## MongoDB Collections

| Collection    | Description                                  |
|---------------|----------------------------------------------|
| Users         | Student and admin accounts (hashed passwords)|
| Categories    | Classroom, Laboratory, Furniture, Electricity, Internet |
| Complaints    | Each submission with priority, status, remarks |
| StatusHistory | Audit log of every status change              |

---

## API Reference

### Auth — `/api/auth`
| Method | Path          | Auth | Description |
|--------|---------------|------|-------------|
| POST   | /register     | None | Register student |
| POST   | /login        | None | Login (returns JWT) |
| GET    | /categories   | None | List categories (used by submit form) |

### Student — `/api/complaints`
| Method | Path   | Auth    | Description |
|--------|--------|---------|-------------|
| GET    | /      | student | List own complaints |
| POST   | /      | student | Submit new complaint |
| GET    | /:id   | student | Complaint detail + history |

### Admin — `/api/admin`
| Method | Path                | Auth  | Description |
|--------|---------------------|-------|-------------|
| GET    | /complaints         | admin | All complaints (filterable by `?status=&category=`) |
| GET    | /complaints/:id     | admin | Single complaint + history |
| PATCH  | /complaints/:id     | admin | Update status and/or remarks |
| GET    | /summary            | admin | Counts by status and category |
| GET    | /categories         | admin | List categories |

---

## Environment Variables

`backend/.env` (created automatically — do not commit to public repos):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campus_complaints
JWT_SECRET=campus_secret_key_2024_do_not_share
```
