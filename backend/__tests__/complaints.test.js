/**
 * 4 Automated Tests — Campus Complaint System
 * Uses Jest + Supertest against a real local MongoDB (test database).
 *
 * NODE_ENV=test is set before requiring the app so server.js skips
 * its own connectDB() call; this file manages the connection instead.
 */

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/campus_complaints_test';

const mongoose = require('mongoose');
const request = require('supertest');

const TEST_DB = 'mongodb://127.0.0.1:27017/campus_complaints_test';

// Open connection BEFORE requiring app (which loads models)
let app;
let User, Category, Complaint, StatusHistory;

let studentToken;
let adminToken;
let studentId;
let categoryId;
let complaintId;

// ─── Setup / Teardown ─────────────────────────────────────────────────────────

beforeAll(async () => {
  // Connect first so mongoose model operations work
  await mongoose.connect(TEST_DB, { serverSelectionTimeoutMS: 10000 });

  // Require app and models after connection is open
  app = require('../server');
  User = require('../models/User');
  Category = require('../models/Category');
  Complaint = require('../models/Complaint');
  StatusHistory = require('../models/StatusHistory');

  // Clean test collections
  await User.deleteMany({});
  await Category.deleteMany({});
  await Complaint.deleteMany({});
  await StatusHistory.deleteMany({});

  // Register a student via API
  const studentRes = await request(app).post('/api/auth/register').send({
    name: 'Test Student',
    email: 'student@test.com',
    password: 'pass123',
  });
  expect(studentRes.statusCode).toBe(201);
  studentToken = studentRes.body.token;
  studentId = studentRes.body.user.id;

  // Create admin directly in the DB, then log in via API
  await User.create({
    name: 'Test Admin',
    email: 'admin@test.com',
    password: 'Admin@123',
    role: 'admin',
  });
  const adminRes = await request(app).post('/api/auth/login').send({
    email: 'admin@test.com',
    password: 'Admin@123',
  });
  expect(adminRes.statusCode).toBe(200);
  adminToken = adminRes.body.token;

  // Seed one category
  const cat = await Category.create({ name: 'Classroom' });
  categoryId = cat._id.toString();
}, 30000);

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await User.deleteMany({});
    await Category.deleteMany({});
    await Complaint.deleteMany({});
    await StatusHistory.deleteMany({});
    await mongoose.connection.close();
  }
});

// ─── Test 1: Valid complaint saved as Pending ─────────────────────────────────

test('Test 1 — valid complaint is saved as Pending', async () => {
  const res = await request(app)
    .post('/api/complaints')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({
      categoryId,
      title: 'Broken projector',
      description: 'The projector in Room 101 is not working.',
      location: 'Room 101',
      priority: 'High',
    });

  expect(res.statusCode).toBe(201);
  expect(res.body.status).toBe('Pending');
  expect(res.body.title).toBe('Broken projector');
  expect(res.body.priority).toBe('High');

  complaintId = res.body._id;

  // Verify StatusHistory entry was created
  const history = await StatusHistory.findOne({ complaint: complaintId });
  expect(history).not.toBeNull();
  expect(history.status).toBe('Pending');
});

// ─── Test 2: Admin updates status to Resolved ────────────────────────────────

test('Test 2 — admin updates complaint status to Resolved', async () => {
  expect(complaintId).toBeTruthy();

  const res = await request(app)
    .patch(`/api/admin/complaints/${complaintId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'Resolved', remarks: 'Fixed and verified.' });

  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe('Resolved');
  expect(res.body.remarks).toBe('Fixed and verified.');

  // Verify StatusHistory has a Resolved entry
  const history = await StatusHistory.findOne({
    complaint: complaintId,
    status: 'Resolved',
  });
  expect(history).not.toBeNull();
});

// ─── Test 3 (NEGATIVE): Empty description is rejected ────────────────────────

test('Test 3 (negative) — empty description is rejected', async () => {
  const res = await request(app)
    .post('/api/complaints')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({
      categoryId,
      title: 'Valid title',
      description: '   ',   // whitespace only — must be rejected
      location: 'Room 202',
      priority: 'Low',
    });

  expect(res.statusCode).toBe(400);
  expect(res.body.message).toMatch(/description/i);
});

// ─── Test 4: Student blocked from admin route ─────────────────────────────────

test('Test 4 — student JWT is blocked from admin route', async () => {
  const res = await request(app)
    .get('/api/admin/complaints')
    .set('Authorization', `Bearer ${studentToken}`);

  expect(res.statusCode).toBe(403);
});
