const express = require('express');
const axios = require('axios');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { auth, requireTeacher, requireAdmin, JWT_SECRET } = require('../middleware/auth');
const { feedbackAccess } = require('../middleware/feedbackAccess');
const { chatStream } = require('../services/deepseek');
const { loadQuestionBank } = require('../training/questionBank');
const { buildTrainingPracticeRecordFromSubmission } = require('../training/trainingRecord');

const router = express.Router();
const COURSE_NAMES = Object.freeze({ cpp: 'C++', robotics: '机器人', graphical: '图形化编程', python: 'Python' });
const GENERAL_STYLE = `【输出模板】\n家长您好，以下是本次课堂内容分享：\n\n上课时间：{日期}\n✨上课主题：{主题}\n🎯课程目标：\n1、{目标1}\n2、{目标2}\n\n📌 课堂情况反馈\n【课程知识点】：{根据本节课素材概括，不补写未提供的学习事实}\n【课堂表现】：\n· {学生的具体表现}\n【后续建议】：{针对课堂表现的一条可执行建议}\n\n语气亲切、具体、客观；缺少事实时不要编造。`;

function courseTypeOf(value) {
  return Object.hasOwn(COURSE_NAMES, value) ? value : 'cpp';
}

function feedbackAiQuota(req, res, next) {
  if (!req.user.feedback_link_id) return next();
  const limit = Math.max(1, Number(process.env.FEEDBACK_DAILY_LIMIT) || 50);
  const day = new Date().toISOString().slice(0, 10);
  const current = db.prepare('SELECT count FROM feedback_ai_usage WHERE teacher_id = ? AND day = ?').get(req.user.id, day);
  if ((current?.count || 0) >= limit) return res.status(429).json({ error: '今日生成次数已用完，请联系管理员' });
  db.prepare(`INSERT INTO feedback_ai_usage (teacher_id, day, count) VALUES (?, ?, 1)
    ON CONFLICT(teacher_id, day) DO UPDATE SET count = count + 1`).run(req.user.id, day);
  next();
}

// 默认课评风格规则（从「课评自动生成」规则提炼，老师可在页面上覆盖）
const DEFAULT_STYLE = `【输出模板】
家长您好，以下是本次课堂内容分享：

上课时间：{日期}
✨上课主题：{主题}
🎯课程目标：
1、{目标1，≤15字，动词开头}
2、{目标2，≤15字，动词开头}

📌 课堂情况反馈
【课程知识点】：{≤50字，正式风格}
【课堂表现】：
· {学生名}{表现}
· {学生名}{表现}
【后续建议】：{1-2条可操作建议}

【风格规则】
1. 课程目标每条≤15字，动词开头（掌握/学会/熟练运用），共2条，覆盖本课核心。
2. 知识点用正式风格，模板「本节课重点训练……，为后续……建立操作基础」，不写「这节课练了」「以后就不慌了」这类大白话。
3. 课堂表现分点符号用「· 」，题号一律替换为题目名称，绝不出现数字题号。
4. 学生名字自然融入每条，至少出现1-2次，语气亲切专业、像老师跟家长聊天但不口语化。
5. 表现结尾不固定，按实际表现灵活收尾：扎实→「基础很扎实 👍」；有进步→「慢慢上道了」；需改进→如实描述+鼓励。不要每篇都用「继续保持 👏」。
6. 按用户给的素材写，不硬凑每道题；素材不够时再自主补充。
7. 涉及调试习惯提醒时，话术：「建议先尝试 cout 中间变量自行定位，或用样例跑一遍验证——自己排查出来的问题记得更牢」。
8. 后续建议要具体可操作（如「写完代码先跑样例」「用 cout 定位问题」），不说「加强练习」这类空话。`;

// 抓取东方博宜 OJ 题目名称
async function fetchProblemTitle(id) {
  try {
    const resp = await axios.get(`https://oj.czos.cn/p/${id}`, {
      timeout: 8000,
      responseType: 'text',
      responseEncoding: 'utf-8',
    });
    const html = resp.data || '';
    const m = html.match(/<title>([^<]*)<\/title>/i);
    if (!m) return null;
    let title = m[1].trim();
    title = title.replace(/[-–—]\s*东方博宜\s*OJ\s*$/i, '').trim();
    title = title.replace(new RegExp(`^${id}\\s*[-–—]\\s*`), '').trim();
    return title || null;
  } catch (e) {
    return null;
  }
}

