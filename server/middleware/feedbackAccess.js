const jwt = require('jsonwebtoken');
const db = require('../db');
const { JWT_SECRET } = require('./auth');

function feedbackAccess(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ error: '请使用教师专属链接打开课后反馈' });
  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET);
    if (payload.scope === 'feedback') {
      const link = db.prepare(`
        SELECT l.teacher_id, u.name FROM feedback_access_links l
        JOIN users u ON u.id = l.teacher_id AND u.role = 'teacher'
        WHERE l.id = ? AND l.teacher_id = ? AND l.revoked_at IS NULL
          AND l.expires_at > datetime('now')
      `).get(payload.link_id, payload.id);
      if (!link) return res.status(401).json({ error: '教师链接已过期或已撤销' });
      req.user = { id: link.teacher_id, name: link.name, role: 'teacher', is_admin: false, feedback_link_id: payload.link_id };
    } else {
      if (payload.role !== 'teacher') return res.status(403).json({ error: '需要老师权限' });
      req.user = payload;
    }
    next();
  } catch {
    res.status(401).json({ error: '访问已过期，请重新打开教师专属链接' });
  }
}

module.exports = { feedbackAccess };
