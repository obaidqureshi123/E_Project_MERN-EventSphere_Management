process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/eventsphere_test';

let adminToken;
let exhibitorToken;
let attendeeToken;
let adminId;
let exhibitorId;
let expoId;
let boothId;
let applicationId;
let sessionId;

test.before(async () => {
  await mongoose.connect(TEST_MONGO_URI);
  await mongoose.connection.db.dropDatabase();

  const admin = await User.create({
    name: 'Test Admin',
    email: 'admin.test@eventsphere.com',
    password: 'Password123!',
    role: 'admin',
    gdprConsent: { accepted: true },
  });
  adminId = admin._id.toString();
});

test.after(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.connection.close();
});

test('E2E 1: Health check returns 200', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test('E2E 2: Authentication — register Exhibitor & Attendee, login Admin, forgot/reset password', async () => {
  const exhRes = await request(app).post('/api/auth/register').send({
    name: 'Test Exhibitor',
    email: 'exhibitor.test@eventsphere.com',
    password: 'Password123!',
    role: 'exhibitor',
    organization: 'TestTech Corp',
    gdprAccepted: true,
  });
  assert.equal(exhRes.status, 201);
  exhibitorToken = exhRes.body.token;
  exhibitorId = exhRes.body.user._id;

  const attRes = await request(app).post('/api/auth/register').send({
    name: 'Test Attendee',
    email: 'attendee.test@eventsphere.com',
    password: 'Password123!',
    role: 'attendee',
    gdprAccepted: true,
  });
  assert.equal(attRes.status, 201);
  attendeeToken = attRes.body.token;

  const loginAdmin = await request(app).post('/api/auth/login').send({
    email: 'admin.test@eventsphere.com',
    password: 'Password123!',
  });
  assert.equal(loginAdmin.status, 200);
  adminToken = loginAdmin.body.token;

  // Forgot + Reset Password flow
  const forgotRes = await request(app).post('/api/auth/forgot-password').send({
    email: 'attendee.test@eventsphere.com',
  });
  assert.equal(forgotRes.status, 200);
  assert.ok(forgotRes.body.resetToken);

  const resetRes = await request(app).post('/api/auth/reset-password').send({
    token: forgotRes.body.resetToken,
    password: 'NewPassword123!',
  });
  assert.equal(resetRes.status, 200);

  const relogin = await request(app).post('/api/auth/login').send({
    email: 'attendee.test@eventsphere.com',
    password: 'NewPassword123!',
  });
  assert.equal(relogin.status, 200);
  attendeeToken = relogin.body.token;
});

test('E2E 3: RBAC & Expo CRUD — only Admin can create expo and generate booths', async () => {
  const forbidden = await request(app)
    .post('/api/expos')
    .set('Authorization', `Bearer ${attendeeToken}`)
    .send({
      title: 'Unauthorized Expo',
      theme: 'Test',
      location: 'NYC',
      description: 'Should fail',
      startDate: '2027-05-01',
      endDate: '2027-05-03',
    });
  assert.equal(forbidden.status, 403);

  const created = await request(app)
    .post('/api/expos')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: 'Integration Test Expo 2027',
      theme: 'Enterprise Software & Cloud',
      location: 'Seattle Convention Center',
      description: 'Automated test expo event',
      startDate: '2027-06-10',
      endDate: '2027-06-12',
      floorPlan: { rows: 2, cols: 3 },
    });
  assert.equal(created.status, 201);
  assert.equal(created.body.boothsCount, 6);
  expoId = created.body.expo._id;

  const boothsRes = await request(app).get(`/api/booths/expo/${expoId}`);
  assert.equal(boothsRes.status, 200);
  assert.equal(boothsRes.body.booths.length, 6);
  boothId = boothsRes.body.booths[0]._id;
});

test('E2E 4: Exhibitor Application, Booth Reservation, and Admin Approval', async () => {
  const appRes = await request(app)
    .post('/api/applications')
    .set('Authorization', `Bearer ${exhibitorToken}`)
    .send({
      expoId,
      companyName: 'TestTech Corp',
      category: 'Cloud Infrastructure',
      description: 'High availability edge clusters',
      productsServices: 'EdgeNode X1, ClusterOps',
    });
  assert.equal(appRes.status, 201);
  applicationId = appRes.body.application._id;

  const reserveRes = await request(app)
    .post(`/api/booths/${boothId}/reserve`)
    .set('Authorization', `Bearer ${exhibitorToken}`);
  assert.equal(reserveRes.status, 200);
  assert.equal(reserveRes.body.booth.status, 'reserved');

  const approveRes = await request(app)
    .patch(`/api/applications/${applicationId}/review`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'approved', assignedBoothId: boothId, reviewNotes: 'Approved for Pavilion' });
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.body.application.status, 'approved');
});

test('E2E 5: Schedule CRUD, Attendee Registration & Session Bookmarking', async () => {
  const sesRes = await request(app)
    .post('/api/sessions')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      expoId,
      title: 'Cloud Resilience Architecture',
      speaker: 'Jane Doe',
      topic: 'Architecture',
      location: 'Hall B',
      startTime: '2027-06-10T10:00:00.000Z',
      endTime: '2027-06-10T11:00:00.000Z',
      capacity: 100,
    });
  assert.equal(sesRes.status, 201);
  sessionId = sesRes.body.session._id;

  const regRes = await request(app)
    .post('/api/registrations')
    .set('Authorization', `Bearer ${attendeeToken}`)
    .send({ expoId, passType: 'VIP Pass' });
  assert.equal(regRes.status, 201);
  assert.ok(regRes.body.registration.ticketCode);

  const bmRes = await request(app)
    .post(`/api/sessions/${sessionId}/bookmark`)
    .set('Authorization', `Bearer ${attendeeToken}`);
  assert.equal(bmRes.status, 200);
  assert.equal(bmRes.body.bookmarked, true);
});

test('E2E 6: Messaging, Feedback, and Admin Analytics + CSV Export', async () => {
  const msgRes = await request(app)
    .post('/api/messages')
    .set('Authorization', `Bearer ${attendeeToken}`)
    .send({
      recipientId: exhibitorId,
      expoId,
      subject: 'Product Demo Inquiry',
      body: 'Can we meet at your booth at 14:00?',
    });
  assert.equal(msgRes.status, 201);

  const fbRes = await request(app)
    .post('/api/feedback')
    .set('Authorization', `Bearer ${attendeeToken}`)
    .send({
      expoId,
      category: 'suggestion',
      rating: 5,
      subject: 'Smooth registration',
      message: 'Floor plan and session booking worked seamlessly.',
    });
  assert.equal(fbRes.status, 201);

  const analyticsRes = await request(app)
    .get('/api/analytics/overview')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(analyticsRes.status, 200);
  assert.equal(analyticsRes.body.overview.totalExpos, 1);
  assert.equal(analyticsRes.body.overview.totalRegistrations, 1);

  const csvRes = await request(app)
    .get('/api/analytics/export?type=booths&format=csv')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(csvRes.status, 200);
  assert.match(csvRes.text, /Booth/);
});
