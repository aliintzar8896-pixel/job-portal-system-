const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { createServer } = require('../server');

async function startTestServer() {
  const app = createServer();
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();

  return { server, port };
}

test('health endpoint responds successfully', async () => {
  const { server, port } = await startTestServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/health`);
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.status, 'ok');
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
});

test('instant 1-click demo login works for all 5 roles', async () => {
  const { server, port } = await startTestServer();

  try {
    const roles = ['student', 'recruiter', 'company', 'college', 'admin'];
    for (const role of roles) {
      const res = await fetch(`http://127.0.0.1:${port}/api/auth/demo-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      assert.equal(res.status, 200);
      assert.ok(data.token, `Token generated for role: ${role}`);
      assert.equal(data.user.role, role);
    }
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
});

test('job application and interview status workflow works', async () => {
  const { server, port } = await startTestServer();

  try {
    // 1. Log in as student
    const studentLogin = await fetch(`http://127.0.0.1:${port}/api/auth/demo-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'student' }),
    });
    const { token: studentToken } = await studentLogin.json();

    // 2. Fetch jobs
    const jobsRes = await fetch(`http://127.0.0.1:${port}/api/jobs`);
    const { jobs } = await jobsRes.json();
    assert.ok(jobs.length > 0);
    const targetJob = jobs[0];

    // 3. Log in as recruiter to inspect received applications
    const recruiterLogin = await fetch(`http://127.0.0.1:${port}/api/auth/demo-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'recruiter' }),
    });
    const { token: recruiterToken } = await recruiterLogin.json();

    const recruiterAppsRes = await fetch(`http://127.0.0.1:${port}/api/applications/recruiter`, {
      headers: { Authorization: `Bearer ${recruiterToken}` },
    });
    const recruiterApps = await recruiterAppsRes.json();
    assert.ok(Array.isArray(recruiterApps.applications));

    // 4. Update status on pre-seeded application app-1
    const updateRes = await fetch(`http://127.0.0.1:${port}/api/applications/app-1/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recruiterToken}`,
      },
      body: JSON.stringify({
        status: 'interview_scheduled',
        interviewDetails: {
          date: '2026-10-01',
          time: '15:00 IST',
          link: 'https://meet.google.com/test-interview',
        },
      }),
    });
    const updateData = await updateRes.json();
    assert.equal(updateRes.status, 200);
    assert.equal(updateData.application.status, 'interview_scheduled');
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
});

test('admin registration is rejected with 403 Forbidden', async () => {
  const { server, port } = await startTestServer();

  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Malicious Admin Attempt',
        email: 'fakeadmin@jobportal.com',
        password: 'password123',
        role: 'admin',
      }),
    });
    const data = await res.json();
    assert.equal(res.status, 403);
    assert.match(data.message, /Admin self-registration is disabled/i);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
});

test('valid student self-registration succeeds', async () => {
  const { server, port } = await startTestServer();

  try {
    const uniqueEmail = `testuser_${Date.now()}@jobportal.com`;
    const res = await fetch(`http://127.0.0.1:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Student',
        email: uniqueEmail,
        password: 'password123',
        role: 'student',
        college: 'Test College',
        rollNumber: 'TEST101',
      }),
    });
    const data = await res.json();
    if (res.status !== 201) console.error('Registration error:', data);
    assert.equal(res.status, 201);
    assert.ok(data.token);
    assert.equal(data.user.role, 'student');
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    // Disconnect mongoose at end of test suite so test process exits cleanly
    await mongoose.disconnect().catch(() => {});
  }
});