// 校验学生归属（数据隔离），返回学生行或 null
function getOwnedStudent(teacherUser, studentId) {
  let sql = 'SELECT id, name, class_name FROM users WHERE id = ? AND role = ?';
  const params = [studentId, 'student'];
  if (!teacherUser.is_admin) {
    sql += ' AND created_by = ?';
    params.push(teacherUser.id);
  }
  return db.prepare(sql).get(...params);
}

const OBJECTIVE_TYPES = new Set(['choice', 'judgment', 'reading', 'completion']);
const OBJECTIVE_TYPE_LABELS = {
  choice: '选择题',
  judgment: '判断题',
  reading: '阅读程序',
  completion: '完善程序',
};
const PROGRAMMING_GROUP_LABELS = {
  luoguBasic: '洛谷基础题',
  luoguPopular: '洛谷普及-题',
  luoguAdvanced: '洛谷提高题',
  csp: 'CSP复赛真题',
  basic: '东方博宜基础题',
  advanced: '东方博宜提高题',
};

function isDateKey(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || '').trim());
}

function emptyProgrammingSummary() {
  return {
    hasAssignments: false,
    assignedCount: 0,
    completedCount: 0,
    completed: [],
    pending: [],
  };
}

function emptyPracticeSummary(dateKey) {
  return {
    date: dateKey,
    hasRecords: false,
    totalRecords: 0,
    totalQuestions: 0,
    correctQuestions: 0,
    accuracyPercent: null,
    totalScore: 0,
    maxScore: 0,
    byType: [],
    wrongQuestions: [],
    records: [],
    programming: emptyProgrammingSummary(),
    message: '当天没有客观题训练记录。该学生可能只参加了半天课程，请结合课堂表现补充，不要据此推断其没有学习。',
  };
}

function normalizeSummaryQuestion(question) {
  return {
    id: question.id || '',
    number: question.number || question.id || '',
    correct: question.correct === true || question.correct === 1 || question.correct === 'true',
    score: Number(question.score) || 0,
    userAnswer: question.user_answer_label || question.user_answer || '',
    correctAnswer: question.correct_answer_label || question.correct_answer || '',
  };
}

function summaryRecordFromPracticeRow(row) {
  let answers;
  try {
    answers = JSON.parse(row.answers_json);
  } catch {
    return null;
  }
  const questions = Array.isArray(answers?.questions)
    ? answers.questions.map(normalizeSummaryQuestion)
    : [];
  if (!questions.length) return null;
  return {
    id: `practice-${row.id}`,
    source: 'practice_record',
    trainingSubmissionId: row.training_submission_id || null,
    level: row.level || '',
    year: row.year,
    session: answers.session || String(row.year || ''),
    questionType: row.question_type,
    totalScore: Number(row.total_score) || 0,
    maxScore: Number(row.max_score) || 0,
    createdAt: row.created_at,
    questions,
  };
}

function summaryRecordFromTrainingSubmission(row, definition) {
  let answers;
  try {
    answers = JSON.parse(row.answers_json);
  } catch {
    return null;
  }
  const record = buildTrainingPracticeRecordFromSubmission(
    row.question_id,
    definition,
    answers,
    row.score,
    row.max_score,
    row.duration_seconds,
    row.submission_id
  );
  if (!record) return null;
  return {
    id: `training-${row.submission_id}`,
    source: 'training_submission',
    trainingSubmissionId: row.submission_id,
    level: record.level,
    year: record.year,
    session: record.answers.session || String(record.year || ''),
    questionType: record.question_type,
    totalScore: Number(record.total_score) || 0,
    maxScore: Number(record.max_score) || 0,
    createdAt: row.submitted_at,
    questions: record.answers.questions.map(normalizeSummaryQuestion),
  };
}

