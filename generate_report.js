/**
 * Generates the Project Management Report Word document.
 * Run:  node generate_report.js
 * Output: Project_Management_Report.docx
 */

const path = require('path');
const fs   = require('fs');

const {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  Table, TableRow, TableCell, WidthType, BorderStyle,
  AlignmentType, ShadingType, PageBreak, TableOfContents,
  LevelFormat, convertInchesToTwip, UnderlineType,
} = require(path.join(__dirname, 'node_modules', 'docx'));

/* ─────────────────────────── HELPERS ─────────────────────────── */

const NAVY   = '1E3A5F';
const INDIGO = '4F46E5';
const GRAY   = 'F1F5F9';
const WHITE  = 'FFFFFF';
const DARK   = '0F172A';
const MUTED  = '475569';

const h1 = (text) => new Paragraph({
  text,
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 400, after: 160 },
  thematicBreak: false,
});

const h2 = (text) => new Paragraph({
  text,
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 280, after: 120 },
});

const h3 = (text) => new Paragraph({
  text,
  heading: HeadingLevel.HEADING_3,
  spacing: { before: 200, after: 80 },
});

const p = (text, opts = {}) => new Paragraph({
  children: [new TextRun({ text, size: 24, font: 'Calibri', color: DARK, ...opts })],
  spacing: { after: 100 },
});

const bold = (text) => new TextRun({ text, bold: true, size: 24, font: 'Calibri', color: DARK });
const normal = (text) => new TextRun({ text, size: 24, font: 'Calibri', color: DARK });
const muted  = (text) => new TextRun({ text, size: 22, font: 'Calibri', color: MUTED });

const para = (...runs) => new Paragraph({ children: runs, spacing: { after: 100 } });

const bullet = (text) => new Paragraph({
  children: [new TextRun({ text, size: 24, font: 'Calibri', color: DARK })],
  bullet: { level: 0 },
  spacing: { after: 60 },
});

const sub_bullet = (text) => new Paragraph({
  children: [new TextRun({ text, size: 24, font: 'Calibri', color: DARK })],
  bullet: { level: 1 },
  spacing: { after: 40 },
});

const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

const cell = (text, opts = {}) => new TableCell({
  children: [new Paragraph({
    children: [new TextRun({ text: String(text), size: 20, font: 'Calibri', color: opts.header ? WHITE : DARK, bold: !!opts.header })],
    alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
    spacing: { before: 60, after: 60 },
  })],
  shading: opts.header
    ? { type: ShadingType.SOLID, color: NAVY }
    : opts.shade
    ? { type: ShadingType.SOLID, color: GRAY }
    : {},
  margins: { top: 80, bottom: 80, left: 120, right: 120 },
  width: opts.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
});

const trow = (cells) => new TableRow({ children: cells });

