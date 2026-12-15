'use strict';
/**
 * Project Management Report Generator
 * Compatible with docx v9
 * Run: node generate_report.js
 * Output: Project_Management_Report.docx
 */

const path = require('path');
const fs   = require('fs');
const {
  Document, Packer,
  Paragraph, TextRun,
  Table, TableRow, TableCell,
  HeadingLevel, AlignmentType,
  WidthType, BorderStyle,
  ShadingType, PageBreak,
  convertInchesToTwip,
} = require('./node_modules/docx');

/* ── colour constants ─────────────────────────────────────── */
const C_NAVY   = '1E3A5F';
const C_INDIGO = '4F46E5';
const C_SLATE  = '334155';
const C_BODY   = '1E293B';
const C_MUTED  = '64748B';
const C_WHITE  = 'FFFFFF';
const C_HEADER = '1E3A5F';   // table header bg
const C_STRIPE = 'F1F5F9';   // alternating row bg

/* ── paragraph helpers ────────────────────────────────────── */
const H1 = (txt) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  children: [new TextRun({ text: txt, bold: true, size: 36, color: C_NAVY, font: 'Calibri' })],
  spacing: { before: 480, after: 200 },
});

const H2 = (txt) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  children: [new TextRun({ text: txt, bold: true, size: 28, color: C_INDIGO, font: 'Calibri' })],
  spacing: { before: 320, after: 140 },
});

const H3 = (txt) => new Paragraph({
  heading: HeadingLevel.HEADING_3,
  children: [new TextRun({ text: txt, bold: true, size: 24, color: C_SLATE, font: 'Calibri' })],
  spacing: { before: 200, after: 100 },
});

const P = (txt) => new Paragraph({
  children: [new TextRun({ text: txt, size: 22, color: C_BODY, font: 'Calibri' })],
  spacing: { after: 120 },
});

const BOLD = (txt) => new TextRun({ text: txt, bold: true, size: 22, color: C_BODY, font: 'Calibri' });
const RUN  = (txt) => new TextRun({ text: txt, size: 22, color: C_BODY, font: 'Calibri' });

const PARA = (...runs) => new Paragraph({ children: runs, spacing: { after: 120 } });

const BULLET = (txt) => new Paragraph({
  children: [new TextRun({ text: txt, size: 22, color: C_BODY, font: 'Calibri' })],
  bullet: { level: 0 },
  spacing: { after: 80 },
});

const SUB = (txt) => new Paragraph({
  children: [new TextRun({ text: txt, size: 22, color: C_BODY, font: 'Calibri' })],
  bullet: { level: 1 },
  spacing: { after: 60 },
});

const GAP = () => new Paragraph({ children: [new TextRun('')], spacing: { after: 120 } });

const BR = () => new Paragraph({ children: [new PageBreak()] });

/* ── table helpers ────────────────────────────────────────── */
const CELL = (txt, isHeader, isStripe) => {
  const bg = isHeader ? C_HEADER : isStripe ? C_STRIPE : C_WHITE;
  const textColor = isHeader ? C_WHITE : C_BODY;
  return new TableCell({
    children: [new Paragraph({
      children: [new TextRun({
        text: String(txt),
        size: 20,
        bold: isHeader,
        color: textColor,
        font: 'Calibri',
      })],
      spacing: { before: 80, after: 80 },
    })],
    shading: { type: ShadingType.SOLID, color: bg },
    margins: { top: 80, bottom: 80, left: 140, right: 140 },
  });
};

const ROW = (cells, isHeader, isStripe) =>
  new TableRow({ children: cells.map(c => CELL(c, isHeader, isStripe)) });