function finalizePracticeSummary(dateKey, records, programming = emptyProgrammingSummary()) {
  const summary = emptyPracticeSummary(dateKey);
  summary.programming = programming;
  summary.records = records.sort((left, right) => String(left.createdAt).localeCompare(String(right.createdAt)));
  if (!records.length) return summary;

  const byType = new Map();
  for (const record of records) {
    const type = OBJECTIVE_TYPES.has(record.questionType) ? record.questionType : 'choice';
    const item = byType.get(type) || {
      type,
      label: OBJECTIVE_TYPE_LABELS[type] || type,
      records: 0,
      questions: 0,
      correctQuestions: 0,
      totalScore: 0,
      maxScore: 0,
    };
    item.records += 1;
    item.questions += record.questions.length;
    item.correctQuestions += record.questions.filter(question => question.correct).length;
    item.totalScore += record.totalScore;
    item.maxScore += record.maxScore;
    byType.set(type, item);
  }

  summary.hasRecords = true;
  summary.totalRecords = records.length;
  summary.totalQuestions = records.reduce((total, record) => total + record.questions.length, 0);
  summary.correctQuestions = records.reduce(
    (total, record) => total + record.questions.filter(question => question.correct).length,
    0
  );
  summary.accuracyPercent = summary.totalQuestions
    ? Math.round(summary.correctQuestions * 10000 / summary.totalQuestions) / 100
    : null;
  summary.totalScore = records.reduce((total, record) => total + record.totalScore, 0);
  summary.maxScore = records.reduce((total, record) => total + record.maxScore, 0);
  summary.byType = [...byType.values()];
  summary.wrongQuestions = records.flatMap(record => record.questions
    .filter(question => !question.correct)
    .map(question => ({
      level: record.level,
      year: record.year,
      questionType: record.questionType,
      typeLabel: OBJECTIVE_TYPE_LABELS[record.questionType] || record.questionType,
      number: question.number,
      userAnswer: question.userAnswer,
      correctAnswer: question.correctAnswer,
    })));
  return summary;
}

function buildDailyProgrammingSummary(studentId, dateKey) {
  const assignments = db.prepare(`
    SELECT a.id AS assignment_id, a.day_number, a.assigned_at,
      c.title, c.content_json
    FROM training_day_assignments a
    JOIN training_courses c ON c.id = a.course_id AND c.active = 1
    WHERE a.student_id = ?
    ORDER BY a.assigned_at, a.id
  `).all(studentId);
  const completionRows = db.prepare(`
    SELECT c.assignment_id, c.program_id, c.completed, c.note, c.marked_at
    FROM training_programming_completions c
    JOIN training_day_assignments a ON a.id = c.assignment_id
    WHERE a.student_id = ?
  `).all(studentId);
  const completionByKey = new Map(completionRows.map(item => [
    `${item.assignment_id}:${item.program_id}`,
    item,
  ]));
  const summary = emptyProgrammingSummary();

  for (const assignment of assignments) {
    let content;
    try {
      content = JSON.parse(assignment.content_json);
    } catch {
      continue;
    }
    const day = content.days?.find(item => {
      if (Number(item.day) !== Number(assignment.day_number)) return false;
      return item.date === dateKey
        || (!item.date && String(assignment.assigned_at || '').slice(0, 10) === dateKey);
    });
    if (!day) continue;

    const seen = new Set();
    for (const group of ['luoguBasic', 'luoguPopular', 'luoguAdvanced', 'csp', 'basic', 'advanced']) {
      for (const programId of day.programming?.[group] || []) {
        if (seen.has(programId)) continue;
        seen.add(programId);
        const state = completionByKey.get(`${assignment.assignment_id}:${programId}`);
        const item = {
          programId,
          group,
          courseTitle: assignment.title,
          dayNumber: assignment.day_number,
          note: state?.note || '',
          markedAt: state?.marked_at || null,
        };
        summary.assignedCount += 1;
        if (state?.completed) {
          summary.completedCount += 1;
          summary.completed.push(item);
        } else {
          summary.pending.push(item);
        }
      }
    }
  }
  summary.hasAssignments = summary.assignedCount > 0;
  return summary;
}

async function buildDailyPracticeSummary(studentId, dateKey) {
  const practiceRows = db.prepare(`
    SELECT id, level, year, question_type, total_score, max_score,
      answers_json, duration_seconds, training_submission_id, created_at
    FROM practice_records
    WHERE user_id = ?
      AND substr(created_at, 1, 10) = ?
      AND question_type IN ('choice', 'judgment', 'reading', 'completion')
    ORDER BY created_at, id
  `).all(studentId, dateKey);
  const records = practiceRows.map(summaryRecordFromPracticeRow).filter(Boolean);
  const linkedSubmissionIds = new Set(
    records.map(record => record.trainingSubmissionId).filter(Boolean).map(String)
  );

  const submissions = db.prepare(`
    SELECT s.id AS submission_id, s.question_id, s.answers_json, s.score, s.max_score,
      s.duration_seconds, s.submitted_at
    FROM training_question_submissions s
    JOIN training_day_assignments a ON a.id = s.assignment_id
    WHERE a.student_id = ?
      AND substr(s.submitted_at, 1, 10) = ?
    ORDER BY s.submitted_at, s.id
  `).all(studentId, dateKey);
  if (submissions.length) {
    const questionBank = await loadQuestionBank();
    for (const submission of submissions) {
      if (linkedSubmissionIds.has(String(submission.submission_id))) continue;
      const definition = questionBank.get(submission.question_id);
      if (!definition) continue;
      const record = summaryRecordFromTrainingSubmission(submission, definition);
      if (record) records.push(record);
    }
  }
  return finalizePracticeSummary(dateKey, records, buildDailyProgrammingSummary(studentId, dateKey));
}

