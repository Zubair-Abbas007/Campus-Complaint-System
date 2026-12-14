/**
 * 4 Automated Tests — Campus Complaint System
 * Uses Jest + Supertest against a real local MongoDB (test database).
 */

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Category = require('../models/Category');
const Complaint = require('../models/Complaint');
const StatusHistory = require('../models/StatusHistory');

const TEST_DB = 'mongodb://127.0.0.1:27017/campus_complaints_test';

let studentToken;
let adminToken;
let studentId;
let adminId;
let categoryId;
let complaintId;

// ─── Setup / Teardown ─────────────────────────────────────────────────────────

beforeAll(async () => {
  await mongoose.connect(TEST_DB);

  // Clean test collections
  await User.deleteMany({});
  await Category.deleteMany({});
  await Complaint.deleteMany({});
  await StatusHistory.deleteMany({});

  // Create student
  const studentRes = await request(app).post('/api/auth/register').send({
    name: 'Test Student',
    email: 'student@test.com',
    password: 'pass123',
  });
  studentToken = studentRes.body.token;
  studentId = studentRes.body.user.id;

  // Create admin directly in DB (seed-style)
  const admin = await User.create({
    name: 'Test Admin',
    email: 'admin@test.com',
    password: 'Admin@123',
    role: 'admin',
  });
  const adminRes = await request(app).post('/api/auth/login').send({
    email: 'admin@test.com',
    password: 'Admin@123',
  });
  adminToken = adminRes.body.token;
  adminId = admin._id;

  // Create a category
  const cat = await Category.create({ name: 'Classroom' });
  categoryId = cat._id.toString();
});

afterAll(async () => {
  await User.deleteMany({});
  await Category.deleteMany({});
  await Complaint.deleteMany({});
  await StatusHistory.deleteMany({});
  await mongoose.connection.close();
});

// ─── Test 1: Valid complaint is saved with status = Pending ───────────────────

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

// ─── Test 2: Admin updates complaint status to Resolved ───────────────────────

test('Test 2 — admin updates complaint status to Resolved', async () => {
  // Ensure complaint exists from Test 1 or create a fresh one
  if (!complaintId) {
    const c = await Complaint.create({
      student: studentId,
      category: categoryId,
      title: 'Test complaint',
      description: 'Test description',
      priority: 'Low',
      status: 'Pending',
    });
    complaintId = c._id.toString();
  }

  const res = await request(app)
    .patch(`/api/admin/complaints/${complaintId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'Resolved', remarks: 'Fixed.' });

  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe('Resolved');
  expect(res.body.remarks).toBe('Fixed.');

  // Verify StatusHistory entry for Resolved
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
      description: '   ',   // whitespace only — should be rejected
      location: 'Room 202',
      priority: 'Low',
    });

  expect(res.statusCode).toBe(400);
  expect(res.body.message).toMatch(/description/i);
});

// ─── Test 4: Student is blocked from admin route ─────────────────────────────

test('Test 4 — student JWT is blocked from admin route', async () => {
  const res = await request(app)
    .get('/api/admin/complaints')
    .set('Authorization', `Bearer ${studentToken}`);

  expect(res.statusCode).toBe(403);
});
