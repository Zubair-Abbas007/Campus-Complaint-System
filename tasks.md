# Campus Complaint and Maintenance Management System — Tasks

## Task 1 — Project Scaffolding & Git Init
- [x] Initialise git repository
- [x] Create /backend and /frontend directories
- [x] Create requirements.md, design.md, tasks.md
- [ ] Git commit: "chore: initial scaffold and planning docs"

## Task 2 — Backend: Setup & Database Connection
- [ ] `npm init` in /backend
- [ ] Install dependencies: express, mongoose, bcryptjs, jsonwebtoken, dotenv, cors
- [ ] Install dev dependencies: jest, supertest, nodemon
- [ ] Create backend/.env with PORT, MONGO_URI, JWT_SECRET
- [ ] Create config/db.js (Mongoose connect)
- [ ] Create server.js (Express app, middleware, route mounts)
- [ ] Git commit: "feat: backend setup and db connection"

## Task 3 — Backend: Models
- [ ] models/User.js
- [ ] models/Category.js
- [ ] models/Complaint.js
- [ ] models/StatusHistory.js
- [ ] Git commit: "feat: mongoose models"

## Task 4 — Backend: Seed Script
- [ ] seed.js — create admin@campus.com / Admin@123, insert 5 categories (idempotent)
- [ ] Git commit: "feat: seed script"

## Task 5 — Backend: Auth Routes
- [ ] routes/auth.js — POST /register, POST /login
- [ ] middleware/auth.js — verifyToken
- [ ] middleware/role.js — requireRole(...roles)
- [ ] Git commit: "feat: auth routes and middleware"

## Task 6 — Backend: Complaint Routes (Student)
- [ ] routes/complaints.js — GET /, POST /, GET /:id
- [ ] Validation: title and description required
- [ ] Default status = Pending; create StatusHistory entry on submit
- [ ] Git commit: "feat: student complaint routes"

## Task 7 — Backend: Admin Routes
- [ ] routes/admin.js — GET /complaints, GET /complaints/:id, PATCH /complaints/:id, GET /summary, GET /categories
- [ ] Filter by status and category query params
- [ ] PATCH creates new StatusHistory entry when status changes
- [ ] Git commit: "feat: admin routes"

## Task 8 — Backend: Automated Tests
- [ ] __tests__/complaints.test.js
  - [ ] Test 1: valid complaint saved as Pending
  - [ ] Test 2: admin updates status to Resolved
  - [ ] Test 3: empty description rejected
  - [ ] Test 4: student blocked from admin route
- [ ] Git commit: "test: 4 automated tests"

## Task 9 — Frontend: Scaffolding
- [ ] Create Vite + React project in /frontend
- [ ] Install: axios, react-router-dom
- [ ] Set up Axios instance (src/api/axios.js)
- [ ] Set up React Router in App.jsx
- [ ] Create index.css with variables and base styles
- [ ] Git commit: "feat: frontend scaffold"

## Task 10 — Frontend: Auth Pages
- [ ] pages/Login.jsx
- [ ] pages/Register.jsx
- [ ] components/ProtectedRoute.jsx (checks localStorage token + role)
- [ ] Git commit: "feat: auth pages"

## Task 11 — Frontend: Student Pages
- [ ] components/Navbar.jsx
- [ ] pages/StudentDashboard.jsx — list own complaints
- [ ] pages/SubmitComplaint.jsx — form with validation
- [ ] pages/ComplaintDetail.jsx — detail + status history
- [ ] Git commit: "feat: student pages"

## Task 12 — Frontend: Admin Pages
- [ ] pages/AdminDashboard.jsx — table, filters, summary
- [ ] pages/AdminComplaintDetail.jsx — update status, add remarks
- [ ] Git commit: "feat: admin pages"

## Task 13 — README
- [ ] README.md with exact run commands, test command, seed command
- [ ] Git commit: "docs: README"

## Task 14 — Final Integration & Verification
- [ ] Run seed script; verify admin login works
- [ ] Run all 4 tests; verify they pass
- [ ] Manual smoke test: register student, submit complaint, admin resolves it
- [ ] Git commit: "chore: final verification"