function formatPracticeMaterial(summary) {
  const lines = [];
  if (!summary?.hasRecords) {
    lines.push(summary?.message || '当天没有客观题训练记录，请勿自行补充学生做题表现。');
  } else {
    lines.push(
      `当天客观题训练汇总：共 ${summary.totalRecords} 次记录，${summary.totalQuestions} 道小题，答对 ${summary.correctQuestions} 道，正确率 ${summary.accuracyPercent ?? 0}%，得分 ${summary.totalScore}/${summary.maxScore}。`
    );
    for (const record of summary.records) {
      const detail = record.questions.map(question =>
        `第${question.number}小问${question.correct ? '正确' : '错误'}（学生答案：${question.userAnswer || '未作答'}，正确答案：${question.correctAnswer || '未提供'}）`
      ).join('；');
      lines.push(`- ${record.level} ${record.year} ${OBJECTIVE_TYPE_LABELS[record.questionType] || record.questionType}：${record.totalScore}/${record.maxScore}；${detail}`);
    }
  }
  const programming = summary?.programming;
  if (programming?.hasAssignments) {
    lines.push(`当天编程题完成标记：已完成 ${programming.completedCount}/${programming.assignedCount} 道。`);
    if (programming.completed.length) {
      lines.push(`- 已完成：${programming.completed.map(item => `${item.programId}（${PROGRAMMING_GROUP_LABELS[item.group] || item.group}）`).join('、')}`);
    }
    if (programming.pending.length) {
      lines.push(`- 尚未标记完成：${programming.pending.map(item => `${item.programId}（${PROGRAMMING_GROUP_LABELS[item.group] || item.group}）`).join('、')}`);
    }
  } else {
    lines.push('当天没有可用的集训编程题完成标记。');
  }
  return lines.join('\n');
}

// 将上游 DeepSeek 的 SSE 流转发给前端。
// 关键：按字节缓冲，只在完整的 0x0A 行边界处解码，避免跨 chunk 的
// UTF-8 多字节字符或被截断的 data 行导致内容丢失 / 格式错乱。
function relaySSE(upstream, res) {
  let pending = Buffer.alloc(0);

  const handleLine = (rawLine) => {
    const line = rawLine.replace(/\r$/, '');
    if (!line.startsWith('data: ')) return;
    const payload = line.slice(6).trim();
    if (payload === '[DONE]') {
      res.write('data: [DONE]\n\n');
      return;
    }
    try {
      const json = JSON.parse(payload);
      const content = json.choices?.[0]?.delta?.content;
      if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
    } catch {}
  };

  upstream.on('data', (chunk) => {
    pending = Buffer.concat([pending, chunk]);
    let idx;
    while ((idx = pending.indexOf(0x0a)) !== -1) {
      const lineBuf = pending.slice(0, idx);
      pending = pending.slice(idx + 1);
      handleLine(lineBuf.toString('utf-8'));
    }
  });

  upstream.on('end', () => {
    if (pending.length) {
      handleLine(pending.toString('utf-8'));
      pending = Buffer.alloc(0);
    }
    res.write('data: [DONE]\n\n');
    res.end();
  });

  upstream.on('error', (err) => {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  });
}

