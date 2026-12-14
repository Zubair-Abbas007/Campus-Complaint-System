# Campus Complaint and Maintenance Management System — Design

## 1. Folder Structure

```
Campus Complaint System/
├── backend/
│   ├── config/
│   │   └── db.js                  # Mongoose connection
│   ├── middleware/
│   │   ├── auth.js                # Verify JWT
│   │   └── role.js                # Role-based access guard
│   ├── models/
│   │   ├── User.js
│   │   ├── Category.js
│   │   ├── Complaint.js
│   │   └── StatusHistory.js
│   ├── routes/
│   │   ├── auth.js                # POST /api/auth/register, /api/auth/login
│   │   ├── complaints.js          # Student complaint routes
│   │   └── admin.js               # Admin complaint routes
│   ├── seed.js                    # Seed admin + categories
│   ├── server.js                  # Express entry point
│   ├── package.json
│   └── __tests__/
│       └── complaints.test.js     # 4 Jest + Supertest tests
└── frontend/
    ├── public/
    ├── src/
    │   ├── api/
    │   │   └── axios.js           # Axios instance with base URL + auth header
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── StudentDashboard.jsx
    │   │   ├── SubmitComplaint.jsx
    │   │   ├── ComplaintDetail.jsx
    │   │   ├── AdminDashboard.jsx
    │   │   └── AdminComplaintDetail.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    └── package.json
```

---

## 2. MongoDB Schemas

### Users
```js
{
  name:      String, required
  email:     String, required, unique, lowercase
  password:  String, required   // bcrypt hash
  role:      String, enum ['student','admin'], default 'student'
  createdAt: Date, default Date.now
}
```

### Categories
```js
{
  name: String, required, unique
  // seeded: Classroom, Laboratory, Furniture, Electricity, Internet
}
```

### Complaints
```js
{
  student:     ObjectId → Users, required
  category:    ObjectId → Categories, required
  title:       String, required, trim
  description: String, required, trim
  location:    String, trim
  priority:    String, enum ['Low','Medium','High'], required
  status:      String, enum ['Pending','In Progress','Resolved'], default 'Pending'
  remarks:     String, default ''
  createdAt:   Date, default Date.now
  updatedAt:   Date, default Date.now
}
```

### StatusHistory
```js
{
  complaint: ObjectId → Complaints, required
  status:    String, required
  changedBy: ObjectId → Users, required
  changedAt: Date, default Date.now
  note:      String   // optional note at time of change
}
```

---

## 3. API Endpoints

### Auth — `/api/auth`
| Method | Path        | Auth | Description              |
|--------|-------------|------|--------------------------|
| POST   | /register   | None | Register new student     |
| POST   | /login      | None | Login; returns JWT token |

### Complaints (Student) — `/api/complaints`
| Method | Path   | Auth    | Description                      |
|--------|--------|---------|----------------------------------|
| GET    | /      | student | List own complaints               |
| POST   | /      | student | Submit new complaint              |
| GET    | /:id   | student | Get own complaint detail          |

### Admin — `/api/admin`
| Method | Path               | Auth  | Description                       |
|--------|--------------------|-------|-----------------------------------|
| GET    | /complaints        | admin | List all complaints (filter qs)   |
| GET    | /complaints/:id    | admin | Get single complaint detail       |
| PATCH  | /complaints/:id    | admin | Update status and/or remarks      |
| GET    | /summary           | admin | Counts by status and by category  |
| GET    | /categories        | admin | List categories (for filter UI)   |

Query string for filter: `?status=Pending&category=<id>`

---

## 4. JWT Strategy

- Secret stored in `.env` as `JWT_SECRET`
- Expiry: 7 days
- Payload: `{ id, role }`
- Client stores token in `localStorage`, attaches as `Authorization: Bearer <token>` via Axios interceptor

---

## 5. Frontend Routes

| Path                   | Component              | Guard         |
|------------------------|------------------------|---------------|
| /                      | redirect to /login     | none          |
| /login                 | Login                  | none          |
| /register              | Register               | none          |
| /student               | StudentDashboard       | student only  |
| /student/submit        | SubmitComplaint        | student only  |
| /student/complaints/:id| ComplaintDetail        | student only  |
| /admin                 | AdminDashboard         | admin only    |
| /admin/complaints/:id  | AdminComplaintDetail   | admin only    |

---

## 6. UI Design Principles

- Plain CSS with CSS variables for colour theming
- Responsive single-column layout on mobile, two-column on desktop
- Priority badges: Low = green, Medium = orange, High = red
- Status badges: Pending = grey, In Progress = blue, Resolved = green
- Forms show inline validation error messages
- No external CSS frameworks

---

## 7. Security Notes

- Passwords never returned from any API
- Student can only read/see their own complaints (filtered by `student: req.user.id`)
- Admin routes guarded by role middleware; a 403 is returned for wrong role
- Input trimmed and validated server-side before DB write
