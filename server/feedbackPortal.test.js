const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const jwt = require('jsonwebtoken');

const testDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'feedback-portal-'));
process.env.DATA_DIR = testDataDir;
process.env.JWT_SECRET = 'feedback-portal-test-secret';

const db = require('./db');
const app = require('./app');
const { JWT_SECRET } = require('./middleware/auth');

async function main() {
  const admin = db.prepare("INSERT INTO users (username, password_hash, name, role, is_admin) VALUES ('portal_admin', 'unused', '管理员', 'teacher', 1)")
    .run();
  const adminToken = jwt.sign({ id: Number(admin.lastInsertRowid), role: 'teacher', is_admin: true }, JWT_SECRET);
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  async function request(pathname, { method = 'GET', token, body } = {}) {
    const response = await fetch(`${base}${pathname}`, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return { status: response.status, body: await response.json() };
  }

  try {
    const first = await request('/api/feedback/access-links', { method: 'POST', token: adminToken, body: { name: '甲老师', days: 30 } });
    assert.equal(first.status, 200);
    assert.match(first.body.url, /^\/feedback\/#access=/);
    const second = await request('/api/feedback/access-links', { method: 'POST', token: adminToken, body: { name: '乙老师' } });
    assert.equal(second.status, 200);

    async function redeem(link) {
      const access = link.url.split('#access=')[1];
      const result = await request('/api/feedback/access', { method: 'POST', body: { token: access } });
      assert.equal(result.status, 200);
      return result.body.token;
    }
    const firstSession = await redeem(first.body);
    const secondSession = await redeem(second.body);
    assert.equal((await request('/api/feedback/me', { token: firstSession })).status, 200);
    assert.equal((await request('/api/auth/students', { token: firstSession })).status, 403, 'invite cannot access normal teacher routes');
    assert.equal((await request('/api/feedback/access-links', { method: 'POST', token: firstSession, body: { name: '越权' } })).status, 403);

    const student = await request('/api/feedback/students', { method: 'POST', token: firstSession, body: { name: '小明', class_name: 'A 班' } });
    assert.equal(student.status, 200);
    assert.equal((await request('/api/feedback/students', { token: firstSession })).body.length, 1);
    assert.equal((await request('/api/feedback/students', { token: secondSession })).body.length, 0, 'teacher data is isolated');

    const saved = await request('/api/feedback/save', {
      method: 'POST', token: firstSession,
      body: { student_id: student.body.id, course_type: 'python', topic: '列表', content: '本次学习列表与循环' },
    });
    assert.equal(saved.status, 200);
    assert.equal((await request(`/api/feedback/history?student_id=${student.body.id}&course_type=python`, { token: firstSession })).body.records.length, 1);
    assert.equal((await request(`/api/feedback/history?student_id=${student.body.id}&course_type=cpp`, { token: firstSession })).body.records.length, 0);
    assert.equal((await request(`/api/feedback/history?student_id=${student.body.id}&course_type=python`, { token: secondSession })).status, 403);

    assert.equal((await request('/api/feedback/style', { method: 'PUT', token: firstSession, body: { course_type: 'robotics', style: '简洁记录操作步骤' } })).status, 200);
    assert.equal((await request('/api/feedback/style?course_type=robotics', { token: firstSession })).body.style, '简洁记录操作步骤');
    assert.equal((await request('/api/feedback/style?course_type=python', { token: firstSession })).body.style, '');

    assert.equal((await request(`/api/feedback/access-links/${first.body.id}`, { method: 'DELETE', token: adminToken })).status, 200);
    assert.equal((await request('/api/feedback/me', { token: firstSession })).status, 401, 'revocation invalidates sessions');
    assert.equal((await request('/api/feedback/me', { token: secondSession })).status, 200);
    console.log('feedback portal access, isolation, course history and revocation passed');
  } finally {
    await new Promise(resolve => server.close(resolve));
    db.close();
    assert.equal(path.dirname(path.resolve(testDataDir)), path.resolve(os.tmpdir()));
    fs.rmSync(testDataDir, { recursive: true, force: true });
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