// 管理员为外部老师创建专属免注册链接；返回的原始密钥只展示一次。
router.post('/access-links', auth, requireAdmin, (req, res) => {
  if (JWT_SECRET === 'csp-teaching-secret-key-change-in-production') {
    return res.status(503).json({ error: '请先在服务器环境中设置独立的 JWT_SECRET' });
  }
  const name = String(req.body.name || '').trim();
  const existingTeacherId = Number(req.body.teacher_id);
  const days = Math.min(365, Math.max(1, Number(req.body.days) || 90));
  if (!existingTeacherId && (!name || name.length > 60)) {
    return res.status(400).json({ error: '请提供教师姓名（不超过 60 字）或已有教师 ID' });
  }
  if (existingTeacherId) {
    const teacher = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'teacher'").get(existingTeacherId);
    if (!teacher) return res.status(404).json({ error: '教师不存在' });
  }
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + days * 86400000).toISOString().slice(0, 19).replace('T', ' ');
  let teacherId = existingTeacherId;
  db.exec('BEGIN');
  try {
    if (!teacherId) {
      const username = `feedback_${crypto.randomBytes(12).toString('hex')}`;
      const passwordHash = bcrypt.hashSync(crypto.randomBytes(32).toString('hex'), 10);
      const row = db.prepare("INSERT INTO users (username, password_hash, name, role, is_admin, created_by) VALUES (?, ?, ?, 'teacher', 0, ?)")
        .run(username, passwordHash, name, req.user.id);
      teacherId = Number(row.lastInsertRowid);
    }
    const row = db.prepare('INSERT INTO feedback_access_links (teacher_id, token_hash, expires_at) VALUES (?, ?, ?)')
      .run(teacherId, tokenHash, expiresAt);
    db.exec('COMMIT');
    const path = `/feedback/#access=${token}`;
    const base = String(process.env.PUBLIC_BASE_URL || '').trim().replace(/\/+$/, '');
    res.json({ id: Number(row.lastInsertRowid), teacher_id: teacherId, expires_at: expiresAt, url: base ? `${base}${path}` : path });
  } catch (error) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: '创建专属链接失败' });
  }
});

router.delete('/access-links/:id', auth, requireAdmin, (req, res) => {
  const result = db.prepare("UPDATE feedback_access_links SET revoked_at = datetime('now') WHERE id = ? AND revoked_at IS NULL")
    .run(req.params.id);
  res.status(result.changes ? 200 : 404).json({ message: result.changes ? '已撤销' : '链接不存在或已撤销' });
});

router.post('/access', (req, res) => {
  if (JWT_SECRET === 'csp-teaching-secret-key-change-in-production') {
    return res.status(503).json({ error: '服务器尚未配置安全密钥' });
  }
  const token = String(req.body.token || '');
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return res.status(401).json({ error: '教师链接无效' });
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const link = db.prepare(`SELECT l.id, l.teacher_id, l.expires_at, u.name
    FROM feedback_access_links l JOIN users u ON u.id = l.teacher_id AND u.role = 'teacher'
    WHERE l.token_hash = ? AND l.revoked_at IS NULL AND l.expires_at > datetime('now')`).get(tokenHash);
  if (!link) return res.status(401).json({ error: '教师链接已过期或已撤销' });
  const session = jwt.sign({ id: link.teacher_id, link_id: link.id, scope: 'feedback' }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token: session, teacher: { id: link.teacher_id, name: link.name } });
});

router.get('/me', feedbackAccess, (req, res) => {
  res.json({ teacher: { id: req.user.id, name: req.user.name || '' } });
});

router.get('/students', feedbackAccess, requireTeacher, (req, res) => {
  const rows = req.user.is_admin
    ? db.prepare("SELECT id, username, name, class_name FROM users WHERE role = 'student' ORDER BY class_name, name").all()
    : db.prepare("SELECT id, username, name, class_name FROM users WHERE role = 'student' AND created_by = ? ORDER BY class_name, name").all(req.user.id);
  res.json(rows);
});

router.post('/students', feedbackAccess, requireTeacher, (req, res) => {
  const name = String(req.body.name || '').trim();
  const username = String(req.body.username || '').trim() || `feedback_student_${crypto.randomBytes(10).toString('hex')}`;
  const password = String(req.body.password || '').trim() || crypto.randomBytes(24).toString('hex');
  const className = String(req.body.class_name || '').trim();
  if (!name || name.length > 80 || username.length > 80 || className.length > 80) {
    return res.status(400).json({ error: '请填写学生姓名（各字段不超过 80 字）' });
  }
  try {
    const row = db.prepare("INSERT INTO users (username, password_hash, name, class_name, role, created_by) VALUES (?, ?, ?, ?, 'student', ?)")
      .run(username, bcrypt.hashSync(password, 10), name, className, req.user.id);
    res.json({ id: Number(row.lastInsertRowid), username, name, class_name: className });
  } catch (error) {
    res.status(409).json({ error: '用户名已存在，请更换' });
  }
});

