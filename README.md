# Campus Complaint System

A full-stack web application for managing campus complaints and maintenance requests. Students submit complaints, track their status, and admins review, filter, and resolve them — all with a full status-change history.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Vite |
| Backend | Node.js, Express 5 |
| Database | MongoDB (Mongoose) |
| Auth | JWT (7-day expiry), bcryptjs |
| HTTP Client | Axios |

---

## Features

### Students
- Register and log in
- Submit complaints with a title, description, category, location, and priority (Low / Medium / High)
- View all their complaints and track status changes in a history timeline
- See admin remarks on each complaint

### Admins
- View all complaints across the system
- Filter by status (Pending / In Progress / Resolved) and by category
- See a summary dashboard with counts broken down by status and category
- Update complaint status and add remarks
- Full status-change history with timestamps on every complaint

---

## Project Structure

```
Campus Complaint System/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js            # JWT verification
│   │   └── role.js            # Role-based access (student / admin)
│   ├── models/
│   │   ├── User.js
│   │   ├── Complaint.js
│   │   ├── Category.js
│   │   └── StatusHistory.js
│   ├── routes/
│   │   ├── auth.js            # Register, login, categories
│   │   ├── complaints.js      # Student complaint CRUD
│   │   └── admin.js           # Admin management routes
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js       # Axios instance with auth header
│   │   ├── components/
│   │   │   ├── AuthInput.jsx
│   │   │   ├── Badges.jsx
│   │   │   ├── CategoryIcon.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── SubmitComplaint.jsx
│   │   │   ├── ComplaintDetail.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── AdminComplaintDetail.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── index.html
└── .gitignore
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)

---

### 1. Clone the repository

```bash
git clone https://github.com/Zubair-Abbas007/Campus-Complaint-System.git
cd Campus-Complaint-System
```

---

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/campus-complaints
JWT_SECRET=your_jwt_secret_here
```

Start the backend:

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

The API runs at `http://localhost:5000`.

---

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## API Reference

### Auth — `/api/auth`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Register a new student |
| POST | `/login` | Public | Log in and receive a JWT |
| GET | `/categories` | Public | List all complaint categories |

---

### Student Complaints — `/api/complaints`

> Requires JWT. Role: `student`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List the authenticated student's complaints |
| POST | `/` | Submit a new complaint |
| GET | `/:id` | Get complaint detail + status history |

**POST `/api/complaints` body:**
```json
{
  "categoryId": "<ObjectId>",
  "title": "Broken projector",
  "description": "Projector in Room 204 is not working.",
  "location": "Block A, Room 204",
  "priority": "High"
}
```

---

### Admin — `/api/admin`

> Requires JWT. Role: `admin`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/categories` | List all categories |
| GET | `/summary` | Complaint counts by status and category |
| GET | `/complaints` | List all complaints (filter: `?status=&category=`) |
| GET | `/complaints/:id` | Complaint detail + status history |
| PATCH | `/complaints/:id` | Update status and/or remarks |

**PATCH `/api/admin/complaints/:id` body:**
```json
{
  "status": "In Progress",
  "remarks": "Maintenance team notified."
}
```

---

## Data Models

### User
| Field | Type | Notes |
|-------|------|-------|
| name | String | Required |
| email | String | Unique, lowercase |
| password | String | Bcrypt hashed, min 6 chars |
| role | String | `student` or `admin` |

### Complaint
| Field | Type | Notes |
|-------|------|-------|
| student | ObjectId | Ref: User |
| category | ObjectId | Ref: Category |
| title | String | Required |
| description | String | Required |
| location | String | Optional |
| priority | String | `Low`, `Medium`, `High` |
| status | String | `Pending`, `In Progress`, `Resolved` |
| remarks | String | Admin notes |

### StatusHistory
Tracks every status change — who changed it, when, and from what status — giving a full audit trail per complaint.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Backend port (default: `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWTs |

---

## License

MIT
