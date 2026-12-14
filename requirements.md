# Campus Complaint and Maintenance Management System — Requirements

## 1. Project Overview

A web application allowing students to submit campus maintenance complaints and administrators to manage them through a lifecycle of statuses.

---

## 2. Roles

| Role    | Description                                      |
|---------|--------------------------------------------------|
| student | Self-registers; submits and tracks own complaints |
| admin   | Created via seed script; manages all complaints  |

---

## 3. Modules

### Module 1 — Authentication
- Student self-registration (name, email, password, role = "student")
- Login for both roles via email + password
- JWT issued on login; stored client-side (localStorage)
- Role-based route protection: students cannot access admin routes, admins cannot access student submission routes
- Passwords hashed with bcrypt (salt rounds = 10)

### Module 2 — Complaint Submission & Tracking (Student)
- Submit a complaint with:
  - Category (one of: Classroom, Laboratory, Furniture, Electricity, Internet)
  - Title (required, non-empty)
  - Description (required, non-empty)
  - Location (optional text field)
  - Priority (Low / Medium / High)
- View list of own complaints showing: title, category, priority, current status, submitted date
- View detail of a single complaint including full description, location, all status history entries, and admin remarks

### Module 3 — Complaint Management & Summary (Admin)
- View all complaints (all students)
- Filter complaints by status and/or category
- Update complaint status (Pending → In Progress → Resolved)
- Add / edit a text remark on any complaint
- View summary dashboard: counts grouped by status, counts grouped by category

---

## 4. Database Collections (exactly 4)

| Collection    | Purpose                                          |
|---------------|--------------------------------------------------|
| Users         | Stores student and admin accounts                |
| Categories    | Predefined complaint categories                  |
| Complaints    | Each submitted complaint                         |
| StatusHistory | Audit log of every status change per complaint   |

---

## 5. Validation Rules

| Field       | Rule                                      |
|-------------|-------------------------------------------|
| title       | Required; must not be empty or whitespace |
| description | Required; must not be empty or whitespace |
| email       | Required; valid email format              |
| password    | Required; minimum 6 characters            |
| category    | Required; must match a valid category     |
| priority    | Required; one of Low, Medium, High        |

---

## 6. Status Lifecycle

```
Pending → In Progress → Resolved
```

Default status on submission: **Pending**  
Every status change creates a new StatusHistory document.

---

## 7. Extra Features (exactly 2)

1. **Complaint Priority** — Low / Medium / High, set at submission time, displayed to both student and admin.
2. **Admin Remarks** — A free-text remark field on each complaint that the admin can set or update.

---

## 8. Seed Script

- Creates admin user: `admin@campus.com` / `Admin@123`
- Creates 5 categories: Classroom, Laboratory, Furniture, Electricity, Internet

---

## 9. Automated Tests (exactly 4, Jest + Supertest)

1. Valid complaint is saved with status = Pending
2. Admin updates complaint status to Resolved
3. NEGATIVE — Empty description is rejected with an error response
4. Student JWT is blocked from accessing admin-only route

---

## 10. Non-Requirements (explicitly excluded)

- No AI or ML features
- No external APIs
- No payment processing
- No email service
- No cloud services (MongoDB Atlas, S3, etc.)
- No third-party automation
- No additional roles beyond student and admin
- No additional modules beyond the 3 defined