// 读取当前老师、当前课程的课评风格规则。
router.get('/style', feedbackAccess, requireTeacher, (req, res) => {
  const courseType = courseTypeOf(req.query.course_type);
  const row = db.prepare('SELECT style FROM feedback_styles WHERE teacher_id = ? AND course_type = ?').get(req.user.id, courseType);
  const legacy = courseType === 'cpp' ? db.prepare('SELECT feedback_style FROM users WHERE id = ?').get(req.user.id)?.feedback_style : '';
  res.json({ style: row?.style ?? legacy ?? '', defaultStyle: courseType === 'cpp' ? DEFAULT_STYLE : GENERAL_STYLE });
});

// 读取学生当天的客观题训练表现，供课后反馈预览和 AI 生成使用。
router.get('/practice-summary', feedbackAccess, requireTeacher, async (req, res) => {
  const studentId = String(req.query.student_id || '').trim();
  const dateKey = String(req.query.date || '').trim();
  if (!studentId || !isDateKey(dateKey)) {
    return res.status(400).json({ error: '缺少有效的 student_id 或日期' });
  }
  const student = getOwnedStudent(req.user, studentId);
  if (!student) return res.status(403).json({ error: '学生不存在或无权限' });
  try {
    res.json(await buildDailyPracticeSummary(student.id, dateKey));
  } catch (error) {
    res.status(500).json({ error: '读取当天做题记录失败' });
  }
});

// 保存当前老师的课评风格规则
router.put('/style', feedbackAccess, requireTeacher, (req, res) => {
  const { style } = req.body;
  if (typeof style !== 'string' || style.length > 10000) return res.status(400).json({ error: '风格规则不正确或过长' });
  const courseType = courseTypeOf(req.body.course_type);
  db.prepare(`INSERT INTO feedback_styles (teacher_id, course_type, style) VALUES (?, ?, ?)
    ON CONFLICT(teacher_id, course_type) DO UPDATE SET style = excluded.style`).run(req.user.id, courseType, style);
  res.json({ message: '已保存' });
});