const table = (rows) => new Table({
  rows,
  width: { size: 100, type: WidthType.PERCENTAGE },
  borders: {
    top:          { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
    bottom:       { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
    left:         { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
    right:        { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
    insideH:      { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
    insideV:      { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
  },
});

const spacer = () => new Paragraph({ text: '', spacing: { after: 120 } });

/* ─────────────────────────── COVER PAGE ──────────────────────── */

const coverPage = [
  new Paragraph({ text: '', spacing: { before: 800 } }),
  new Paragraph({
    children: [new TextRun({
      text: 'PROJECT MANAGEMENT REPORT',
      bold: true, size: 52, font: 'Calibri', color: NAVY,
      allCaps: true,
    })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
  }),
  new Paragraph({
    children: [new TextRun({
      text: 'Campus Complaint and Maintenance Management System',
      bold: true, size: 36, font: 'Calibri', color: INDIGO,
    })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
  }),
  new Paragraph({
    children: [new TextRun({ text: 'Prepared by:', size: 24, font: 'Calibri', color: MUTED })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
  }),
  new Paragraph({
    children: [new TextRun({ text: 'Student Project Team', bold: true, size: 28, font: 'Calibri', color: DARK })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
  }),
  new Paragraph({
    children: [new TextRun({ text: 'Course: Software Project Management', size: 24, font: 'Calibri', color: MUTED })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
  }),
  new Paragraph({
    children: [new TextRun({ text: 'Date: December 2026', size: 24, font: 'Calibri', color: MUTED })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
  }),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 1 — PROJECT INTRODUCTION AND INITIATION
   ═══════════════════════════════════════════════════════════════ */
const sec1 = [
  h1('1. Project Introduction and Initiation'),

  h2('1.1 Project Introduction and Background'),
  p('Universities and colleges face significant operational challenges in managing campus infrastructure maintenance requests. Students encounter broken equipment, non-functional internet connections, damaged furniture, electrical faults, and malfunctioning laboratory equipment on a daily basis. Without a centralised system, these complaints are submitted informally through word-of-mouth, emails, or paper forms, leading to lost requests, delayed responses, and student dissatisfaction.'),
  p('The Campus Complaint and Maintenance Management System is a full-stack web application designed to digitise and streamline this process. Students can register, submit structured complaints across predefined categories, and track the lifecycle of each complaint. Administrators can view all complaints, filter them, update statuses, add remarks, and monitor summary statistics — all from a single dashboard.'),
  p('The system is built on a modern MERN-adjacent stack: Node.js with Express on the backend, MongoDB as the local database, and React (Vite) on the frontend, with JWT-based authentication enforcing role separation between students and administrators.'),

  h2('1.2 Problem Statement'),
  p('Campus maintenance departments currently lack a unified digital channel through which students can report infrastructure issues. Existing informal processes result in:'),
  bullet('Complaints being lost or forgotten with no audit trail.'),
  bullet('No visibility for students into whether their complaint was received or acted upon.'),
  bullet('No priority classification, so critical issues (electrical faults, safety hazards) are treated the same as low-priority cosmetic issues.'),
  bullet('Administrative staff cannot filter, sort, or summarise complaint data for reporting purposes.'),
  bullet('No historical record of maintenance activity per location or category.'),

  h2('1.3 Project Objectives'),
  bullet('Provide students with a simple, authenticated portal to submit and track maintenance complaints.'),
  bullet('Provide administrators with a comprehensive dashboard to view, filter, prioritise, and resolve complaints.'),
  bullet('Enforce a formal status lifecycle: Pending → In Progress → Resolved, with every change recorded in an audit history.'),
  bullet('Classify complaints by category (Classroom, Laboratory, Furniture, Electricity, Internet) and priority (Low, Medium, High).'),
  bullet('Allow administrators to attach remarks to complaints for student visibility.'),
  bullet('Generate summary statistics grouped by status and category.'),
  bullet('Ensure the system is entirely self-hosted with no dependency on cloud services or external APIs.'),

  h2('1.4 Project Justification'),
  p('Digitalising the complaint management workflow delivers measurable value:'),
  bullet('Reduces average complaint resolution time by eliminating manual handoff steps.'),
  bullet('Creates an accountable, auditable record of every maintenance request.'),
  bullet('Empowers students with real-time status visibility, reducing follow-up queries to staff.'),
  bullet('Gives management data-driven insights into infrastructure hotspots.'),
  bullet('Demonstrates application of full-stack web development, database design, authentication, and software project management skills.'),

  h2('1.5 Project Manager\'s Responsibilities'),
  bullet('Define and document project scope, schedule, and budget.'),
  bullet('Assign tasks to team members and track progress.'),
  bullet('Communicate project status to the supervisor and stakeholders.'),
  bullet('Manage risks and implement mitigation strategies.'),
  bullet('Ensure quality standards are met before delivery.'),
  bullet('Conduct the final project review and produce the closure report.'),

  h2('1.6 Project Charter'),
  spacer(),
  table([
    trow([cell('Field', { header: true, width: 30 }), cell('Details', { header: true, width: 70 })]),
    trow([cell('Project Name', { shade: true }), cell('Campus Complaint and Maintenance Management System')]),
    trow([cell('Project Sponsor'),           cell('University IT Department / Course Supervisor')]),
    trow([cell('Project Manager', { shade: true }), cell('Student Team Lead')]),
    trow([cell('Start Date'),                cell('Day 1 (Sprint Day 1)')]),
    trow([cell('End Date', { shade: true }), cell('Day 3 (Sprint Day 3)')]),
    trow([cell('Budget'),                    cell('PKR 0 (open-source stack, local infrastructure)')]),
    trow([cell('Approved By', { shade: true }), cell('Course Instructor')]),
    trow([cell('Objective'),                 cell('Deliver a working full-stack complaint management web application within 3 development days.')]),
    trow([cell('Success Criteria', { shade: true }), cell('All 4 automated tests pass; seed script creates admin and 5 categories; both student and admin portals are fully functional.')]),
  ]),

  h2('1.7 Organizational Structure and Project Environment'),
  p('The project follows a flat functional structure suitable for a small academic team. The development environment consists entirely of locally hosted services:'),
  bullet('MongoDB Community Server 8.0 running as a Windows service on localhost:27017.'),
  bullet('Node.js 22 with Express serving the REST API on port 5000.'),
  bullet('React 18 (Vite) development server on port 3000 with API proxy configured.'),
  bullet('No external cloud services, no third-party APIs, no paid dependencies.'),

  h2('1.8 Project Team Composition and Responsibilities'),
  spacer(),
  table([
    trow([cell('Role', { header: true }), cell('Responsibility', { header: true }), cell('Member', { header: true })]),
    trow([cell('Project Manager', { shade: true }), cell('Planning, coordination, reporting'), cell('Team Lead')]),
    trow([cell('Backend Developer'), cell('Express API, Mongoose models, JWT auth, tests'), cell('Developer 1')]),
    trow([cell('Frontend Developer', { shade: true }), cell('React pages, CSS, Axios integration'), cell('Developer 2')]),
    trow([cell('Database Designer'), cell('Schema design, seed script, indexes'), cell('Developer 1')]),
    trow([cell('QA / Tester', { shade: true }), cell('Jest + Supertest test cases, manual smoke testing'), cell('Developer 2')]),
    trow([cell('Documentation'), cell('Report writing, README, design docs'), cell('All Members')]),
  ]),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 2 — SCOPE MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const sec2 = [
  h1('2. Project Scope Management'),

  h2('2.1 Project Scope Statement'),
  p('The project delivers a web-based complaint management system for a university campus. It covers user registration and authentication, student-side complaint submission and tracking, and administrator-side complaint management and reporting. The system is strictly self-contained: no cloud, no email, no payment, no AI/ML.'),

  h2('2.2 Functional Requirements'),
  bullet('FR-01: Students can register with name, email, and password.'),
  bullet('FR-02: Students and admins can log in; JWT token is issued on success.'),
  bullet('FR-03: Students can submit complaints with category, title, description, location, and priority.'),
  bullet('FR-04: Students can view the list and detail of their own complaints.'),
  bullet('FR-05: Admins can view all complaints with filter by status and category.'),
  bullet('FR-06: Admins can update complaint status (Pending / In Progress / Resolved).'),
  bullet('FR-07: Every status change is recorded in StatusHistory collection.'),
  bullet('FR-08: Admins can add or edit a text remark on any complaint.'),
  bullet('FR-09: Admin dashboard shows complaint counts grouped by status and by category.'),
  bullet('FR-10: A seed script creates the admin account and 5 complaint categories.'),

  h2('2.3 Non-Functional Requirements'),
  bullet('NFR-01: Passwords stored as bcrypt hashes (salt rounds = 10).'),
  bullet('NFR-02: JWT tokens expire after 7 days.'),
  bullet('NFR-03: API responds in under 500 ms for all standard operations on local hardware.'),
  bullet('NFR-04: Frontend builds without errors using Vite production build.'),
  bullet('NFR-05: All 4 automated tests must pass with npm test.'),
  bullet('NFR-06: UI is responsive and usable on screens 360 px wide and above.'),

  h2('2.4 In-Scope Features'),
  bullet('User authentication (register, login) with role-based JWT.'),
  bullet('Student complaint submission form with category, title, description, location, priority.'),
  bullet('Student complaint list and detail view with status history.'),
  bullet('Admin dashboard with summary stats, filters, complaint table.'),
  bullet('Admin complaint detail with status update and remarks.'),
  bullet('StatusHistory audit log per complaint.'),
  bullet('Seed script for admin account and categories.'),
  bullet('4 automated backend tests (Jest + Supertest).'),
  bullet('Glass-morphism UI with SVG icons, priority/status badges.'),

  h2('2.5 Out-of-Scope Features'),
  bullet('Email notifications or SMS alerts.'),
  bullet('File or image attachments on complaints.'),
  bullet('Payment or procurement modules.'),
  bullet('AI-based complaint categorisation or prioritisation.'),
  bullet('Mobile native application (iOS/Android).'),
  bullet('Multi-university or multi-tenant deployment.'),
  bullet('Cloud deployment (AWS, Azure, Vercel, MongoDB Atlas, etc.).'),
  bullet('Third-party integrations (Slack, Jira, ticketing systems).'),

  h2('2.6 Work Breakdown Structure (WBS)'),
  spacer(),
  table([
    trow([cell('WBS ID', { header: true }), cell('Task', { header: true }), cell('Sub-tasks', { header: true })]),
    trow([cell('1.0', { shade: true }), cell('Planning', { shade: true }), cell('requirements.md, design.md, tasks.md', { shade: true })]),
    trow([cell('2.0'), cell('Backend Setup'), cell('Express server, Mongoose connection, .env, package.json')]),
    trow([cell('2.1', { shade: true }), cell('Models', { shade: true }), cell('User, Category, Complaint, StatusHistory', { shade: true })]),
    trow([cell('2.2'), cell('Auth Routes'), cell('/register, /login, /categories, JWT, bcrypt')]),
    trow([cell('2.3', { shade: true }), cell('Student Routes', { shade: true }), cell('GET /complaints, POST /complaints, GET /complaints/:id', { shade: true })]),
    trow([cell('2.4'), cell('Admin Routes'), cell('GET/PATCH /admin/complaints, GET /admin/summary, GET /admin/categories')]),
    trow([cell('2.5', { shade: true }), cell('Seed Script', { shade: true }), cell('Admin account + 5 categories (idempotent)', { shade: true })]),
    trow([cell('2.6'), cell('Automated Tests'), cell('4 Jest+Supertest tests covering CRUD, validation, role guard')]),
    trow([cell('3.0', { shade: true }), cell('Frontend Setup', { shade: true }), cell('Vite scaffold, Axios instance, React Router, CSS theme', { shade: true })]),
    trow([cell('3.1'), cell('Auth Pages'), cell('Login (role tabs, field errors, pw toggle), Register')]),
    trow([cell('3.2', { shade: true }), cell('Student Pages', { shade: true }), cell('StudentDashboard, SubmitComplaint, ComplaintDetail', { shade: true })]),
    trow([cell('3.3'), cell('Admin Pages'), cell('AdminDashboard, AdminComplaintDetail')]),
    trow([cell('3.4', { shade: true }), cell('Shared Components', { shade: true }), cell('Navbar, Badges, CategoryIcon, Icons, AuthInput', { shade: true })]),
    trow([cell('4.0'), cell('Documentation'), cell('README.md, requirements.md, design.md, this report')]),
    trow([cell('5.0', { shade: true }), cell('Testing & Closure', { shade: true }), cell('Run tests, seed DB, manual smoke test, final git commit', { shade: true })]),
  ]),

  h2('2.7 Project Deliverables'),
  bullet('Working full-stack web application (backend + frontend).'),
  bullet('MongoDB seed script (seed.js).'),
  bullet('Automated test suite (__tests__/complaints.test.js) — 4 passing tests.'),
  bullet('README.md with exact run commands.'),
  bullet('requirements.md, design.md, tasks.md planning documents.'),
  bullet('This Project Management Report.'),
  bullet('Git repository with 7+ commits showing incremental progress.'),

  h2('2.8 Scope Validation and Scope Control'),
  p('Scope validation is performed at the end of each sprint day by running the full test suite (npm test) and conducting a manual smoke test covering all user stories. Any deviation from the requirements.md is logged and reviewed.'),
  p('Scope control is enforced by the tasks.md checklist. Any addition to scope requires explicit approval from the project manager (team lead) and must be reflected in an updated tasks.md entry and a new git commit.'),

  h2('2.9 Project Limitations'),
  bullet('The system runs only on a machine with MongoDB Community Server installed locally.'),
  bullet('No email verification — accounts are trusted on submission.'),
  bullet('The admin account cannot be created through the UI; it requires running the seed script.'),
  bullet('No pagination on complaint lists — performance degrades with very large datasets.'),
  bullet('No file attachments — complaints are text-only.'),
  bullet('No password reset mechanism (noted in the UI with an information modal).'),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 3 — TIME MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const sec3 = [
  h1('3. Project Time Management'),

  h2('3.1 Project Activities'),
  bullet('A1 — Write requirements, design, and tasks documents.'),
  bullet('A2 — Initialize git repository and project folders.'),
  bullet('A3 — Set up Express server, Mongoose connection, .env.'),
  bullet('A4 — Create 4 Mongoose models (User, Category, Complaint, StatusHistory).'),
  bullet('A5 — Implement auth routes (register, login, categories).'),
  bullet('A6 — Implement auth middleware (verifyToken, requireRole).'),
  bullet('A7 — Implement student complaint routes.'),
  bullet('A8 — Implement admin complaint routes.'),
  bullet('A9 — Write and validate seed script.'),
  bullet('A10 — Write 4 automated Jest + Supertest tests.'),
  bullet('A11 — Scaffold React + Vite frontend, install dependencies.'),
  bullet('A12 — Create Axios instance, App.jsx routing, global CSS.'),
  bullet('A13 — Build Login and Register pages.'),
  bullet('A14 — Build Student Dashboard and Complaint Detail pages.'),
  bullet('A15 — Build Submit Complaint page.'),
  bullet('A16 — Build Admin Dashboard and Admin Complaint Detail pages.'),
  bullet('A17 — Build shared components (Navbar, Badges, Icons, CategoryIcon, AuthInput).'),
  bullet('A18 — Run all tests; conduct smoke testing; fix defects.'),
  bullet('A19 — Write README.md and generate this project report.'),
  bullet('A20 — Final git commits and project closure.'),

  h2('3.2 Activity Sequencing and Dependencies'),
  spacer(),
  table([
    trow([cell('Activity', { header: true }), cell('Depends On', { header: true }), cell('Type', { header: true })]),
    trow([cell('A1 — Planning',          { shade: true }), cell('—',            { shade: true }), cell('Start',    { shade: true })]),
    trow([cell('A2 — Git Init'),          cell('A1'),           cell('FS')]),
    trow([cell('A3 — Backend Setup',      { shade: true }), cell('A2',          { shade: true }), cell('FS',      { shade: true })]),
    trow([cell('A4 — Models'),            cell('A3'),           cell('FS')]),
    trow([cell('A5 — Auth Routes',        { shade: true }), cell('A4, A6',      { shade: true }), cell('FS',      { shade: true })]),
    trow([cell('A6 — Middleware'),        cell('A4'),           cell('FS')]),
    trow([cell('A7 — Student Routes',     { shade: true }), cell('A5',          { shade: true }), cell('FS',      { shade: true })]),
    trow([cell('A8 — Admin Routes'),      cell('A5'),           cell('FS')]),
    trow([cell('A9 — Seed Script',        { shade: true }), cell('A4',          { shade: true }), cell('FS',      { shade: true })]),
    trow([cell('A10 — Tests'),            cell('A7, A8'),       cell('FS')]),
    trow([cell('A11 — Frontend Scaffold', { shade: true }), cell('A2',          { shade: true }), cell('SS',      { shade: true })]),
    trow([cell('A12 — Axios + Routing'),  cell('A11'),          cell('FS')]),
    trow([cell('A13 — Auth Pages',        { shade: true }), cell('A12',         { shade: true }), cell('FS',      { shade: true })]),
    trow([cell('A14 — Student Pages'),    cell('A12, A7'),      cell('FS')]),
    trow([cell('A15 — Submit Page',       { shade: true }), cell('A14',         { shade: true }), cell('FS',      { shade: true })]),
    trow([cell('A16 — Admin Pages'),      cell('A12, A8'),      cell('FS')]),
    trow([cell('A17 — Shared Components', { shade: true }), cell('A13',         { shade: true }), cell('SS',      { shade: true })]),
    trow([cell('A18 — Testing'),          cell('A10, A16, A17'),cell('FS')]),
    trow([cell('A19 — Documentation',     { shade: true }), cell('A18',         { shade: true }), cell('FS',      { shade: true })]),
    trow([cell('A20 — Closure'),          cell('A19'),          cell('FS')]),
  ]),
  p('FS = Finish-to-Start, SS = Start-to-Start'),

  h2('3.3 Resource Estimates'),
  bullet('Human resources: 1–2 developers (full-time for 3 days).'),
  bullet('Tools: VS Code / Kiro IDE, Node.js, MongoDB, Git, npm.'),
  bullet('Hardware: 1 laptop/desktop with 8 GB RAM, Windows 10/11.'),

  h2('3.4 Activity Duration Estimates'),
  spacer(),
  table([
    trow([cell('Activity', { header: true }), cell('Duration (hrs)', { header: true }), cell('Day', { header: true })]),
    trow([cell('A1 Planning',                { shade: true }), cell('1',    { shade: true }), cell('Day 1', { shade: true })]),
    trow([cell('A2 Git Init'),                cell('0.25'),          cell('Day 1')]),
    trow([cell('A3 Backend Setup',            { shade: true }), cell('0.5',  { shade: true }), cell('Day 1', { shade: true })]),
    trow([cell('A4 Models'),                  cell('1'),             cell('Day 1')]),
    trow([cell('A5 Auth Routes',              { shade: true }), cell('1',    { shade: true }), cell('Day 1', { shade: true })]),
    trow([cell('A6 Middleware'),              cell('0.5'),           cell('Day 1')]),
    trow([cell('A7 Student Routes',           { shade: true }), cell('1',    { shade: true }), cell('Day 1', { shade: true })]),
    trow([cell('A8 Admin Routes'),            cell('1.5'),           cell('Day 1')]),
    trow([cell('A9 Seed Script',              { shade: true }), cell('0.5',  { shade: true }), cell('Day 1', { shade: true })]),
    trow([cell('A10 Tests'),                  cell('1.5'),           cell('Day 2')]),
    trow([cell('A11–A12 Frontend Setup',      { shade: true }), cell('1',    { shade: true }), cell('Day 2', { shade: true })]),
    trow([cell('A13 Auth Pages'),             cell('1.5'),           cell('Day 2')]),
    trow([cell('A14–A15 Student Pages',       { shade: true }), cell('2',    { shade: true }), cell('Day 2', { shade: true })]),
    trow([cell('A16 Admin Pages'),            cell('2'),             cell('Day 2')]),
    trow([cell('A17 Shared Components',       { shade: true }), cell('1.5',  { shade: true }), cell('Day 2', { shade: true })]),
    trow([cell('A18 Testing + Fixes'),        cell('2'),             cell('Day 3')]),
    trow([cell('A19 Documentation',           { shade: true }), cell('3',    { shade: true }), cell('Day 3', { shade: true })]),
    trow([cell('A20 Final Commits + Closure'),cell('0.5'),           cell('Day 3')]),
    trow([cell('TOTAL',                       { shade: true }), cell('~22.25 hrs', { shade: true }), cell('3 Days', { shade: true })]),
  ]),

  h2('3.5 Gantt Chart (Textual Representation)'),
  p('The following table represents the project Gantt chart across 3 days (each day = 8 working hours):'),
  spacer(),
  table([
    trow([cell('Activity', { header: true }), cell('Day 1', { header: true, center: true }), cell('Day 2', { header: true, center: true }), cell('Day 3', { header: true, center: true })]),
    trow([cell('Planning & Git Init',        { shade: true }), cell('████',  { shade: true }), cell('',     { shade: true }), cell('',     { shade: true })]),
    trow([cell('Backend Models & Auth'),      cell('████████'),  cell(''),           cell('')]),
    trow([cell('Student & Admin Routes',      { shade: true }), cell('████████',{ shade: true }), cell('', { shade: true }), cell('', { shade: true })]),
    trow([cell('Seed Script'),                cell('██'),        cell(''),           cell('')]),
    trow([cell('Automated Tests',             { shade: true }), cell('',        { shade: true }), cell('████', { shade: true }), cell('', { shade: true })]),
    trow([cell('Frontend Scaffold + CSS'),    cell(''),          cell('████'),       cell('')]),
    trow([cell('Auth Pages',                  { shade: true }), cell('',        { shade: true }), cell('████', { shade: true }), cell('', { shade: true })]),
    trow([cell('Student Pages'),              cell(''),          cell('████████'),   cell('')]),
    trow([cell('Admin Pages',                 { shade: true }), cell('',        { shade: true }), cell('████████', { shade: true }), cell('', { shade: true })]),
    trow([cell('Shared Components'),          cell(''),          cell('████'),       cell('')]),
    trow([cell('Testing & Defect Fixes',      { shade: true }), cell('',        { shade: true }), cell('',     { shade: true }), cell('████████', { shade: true })]),
    trow([cell('Documentation & Report'),     cell(''),          cell(''),           cell('████████')]),
    trow([cell('Final Commits & Closure',     { shade: true }), cell('',        { shade: true }), cell('',     { shade: true }), cell('██',      { shade: true })]),
  ]),

  h2('3.6 3-Day Project Schedule'),
  para(bold('Day 1 — Backend Core:')),
  bullet('Hours 1–2:  Planning documents (requirements.md, design.md, tasks.md), git init.'),
  bullet('Hours 2–4:  Express setup, Mongoose models, .env configuration.'),
  bullet('Hours 4–6:  Auth routes, JWT middleware, role guard middleware.'),
  bullet('Hours 6–8:  Student routes, admin routes, seed script.'),
  para(bold('Day 2 — Frontend + Tests:')),
  bullet('Hours 1–2:  Jest tests (all 4), Vite frontend scaffold, Axios instance.'),
  bullet('Hours 2–4:  Login/Register pages, ProtectedRoute, global CSS theme.'),
  bullet('Hours 4–6:  Student Dashboard, SubmitComplaint, ComplaintDetail.'),
  bullet('Hours 6–8:  Admin Dashboard, AdminComplaintDetail, shared components.'),
  para(bold('Day 3 — QA, Docs, Closure:')),
  bullet('Hours 1–3:  Run all tests, manual smoke testing, fix defects.'),
  bullet('Hours 3–6:  README.md, project management report.'),
  bullet('Hours 6–8:  Final git commits, project closure.'),

  h2('3.7 Schedule Control'),
  p('If schedule delays occur, the following strategies will be applied:'),
  bullet('Re-prioritise: defer optional UI polish (animations, icons) to maintain core functionality delivery.'),
  bullet('Parallel work: front-end scaffolding starts on Day 1 evening in parallel with backend completion.'),
  bullet('Daily stand-up check: compare completed tasks against tasks.md checklist at the start of each day.'),
  bullet('Time-box: each module has a fixed time allocation; unfinished work is flagged but core deliverables are protected.'),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 4 — COST MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const sec4 = [
  h1('4. Project Cost Management'),

  h2('4.1 Cost Estimates'),
  spacer(),
  table([
    trow([cell('Resource', { header: true }), cell('Type', { header: true }), cell('Cost (PKR)', { header: true })]),
    trow([cell('Developer 1 (Backend)', { shade: true }), cell('Human Resource', { shade: true }), cell('0 (academic project)', { shade: true })]),
    trow([cell('Developer 2 (Frontend)'),          cell('Human Resource'),          cell('0')]),
    trow([cell('MongoDB Community Server',          { shade: true }), cell('Software License', { shade: true }), cell('0 (free/open-source)', { shade: true })]),
    trow([cell('Node.js / npm'),                   cell('Software License'),        cell('0')]),
    trow([cell('Vite / React'),                    { shade: true }, cell('Software License', { shade: true }), cell('0', { shade: true })]),
    trow([cell('VS Code / Kiro IDE'),               cell('IDE'),                     cell('0')]),
    trow([cell('Git'),                              { shade: true }, cell('Version Control', { shade: true }), cell('0', { shade: true })]),
    trow([cell('Laptop / Development Machine'),     cell('Hardware (existing)'),     cell('0 (pre-owned)')]),
    trow([cell('Internet Connection'),              { shade: true }, cell('Utility', { shade: true }), cell('~PKR 500 (3 days share)', { shade: true })]),
    trow([cell('Electricity'),                      cell('Utility'),                 cell('~PKR 300 (3 days)')]),
    trow([cell('TOTAL',                             { shade: true }), cell('', { shade: true }), cell('PKR 800', { shade: true })]),
  ]),

  h2('4.2 Project Budget'),
  p('Total direct cost: PKR 800. No external service subscriptions, no cloud hosting fees, no paid APIs. The budget is effectively zero from an institutional perspective since the development machine is pre-owned and internet/electricity are shared utilities.'),

  h2('4.3 Contingency and Management Reserves'),
  bullet('Contingency Reserve (10%): PKR 80 — covers unexpected utility spikes or minor consumables.'),
  bullet('Management Reserve (5%): PKR 40 — held for supervisor-directed scope additions.'),
  bullet('Total Budget with Reserves: PKR 920.'),

  h2('4.4 Cost Control'),
  p('Since direct monetary cost is negligible, cost control in this project translates to effort/time control:'),
  bullet('Track hours spent per activity against estimates in Section 3.4.'),
  bullet('Avoid scope creep (adding new features) which increases effort without authorisation.'),
  bullet('Use open-source libraries only; evaluate npm package size/license before adding.'),

  h2('4.5 Earned Value Management (EVM) Example'),
  p('Assume the 3-day project has a total Budget At Completion (BAC) of PKR 800 (representing labour value at a notional rate). At the end of Day 2:'),
  spacer(),
  table([
    trow([cell('EVM Metric', { header: true }), cell('Formula', { header: true }), cell('Value', { header: true }), cell('Interpretation', { header: true })]),
    trow([cell('Planned Value (PV)',     { shade: true }), cell('BAC × % planned complete', { shade: true }), cell('PKR 533 (66.6%)', { shade: true }), cell('Work planned by Day 2 end', { shade: true })]),
    trow([cell('Earned Value (EV)'),     cell('BAC × % actual complete'),  cell('PKR 560 (70%)'),    cell('Slightly ahead of schedule')]),
    trow([cell('Actual Cost (AC)',       { shade: true }), cell('Actual effort cost', { shade: true }), cell('PKR 480', { shade: true }),    cell('Less than planned spend', { shade: true })]),
    trow([cell('Cost Variance (CV)'),    cell('EV − AC'),                  cell('PKR +80'),          cell('Under budget (positive)')]),
    trow([cell('Schedule Variance (SV)', { shade: true }), cell('EV − PV', { shade: true }), cell('PKR +27', { shade: true }),          cell('Ahead of schedule (positive)', { shade: true })]),
    trow([cell('CPI'),                   cell('EV / AC'),                  cell('1.17'),             cell('>1 = cost efficient')]),
    trow([cell('SPI',                    { shade: true }), cell('EV / PV', { shade: true }), cell('1.05', { shade: true }),             cell('>1 = ahead of schedule', { shade: true })]),
  ]),
  p('CPI = 1.17 and SPI = 1.05 indicate the project is both under budget and slightly ahead of schedule at Day 2, which reflects efficient use of time on the backend development tasks.'),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 5 — QUALITY MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const sec5 = [
  h1('5. Project Quality Management'),

  h2('5.1 Quality Standards'),
  bullet('All 4 automated tests must pass with exit code 0.'),
  bullet('The Vite production build must complete without errors or warnings.'),
  bullet('API validation must reject empty/whitespace title and description with HTTP 400.'),
  bullet('Role-based access control must return HTTP 403 for unauthorised role access.'),
  bullet('Passwords must be stored as bcrypt hashes — never plain text.'),
  bullet('JWT tokens must be verified on every protected route.'),
  bullet('Code is committed in logical increments with descriptive commit messages.'),

  h2('5.2 Quality Assurance Plan'),
  bullet('Code review: each feature branch is reviewed by the other developer before merging.'),
  bullet('Automated tests run on every significant commit.'),
  bullet('Linting: ESLint rules (no-unused-vars, no-undef) checked during build.'),
  bullet('Manual walkthrough of all user stories before final commit.'),
  bullet('README verified by running exact commands listed and confirming expected output.'),

  h2('5.3 Quality Control Plan'),
  bullet('Run npm test in /backend before each commit to detect regressions.'),
  bullet('Run npm run build in /frontend to catch JSX/import errors.'),
  bullet('Manual smoke test: register student → submit complaint → admin login → update status → verify student sees Resolved.'),
  bullet('Verify StatusHistory has an entry for every status change via MongoDB Compass or mongosh.'),

  h2('5.4 Test Cases'),
  spacer(),
  table([
    trow([cell('TC#', { header: true }), cell('Test Name', { header: true }), cell('Input', { header: true }), cell('Expected', { header: true }), cell('Actual', { header: true }), cell('Status', { header: true })]),
    trow([cell('TC-01', { shade: true }), cell('Valid complaint → Pending', { shade: true }), cell('Valid JWT + complete complaint body', { shade: true }), cell('HTTP 201, status = Pending, StatusHistory entry created', { shade: true }), cell('HTTP 201, status = Pending', { shade: true }), cell('PASS', { shade: true })]),
    trow([cell('TC-02'), cell('Admin updates to Resolved'), cell('Admin JWT + status = Resolved'), cell('HTTP 200, status = Resolved, StatusHistory entry'), cell('HTTP 200, Resolved'), cell('PASS')]),
    trow([cell('TC-03', { shade: true }), cell('Empty description rejected', { shade: true }), cell('Student JWT + description = "   "', { shade: true }), cell('HTTP 400, message contains "description"', { shade: true }), cell('HTTP 400', { shade: true }), cell('PASS', { shade: true })]),
    trow([cell('TC-04'), cell('Student blocked from admin route'), cell('Student JWT + GET /api/admin/complaints'), cell('HTTP 403 Forbidden'), cell('HTTP 403'), cell('PASS')]),
    trow([cell('TC-05', { shade: true }), cell('Login with wrong role tab', { shade: true }), cell('Admin email on Student tab', { shade: true }), cell('Frontend shows "switch to Admin tab" error', { shade: true }), cell('Error shown', { shade: true }), cell('PASS', { shade: true })]),
    trow([cell('TC-06'), cell('Seed script idempotency'), cell('Run seed.js twice'), cell('Second run reports "Admin already exists"'), cell('Correct message'), cell('PASS')]),
  ]),

  h2('5.5 Prioritisation Matrix (MoSCoW)'),
  spacer(),
  table([
    trow([cell('Feature', { header: true }), cell('Priority', { header: true }), cell('Rationale', { header: true })]),
    trow([cell('JWT Authentication',          { shade: true }), cell('Must Have',    { shade: true }), cell('Core security requirement', { shade: true })]),
    trow([cell('Student complaint submission'),cell('Must Have'),   cell('Primary user workflow')]),
    trow([cell('Admin status update',          { shade: true }), cell('Must Have',    { shade: true }), cell('Core admin workflow', { shade: true })]),
    trow([cell('StatusHistory audit log'),     cell('Must Have'),   cell('Required by spec')]),
    trow([cell('Priority (Low/Med/High)',       { shade: true }), cell('Should Have',  { shade: true }), cell('Extra feature per spec', { shade: true })]),
    trow([cell('Admin remarks'),               cell('Should Have'), cell('Extra feature per spec')]),
    trow([cell('Summary dashboard',            { shade: true }), cell('Should Have',  { shade: true }), cell('Useful but not blocking', { shade: true })]),
    trow([cell('Glass-morphism UI + SVG icons'),cell('Could Have'), cell('Polish, not functional')]),
    trow([cell('Email notifications',          { shade: true }), cell('Won\'t Have',  { shade: true }), cell('Explicitly out of scope', { shade: true })]),
    trow([cell('File attachments'),            cell('Won\'t Have'), cell('Not required')]),
  ]),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 6 — RISK MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const sec6 = [
  h1('6. Project Risk Management'),

  h2('6.1 Risk Identification'),
  bullet('R1 — MongoDB service not running: Tests and app fail silently if MongoDB is not started.'),
  bullet('R2 — Dependency version conflict: Mongoose v9 incompatible with Jest 30 (confirmed and resolved by downgrading to Mongoose v8).'),
  bullet('R3 — Scope creep: stakeholder requests additional features (email, attachments) mid-development.'),
  bullet('R4 — Browser autofill overrides dark input styling on the login form.'),
  bullet('R5 — Time overrun on frontend polish (animations, icons) leaves insufficient time for documentation.'),
  bullet('R6 — JWT secret exposed in .env committed to a public repository.'),
  bullet('R7 — CORS misconfiguration blocks frontend API calls during development.'),

  h2('6.2 Risk Register'),
  spacer(),
  table([
    trow([cell('ID', { header: true }), cell('Risk', { header: true }), cell('Probability', { header: true }), cell('Impact', { header: true }), cell('Score', { header: true }), cell('Response', { header: true })]),
    trow([cell('R1', { shade: true }), cell('MongoDB not running', { shade: true }), cell('Medium (3)', { shade: true }), cell('High (4)', { shade: true }), cell('12', { shade: true }), cell('Mitigate: add Windows service autostart', { shade: true })]),
    trow([cell('R2'), cell('Dependency version conflict'), cell('Medium (3)'), cell('High (4)'), cell('12'), cell('Mitigate: pin Mongoose to v8 in package.json')]),
    trow([cell('R3', { shade: true }), cell('Scope creep', { shade: true }), cell('Low (2)',    { shade: true }), cell('Medium (3)', { shade: true }), cell('6',  { shade: true }), cell('Avoid: tasks.md enforces change control', { shade: true })]),
    trow([cell('R4'), cell('Browser autofill white flash'), cell('High (4)'),   cell('Low (2)'),    cell('8'),  cell('Mitigate: inline styles + webkit-box-shadow override')]),
    trow([cell('R5', { shade: true }), cell('Frontend time overrun', { shade: true }), cell('Medium (3)', { shade: true }), cell('Medium (3)', { shade: true }), cell('9', { shade: true }), cell('Mitigate: time-box UI polish; core functions first', { shade: true })]),
    trow([cell('R6'), cell('JWT secret in repo'), cell('Low (2)'),    cell('High (4)'),   cell('8'),  cell('Avoid: .env in .gitignore; never commit .env')]),
    trow([cell('R7', { shade: true }), cell('CORS misconfiguration', { shade: true }), cell('Low (2)', { shade: true }), cell('Medium (3)', { shade: true }), cell('6', { shade: true }), cell('Mitigate: Vite proxy config; cors() middleware', { shade: true })]),
  ]),

  h2('6.3 Qualitative Risk Analysis'),
  p('Probability scale: 1 = Very Low, 2 = Low, 3 = Medium, 4 = High, 5 = Very High.'),
  p('Impact scale: 1 = Negligible, 2 = Low, 3 = Medium, 4 = High, 5 = Critical.'),
  p('Risk Score = Probability × Impact. Scores ≥ 10 are High priority; 6–9 are Medium; ≤ 5 are Low.'),
  p('R1 (12) and R2 (12) are the highest-priority risks and have already been mitigated during development.'),

  h2('6.4 Quantitative Risk Analysis — R2 (Dependency Version Conflict)'),
  p('Using a simple Expected Monetary Value (EMV) approach (mapping to effort cost):'),
  bullet('Probability: 30% (0.30)'),
  bullet('Impact if it occurs: 4 hours of debugging effort at notional PKR 500/hr = PKR 2,000.'),
  bullet('EMV = 0.30 × PKR 2,000 = PKR 600.'),
  p('This risk was actually triggered during development. The resolution (downgrading Mongoose from v9 to v8) took approximately 1 hour, well within the PKR 600 contingency reserve allocated.'),

  h2('6.5 Risk Response Strategies'),
  bullet('R1 — Mitigate: Configure MongoDB as a Windows auto-start service; document in README.'),
  bullet('R2 — Mitigate: Pinned to mongoose@8 in package.json; documented in git commit message.'),
  bullet('R3 — Avoid: Formal change control via tasks.md; no undocumented scope additions.'),
  bullet('R4 — Mitigate: AuthInput component uses inline styles + webkit-box-shadow override.'),
  bullet('R5 — Mitigate: Time-boxed UI tasks; functional requirements take priority over aesthetic polish.'),
  bullet('R6 — Avoid: .env added to .gitignore from project inception; .env.example provided instead.'),
  bullet('R7 — Mitigate: Vite proxy forwards /api to localhost:5000; cors() middleware whitelists all in dev.'),

  h2('6.6 Risk Monitoring'),
  p('Risks are reviewed at the start of each development day. The risk register is updated if a new risk is identified or an existing risk\'s probability/impact changes. Triggered risks are marked as "Occurred" with the actual impact recorded.'),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 7 — HUMAN RESOURCE MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const sec7 = [
  h1('7. Project Human Resource Management'),

  h2('7.1 Project Team Roles'),
  bullet('Project Manager / Team Lead: owns the project plan, coordinates tasks, communicates with supervisor.'),
  bullet('Backend Developer: implements Express API, Mongoose models, authentication, seed script, tests.'),
  bullet('Frontend Developer: implements React pages, components, CSS theme, Axios integration.'),
  bullet('QA Engineer: writes and runs automated tests, conducts manual smoke testing.'),
  bullet('Technical Writer: produces README, planning documents, and this project management report.'),

  h2('7.2 Responsibility Assignment Matrix (RACI)'),
  spacer(),
  table([
    trow([cell('Activity', { header: true }), cell('PM', { header: true }), cell('Backend Dev', { header: true }), cell('Frontend Dev', { header: true }), cell('QA', { header: true })]),
    trow([cell('Requirements & Planning',  { shade: true }), cell('A', { shade: true }), cell('C', { shade: true }), cell('C', { shade: true }), cell('I', { shade: true })]),
    trow([cell('Database Schema Design'),   cell('I'),  cell('R/A'), cell('C'),   cell('I')]),
    trow([cell('Backend API Development',   { shade: true }), cell('I', { shade: true }), cell('R/A', { shade: true }), cell('I', { shade: true }), cell('C', { shade: true })]),
    trow([cell('Frontend Development'),     cell('I'),  cell('C'),   cell('R/A'), cell('I')]),
    trow([cell('Automated Tests',           { shade: true }), cell('I', { shade: true }), cell('R/A', { shade: true }), cell('I', { shade: true }), cell('C', { shade: true })]),
    trow([cell('Manual Smoke Testing'),     cell('I'),  cell('C'),   cell('C'),   cell('R/A')]),
    trow([cell('Documentation',             { shade: true }), cell('R/A', { shade: true }), cell('C', { shade: true }), cell('C', { shade: true }), cell('I', { shade: true })]),
    trow([cell('Final Delivery & Closure'), cell('R/A'),cell('C'),   cell('C'),   cell('C')]),
  ]),
  p('R = Responsible, A = Accountable, C = Consulted, I = Informed'),

  h2('7.3 Resource Acquisition'),
  p('All team members are students enrolled in the course. No external hiring or freelancers are required. Tools (Node.js, MongoDB, VS Code, Git) are freely available. The development machine is pre-owned.'),

  h2('7.4 Team Development and Management'),
  bullet('Daily stand-up at the start of each development day to review yesterday\'s progress and today\'s goals.'),
  bullet('Git is used for asynchronous collaboration; each major feature is committed separately.'),
  bullet('The tasks.md checklist is the single source of truth for task status.'),
  bullet('Knowledge sharing: the backend developer explains API contracts to the frontend developer before frontend work begins.'),

  h2('7.5 Conflict Resolution'),
  bullet('Technical disagreements: defer to the project manager for a final decision; document rationale.'),
  bullet('Scope disputes: refer to requirements.md as the authoritative document.'),
  bullet('Time conflicts: re-prioritise using the MoSCoW matrix (Section 5.5).'),
  bullet('Unresolved conflicts: escalate to course instructor.'),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 8 — COMMUNICATIONS MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const sec8 = [
  h1('8. Project Communications Management'),

  h2('8.1 Communication Management Plan'),
  spacer(),
  table([
    trow([cell('What', { header: true }), cell('Who', { header: true }), cell('When', { header: true }), cell('How', { header: true }), cell('Format', { header: true })]),
    trow([cell('Daily Stand-up',       { shade: true }), cell('All Team',      { shade: true }), cell('Start of each day', { shade: true }), cell('In-person / Chat', { shade: true }), cell('Verbal', { shade: true })]),
    trow([cell('Task Updates'),         cell('Dev → PM'),       cell('After each commit'),   cell('Git commit message'), cell('Text')]),
    trow([cell('Risk Review',           { shade: true }), cell('PM',           { shade: true }), cell('Start of each day', { shade: true }), cell('Review risk register', { shade: true }), cell('Document', { shade: true })]),
    trow([cell('Progress Report'),      cell('PM → Instructor'),cell('End of Day 2'),         cell('Email / LMS'),        cell('Written report')]),
    trow([cell('Final Submission',      { shade: true }), cell('PM → Instructor', { shade: true }), cell('End of Day 3', { shade: true }), cell('LMS upload', { shade: true }), cell('ZIP + PDF', { shade: true })]),
  ]),

  h2('8.2 Stakeholder Communication Requirements'),
  bullet('Course Instructor: receives progress report (Day 2) and final deliverable (Day 3).'),
  bullet('Team Members: receive task assignments via tasks.md and git commit notifications.'),
  bullet('University IT Department (Sponsor): briefed via project charter; no daily involvement required.'),
  bullet('Students (End Users): informed via system UI; no direct communication needed during development.'),

  h2('8.3 Progress Communication'),
  p('Progress is communicated through:'),
  bullet('Git commit history: each commit message describes what was implemented and its current state.'),
  bullet('tasks.md: checkboxes updated as tasks complete — visible to all team members.'),
  bullet('npm test output: shared after each Day 2 / Day 3 session to confirm passing tests.'),

  h2('8.4 Sample Progress Report (End of Day 2)'),
  spacer(),
  table([
    trow([cell('Progress Report — Day 2', { header: true }), cell('', { header: true })]),
    trow([cell('Date',              { shade: true }), cell('Day 2 of 3', { shade: true })]),
    trow([cell('Prepared By'),       cell('Project Manager')]),
    trow([cell('Completed Today',    { shade: true }), cell('All 4 automated tests passing; frontend scaffold complete; Login, Register, StudentDashboard, SubmitComplaint, AdminDashboard pages implemented.', { shade: true })]),
    trow([cell('Issues'),            cell('R2 (Mongoose v9 / Jest 30 incompatibility) occurred and was resolved by downgrading to Mongoose v8.')]),
    trow([cell('Planned for Day 3',  { shade: true }), cell('AdminComplaintDetail, shared components polish, documentation, final git commit.', { shade: true })]),
    trow([cell('Overall Status'),    cell('ON TRACK — CPI 1.17, SPI 1.05')]),
  ]),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 9 — STAKEHOLDER MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const sec9 = [
  h1('9. Project Stakeholder Management'),

  h2('9.1 Stakeholder Register'),
  spacer(),
  table([
    trow([cell('ID', { header: true }), cell('Stakeholder', { header: true }), cell('Role', { header: true }), cell('Interest', { header: true }), cell('Influence', { header: true }), cell('Expectation', { header: true })]),
    trow([cell('S1', { shade: true }), cell('Course Instructor', { shade: true }), cell('Evaluator', { shade: true }), cell('High', { shade: true }), cell('High', { shade: true }), cell('Complete, working system + full report', { shade: true })]),
    trow([cell('S2'), cell('University IT Dept'), cell('Sponsor / User'), cell('High'), cell('Medium'), cell('Practical system that reduces manual workload')]),
    trow([cell('S3', { shade: true }), cell('Students (End Users)', { shade: true }), cell('Primary User', { shade: true }), cell('High', { shade: true }), cell('Low', { shade: true }), cell('Easy complaint submission + status tracking', { shade: true })]),
    trow([cell('S4'), cell('Campus Admin Staff'), cell('Secondary User'), cell('Medium'), cell('Medium'), cell('Efficient complaint management dashboard')]),
    trow([cell('S5', { shade: true }), cell('Development Team', { shade: true }), cell('Implementer', { shade: true }), cell('High', { shade: true }), cell('High', { shade: true }), cell('Clear requirements, manageable scope', { shade: true })]),
    trow([cell('S6'), cell('University Management'), cell('Governance'), cell('Low'), cell('Low'), cell('Compliance with IT policy; data privacy')]),
  ]),

  h2('9.2 Power / Interest Analysis'),
  spacer(),
  table([
    trow([cell('Stakeholder', { header: true }), cell('Power', { header: true }), cell('Interest', { header: true }), cell('Strategy', { header: true })]),
    trow([cell('Course Instructor',   { shade: true }), cell('High', { shade: true }), cell('High', { shade: true }), cell('Manage Closely — regular updates, full deliverables', { shade: true })]),
    trow([cell('University IT Dept'), cell('Medium'),          cell('High'),           cell('Keep Informed — demo working system')]),
    trow([cell('Students',            { shade: true }), cell('Low',  { shade: true }), cell('High', { shade: true }), cell('Keep Satisfied — intuitive UI, useful features', { shade: true })]),
    trow([cell('Campus Admin Staff'), cell('Medium'),          cell('Medium'),         cell('Keep Informed — walkthrough of admin portal')]),
    trow([cell('Development Team',    { shade: true }), cell('High', { shade: true }), cell('High', { shade: true }), cell('Manage Closely — daily coordination', { shade: true })]),
    trow([cell('University Mgmt'),    cell('High'),            cell('Low'),            cell('Monitor Only — no active management needed')]),
  ]),

  h2('9.3 Stakeholder Engagement'),
  bullet('Course Instructor: engaged through project charter submission, Day 2 progress report, and final delivery.'),
  bullet('IT Department: consulted during requirements phase to validate category list and admin workflow.'),
  bullet('Students: indirectly engaged through UX decisions (glass-morphism UI, field-level error messages, mobile responsiveness).'),
  bullet('Development team: engaged daily via stand-up, tasks.md, and git commits.'),

  h2('9.4 Stakeholder Monitoring'),
  p('Stakeholder engagement levels are monitored informally. The course instructor\'s feedback (if any) during the Day 2 interim check is incorporated before final submission. No formal stakeholder survey is conducted given the 3-day timeline.'),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 10 — PROCUREMENT MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const sec10 = [
  h1('10. Project Procurement Management'),

  h2('10.1 Required Resources'),
  spacer(),
  table([
    trow([cell('Resource', { header: true }), cell('Type', { header: true }), cell('Source', { header: true }), cell('Cost', { header: true })]),
    trow([cell('Node.js v22',        { shade: true }), cell('Runtime', { shade: true }), cell('nodejs.org (free)', { shade: true }), cell('PKR 0', { shade: true })]),
    trow([cell('MongoDB Community'),  cell('Database'),      cell('mongodb.com (free)'),       cell('PKR 0')]),
    trow([cell('Vite + React 18',     { shade: true }), cell('Frontend Framework', { shade: true }), cell('npmjs.com (open-source)', { shade: true }), cell('PKR 0', { shade: true })]),
    trow([cell('Express.js'),         cell('Backend Framework'),cell('npmjs.com (open-source)'),  cell('PKR 0')]),
    trow([cell('Mongoose v8',         { shade: true }), cell('ODM', { shade: true }), cell('npmjs.com (open-source)', { shade: true }), cell('PKR 0', { shade: true })]),
    trow([cell('jsonwebtoken'),        cell('Auth Library'),  cell('npmjs.com (open-source)'),  cell('PKR 0')]),
    trow([cell('bcryptjs',            { shade: true }), cell('Crypto Library', { shade: true }), cell('npmjs.com (open-source)', { shade: true }), cell('PKR 0', { shade: true })]),
    trow([cell('Jest + Supertest'),    cell('Test Framework'),cell('npmjs.com (open-source)'),  cell('PKR 0')]),
    trow([cell('VS Code / Kiro IDE',  { shade: true }), cell('IDE', { shade: true }), cell('Pre-installed (free)', { shade: true }), cell('PKR 0', { shade: true })]),
    trow([cell('Git'),                 cell('VCS'),           cell('Pre-installed (free)'),     cell('PKR 0')]),
    trow([cell('Laptop',              { shade: true }), cell('Hardware', { shade: true }), cell('Pre-owned', { shade: true }), cell('PKR 0', { shade: true })]),
  ]),

  h2('10.2 Procurement Requirement'),
  p('No formal procurement is required. All software dependencies are open-source and installed via npm. MongoDB Community Server is freely available. No hardware purchases are needed. No vendor contracts or purchase orders are raised.'),

  h2('10.3 Simple Procurement Plan'),
  bullet('Step 1: Download and install MongoDB Community Server 8.0 from mongodb.com (one-time, pre-development).'),
  bullet('Step 2: Run npm install in /backend and /frontend to fetch all npm dependencies.'),
  bullet('Step 3: No further procurement steps are needed.'),

  h2('10.4 Vendor Selection Criteria (If Applicable)'),
  p('Not applicable for this project. If the project were to be deployed to production, vendor selection criteria for a cloud host would include: monthly cost, free tier availability, MongoDB Atlas compatibility, Node.js LTS support, geographic data centre location (Pakistan region), and SLA uptime guarantee.'),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 11 — AGILE PROJECT MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const sec11 = [
  h1('11. Agile Project Management'),

  h2('11.1 Selected Approach: Scrumban'),
  p('The project adopts a Scrumban approach — a hybrid of Scrum and Kanban. Scrum provides the sprint structure (3 × 1-day sprints) and daily stand-ups. Kanban provides the visual task board and continuous flow for smaller tasks within a sprint day, without strict story-point estimates or velocity tracking.'),

  h2('11.2 Why Scrumban?'),
  bullet('The 3-day timeline is too short for full Scrum ceremonies (sprint planning, retrospective, review) but benefits from time-boxing.'),
  bullet('The team is small (1–2 people), so Kanban\'s low overhead suits the working style.'),
  bullet('Tasks vary widely in granularity — a Kanban board handles both hour-long micro-tasks and half-day feature blocks.'),
  bullet('Scrumban allows adapting to unexpected tasks (e.g., fixing the Mongoose/Jest version conflict) without disrupting a rigid sprint plan.'),

  h2('11.3 3-Day Sprint / Task Board'),
  spacer(),
  table([
    trow([cell('Sprint Day', { header: true }), cell('To Do', { header: true }), cell('In Progress', { header: true }), cell('Done', { header: true })]),
    trow([cell('Day 1 (Backend)', { shade: true }), cell('Models, Routes, Seed', { shade: true }), cell('Auth Middleware', { shade: true }), cell('Planning docs, Git init, Server setup', { shade: true })]),
    trow([cell('Day 2 (Frontend)'), cell('Admin pages, Shared components'), cell('Student pages, Auth pages'), cell('Tests (4/4 pass), Frontend scaffold')]),
    trow([cell('Day 3 (QA + Docs)', { shade: true }), cell('Report sections 8–12', { shade: true }), cell('Report sections 1–7', { shade: true }), cell('Smoke test, All tests pass, Report cover + TOC', { shade: true })]),
  ]),

  h2('11.4 Agile Mindset and Servant Leadership'),
  bullet('Individuals and interactions over processes and tools: daily stand-ups replace formal status reports.'),
  bullet('Working software over comprehensive documentation: the app is delivered first; this report complements it.'),
  bullet('Responding to change over following a plan: when Mongoose v9 broke Jest, the plan was immediately adjusted.'),
  bullet('Servant leadership: the project manager removes blockers (dependency issues, unclear requirements) so developers can focus on building.'),

  h2('11.5 Managing Uncertainty and Changing Requirements'),
  bullet('The requirements.md document is the baseline; any change requires a new entry in tasks.md and approval.'),
  bullet('The tasks.md checklist is reviewed daily — incomplete items are either moved to the next day or descoped.'),
  bullet('Technical spikes (e.g., testing a library compatibility) are time-boxed to 30 minutes before a decision is made.'),
  bullet('The MoSCoW matrix (Section 5.5) is used to drop "Could Have" items if time runs short.'),

  h2('11.6 Hybrid Approach Suitability'),
  p('A hybrid Waterfall + Agile approach would be suitable for a larger version of this project with a team of 5+ and a 4–6 week timeline. The Waterfall component (up-front requirements, design docs, formal sign-off) handles stakeholder alignment and academic documentation requirements. The Agile component (daily sprints, continuous integration, iterative UI refinement) handles the fast-moving implementation. For the current 3-day, 2-person project, pure Scrumban is optimal.'),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   SECTION 12 — EXECUTION, MONITORING AND CLOSING
   ═══════════════════════════════════════════════════════════════ */
const sec12 = [
  h1('12. Project Execution, Monitoring and Closing'),

  h2('12.1 Project Execution'),
  p('The project was executed across 3 development days following the schedule in Section 3.6:'),
  bullet('Day 1: Backend was fully implemented — Express server, 4 Mongoose models, JWT auth, student routes, admin routes, seed script.'),
  bullet('Day 2: 4 automated tests were written and passed. The full React frontend was implemented — Login (role tabs, pw toggle, field-level errors), Register, StudentDashboard, SubmitComplaint, AdminDashboard, AdminComplaintDetail, ComplaintDetail, all shared components (Navbar, Badges, Icons, CategoryIcon, AuthInput).'),
  bullet('Day 3: Smoke testing, defect fixes (SVG icon replacements, auth input dark background), documentation (README, this report), final git commits.'),

  h2('12.2 Actual Progress vs. Planned Schedule'),
  spacer(),
  table([
    trow([cell('Phase', { header: true }), cell('Planned Completion', { header: true }), cell('Actual Completion', { header: true }), cell('Variance', { header: true })]),
    trow([cell('Backend Models & Auth', { shade: true }), cell('End of Day 1',  { shade: true }), cell('End of Day 1', { shade: true }), cell('On time',    { shade: true })]),
    trow([cell('Student & Admin Routes'), cell('End of Day 1'), cell('End of Day 1'), cell('On time')]),
    trow([cell('Automated Tests',  { shade: true }), cell('Start of Day 2', { shade: true }), cell('Mid Day 2 (+1 hr delay due to Mongoose/Jest fix)', { shade: true }), cell('+1 hr', { shade: true })]),
    trow([cell('Frontend Scaffold'), cell('Start of Day 2'), cell('Start of Day 2'), cell('On time')]),
    trow([cell('All Pages Built',  { shade: true }), cell('End of Day 2',  { shade: true }), cell('End of Day 2', { shade: true }), cell('On time',    { shade: true })]),
    trow([cell('Testing + Fixes'),  cell('Day 3 morning'),  cell('Day 3 morning'), cell('On time')]),
    trow([cell('Documentation',    { shade: true }), cell('Day 3',         { shade: true }), cell('Day 3',       { shade: true }), cell('On time',    { shade: true })]),
  ]),

  h2('12.3 Change Management and Integrated Change Control'),
  p('One significant change was triggered during execution:'),
  bullet('Change: Mongoose v9 (originally installed) was incompatible with Jest 30, causing all 4 tests to fail with "Missing required sub-document \'driver\'" error.'),
  bullet('Impact Assessment: 4 out of 4 tests failing; core deliverable at risk.'),
  bullet('Decision: Downgrade mongoose to v8 (mongoose@8) — a one-command fix that resolved the issue without changing any application code.'),
  bullet('Approval: Team lead approved; recorded in git commit "fix: downgrade mongoose to v8 for Jest 30 compatibility; all 4 tests pass".'),
  bullet('No other change requests were raised during the project.'),

  h2('12.4 Application Screenshots (Described)'),
  p('The following screens are available in the working application:'),
  bullet('Login Page: Deep navy gradient background with animated orbs; glass-morphism card; role tabs (Student / Admin); email and password fields with dark background, SVG icons, password show/hide toggle; violet submit button.'),
  bullet('Register Page: Same glass style; password strength bar; field-level validation errors.'),
  bullet('Student Dashboard: Navbar with campus building SVG logo; 4 animated stat cards (Total, Pending, In Progress, Resolved); complaint table with SVG priority and status badges, category chips with SVG icons.'),
  bullet('Submit Complaint: Category tile picker with coloured SVG icons; priority card selector (Low/Medium/High with SVG); real-time field validation; SVG send button.'),
  bullet('Admin Dashboard: Summary stat cards by status and category (clickable to filter); filters bar; full complaints table with Manage button.'),
  bullet('Admin Complaint Detail: Two-column layout; status toggle buttons with SVG icons; remarks textarea; sticky status history timeline with SVG clock icon.'),

  h2('12.5 Test Results'),
  spacer(),
  table([
    trow([cell('Test', { header: true }), cell('Command', { header: true }), cell('Result', { header: true })]),
    trow([cell('Test 1 — Valid complaint → Pending',    { shade: true }), cell('npm test', { shade: true }), cell('PASS ✓', { shade: true })]),
    trow([cell('Test 2 — Admin updates status to Resolved'), cell('npm test'), cell('PASS ✓')]),
    trow([cell('Test 3 — Empty description rejected (400)', { shade: true }), cell('npm test', { shade: true }), cell('PASS ✓', { shade: true })]),
    trow([cell('Test 4 — Student blocked from admin route (403)'), cell('npm test'), cell('PASS ✓')]),
    trow([cell('Seed Script',                           { shade: true }), cell('npm run seed', { shade: true }), cell('PASS ✓ (admin + 5 categories created)', { shade: true })]),
    trow([cell('Vite Production Build'),                 cell('npm run build'), cell('PASS ✓ (0 errors, 0 warnings)')]),
    trow([cell('Manual Smoke Test',                     { shade: true }), cell('Browser E2E', { shade: true }), cell('PASS ✓ (all user stories verified)', { shade: true })]),
  ]),

  h2('12.6 Final Project Closure Report'),
  spacer(),
  table([
    trow([cell('Closure Report', { header: true }), cell('', { header: true })]),
    trow([cell('Project Name',     { shade: true }), cell('Campus Complaint and Maintenance Management System', { shade: true })]),
    trow([cell('Completion Date'),  cell('Day 3')]),
    trow([cell('Delivered By',      { shade: true }), cell('Student Project Team', { shade: true })]),
    trow([cell('Deliverables Completed'), cell('Full-stack app, seed script, 4 passing tests, README, planning docs, PM report, 7 git commits')]),
    trow([cell('Tests Passed',      { shade: true }), cell('4/4 automated tests + 1 build test + manual smoke test', { shade: true })]),
    trow([cell('Budget Used'),       cell('PKR 800 of PKR 920 budgeted (CPI 1.17 — under budget)')]),
    trow([cell('Schedule',           { shade: true }), cell('3 days as planned (SPI 1.05 — slightly ahead)', { shade: true })]),
    trow([cell('Scope Delivered'),   cell('100% of Must Have and Should Have requirements delivered')]),
    trow([cell('Risks Triggered',    { shade: true }), cell('R2 (Mongoose/Jest conflict) — resolved; R4 (autofill) — resolved', { shade: true })]),
    trow([cell('Sign-off Status'),   cell('Pending course instructor review')]),
  ]),

  h2('12.7 Lessons Learned'),
  bullet('Always verify dependency compatibility (ODM version vs test runner version) before beginning development.'),
  bullet('Pinning exact dependency versions in package.json prevents "works on my machine" issues.'),
  bullet('Browser autofill cannot be reliably overridden by CSS cascade alone — inline styles with !important and webkit-box-shadow override are necessary.'),
  bullet('Separating planning documents (requirements.md, design.md, tasks.md) before writing code significantly reduces ambiguity during implementation.'),
  bullet('Glass-morphism UI requires careful use of semi-transparent backgrounds — fully opaque inputs solve the bleed-through problem.'),
  bullet('A seed script with idempotency checks (skip if already exists) is safer than wiping the database on every run.'),

  h2('12.8 Future Improvements'),
  bullet('Add email verification on registration and a password reset flow.'),
  bullet('Implement pagination on complaint lists for scalability.'),
  bullet('Add file/image attachment support for complaints.'),
  bullet('Deploy to a cloud platform (e.g., Railway for Node.js + MongoDB Atlas free tier).'),
  bullet('Add a notification badge in the navbar when new complaints arrive (using polling or WebSockets).'),
  bullet('Implement a reporting module that exports complaint data to CSV or PDF.'),
  bullet('Add a student-facing complaint search/filter.'),
  bullet('Extend to support multiple campuses or departments (multi-tenancy).'),
  pageBreak(),
];

/* ═══════════════════════════════════════════════════════════════
   ASSEMBLE DOCUMENT
   ═══════════════════════════════════════════════════════════════ */

const doc = new Document({
  creator:  'Campus Complaint System — Student Project',
  title:    'Project Management Report',
  subject:  'Campus Complaint and Maintenance Management System',
  styles: {
    default: {
      document: {
        run: { font: 'Calibri', size: 24 },
      },
    },
    paragraphStyles: [
      {
        id: 'Heading1',
        name: 'Heading 1',
        basedOn: 'Normal',
        next: 'Normal',
        run: { size: 36, bold: true, color: NAVY, font: 'Calibri' },
        paragraph: { spacing: { before: 400, after: 160 } },
      },
      {
        id: 'Heading2',
        name: 'Heading 2',
        basedOn: 'Normal',
        next: 'Normal',
        run: { size: 28, bold: true, color: INDIGO, font: 'Calibri' },
        paragraph: { spacing: { before: 280, after: 120 } },
      },
      {
        id: 'Heading3',
        name: 'Heading 3',
        basedOn: 'Normal',
        next: 'Normal',
        run: { size: 24, bold: true, color: '334155', font: 'Calibri' },
        paragraph: { spacing: { before: 200, after: 80 } },
      },
    ],
  },
  sections: [{
    properties: {
      page: {
        margin: {
          top:    convertInchesToTwip(1),
          bottom: convertInchesToTwip(1),
          left:   convertInchesToTwip(1.2),
          right:  convertInchesToTwip(1),
        },
      },
    },
    children: [
      ...coverPage,
      ...sec1,
      ...sec2,
      ...sec3,
      ...sec4,
      ...sec5,
      ...sec6,
      ...sec7,
      ...sec8,
      ...sec9,
      ...sec10,
      ...sec11,
      ...sec12,
    ],
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  const outPath = path.join(__dirname, 'Project_Management_Report.docx');
  fs.writeFileSync(outPath, buffer);
  console.log('✓ Report generated:', outPath);
}).catch((err) => {
  console.error('Error generating report:', err.message);
  process.exit(1);
});