const TABLE = (headers, rows) => {
  const trows = [ROW(headers, true, false)];
  rows.forEach((r, i) => trows.push(ROW(r, false, i % 2 === 0)));
  return new Table({
    rows: trows,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top:    { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
      left:   { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
      right:  { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
      insideH:{ style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
      insideV:{ style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
    },
  });
};

/* ════════════════════════════════════════════════════════════
   COVER PAGE
   ════════════════════════════════════════════════════════════ */
const cover = [
  new Paragraph({ children: [new TextRun('')], spacing: { before: 1200 } }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'PROJECT MANAGEMENT REPORT', bold: true, size: 56, color: C_NAVY, font: 'Calibri', allCaps: true })],
    spacing: { after: 240 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Campus Complaint and Maintenance Management System', bold: true, size: 36, color: C_INDIGO, font: 'Calibri' })],
    spacing: { after: 480 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Course: Software Project Management', size: 24, color: C_MUTED, font: 'Calibri' })],
    spacing: { after: 120 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Date: December 2026', size: 24, color: C_MUTED, font: 'Calibri' })],
    spacing: { after: 120 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Full-Stack Web Application — MERN Stack (Local MongoDB)', size: 24, color: C_MUTED, font: 'Calibri' })],
    spacing: { after: 480 },
  }),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 1 — INITIATION
   ════════════════════════════════════════════════════════════ */
const s1 = [
  H1('1.  Project Introduction and Initiation'),

  H2('1.1  Project Introduction and Background'),
  P('Universities face significant operational challenges managing campus infrastructure. Students encounter broken equipment, non-functional internet connections, damaged furniture, and electrical faults daily. Without a centralised system, complaints are submitted informally through word-of-mouth or email, leading to lost requests, delayed responses, and student dissatisfaction.'),
  P('The Campus Complaint and Maintenance Management System is a full-stack web application that digitises this process. Students register, submit structured complaints, and track their lifecycle. Administrators view all complaints, filter them, update statuses, add remarks, and monitor summary statistics from a single dashboard.'),
  P('The system uses Node.js with Express on the backend, MongoDB Community Server 8.0 as the local database, and React 18 (Vite) on the frontend, with JWT-based role authentication separating students from administrators.'),

  H2('1.2  Problem Statement'),
  P('Campus maintenance departments lack a unified digital channel for infrastructure issue reporting. Existing informal processes result in:'),
  BULLET('Complaints lost with no audit trail or accountability.'),
  BULLET('No visibility for students on whether their complaint was received or acted upon.'),
  BULLET('No priority classification — critical electrical faults treated the same as minor cosmetic issues.'),
  BULLET('Administrative staff cannot filter, sort, or summarise complaint data for reporting.'),
  BULLET('No historical maintenance activity record per location or category.'),

  H2('1.3  Project Objectives'),
  BULLET('Provide students with an authenticated portal to submit and track maintenance complaints.'),
  BULLET('Provide administrators with a dashboard to view, filter, prioritise, and resolve complaints.'),
  BULLET('Enforce a formal status lifecycle: Pending -> In Progress -> Resolved with full audit history.'),
  BULLET('Classify complaints by category (Classroom, Laboratory, Furniture, Electricity, Internet) and priority (Low, Medium, High).'),
  BULLET('Allow administrators to attach remarks to complaints for student visibility.'),
  BULLET('Generate summary statistics grouped by status and category.'),
  BULLET('Run entirely on local infrastructure with no cloud or external API dependencies.'),

  H2('1.4  Project Justification'),
  BULLET('Reduces complaint resolution time by eliminating manual handoff steps.'),
  BULLET('Creates an accountable, auditable record of every maintenance request.'),
  BULLET('Gives students real-time status visibility, reducing follow-up queries to staff.'),
  BULLET('Gives management data-driven insights into infrastructure hotspots.'),
  BULLET('Demonstrates full-stack development, database design, authentication, and project management skills.'),

  H2('1.5  Project Manager Responsibilities'),
  BULLET('Define and document project scope, schedule, and budget.'),
  BULLET('Assign tasks to team members and track progress via tasks.md.'),
  BULLET('Communicate project status to the supervisor and stakeholders.'),
  BULLET('Manage risks and implement mitigation strategies.'),
  BULLET('Ensure quality standards are met before delivery.'),
  BULLET('Conduct the final project review and produce the closure report.'),

  H2('1.6  Project Charter'),
  GAP(),
  TABLE(
    ['Field', 'Details'],
    [
      ['Project Name',      'Campus Complaint and Maintenance Management System'],
      ['Project Sponsor',   'University IT Department / Course Supervisor'],
      ['Project Manager',   'Student Team Lead'],
      ['Start Date',        'Day 1 (Sprint Day 1)'],
      ['End Date',          'Day 3 (Sprint Day 3)'],
      ['Budget',            'PKR 0 (open-source stack, local infrastructure)'],
      ['Approved By',       'Course Instructor'],
      ['Objective',         'Deliver a working full-stack complaint management web application within 3 development days.'],
      ['Success Criteria',  'All 4 automated tests pass; seed script creates admin and 5 categories; both student and admin portals are fully functional.'],
    ]
  ),

  H2('1.7  Organizational Structure and Project Environment'),
  P('The project uses a flat functional structure suitable for a small academic team. The environment consists entirely of locally hosted services:'),
  BULLET('MongoDB Community Server 8.0 running as a Windows service on localhost:27017.'),
  BULLET('Node.js 22 with Express serving the REST API on port 5000.'),
  BULLET('React 18 Vite development server on port 3000 with API proxy configured.'),
  BULLET('No external cloud services, no third-party APIs, no paid dependencies.'),

  H2('1.8  Project Team Composition and Responsibilities'),
  GAP(),
  TABLE(
    ['Role', 'Responsibility', 'Member'],
    [
      ['Project Manager',    'Planning, coordination, reporting',                  'Team Lead'],
      ['Backend Developer',  'Express API, Mongoose models, JWT auth, tests',      'Developer 1'],
      ['Frontend Developer', 'React pages, CSS theme, Axios integration',          'Developer 2'],
      ['Database Designer',  'Schema design, seed script, indexes',                'Developer 1'],
      ['QA / Tester',        'Jest + Supertest tests, manual smoke testing',       'Developer 2'],
      ['Documentation',      'Report writing, README, design docs',                'All Members'],
    ]
  ),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 2 — SCOPE
   ════════════════════════════════════════════════════════════ */
const s2 = [
  H1('2.  Project Scope Management'),

  H2('2.1  Project Scope Statement'),
  P('The project delivers a web-based complaint management system for a university campus covering user authentication, student-side complaint submission and tracking, and administrator-side complaint management and reporting. The system is strictly self-contained with no cloud, email, payment, or AI/ML components.'),

  H2('2.2  Functional Requirements'),
  BULLET('FR-01: Students can register with name, email, and password.'),
  BULLET('FR-02: Students and admins can log in; JWT token is issued on success.'),
  BULLET('FR-03: Students can submit complaints with category, title, description, location, and priority.'),
  BULLET('FR-04: Students can view the list and detail of their own complaints only.'),
  BULLET('FR-05: Admins can view all complaints with filter by status and category.'),
  BULLET('FR-06: Admins can update complaint status (Pending / In Progress / Resolved).'),
  BULLET('FR-07: Every status change is recorded in the StatusHistory collection.'),
  BULLET('FR-08: Admins can add or edit a text remark visible to the student.'),
  BULLET('FR-09: Admin dashboard shows complaint counts grouped by status and by category.'),
  BULLET('FR-10: A seed script creates the admin account and 5 complaint categories idempotently.'),

  H2('2.3  Non-Functional Requirements'),
  BULLET('NFR-01: Passwords stored as bcrypt hashes (salt rounds = 10). Never plain text.'),
  BULLET('NFR-02: JWT tokens expire after 7 days.'),
  BULLET('NFR-03: API responds in under 500 ms for all standard operations on local hardware.'),
  BULLET('NFR-04: Frontend builds without errors using Vite production build.'),
  BULLET('NFR-05: All 4 automated tests pass with npm test.'),
  BULLET('NFR-06: UI is usable on screens 360 px wide and above.'),

  H2('2.4  In-Scope Features'),
  BULLET('User authentication (register, login) with role-based JWT.'),
  BULLET('Student complaint submission form with all required fields.'),
  BULLET('Student complaint list and detail view with status history timeline.'),
  BULLET('Admin dashboard with summary stats, filters, and complaint table.'),
  BULLET('Admin complaint detail with status update and remarks.'),
  BULLET('StatusHistory audit log per complaint.'),
  BULLET('Seed script for admin account and 5 categories.'),
  BULLET('4 automated backend tests (Jest + Supertest).'),
  BULLET('Glass-morphism UI with SVG icons and priority/status badges.'),

  H2('2.5  Out-of-Scope Features'),
  BULLET('Email notifications or SMS alerts.'),
  BULLET('File or image attachments on complaints.'),
  BULLET('Payment or procurement modules.'),
  BULLET('AI-based complaint categorisation or prioritisation.'),
  BULLET('Mobile native application (iOS / Android).'),
  BULLET('Cloud deployment or MongoDB Atlas.'),
  BULLET('Third-party integrations (Slack, Jira, ticketing systems).'),

  H2('2.6  Work Breakdown Structure (WBS)'),
  GAP(),
  TABLE(
    ['WBS ID', 'Deliverable', 'Sub-tasks'],
    [
      ['1.0', 'Planning',           'requirements.md, design.md, tasks.md, git init'],
      ['2.0', 'Backend Setup',      'Express server, Mongoose connection, .env, package.json scripts'],
      ['2.1', 'Models',             'User, Category, Complaint, StatusHistory schemas'],
      ['2.2', 'Auth Routes',        '/register, /login, /categories, JWT, bcrypt'],
      ['2.3', 'Student Routes',     'GET /complaints, POST /complaints, GET /complaints/:id'],
      ['2.4', 'Admin Routes',       'GET/PATCH /admin/complaints, GET /admin/summary, GET /admin/categories'],
      ['2.5', 'Seed Script',        'Admin account + 5 categories (idempotent)'],
      ['2.6', 'Automated Tests',    '4 Jest+Supertest tests: CRUD, validation, role guard'],
      ['3.0', 'Frontend Setup',     'Vite scaffold, Axios instance, React Router, global CSS'],
      ['3.1', 'Auth Pages',         'Login (role tabs, field errors, pw toggle), Register'],
      ['3.2', 'Student Pages',      'StudentDashboard, SubmitComplaint, ComplaintDetail'],
      ['3.3', 'Admin Pages',        'AdminDashboard, AdminComplaintDetail'],
      ['3.4', 'Shared Components',  'Navbar, Badges, CategoryIcon, Icons, AuthInput, ProtectedRoute'],
      ['4.0', 'Documentation',      'README.md, planning docs, this PM report'],
      ['5.0', 'Testing & Closure',  'Run tests, seed DB, smoke test, final git commit'],
    ]
  ),

  H2('2.7  Project Deliverables'),
  BULLET('Working full-stack web application (backend + frontend).'),
  BULLET('MongoDB seed script (seed.js).'),
  BULLET('Automated test suite with 4 passing Jest + Supertest tests.'),
  BULLET('README.md with exact run commands.'),
  BULLET('requirements.md, design.md, tasks.md planning documents.'),
  BULLET('This Project Management Report.'),
  BULLET('Git repository with 7+ commits showing incremental progress.'),

  H2('2.8  Scope Validation and Control'),
  P('Scope validation is performed at the end of each sprint day by running npm test and conducting a manual smoke test covering all user stories. Any deviation from requirements.md is logged and reviewed.'),
  P('Scope control is enforced by the tasks.md checklist. Any addition to scope requires explicit approval from the project manager and must be reflected in an updated tasks.md entry and a new git commit.'),

  H2('2.9  Project Limitations'),
  BULLET('The system runs only on a machine with MongoDB Community Server installed locally.'),
  BULLET('No email verification — accounts are trusted on submission.'),
  BULLET('The admin account cannot be created through the UI; it requires running the seed script.'),
  BULLET('No pagination on complaint lists — performance degrades with very large datasets.'),
  BULLET('No file attachments — complaints are text-only.'),
  BULLET('No self-service password reset mechanism.'),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 3 — TIME
   ════════════════════════════════════════════════════════════ */
const s3 = [
  H1('3.  Project Time Management'),

  H2('3.1  Project Activities'),
  BULLET('A1  Write requirements, design, and tasks documents'),
  BULLET('A2  Initialise git repository and project folders'),
  BULLET('A3  Set up Express server, Mongoose connection, .env'),
  BULLET('A4  Create 4 Mongoose models'),
  BULLET('A5  Implement auth routes (register, login, categories)'),
  BULLET('A6  Implement auth middleware (verifyToken, requireRole)'),
  BULLET('A7  Implement student complaint routes'),
  BULLET('A8  Implement admin complaint routes'),
  BULLET('A9  Write and validate seed script'),
  BULLET('A10 Write 4 automated Jest + Supertest tests'),
  BULLET('A11 Scaffold React + Vite frontend, install dependencies'),
  BULLET('A12 Create Axios instance, App.jsx routing, global CSS'),
  BULLET('A13 Build Login and Register pages'),
  BULLET('A14 Build Student Dashboard and Complaint Detail pages'),
  BULLET('A15 Build Submit Complaint page'),
  BULLET('A16 Build Admin Dashboard and Admin Complaint Detail pages'),
  BULLET('A17 Build shared components (Navbar, Badges, Icons, etc.)'),
  BULLET('A18 Run all tests; conduct manual smoke testing; fix defects'),
  BULLET('A19 Write README and generate project report'),
  BULLET('A20 Final git commits and project closure'),

  H2('3.2  Activity Sequencing and Dependencies'),
  GAP(),
  TABLE(
    ['Activity', 'Depends On', 'Type'],
    [
      ['A1  Planning',                '—',              'Start'],
      ['A2  Git Init',                'A1',             'FS'],
      ['A3  Backend Setup',           'A2',             'FS'],
      ['A4  Models',                  'A3',             'FS'],
      ['A5  Auth Routes',             'A4, A6',         'FS'],
      ['A6  Middleware',              'A4',             'FS'],
      ['A7  Student Routes',          'A5',             'FS'],
      ['A8  Admin Routes',            'A5',             'FS'],
      ['A9  Seed Script',             'A4',             'FS'],
      ['A10 Tests',                   'A7, A8',         'FS'],
      ['A11 Frontend Scaffold',       'A2',             'SS'],
      ['A12 Axios + Routing',         'A11',            'FS'],
      ['A13 Auth Pages',              'A12',            'FS'],
      ['A14 Student Pages',           'A12, A7',        'FS'],
      ['A15 Submit Page',             'A14',            'FS'],
      ['A16 Admin Pages',             'A12, A8',        'FS'],
      ['A17 Shared Components',       'A13',            'SS'],
      ['A18 Testing',                 'A10, A16, A17',  'FS'],
      ['A19 Documentation',           'A18',            'FS'],
      ['A20 Closure',                 'A19',            'FS'],
    ]
  ),
  P('FS = Finish-to-Start,  SS = Start-to-Start'),

  H2('3.3  Activity Duration Estimates'),
  GAP(),
  TABLE(
    ['Activity', 'Duration (hrs)', 'Sprint Day'],
    [
      ['A1  Planning',                '1.0',  'Day 1'],
      ['A2  Git Init',                '0.25', 'Day 1'],
      ['A3  Backend Setup',           '0.5',  'Day 1'],
      ['A4  Models',                  '1.0',  'Day 1'],
      ['A5  Auth Routes',             '1.0',  'Day 1'],
      ['A6  Middleware',              '0.5',  'Day 1'],
      ['A7  Student Routes',          '1.0',  'Day 1'],
      ['A8  Admin Routes',            '1.5',  'Day 1'],
      ['A9  Seed Script',             '0.5',  'Day 1'],
      ['A10 Tests',                   '1.5',  'Day 2'],
      ['A11-A12 Frontend Setup',      '1.0',  'Day 2'],
      ['A13 Auth Pages',              '1.5',  'Day 2'],
      ['A14-A15 Student Pages',       '2.0',  'Day 2'],
      ['A16 Admin Pages',             '2.0',  'Day 2'],
      ['A17 Shared Components',       '1.5',  'Day 2'],
      ['A18 Testing + Fixes',         '2.0',  'Day 3'],
      ['A19 Documentation',           '3.0',  'Day 3'],
      ['A20 Final Commits + Closure', '0.5',  'Day 3'],
      ['TOTAL',                       '~22.25 hrs', '3 Days'],
    ]
  ),

  H2('3.4  Gantt Chart'),
  P('Each cell represents approximately 2 hours of work. Filled cells (####) indicate active work for that activity on that day.'),
  GAP(),
  TABLE(
    ['Activity', 'Day 1', 'Day 2', 'Day 3'],
    [
      ['Planning & Git Init',          '####',         '',             ''],
      ['Backend Models & Auth',        '####  ####',   '',             ''],
      ['Student & Admin Routes',       '####  ####',   '',             ''],
      ['Seed Script',                  '##',           '',             ''],
      ['Automated Tests',              '',             '####',         ''],
      ['Frontend Scaffold + CSS',      '',             '####',         ''],
      ['Auth Pages',                   '',             '####',         ''],
      ['Student Pages',                '',             '####  ####',   ''],
      ['Admin Pages',                  '',             '####  ####',   ''],
      ['Shared Components',            '',             '####',         ''],
      ['Testing & Defect Fixes',       '',             '',             '####  ####'],
      ['Documentation & Report',       '',             '',             '####  ####'],
      ['Final Commits & Closure',      '',             '',             '##'],
    ]
  ),

  H2('3.5  3-Day Project Schedule'),
  PARA(BOLD('Day 1 — Backend Core:')),
  BULLET('Hours 1-2:   Planning documents, git repository initialisation.'),
  BULLET('Hours 2-4:   Express setup, Mongoose models, .env configuration.'),
  BULLET('Hours 4-6:   Auth routes, JWT middleware, role guard.'),
  BULLET('Hours 6-8:   Student routes, admin routes, seed script.'),
  PARA(BOLD('Day 2 — Frontend + Tests:')),
  BULLET('Hours 1-2:   Jest tests (all 4 passing), Vite scaffold, Axios instance.'),
  BULLET('Hours 2-4:   Login/Register pages, ProtectedRoute, global CSS theme.'),
  BULLET('Hours 4-6:   Student Dashboard, SubmitComplaint, ComplaintDetail.'),
  BULLET('Hours 6-8:   Admin Dashboard, AdminComplaintDetail, shared components.'),
  PARA(BOLD('Day 3 — QA, Documentation, Closure:')),
  BULLET('Hours 1-3:   Run all tests, manual smoke testing, fix defects.'),
  BULLET('Hours 3-6:   README.md, project management report.'),
  BULLET('Hours 6-8:   Final git commits, project closure.'),

  H2('3.6  Schedule Control'),
  BULLET('Re-prioritise: defer optional UI polish to protect core functionality delivery.'),
  BULLET('Parallel work: frontend scaffolding starts on Day 1 evening alongside backend completion.'),
  BULLET('Daily check: compare completed tasks against tasks.md checklist at the start of each day.'),
  BULLET('Time-box: each module has a fixed time allocation; unfinished work is flagged but core deliverables are protected.'),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 4 — COST
   ════════════════════════════════════════════════════════════ */
const s4 = [
  H1('4.  Project Cost Management'),

  H2('4.1  Cost Estimates'),
  GAP(),
  TABLE(
    ['Resource', 'Type', 'Cost (PKR)'],
    [
      ['Developer 1 (Backend)',        'Human Resource',    '0 (academic project)'],
      ['Developer 2 (Frontend)',       'Human Resource',    '0'],
      ['MongoDB Community Server',     'Software License',  '0 (free / open-source)'],
      ['Node.js / npm / Vite / React', 'Software License',  '0'],
      ['Jest + Supertest',             'Test Framework',    '0'],
      ['VS Code / Kiro IDE',           'IDE',               '0'],
      ['Git',                          'Version Control',   '0'],
      ['Laptop / Dev Machine',         'Hardware',          '0 (pre-owned)'],
      ['Internet Connection',          'Utility',           '~PKR 500 (3-day share)'],
      ['Electricity',                  'Utility',           '~PKR 300 (3 days)'],
      ['TOTAL',                        '',                  'PKR 800'],
    ]
  ),

  H2('4.2  Project Budget'),
  P('Total direct cost: PKR 800. No external service subscriptions, no cloud hosting fees, no paid APIs. The budget is effectively zero from an institutional perspective since the development machine is pre-owned and internet/electricity are shared utilities.'),

  H2('4.3  Contingency and Management Reserves'),
  BULLET('Contingency Reserve (10%):  PKR 80 — covers unexpected utility spikes or minor consumables.'),
  BULLET('Management Reserve (5%):    PKR 40 — held for supervisor-directed scope additions.'),
  BULLET('Total Budget with Reserves: PKR 920.'),

  H2('4.4  Cost Control'),
  P('Since direct monetary cost is negligible, cost control translates to effort/time control:'),
  BULLET('Track hours spent per activity against estimates in Section 3.3.'),
  BULLET('Avoid scope creep — adding new features increases effort without authorisation.'),
  BULLET('Use open-source libraries only; evaluate npm package size and license before adding.'),

  H2('4.5  Earned Value Management (EVM) Example'),
  P('Assume the 3-day project has a total Budget At Completion (BAC) of PKR 800. Measured at the end of Day 2:'),
  GAP(),
  TABLE(
    ['EVM Metric', 'Formula', 'Value', 'Interpretation'],
    [
      ['Planned Value (PV)',     'BAC x % planned complete', 'PKR 533 (66.6%)', 'Work planned by end of Day 2'],
      ['Earned Value (EV)',      'BAC x % actual complete',  'PKR 560 (70%)',   'Slightly ahead of schedule'],
      ['Actual Cost (AC)',       'Actual effort cost',       'PKR 480',         'Less than planned spend'],
      ['Cost Variance (CV)',     'EV minus AC',              '+PKR 80',         'Under budget (positive)'],
      ['Schedule Variance (SV)', 'EV minus PV',              '+PKR 27',         'Ahead of schedule (positive)'],
      ['CPI',                    'EV / AC',                  '1.17',            '>1 means cost efficient'],
      ['SPI',                    'EV / PV',                  '1.05',            '>1 means ahead of schedule'],
    ]
  ),
  P('CPI = 1.17 and SPI = 1.05 indicate the project is both under budget and slightly ahead of schedule at Day 2, reflecting efficient use of time on backend development tasks.'),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 5 — QUALITY
   ════════════════════════════════════════════════════════════ */
const s5 = [
  H1('5.  Project Quality Management'),

  H2('5.1  Quality Standards'),
  BULLET('All 4 automated tests must pass with exit code 0.'),
  BULLET('Vite production build must complete without errors or warnings.'),
  BULLET('API validation must reject empty/whitespace title and description with HTTP 400.'),
  BULLET('Role-based access control must return HTTP 403 for unauthorised role access.'),
  BULLET('Passwords must be stored as bcrypt hashes — never plain text.'),
  BULLET('JWT tokens must be verified on every protected route.'),
  BULLET('Code is committed in logical increments with descriptive commit messages.'),

  H2('5.2  Quality Assurance Plan'),
  BULLET('Code review: each feature is reviewed by the other developer before integrating.'),
  BULLET('Automated tests run on every significant commit (npm test).'),
  BULLET('Frontend build check: npm run build in /frontend to catch JSX and import errors.'),
  BULLET('Manual walkthrough of all user stories before final commit.'),
  BULLET('README verified by running the exact commands listed and confirming expected output.'),

  H2('5.3  Quality Control Plan'),
  BULLET('Run npm test in /backend before each commit to detect regressions.'),
  BULLET('Run npm run build in /frontend to catch compile errors.'),
  BULLET('Manual smoke test: register student -> submit complaint -> admin login -> update status -> verify student sees Resolved.'),
  BULLET('Verify StatusHistory has an entry for every status change.'),

  H2('5.4  Test Cases'),
  GAP(),
  TABLE(
    ['TC#', 'Test Name', 'Input', 'Expected Result', 'Actual Result', 'Status'],
    [
      ['TC-01', 'Valid complaint saved as Pending',   'Valid JWT + complete complaint body',          'HTTP 201, status=Pending, StatusHistory entry created', 'HTTP 201, Pending',  'PASS'],
      ['TC-02', 'Admin updates status to Resolved',   'Admin JWT + status=Resolved',                 'HTTP 200, status=Resolved, StatusHistory entry',        'HTTP 200, Resolved', 'PASS'],
      ['TC-03', 'Empty description rejected',         'Student JWT + description = "   " (spaces)',  'HTTP 400, message contains "description"',              'HTTP 400',           'PASS'],
      ['TC-04', 'Student blocked from admin route',   'Student JWT + GET /api/admin/complaints',     'HTTP 403 Forbidden',                                    'HTTP 403',           'PASS'],
      ['TC-05', 'Login with wrong role tab',          'Admin email on Student tab in UI',            'Frontend error: switch to Admin tab',                   'Error shown',        'PASS'],
      ['TC-06', 'Seed script idempotency',            'Run seed.js twice',                           'Second run reports Admin already exists',               'Correct message',    'PASS'],
    ]
  ),

  H2('5.5  MoSCoW Prioritisation Matrix'),
  GAP(),
  TABLE(
    ['Feature', 'Priority', 'Rationale'],
    [
      ['JWT Authentication',           'Must Have',   'Core security requirement'],
      ['Student complaint submission',  'Must Have',   'Primary user workflow'],
      ['Admin status update',           'Must Have',   'Core admin workflow'],
      ['StatusHistory audit log',       'Must Have',   'Required by specification'],
      ['Complaint priority (Low/Med/High)', 'Should Have', 'Extra feature per spec'],
      ['Admin remarks',                 'Should Have', 'Extra feature per spec'],
      ['Summary dashboard',             'Should Have', 'Useful but not blocking'],
      ['Glass-morphism UI + SVG icons', 'Could Have',  'Polish, not functional'],
      ['Email notifications',           "Won't Have",  'Explicitly out of scope'],
      ['File attachments',              "Won't Have",  'Not required'],
    ]
  ),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 6 — RISK
   ════════════════════════════════════════════════════════════ */
const s6 = [
  H1('6.  Project Risk Management'),

  H2('6.1  Risk Identification'),
  BULLET('R1 - MongoDB service not running: Tests and app fail silently if MongoDB is not started.'),
  BULLET('R2 - Dependency version conflict: Mongoose v9 incompatible with Jest 30.'),
  BULLET('R3 - Scope creep: stakeholder requests additional features mid-development.'),
  BULLET('R4 - Browser autofill overrides dark input styling on the login form.'),
  BULLET('R5 - Time overrun on frontend polish leaves insufficient time for documentation.'),
  BULLET('R6 - JWT secret exposed in .env committed to a public repository.'),
  BULLET('R7 - CORS misconfiguration blocks frontend API calls during development.'),

  H2('6.2  Risk Register'),
  GAP(),
  TABLE(
    ['ID', 'Risk', 'Probability (1-5)', 'Impact (1-5)', 'Score', 'Response Strategy'],
    [
      ['R1', 'MongoDB not running',         '3 (Medium)', '4 (High)',   '12', 'Mitigate: configure MongoDB as Windows auto-start service'],
      ['R2', 'Dependency version conflict', '3 (Medium)', '4 (High)',   '12', 'Mitigate: pin mongoose@8 in package.json'],
      ['R3', 'Scope creep',                 '2 (Low)',    '3 (Medium)', '6',  'Avoid: tasks.md enforces change control'],
      ['R4', 'Browser autofill styling',    '4 (High)',   '2 (Low)',    '8',  'Mitigate: inline styles + webkit-box-shadow override'],
      ['R5', 'Frontend time overrun',       '3 (Medium)', '3 (Medium)', '9',  'Mitigate: time-box UI polish; core functions first'],
      ['R6', 'JWT secret in repo',          '2 (Low)',    '4 (High)',   '8',  'Avoid: .env in .gitignore from project inception'],
      ['R7', 'CORS misconfiguration',       '2 (Low)',    '3 (Medium)', '6',  'Mitigate: Vite proxy + cors() middleware'],
    ]
  ),

  H2('6.3  Qualitative Risk Analysis'),
  P('Probability scale: 1=Very Low, 2=Low, 3=Medium, 4=High, 5=Very High.'),
  P('Impact scale: 1=Negligible, 2=Low, 3=Medium, 4=High, 5=Critical.'),
  P('Risk Score = Probability x Impact. Scores >= 10 are High priority; 6-9 are Medium; <= 5 are Low.'),
  P('R1 (score 12) and R2 (score 12) are highest priority and were mitigated during development.'),

  H2('6.4  Quantitative Risk Analysis - R2 (Dependency Version Conflict)'),
  P('Using Expected Monetary Value (EMV) analysis:'),
  BULLET('Probability: 30% (0.30)'),
  BULLET('Impact if triggered: 4 hours debugging at notional PKR 500/hr = PKR 2,000.'),
  BULLET('EMV = 0.30 x PKR 2,000 = PKR 600.'),
  P('This risk was actually triggered. Resolution (downgrading Mongoose from v9 to v8) took approximately 1 hour, well within the PKR 600 contingency reserve.'),

  H2('6.5  Risk Response Strategies'),
  BULLET('R1 - Mitigate: Configure MongoDB as a Windows auto-start service; document in README.'),
  BULLET('R2 - Mitigate: Pin to mongoose@8 in package.json; documented in git commit message.'),
  BULLET('R3 - Avoid: Formal change control via tasks.md; no undocumented scope additions.'),
  BULLET('R4 - Mitigate: AuthInput component uses inline styles and webkit-box-shadow override.'),
  BULLET('R5 - Mitigate: Time-boxed UI tasks; functional requirements take priority over polish.'),
  BULLET('R6 - Avoid: .env added to .gitignore from project inception.'),
  BULLET('R7 - Mitigate: Vite proxy forwards /api to localhost:5000; cors() middleware in Express.'),

  H2('6.6  Risk Monitoring'),
  P('Risks are reviewed at the start of each development day. The risk register is updated if a new risk is identified or an existing risk probability/impact changes. Triggered risks are marked as Occurred with actual impact recorded.'),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 7 — HUMAN RESOURCES
   ════════════════════════════════════════════════════════════ */
const s7 = [
  H1('7.  Project Human Resource Management'),

  H2('7.1  Project Team Roles'),
  BULLET('Project Manager / Team Lead: owns the project plan, coordinates tasks, communicates with supervisor.'),
  BULLET('Backend Developer: implements Express API, Mongoose models, authentication, seed script, and tests.'),
  BULLET('Frontend Developer: implements React pages, components, CSS theme, and Axios integration.'),
  BULLET('QA Engineer: writes and runs automated tests, conducts manual smoke testing.'),
  BULLET('Technical Writer: produces README, planning documents, and this project management report.'),

  H2('7.2  Responsibility Assignment Matrix (RACI)'),
  GAP(),
  TABLE(
    ['Activity', 'Project Manager', 'Backend Dev', 'Frontend Dev', 'QA'],
    [
      ['Requirements & Planning', 'A',   'C',   'C',   'I'],
      ['Database Schema Design',  'I',   'R/A', 'C',   'I'],
      ['Backend API Development', 'I',   'R/A', 'I',   'C'],
      ['Frontend Development',    'I',   'C',   'R/A', 'I'],
      ['Automated Tests',         'I',   'R/A', 'I',   'C'],
      ['Manual Smoke Testing',    'I',   'C',   'C',   'R/A'],
      ['Documentation',           'R/A', 'C',   'C',   'I'],
      ['Final Delivery & Closure','R/A', 'C',   'C',   'C'],
    ]
  ),
  P('R = Responsible  |  A = Accountable  |  C = Consulted  |  I = Informed'),

  H2('7.3  Resource Acquisition'),
  P('All team members are students enrolled in the course. No external hiring or freelancers are required. All tools (Node.js, MongoDB, VS Code, Git) are freely available. The development machine is pre-owned.'),

  H2('7.4  Team Development and Management'),
  BULLET('Daily stand-up at the start of each development day to review progress and set goals.'),
  BULLET('Git is used for collaboration; each major feature is committed separately with descriptive messages.'),
  BULLET('The tasks.md checklist is the single source of truth for task status.'),
  BULLET('The backend developer explains API contracts to the frontend developer before frontend work begins.'),

  H2('7.5  Conflict Resolution'),
  BULLET('Technical disagreements: defer to the project manager for a final decision; document rationale.'),
  BULLET('Scope disputes: refer to requirements.md as the authoritative document.'),
  BULLET('Time conflicts: re-prioritise using the MoSCoW matrix.'),
  BULLET('Unresolved conflicts: escalate to course instructor.'),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 8 — COMMUNICATIONS
   ════════════════════════════════════════════════════════════ */
const s8 = [
  H1('8.  Project Communications Management'),

  H2('8.1  Communication Management Plan'),
  GAP(),
  TABLE(
    ['What', 'Who', 'When', 'How', 'Format'],
    [
      ['Daily Stand-up',    'All Team',       'Start of each day',   'In-person / Chat', 'Verbal'],
      ['Task Updates',      'Dev to PM',      'After each commit',   'Git commit message','Text'],
      ['Risk Review',       'PM',             'Start of each day',   'Review risk register', 'Document'],
      ['Progress Report',   'PM to Instructor','End of Day 2',       'Email / LMS',      'Written report'],
      ['Final Submission',  'PM to Instructor','End of Day 3',       'LMS upload',       'ZIP + PDF'],
    ]
  ),

  H2('8.2  Stakeholder Communication Requirements'),
  BULLET('Course Instructor: receives progress report (Day 2) and final deliverable (Day 3).'),
  BULLET('Team Members: receive task assignments via tasks.md and git commit notifications.'),
  BULLET('University IT Department: briefed via project charter; no daily involvement needed.'),
  BULLET('Students (End Users): informed via system UI; no direct communication during development.'),

  H2('8.3  Progress Communication Channels'),
  BULLET('Git commit history: each commit message describes what was implemented.'),
  BULLET('tasks.md checkboxes: updated as tasks complete, visible to all team members.'),
  BULLET('npm test output: shared after each Day 2 / Day 3 session to confirm passing tests.'),

  H2('8.4  Sample Progress Report (End of Day 2)'),
  GAP(),
  TABLE(
    ['Progress Report - End of Day 2', ''],
    [
      ['Date',             'Day 2 of 3'],
      ['Prepared By',      'Project Manager'],
      ['Completed Today',  'All 4 automated tests passing. Frontend scaffold complete. Login, Register, StudentDashboard, SubmitComplaint, AdminDashboard, and AdminComplaintDetail pages implemented.'],
      ['Issues Encountered','R2 (Mongoose v9 / Jest 30 incompatibility) occurred and was resolved by downgrading to Mongoose v8. +1 hour delay absorbed by buffer.'],
      ['Planned for Day 3', 'Shared component polish (SVG icons, Badges), documentation, final git commits, project closure report.'],
      ['Overall Status',   'ON TRACK  -  CPI 1.17, SPI 1.05'],
    ]
  ),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 9 — STAKEHOLDERS
   ════════════════════════════════════════════════════════════ */
const s9 = [
  H1('9.  Project Stakeholder Management'),

  H2('9.1  Stakeholder Register'),
  GAP(),
  TABLE(
    ['ID', 'Stakeholder', 'Role', 'Interest', 'Influence', 'Key Expectation'],
    [
      ['S1', 'Course Instructor',    'Evaluator',      'High',   'High',   'Complete working system + full PM report'],
      ['S2', 'University IT Dept',   'Sponsor / User', 'High',   'Medium', 'Practical system that reduces manual workload'],
      ['S3', 'Students (End Users)', 'Primary User',   'High',   'Low',    'Easy complaint submission and status tracking'],
      ['S4', 'Campus Admin Staff',   'Secondary User', 'Medium', 'Medium', 'Efficient complaint management dashboard'],
      ['S5', 'Development Team',     'Implementer',    'High',   'High',   'Clear requirements and manageable scope'],
      ['S6', 'University Management','Governance',     'Low',    'Low',    'Compliance with IT policy and data privacy'],
    ]
  ),

  H2('9.2  Power / Interest Analysis'),
  GAP(),
  TABLE(
    ['Stakeholder', 'Power', 'Interest', 'Engagement Strategy'],
    [
      ['Course Instructor',    'High',   'High',   'Manage Closely: regular updates, full deliverables on time'],
      ['University IT Dept',   'Medium', 'High',   'Keep Informed: demo working system at completion'],
      ['Students',             'Low',    'High',   'Keep Satisfied: intuitive UI, mobile-responsive design'],
      ['Campus Admin Staff',   'Medium', 'Medium', 'Keep Informed: walkthrough of admin portal features'],
      ['Development Team',     'High',   'High',   'Manage Closely: daily coordination, clear task ownership'],
      ['University Management','High',   'Low',    'Monitor Only: no active management needed'],
    ]
  ),

  H2('9.3  Stakeholder Engagement'),
  BULLET('Course Instructor: engaged through project charter submission, Day 2 progress report, and final delivery.'),
  BULLET('IT Department: consulted during requirements phase to validate category list and admin workflow.'),
  BULLET('Students: indirectly engaged through UX decisions (glass-morphism UI, field-level errors, mobile responsiveness).'),
  BULLET('Development team: engaged daily via stand-up, tasks.md, and git commits.'),

  H2('9.4  Stakeholder Monitoring'),
  P('Stakeholder engagement levels are monitored informally. The course instructor feedback (if any) during the Day 2 interim check is incorporated before final submission. No formal stakeholder survey is conducted given the 3-day timeline.'),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 10 — PROCUREMENT
   ════════════════════════════════════════════════════════════ */
const s10 = [
  H1('10.  Project Procurement Management'),

  H2('10.1  Required Resources'),
  GAP(),
  TABLE(
    ['Resource', 'Type', 'Source', 'Cost'],
    [
      ['Node.js v22',           'Runtime',           'nodejs.org (free)',           'PKR 0'],
      ['MongoDB Community 8.0', 'Database Server',   'mongodb.com (free)',          'PKR 0'],
      ['Vite + React 18',       'Frontend Framework','npmjs.com (open-source)',     'PKR 0'],
      ['Express.js',            'Backend Framework', 'npmjs.com (open-source)',     'PKR 0'],
      ['Mongoose v8',           'ODM Library',       'npmjs.com (open-source)',     'PKR 0'],
      ['jsonwebtoken',          'Auth Library',      'npmjs.com (open-source)',     'PKR 0'],
      ['bcryptjs',              'Crypto Library',    'npmjs.com (open-source)',     'PKR 0'],
      ['Jest + Supertest',      'Test Framework',    'npmjs.com (open-source)',     'PKR 0'],
      ['VS Code / Kiro IDE',    'IDE',               'Pre-installed (free)',        'PKR 0'],
      ['Git',                   'Version Control',   'Pre-installed (free)',        'PKR 0'],
      ['Laptop',                'Hardware',          'Pre-owned',                   'PKR 0'],
    ]
  ),

  H2('10.2  Procurement Requirement'),
  P('No formal procurement is required. All software dependencies are open-source and installed via npm. MongoDB Community Server is freely available. No hardware purchases are needed. No vendor contracts or purchase orders are raised.'),

  H2('10.3  Simple Procurement Plan'),
  BULLET('Step 1: Download and install MongoDB Community Server 8.0 from mongodb.com (one-time, pre-development).'),
  BULLET('Step 2: Run npm install in /backend to fetch all backend npm dependencies.'),
  BULLET('Step 3: Run npm install in /frontend to fetch all frontend npm dependencies.'),
  BULLET('Step 4: No further procurement steps required.'),

  H2('10.4  Vendor Selection Criteria (If Applicable)'),
  P('Not applicable for this project. If deployed to production, vendor selection criteria for a cloud host would include: monthly cost (free tier availability), MongoDB Atlas compatibility, Node.js LTS support, geographic data centre location (Pakistan), and SLA uptime guarantee.'),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 11 — AGILE
   ════════════════════════════════════════════════════════════ */
const s11 = [
  H1('11.  Agile Project Management'),

  H2('11.1  Selected Approach: Scrumban'),
  P('The project adopts a Scrumban approach, a hybrid of Scrum and Kanban. Scrum provides the sprint structure (3 x 1-day sprints) and daily stand-ups. Kanban provides the visual task board and continuous flow for smaller tasks within a sprint day, without strict story-point estimates or velocity tracking.'),

  H2('11.2  Why Scrumban?'),
  BULLET('The 3-day timeline is too short for full Scrum ceremonies but benefits from time-boxing.'),
  BULLET('The team is small (1-2 people), so Kanban low overhead suits the working style.'),
  BULLET('Tasks vary widely in granularity - Kanban handles both hour-long micro-tasks and half-day feature blocks.'),
  BULLET('Scrumban allows adapting to unexpected tasks (e.g., fixing the Mongoose/Jest version conflict) without disrupting a rigid sprint plan.'),

  H2('11.3  3-Day Sprint / Task Board'),
  GAP(),
  TABLE(
    ['Sprint Day', 'To Do (Start of Day)', 'In Progress (During Day)', 'Done (End of Day)'],
    [
      ['Day 1 (Backend)',   'Models, Routes, Seed Script',         'Auth Middleware, Admin Routes',      'Planning docs, Git init, Server setup, Auth routes'],
      ['Day 2 (Frontend)', 'Admin pages, Shared components',       'Student pages, Auth pages, Tests',   'All 4 tests passing, Frontend scaffold, Auth pages'],
      ['Day 3 (QA+Docs)',  'Report sections 7-12',                 'Smoke testing, Report sections 1-6', 'All tests pass, Full report, Final git commits'],
    ]
  ),

  H2('11.4  Agile Mindset and Servant Leadership'),
  BULLET('Individuals and interactions over processes and tools: daily stand-ups replace formal status reports.'),
  BULLET('Working software over comprehensive documentation: the app is delivered first; this report complements it.'),
  BULLET('Responding to change over following a plan: when Mongoose v9 broke Jest, the plan was immediately adjusted.'),
  BULLET('Servant leadership: the project manager removes blockers so developers can focus on building.'),

  H2('11.5  Managing Uncertainty and Changing Requirements'),
  BULLET('The requirements.md document is the baseline; any change requires a new entry in tasks.md and approval.'),
  BULLET('The tasks.md checklist is reviewed daily; incomplete items are either moved or descoped.'),
  BULLET('Technical spikes are time-boxed to 30 minutes before a decision is made.'),
  BULLET('The MoSCoW matrix is used to drop Could Have items if time runs short.'),

  H2('11.6  Hybrid Approach Suitability'),
  P('A hybrid Waterfall + Agile approach would be suitable for a larger version of this project with a team of 5+ and a 4-6 week timeline. The Waterfall component (up-front requirements, design docs, formal sign-off) handles stakeholder alignment. The Agile component (daily sprints, continuous integration, iterative UI refinement) handles fast-moving implementation. For the current 3-day, 2-person project, pure Scrumban is optimal.'),
  BR(),
];

/* ════════════════════════════════════════════════════════════
   SECTION 12 — EXECUTION, MONITORING, CLOSING
   ════════════════════════════════════════════════════════════ */
const s12 = [
  H1('12.  Project Execution, Monitoring and Closing'),

  H2('12.1  Project Execution'),
  P('The project was executed across 3 development days following the schedule in Section 3.5:'),
  BULLET('Day 1: Backend fully implemented - Express server, 4 Mongoose models, JWT auth, student routes, admin routes, seed script.'),
  BULLET('Day 2: All 4 automated tests written and passing. Full React frontend implemented - Login, Register, StudentDashboard, SubmitComplaint, AdminDashboard, AdminComplaintDetail, ComplaintDetail, all shared components.'),
  BULLET('Day 3: Smoke testing, defect fixes (SVG icon replacements, auth input dark background), documentation (README, this report), final git commits.'),

  H2('12.2  Actual Progress vs. Planned Schedule'),
  GAP(),
  TABLE(
    ['Phase', 'Planned Completion', 'Actual Completion', 'Variance'],
    [
      ['Backend Models & Auth',   'End of Day 1',       'End of Day 1',                              'On time'],
      ['Student & Admin Routes',  'End of Day 1',       'End of Day 1',                              'On time'],
      ['Automated Tests',         'Start of Day 2',     'Mid Day 2 (+1 hr delay - Mongoose/Jest fix)','+ 1 hour'],
      ['Frontend Scaffold',       'Start of Day 2',     'Start of Day 2',                            'On time'],
      ['All Pages Built',         'End of Day 2',       'End of Day 2',                              'On time'],
      ['Testing + Fixes',         'Day 3 morning',      'Day 3 morning',                             'On time'],
      ['Documentation',           'Day 3',              'Day 3',                                     'On time'],
    ]
  ),

  H2('12.3  Change Management and Integrated Change Control'),
  P('One significant change was triggered during execution:'),
  BULLET('Change: Mongoose v9 (originally installed) was incompatible with Jest 30, causing all 4 tests to fail.'),
  BULLET('Impact: 4/4 tests failing; core deliverable at risk.'),
  BULLET('Decision: Downgrade mongoose to v8 - a one-command fix resolving the issue without changing application code.'),
  BULLET('Approval: Team lead approved; recorded in git commit: "fix: downgrade mongoose to v8 for Jest 30 compatibility; all 4 tests pass".'),
  BULLET('No other change requests were raised during the project.'),

  H2('12.4  Application Features (Working System)'),
  BULLET('Login Page: Deep navy gradient background; glass-morphism card; role tabs (Student / Admin); dark input fields; violet submit button.'),
  BULLET('Register Page: Same glass style; password strength bar; field-level validation errors.'),
  BULLET('Student Dashboard: 4 animated stat cards (Total, Pending, In Progress, Resolved); complaint table with SVG priority and status badges.'),
  BULLET('Submit Complaint: Category tile picker with coloured SVG icons; priority card selector; SVG send button.'),
  BULLET('Admin Dashboard: Summary stat cards by status and category (clickable to filter); filters bar; full complaints table.'),
  BULLET('Admin Complaint Detail: Status toggle buttons with SVG icons; remarks textarea; sticky status history timeline.'),

  H2('12.5  Test Results'),
  GAP(),
  TABLE(
    ['Test', 'Command', 'Result'],
    [
      ['Test 1 - Valid complaint -> Pending',          'npm test', 'PASS'],
      ['Test 2 - Admin updates status to Resolved',    'npm test', 'PASS'],
      ['Test 3 - Empty description rejected (HTTP 400)','npm test', 'PASS'],
      ['Test 4 - Student blocked from admin (HTTP 403)','npm test', 'PASS'],
      ['Seed Script',                                  'npm run seed', 'PASS - admin + 5 categories created'],
      ['Vite Production Build',                        'npm run build', 'PASS - 0 errors, 0 warnings'],
      ['Manual Smoke Test',                            'Browser E2E', 'PASS - all user stories verified'],
    ]
  ),

  H2('12.6  Final Project Closure Report'),
  GAP(),
  TABLE(
    ['Field', 'Details'],
    [
      ['Project Name',         'Campus Complaint and Maintenance Management System'],
      ['Completion Date',      'Day 3'],
      ['Delivered By',         'Student Project Team'],
      ['Deliverables',         'Full-stack app, seed script, 4 passing tests, README, planning docs, PM report, 7+ git commits'],
      ['Tests Passed',         '4/4 automated + build test + manual smoke test'],
      ['Budget Used',          'PKR 800 of PKR 920 budgeted (CPI 1.17 - under budget)'],
      ['Schedule',             '3 days as planned (SPI 1.05 - slightly ahead)'],
      ['Scope Delivered',      '100% of Must Have and Should Have requirements delivered'],
      ['Risks Triggered',      'R2 (Mongoose/Jest conflict) - resolved; R4 (autofill styling) - resolved'],
      ['Sign-off Status',      'Pending course instructor review'],
    ]
  ),

  H2('12.7  Lessons Learned'),
  BULLET('Always verify dependency compatibility before beginning development.'),
  BULLET('Pinning exact dependency versions in package.json prevents "works on my machine" issues.'),
  BULLET('Browser autofill cannot be reliably overridden by CSS cascade alone - inline styles with !important and webkit-box-shadow override are necessary.'),
  BULLET('Separating planning documents before writing code significantly reduces ambiguity during implementation.'),
  BULLET('Glass-morphism UI requires fully opaque inputs to solve semi-transparent bleed-through.'),
  BULLET('A seed script with idempotency checks is safer than wiping the database on every run.'),

  H2('12.8  Future Improvements'),
  BULLET('Add email verification on registration and a self-service password reset flow.'),
  BULLET('Implement pagination on complaint lists for scalability.'),
  BULLET('Add file and image attachment support for complaints.'),
  BULLET('Deploy to a cloud platform (Railway for Node.js + MongoDB Atlas free tier).'),
  BULLET('Add a notification badge in the navbar when new complaints arrive.'),
  BULLET('Implement a reporting module that exports complaint data to CSV or PDF.'),
  BULLET('Add a student-facing complaint search and filter.'),
  BULLET('Extend to support multiple campuses or departments (multi-tenancy).'),
];

/* ════════════════════════════════════════════════════════════
   BUILD DOCUMENT
   ════════════════════════════════════════════════════════════ */
const doc = new Document({
  creator: 'Campus Complaint System - Student Project',
  title:   'Project Management Report',
  subject: 'Campus Complaint and Maintenance Management System',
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
      ...cover,
      ...s1, ...s2, ...s3, ...s4,
      ...s5, ...s6, ...s7, ...s8,
      ...s9, ...s10, ...s11, ...s12,
    ],
  }],
});

Packer.toBuffer(doc)
  .then((buffer) => {
    const out = path.join(__dirname, 'Project_Management_Report.docx');
    fs.writeFileSync(out, buffer);
    const kb = (buffer.length / 1024).toFixed(1);
    console.log('Report generated:', out);
    console.log('File size:', kb, 'KB');
  })
  .catch((err) => {
    console.error('Generation error:', err.message);
    process.exit(1);
  });