// 生成课后反馈（SSE 流式）
router.post('/generate', feedbackAccess, requireTeacher, feedbackAiQuota, async (req, res) => {
  const {
    course_type: requestedCourseType,
    date,
    date_key: dateKey,
    student_id: studentId,
    topic,
    problemIds,
    performance,
    style,
  } = req.body;
  if (!topic || !performance) {
    return res.status(400).json({ error: '请填写上课主题和课堂表现' });
  }
  const courseType = courseTypeOf(requestedCourseType);
  const courseName = COURSE_NAMES[courseType];

  let student = null;
  let practiceSummary = emptyPracticeSummary(isDateKey(dateKey) ? dateKey : '');
  if (studentId) {
    student = getOwnedStudent(req.user, studentId);
    if (!student) return res.status(403).json({ error: '学生不存在或无权限' });
    if (courseType === 'cpp' && isDateKey(dateKey)) {
      try {
        practiceSummary = await buildDailyPracticeSummary(student.id, dateKey);
      } catch (error) {
        practiceSummary.message = '当天客观题训练记录读取失败，请以课堂表现素材为准。';
      }
    }
  }
  const practiceMaterial = courseType === 'cpp'
    ? formatPracticeMaterial(practiceSummary)
    : '该课程尚未关联自动训练记录。只根据教师输入的事实撰写，不推断没有提供的学生表现。';

  const ids = (courseType === 'cpp' ? String(problemIds || '') : '')
    .split(/[,，、\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const titleMap = {};
  await Promise.all(
    ids.map(async (id) => {
      const t = await fetchProblemTitle(id);
      if (t) titleMap[id] = t;
    })
  );
  const titleList = ids.length
    ? ids
        .map((id) =>
          titleMap[id]
            ? `题号 ${id} 对应题目名称《${titleMap[id]}》`
            : `题号 ${id}（未获取到题目名称，正文中请用「第 ${id} 题」之类的说法代替，不要直接写数字题号）`
        )
        .join('\n')
    : '（本次未提供题号）';

  const savedStyle = db.prepare('SELECT style FROM feedback_styles WHERE teacher_id = ? AND course_type = ?')
    .get(req.user.id, courseType);
  const legacyStyle = courseType === 'cpp'
    ? db.prepare('SELECT feedback_style FROM users WHERE id = ?').get(req.user.id)?.feedback_style
    : '';
  const styleRules = (style && style.trim()) || (savedStyle ? savedStyle.style : legacyStyle)
    || (courseType === 'cpp' ? DEFAULT_STYLE : GENERAL_STYLE);
  const sampleTopic = {
    cpp: 'GESP 二级 · 最大公约数与最小公倍数',
    robotics: '机器人 · 传感器与循线',
    graphical: '图形化编程 · 角色运动与条件判断',
    python: 'Python · 列表与循环',
  }[courseType];
  const samplePerformance = courseType === 'cpp'
    ? '· 子希在《最大公约数》一题中思路清晰，能独立写出辗转相除循环，基础很扎实 👍\n· 在《最小公倍数》一题中能套用公式 a*b/gcd 求解，慢慢上道了。'
    : '· 子希能根据课堂要求完成动手练习，遇到困难时愿意尝试调整，逐渐形成了检查结果的习惯。';
  const sampleSuggestion = courseType === 'cpp'
    ? '建议写完代码先用样例跑一遍验证边界，遇到死循环时用 cout 打印中间变量自行定位。'
    : '建议下节课先独立复述操作步骤，再用一个小练习巩固今天的重点。';

  const prompt = `你是一位经验丰富的${courseName}课程老师，现在要为家长写一段课堂反馈（课评）。只能依据本次提供的课程和课堂素材，不要混入其他学科的术语。

本次课堂信息：
- 课程类别：${courseName}
- 上课时间：${date || '今天'}
- 上课主题：${topic}
- 题号与题目名称对照：
${titleList}
- 学生：${student?.name || '未指定'}
- 当天客观题训练素材（自动读取；没有记录时不得推断学生表现）：
${practiceMaterial}
- 教师补充的课堂表现素材：
${performance}

请把客观题训练素材和编程题完成标记只作为可核对的事实依据；如果提示当天没有客观题记录，不得写成“没有学习”“没有做题”或据此评价学生。如果编程题显示“尚未标记完成”，只能表述为“尚未记录完成”，不能断言学生没有完成；最终反馈还要结合教师补充的课堂表现素材。

请严格遵守以下课评风格规则：
${styleRules}

【输出格式硬性要求】（必须逐条遵守，格式错误视为不合格）：
1. 每个字段单独成行；字段名后用全角冒号「：」，冒号后直接接内容，不要把多个字段挤在同一行。
2. 「上课时间：」「✨上课主题：」「🎯课程目标：」「📌 课堂情况反馈」各占独立一行。
3. 课程目标用「1、」「2、」编号（数字后是顿号「、」，不是英文点号），每条单独成行。
4. 段落之间用空行分隔：开头问候语、上课时间/主题/目标、课堂情况反馈 三大块之间各空一行。
5. 「【课程知识点】：」「【课堂表现】：」「【后续建议】：」三个小标题各占独立一行，使用全角冒号「：」。
6. 课堂表现的每一条以「· 」（间隔号 + 空格）开头，单独成行。
7. 正文中绝不出现数字题号，必须用上面给出的题目名称替换。
8. 只输出课评正文本身，不要任何解释、前言或 markdown 代码块包裹。

【参考范例】（请严格模仿它的换行与标点，不要照抄内容）：
家长您好，以下是本次课堂内容分享：

上课时间：7月21日
✨上课主题：${sampleTopic}
🎯课程目标：
1、理解本课的核心知识
2、完成对应的课堂练习

📌 课堂情况反馈
【课程知识点】：本节课围绕课堂主题学习相关知识与操作方法，具体内容以教师提供的素材为准。
【课堂表现】：
${samplePerformance}
【后续建议】：${sampleSuggestion}

现在请严格按上述格式输出本次课评正文：`;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const response = await chatStream(
      [
        { role: 'system', content: '你是一位温和、专业、善于鼓励的少儿编程老师，面向家长写课堂反馈。你必须严格遵守用户给出的输出格式：每个字段单独成行、使用全角冒号、课程目标用「1、」「2、」编号、段落之间空行分隔。' },
        { role: 'user', content: prompt },
      ],
      { temperature: 0.7, max_tokens: 1200 }
    );
    relaySSE(response.data, res);
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: 'AI 服务暂时不可用' })}\n\n`);
    res.end();
  }
});

// 保存课评到学生历史记录
router.post('/save', feedbackAccess, requireTeacher, (req, res) => {
  const { student_id, date, topic, problem_ids, performance, content } = req.body;
  const courseType = courseTypeOf(req.body.course_type);
  if (!student_id || !content) {
    return res.status(400).json({ error: '请先选择学生并生成课评' });
  }
  const student = getOwnedStudent(req.user, student_id);
  if (!student) return res.status(403).json({ error: '学生不存在或无权限' });
  const result = db
    .prepare(
      'INSERT INTO feedback_records (teacher_id, student_id, date, topic, problem_ids, performance, content, course_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(req.user.id, student_id, date || '', topic || '', problem_ids || '', performance || '', content, courseType);
  res.json({ id: Number(result.lastInsertRowid), message: '已保存到历史记录' });
});

// 获取某学生的历史课评
router.get('/history', feedbackAccess, requireTeacher, (req, res) => {
  const { student_id } = req.query;
  const courseType = courseTypeOf(req.query.course_type);
  if (!student_id) return res.status(400).json({ error: '缺少 student_id' });
  const student = getOwnedStudent(req.user, student_id);
  if (!student) return res.status(403).json({ error: '学生不存在或无权限' });
  const records = db
    .prepare(
      'SELECT fr.*, u.name AS teacher_name FROM feedback_records fr JOIN users u ON fr.teacher_id = u.id WHERE fr.student_id = ? AND fr.course_type = ? ORDER BY fr.created_at DESC, fr.id DESC'
    )
    .all(student_id, courseType);
  res.json({ student, records });
});

// 删除某条历史课评
router.delete('/history/:id', feedbackAccess, requireTeacher, (req, res) => {
  const row = db.prepare('SELECT * FROM feedback_records WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: '记录不存在' });
  if (!req.user.is_admin && row.teacher_id !== req.user.id) {
    return res.status(403).json({ error: '无权限删除' });
  }
  db.prepare('DELETE FROM feedback_records WHERE id = ?').run(req.params.id);
  res.json({ message: '已删除' });
});

// AI 阶段表现分析（SSE 流式）
router.post('/analyze-student', feedbackAccess, requireTeacher, feedbackAiQuota, async (req, res) => {
  const { student_id } = req.body;
  const courseType = courseTypeOf(req.body.course_type);
  if (!student_id) return res.status(400).json({ error: '缺少 student_id' });
  const student = getOwnedStudent(req.user, student_id);
  if (!student) return res.status(403).json({ error: '学生不存在或无权限' });
  const records = db
    .prepare('SELECT * FROM feedback_records WHERE student_id = ? AND course_type = ? ORDER BY created_at ASC, id ASC')
    .all(student_id, courseType);
  if (!records.length) return res.status(400).json({ error: '该学生还没有课评记录，无法分析' });

  const timeline = records
    .map((r, i) => `【第 ${i + 1} 次｜${r.date || (r.created_at || '').slice(5, 16)}｜主题：${r.topic || '未填写'}】\n${r.content}`)
    .join('\n\n');

  const prompt = `你是一位经验丰富的${COURSE_NAMES[courseType]}课程老师。下面是学生「${student.name}」在该课程中的历次课堂反馈（课评）记录，按时间先后排列。请基于这些记录，写一段面向家长的阶段性表现分析。

学生：${student.name}${student.class_name ? `（${student.class_name}）` : ''}
共有 ${records.length} 次课评记录：

${timeline}

请按以下结构输出（简洁专业，语气鼓励，总字数控制在 400 字以内）：
1. **阶段总评**：一句话概括这段时间的整体表现。
2. **进步轨迹**：对比早期和近期课评，指出明显的进步或变化。
3. **持续薄弱点**：如果某些问题在多次课评中反复出现，请指出来。
4. **下阶段建议**：给出 2-3 条具体可操作的提升建议。

注意：只输出分析正文，不要额外前言或 markdown 代码块包裹；若记录不足以判断某项，可如实说明。`;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const response = await chatStream(
      [
        { role: 'system', content: '你是一位温和、专业、善于鼓励的少儿编程老师，擅长从多次课堂反馈中总结学生的阶段性成长。' },
        { role: 'user', content: prompt },
      ],
      { temperature: 0.6, max_tokens: 1000 }
    );
    relaySSE(response.data, res);
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: 'AI 服务暂时不可用' })}\n\n`);
    res.end();
  }
});

module.exports = router;
module.exports.DEFAULT_STYLE = DEFAULT_STYLE;
module.exports.buildDailyPracticeSummary = buildDailyPracticeSummary;
module.exports.buildDailyProgrammingSummary = buildDailyProgrammingSummary;
module.exports.emptyPracticeSummary = emptyPracticeSummary;
module.exports.formatPracticeMaterial = formatPracticeMaterial;
