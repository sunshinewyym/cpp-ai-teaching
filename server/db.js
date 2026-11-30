const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');
const { trainingCourseTemplate } = require('./training/trainingCourseTemplate');
const { trainingCourseProgressTemplate } = require('./training/trainingCourseProgressTemplate');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'app.db');
const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode=WAL');
db.exec('PRAGMA foreign_keys=ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    class_name TEXT DEFAULT '',
    role TEXT CHECK(role IN ('student','teacher')) DEFAULT 'student',
    is_admin INTEGER DEFAULT 0,
    created_by INTEGER DEFAULT NULL,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS practice_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    level TEXT NOT NULL,
    year INTEGER NOT NULL,
    question_type TEXT NOT NULL,
    total_score REAL NOT NULL,
    max_score REAL NOT NULL,
    answers_json TEXT NOT NULL,
    duration_seconds INTEGER,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS training_courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content_json TEXT NOT NULL,
    variant TEXT NOT NULL DEFAULT 'advanced',
    active INTEGER NOT NULL DEFAULT 1,
    assigned_by INTEGER REFERENCES users(id),
    assigned_at TEXT DEFAULT (datetime('now','localtime')),
    updated_at TEXT DEFAULT (datetime('now','localtime'))
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS training_day_assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL REFERENCES training_courses(id) ON DELETE CASCADE,
    teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL,
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TEXT DEFAULT (datetime('now','localtime')),
    UNIQUE(course_id, day_number, student_id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS training_question_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_id INTEGER NOT NULL REFERENCES training_day_assignments(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    answers_json TEXT NOT NULL,
    score REAL NOT NULL,
    max_score REAL NOT NULL,
    duration_seconds INTEGER,
    submitted_at TEXT DEFAULT (datetime('now','localtime')),
    UNIQUE(assignment_id, question_id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS training_question_attempts (
    assignment_id INTEGER NOT NULL REFERENCES training_day_assignments(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    started_at TEXT DEFAULT (datetime('now','localtime')),
    PRIMARY KEY (assignment_id, question_id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS training_programming_completions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_id INTEGER NOT NULL REFERENCES training_day_assignments(id) ON DELETE CASCADE,
    program_id TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 1,
    note TEXT DEFAULT '',
    marked_by INTEGER REFERENCES users(id),
    marked_at TEXT DEFAULT (datetime('now','localtime')),
    UNIQUE(assignment_id, program_id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS training_question_releases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL REFERENCES training_courses(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL,
    question_id TEXT NOT NULL,
    released_by INTEGER NOT NULL REFERENCES users(id),
    released_at TEXT DEFAULT (datetime('now','localtime')),
    UNIQUE(course_id, day_number, question_id)
  )
`);

// CSP 整卷任务：独立于十天集训日，题目只保存 ID 快照，正文继续来自统一题库。
db.exec(`
  CREATE TABLE IF NOT EXISTS csp_paper_assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    level TEXT NOT NULL CHECK(level IN ('CSP-J','CSP-S')),
    year INTEGER NOT NULL,
    title TEXT NOT NULL,
    question_ids_json TEXT NOT NULL,
    deadline TEXT DEFAULT '',
    analysis_released_at TEXT DEFAULT NULL,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    updated_at TEXT DEFAULT (datetime('now','localtime'))
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS csp_paper_students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_id INTEGER NOT NULL REFERENCES csp_paper_assignments(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TEXT DEFAULT (datetime('now','localtime')),
    completed_at TEXT DEFAULT NULL,
    UNIQUE(assignment_id, student_id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS csp_paper_question_attempts (
    assignment_student_id INTEGER NOT NULL REFERENCES csp_paper_students(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    started_at TEXT DEFAULT (datetime('now','localtime')),
    PRIMARY KEY (assignment_student_id, question_id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS csp_paper_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_student_id INTEGER NOT NULL REFERENCES csp_paper_students(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    answers_json TEXT NOT NULL,
    score REAL NOT NULL,
    max_score REAL NOT NULL,
    duration_seconds INTEGER,
    submitted_at TEXT DEFAULT (datetime('now','localtime')),
    UNIQUE(assignment_student_id, question_id)
  )
`);


// 课后作业：教师可从 CSP/GESP 题库按知识点组合题目并布置给学生。
db.exec(`
  CREATE TABLE IF NOT EXISTS homework_assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    question_ids_json TEXT NOT NULL,
    deadline TEXT DEFAULT '',
    lock_practice INTEGER NOT NULL DEFAULT 1,
    analysis_released_at TEXT DEFAULT NULL,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    updated_at TEXT DEFAULT (datetime('now','localtime'))
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS homework_students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_id INTEGER NOT NULL REFERENCES homework_assignments(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TEXT DEFAULT (datetime('now','localtime')),
    completed_at TEXT DEFAULT NULL,
    UNIQUE(assignment_id, student_id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS homework_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_student_id INTEGER NOT NULL REFERENCES homework_students(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    answers_json TEXT NOT NULL,
    score REAL NOT NULL DEFAULT 0,
    max_score REAL NOT NULL DEFAULT 0,
    duration_seconds INTEGER,
    submitted_at TEXT DEFAULT NULL,
    updated_at TEXT DEFAULT (datetime('now','localtime')),
    UNIQUE(assignment_student_id, question_id)
  )
`);
// 试卷来源与唯一试卷键：保留旧 CSP 记录的兼容字段，允许整卷任务复用 GESP 试卷。
const paperAssignmentColumns = db.prepare("PRAGMA table_info(csp_paper_assignments)").all();
if (!paperAssignmentColumns.some(column => column.name === 'paper_type')) {
  db.exec("ALTER TABLE csp_paper_assignments ADD COLUMN paper_type TEXT NOT NULL DEFAULT 'CSP'");
  console.log('[DB] 迁移: 添加整卷试卷来源字段');
}
if (!paperAssignmentColumns.some(column => column.name === 'paper_key')) {
  db.exec("ALTER TABLE csp_paper_assignments ADD COLUMN paper_key TEXT NOT NULL DEFAULT ''");
  console.log('[DB] 迁移: 添加整卷试卷唯一键字段');
}

// 数据修正：CSP-J 2024 完善程序第 1 题第 4 小问的系统答案为 C。
// 该迁移同时修正已经提交的整卷记录，保证历史分数与新题库一致。
// 空数据库也会执行下方迁移，因此先创建迁移所查询的关联字段。
if (!db.prepare('PRAGMA table_info(practice_records)').all().some(column => column.name === 'paper_submission_id')) {
  db.exec('ALTER TABLE practice_records ADD COLUMN paper_submission_id INTEGER');
}
db.exec(`
  CREATE TABLE IF NOT EXISTS app_migrations (
    name TEXT PRIMARY KEY,
    applied_at TEXT DEFAULT (datetime('now','localtime'))
  )
`);

const cspJ2024CompletionAnswerMigration = 'fix-csp-j-2024-completion-1-4-answer-c';
if (!db.prepare('SELECT 1 FROM app_migrations WHERE name = ?').get(cspJ2024CompletionAnswerMigration)) {
  const normalizeCorrectionAnswers = value => {
    const values = Array.isArray(value) ? value : [value];
    return [...new Set(values.map(item => String(item || '').trim()).filter(Boolean))].sort();
  };
  const sameCorrectionAnswers = (left, right) => {
    const a = normalizeCorrectionAnswers(left);
    const b = normalizeCorrectionAnswers(right);
    return a.length === b.length && a.every((item, index) => item === b[index]);
  };
  const expectedCompletionAnswers = {
    '2024-completion-1-1': ['A'],
    '2024-completion-1-2': ['B'],
    '2024-completion-1-3': ['D'],
    '2024-completion-1-4': ['C'],
    '2024-completion-1-5': ['D'],
  };
  const submissions = db.prepare(`
    SELECT s.id, s.answers_json
    FROM csp_paper_submissions s
    JOIN csp_paper_students ps ON ps.id = s.assignment_student_id
    JOIN csp_paper_assignments a ON a.id = ps.assignment_id
    WHERE a.level = 'CSP-J'
      AND a.year = 2024
      AND s.question_id = '2024-completion-1'
  `).all();
  const updateSubmission = db.prepare(
    'UPDATE csp_paper_submissions SET score = ?, max_score = 15 WHERE id = ?'
  );
  const findPracticeRecord = db.prepare(
    'SELECT id, answers_json FROM practice_records WHERE paper_submission_id = ?'
  );
  const updatePracticeRecord = db.prepare(
    'UPDATE practice_records SET total_score = ?, max_score = 15, answers_json = ? WHERE id = ?'
  );
  let updatedSubmissions = 0;
  let updatedPracticeRecords = 0;

  db.exec('BEGIN IMMEDIATE');
  try {
    for (const submission of submissions) {
      let answers = {};
      try {
        answers = JSON.parse(submission.answers_json || '{}');
      } catch {
        answers = {};
      }
      const partResults = Object.entries(expectedCompletionAnswers).map(([id, expected]) => {
        const selected = normalizeCorrectionAnswers(answers[id]);
        return { id, selected, expected, correct: sameCorrectionAnswers(selected, expected) };
      });
      const score = partResults.reduce((total, part) => total + (part.correct ? 3 : 0), 0);
      updateSubmission.run(score, submission.id);
      updatedSubmissions += 1;

      const practiceRecord = findPracticeRecord.get(submission.id);
      if (!practiceRecord) continue;
      let record;
      try {
        record = JSON.parse(practiceRecord.answers_json || '{}');
      } catch {
        record = {};
      }
      if (!Array.isArray(record.questions)) continue;
      for (const part of partResults) {
        const item = record.questions.find(question => question.id === part.id);
        if (!item) continue;
        item.correct_answer = part.expected.join('、');
        item.correct_answer_label = item.correct_answer;
        item.correct = part.correct;
        item.score = part.correct ? 3 : 0;
      }
      record.total_score = score;
      updatePracticeRecord.run(score, JSON.stringify(record), practiceRecord.id);
      updatedPracticeRecords += 1;
    }
    db.prepare('INSERT INTO app_migrations (name) VALUES (?)').run(cspJ2024CompletionAnswerMigration);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  if (updatedSubmissions || updatedPracticeRecords) {
    console.log(`[DB] 修正 CSP-J 2024 完善程序第 1 题第 4 小问：${updatedSubmissions} 份整卷提交，${updatedPracticeRecords} 条练习记录`);
  }
}

db.exec(`
  CREATE TABLE IF NOT EXISTS feedback_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL REFERENCES users(id),
    student_id INTEGER NOT NULL REFERENCES users(id),
    date TEXT DEFAULT '',
    topic TEXT DEFAULT '',
    problem_ids TEXT DEFAULT '',
    performance TEXT DEFAULT '',
    content TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  )
`);

const feedbackRecordColumns = db.prepare('PRAGMA table_info(feedback_records)').all();
if (!feedbackRecordColumns.some(column => column.name === 'course_type')) {
  db.exec("ALTER TABLE feedback_records ADD COLUMN course_type TEXT NOT NULL DEFAULT 'cpp'");
}

db.exec(`
  CREATE TABLE IF NOT EXISTS feedback_styles (
    teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_type TEXT NOT NULL,
    style TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (teacher_id, course_type)
  );
  CREATE TABLE IF NOT EXISTS feedback_access_links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    revoked_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS feedback_ai_usage (
    teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day TEXT NOT NULL,
    count INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (teacher_id, day)
  );
`);

// 迁移：如果旧表缺少新字段，自动添加（必须在建索引之前）
const columns = db.prepare("PRAGMA table_info(users)").all();
const colNames = columns.map(c => c.name);
if (!colNames.includes('is_admin')) {
  db.exec('ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0');
  console.log('[DB] 迁移: 添加 is_admin 字段');
}
if (!colNames.includes('created_by')) {
  db.exec('ALTER TABLE users ADD COLUMN created_by INTEGER DEFAULT NULL');
  console.log('[DB] 迁移: 添加 created_by 字段');
}
if (!colNames.includes('feedback_style')) {
  db.exec("ALTER TABLE users ADD COLUMN feedback_style TEXT DEFAULT ''");
  console.log('[DB] 迁移: 添加 feedback_style 字段');
}

const submissionColumns = db.prepare("PRAGMA table_info(training_question_submissions)").all();
if (!submissionColumns.some(column => column.name === 'duration_seconds')) {
  db.exec('ALTER TABLE training_question_submissions ADD COLUMN duration_seconds INTEGER');
  console.log('[DB] 迁移: 添加集训题答题用时字段');
}

const practiceColumns = db.prepare("PRAGMA table_info(practice_records)").all();
if (!practiceColumns.some(column => column.name === 'training_submission_id')) {
  db.exec('ALTER TABLE practice_records ADD COLUMN training_submission_id INTEGER');
  console.log('[DB] 迁移: 添加集训练习记录关联字段');
}

if (!practiceColumns.some(column => column.name === 'paper_submission_id')) {
  db.exec('ALTER TABLE practice_records ADD COLUMN paper_submission_id INTEGER');
  console.log('[DB] 迁移: 添加 CSP 整卷练习记录关联字段');
}
if (!practiceColumns.some(column => column.name === 'homework_submission_id')) {
  db.exec('ALTER TABLE practice_records ADD COLUMN homework_submission_id INTEGER');
  console.log('[DB] 迁移: 添加课后作业练习记录关联字段');
}
db.exec(`
  CREATE UNIQUE INDEX IF NOT EXISTS idx_practice_records_homework_submission
  ON practice_records(homework_submission_id)
  WHERE homework_submission_id IS NOT NULL
`);
const trainingCourseColumns = db.prepare("PRAGMA table_info(training_courses)").all();
if (!trainingCourseColumns.some(column => column.name === 'variant')) {
  db.exec("ALTER TABLE training_courses ADD COLUMN variant TEXT NOT NULL DEFAULT 'advanced'");
  console.log('[DB] 迁移: 添加集训课程 variant 字段');
}
if (!trainingCourseColumns.some(column => column.name === 'assignment_questions_json')) {
  db.exec("ALTER TABLE training_courses ADD COLUMN assignment_questions_json TEXT NOT NULL DEFAULT '{}'");
  console.log('[DB] 迁移: 添加本日布置题目配置字段');
}

// 迁移：Day 2 编程题按原有洛谷、普及-、CSP 真题和东方博宜分组；只更新旧默认题单且保留已有作答。
const day2ProgrammingTarget = {
  basic: ['P1238', 'P1336'],
  advanced: ['P1358', 'P1379'],
  luoguBasic: ['P5723'],
  luoguPopular: ['P1563', 'P1068', 'P2563'],
  luoguAdvanced: ['P1149', 'P1865'],
  csp: ['P7071', 'P7909', 'P7072', 'P8814'],
};
const day2ProgrammingOld = {
  advanced: [
    { basic: ['P1020', 'P1027', 'P1028'], advanced: ['P1109', 'P1390', 'P1418'], luoguBasic: ['P5710', 'P5723'], luoguAdvanced: ['P1149', 'P1865'] },
    { basic: [], advanced: [], luoguBasic: ['P7071', 'P7909'], luoguAdvanced: ['P7072', 'P8814'] },
  ],
  progress: [
    { basic: ['P1288', 'P1293'], advanced: ['P1359', 'P1547'], luoguBasic: [], luoguAdvanced: [] },
    { basic: ['P1288', 'P1293'], advanced: ['P1359', 'P1547'], luoguBasic: ['P5710', 'P5723'], luoguAdvanced: ['P1149', 'P1865'] },
    { basic: [], advanced: [], luoguBasic: ['P7071', 'P7909'], luoguAdvanced: ['P7072', 'P8814'] },
  ],
};
const sameProgrammingList = (left, right) => JSON.stringify(left || []) === JSON.stringify(right || []);
const day2Courses = db.prepare('SELECT id, variant, content_json FROM training_courses WHERE active = 1').all();
const updateDay2Course = db.prepare(
  "UPDATE training_courses SET content_json = ?, updated_at = datetime('now', 'localtime') WHERE id = ?"
);
for (const course of day2Courses) {
  const content = JSON.parse(course.content_json);
  const day = (content.days || []).find(item => Number(item.day) === 2);
  const programming = day?.programming || {};
  const variant = course.variant === 'progress' ? 'progress' : 'advanced';
  const isOldDefault = day2ProgrammingOld[variant].some(old =>
    sameProgrammingList(programming.basic, old.basic)
    && sameProgrammingList(programming.advanced, old.advanced)
    && sameProgrammingList(programming.luoguBasic, old.luoguBasic)
    && sameProgrammingList(programming.luoguPopular, old.luoguPopular)
    && sameProgrammingList(programming.luoguAdvanced, old.luoguAdvanced)
    && sameProgrammingList(programming.csp, old.csp)
  );
  if (!day || !isOldDefault) continue;
  const submitted = db.prepare(`
    SELECT COUNT(*) AS count
    FROM training_question_submissions s
    JOIN training_day_assignments a ON a.id = s.assignment_id
    WHERE a.course_id = ? AND a.day_number = 2
  `).get(course.id).count;
  const marked = db.prepare(`
    SELECT COUNT(*) AS count
    FROM training_programming_completions c
    JOIN training_day_assignments a ON a.id = c.assignment_id
    WHERE a.course_id = ? AND a.day_number = 2 AND c.completed = 1
  `).get(course.id).count;
  if (Number(submitted) || Number(marked)) continue;
  day.programming = JSON.parse(JSON.stringify(day2ProgrammingTarget));
  updateDay2Course.run(JSON.stringify(content), course.id);
  console.log(`[DB] 迁移: 更新课程 ${course.id} 的 Day 2 编程题`);
}

// 迁移：Day 3 题库调整为指针、链表和字符串专题；只替换旧默认题单且保留已开始作答的课程。
const day3QuestionTarget = {
  advanced: trainingCourseTemplate.days.find(item => Number(item.day) === 3).questions,
  progress: trainingCourseProgressTemplate.days.find(item => Number(item.day) === 3).questions,
};
const day3QuestionOld = {
  advanced: {
    choice: ['2022-choice-3', '2022-choice-4', '2022-choice-10', '2022-choice-11', '2022-choice-14', '2023-choice-3', '2023-choice-4', 'gesp-cpp4-2023-12-judgment-1', 'gesp-cpp4-2023-12-judgment-8', 'gesp-cpp4-2024-03-choice-11', 'csp-s-2021-choice-3', 'csp-s-2021-choice-8', 'csp-s-2021-choice-12'],
    reading: ['2020-reading-1', '2021-reading-2', 'csp-s-2021-reading-2'],
    completion: ['2019-completion-2', 'csp-s-2021-completion-1'],
  },
  progress: {
    choice: ['gesp-cpp4-2023-12-judgment-1', 'gesp-cpp4-2023-12-judgment-8', 'gesp-cpp4-2024-03-choice-11', '2022-choice-12', '2023-choice-10', 'csp-s-2021-choice-8'],
    reading: ['2022-reading-3', 'csp-s-2021-reading-2'],
    completion: ['2023-completion-1', 'csp-s-2021-completion-1'],
  },
};
const day3Courses = db.prepare('SELECT id, variant, content_json, assignment_questions_json FROM training_courses WHERE active = 1').all();
const updateDay3Course = db.prepare(
  "UPDATE training_courses SET content_json = ?, assignment_questions_json = ?, updated_at = datetime('now', 'localtime') WHERE id = ?"
);
for (const course of day3Courses) {
  const content = JSON.parse(course.content_json);
  const day = (content.days || []).find(item => Number(item.day) === 3);
  const variant = course.variant === 'progress' ? 'progress' : 'advanced';
  const old = day3QuestionOld[variant];
  const target = day3QuestionTarget[variant];
  if (!day || !old || !target
    || !sameProgrammingList(day.questions?.choice, old.choice)
    || !sameProgrammingList(day.questions?.reading, old.reading)
    || !sameProgrammingList(day.questions?.completion, old.completion)) continue;
  const submitted = db.prepare(`
    SELECT COUNT(*) AS count
    FROM training_question_submissions s
    JOIN training_day_assignments a ON a.id = s.assignment_id
    WHERE a.course_id = ? AND a.day_number = 3
  `).get(course.id).count;
  const attempted = db.prepare(`
    SELECT COUNT(*) AS count
    FROM training_question_attempts t
    JOIN training_day_assignments a ON a.id = t.assignment_id
    WHERE a.course_id = ? AND a.day_number = 3
  `).get(course.id).count;
  if (Number(submitted) || Number(attempted)) continue;

  day.questions = {
    choice: [...target.choice],
    reading: [...target.reading],
    completion: [...target.completion],
  };
  let assignmentQuestionsJson = course.assignment_questions_json || '{}';
  try {
    const assignmentQuestions = JSON.parse(assignmentQuestionsJson);
    const oldIds = [...old.choice, ...old.reading, ...old.completion];
    if (Array.isArray(assignmentQuestions['3']) && sameProgrammingList(assignmentQuestions['3'], oldIds)) {
      assignmentQuestions['3'] = [...target.choice, ...target.reading, ...target.completion];
      assignmentQuestionsJson = JSON.stringify(assignmentQuestions);
    }
  } catch {
    assignmentQuestionsJson = '{}';
  }
  updateDay3Course.run(JSON.stringify(content), assignmentQuestionsJson, course.id);
  console.log(`[DB] 迁移: 更新课程 ${course.id} 的 Day 3 题库`);
}

// 确保 admin 账号拥有管理员权限（兼容旧数据）
db.exec("UPDATE users SET is_admin = 1 WHERE username = 'admin' AND role = 'teacher' AND is_admin = 0");

db.exec('CREATE INDEX IF NOT EXISTS idx_records_user ON practice_records(user_id)');
db.exec('CREATE INDEX IF NOT EXISTS idx_records_created ON practice_records(created_at)');
db.exec('CREATE INDEX IF NOT EXISTS idx_users_created_by ON users(created_by)');
db.exec('CREATE INDEX IF NOT EXISTS idx_feedback_student ON feedback_records(student_id)');
db.exec('CREATE INDEX IF NOT EXISTS idx_feedback_teacher ON feedback_records(teacher_id)');
db.exec('CREATE INDEX IF NOT EXISTS idx_training_courses_active ON training_courses(active)');
db.exec('CREATE INDEX IF NOT EXISTS idx_training_assignments_student ON training_day_assignments(student_id)');
db.exec('CREATE INDEX IF NOT EXISTS idx_training_assignments_course_day ON training_day_assignments(course_id, day_number)');
db.exec('CREATE INDEX IF NOT EXISTS idx_training_submissions_assignment ON training_question_submissions(assignment_id)');
db.exec('CREATE INDEX IF NOT EXISTS idx_training_releases_course_day ON training_question_releases(course_id, day_number)');
db.exec('CREATE INDEX IF NOT EXISTS idx_training_programming_completion_assignment ON training_programming_completions(assignment_id)');
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_records_training_submission ON practice_records(training_submission_id) WHERE training_submission_id IS NOT NULL');

// 如果没有老师账号，创建默认 admin
const bcrypt = require('bcryptjs');
const teacherCount = db.prepare('SELECT COUNT(*) as cnt FROM users WHERE role = ?').get('teacher');
if (teacherCount.cnt === 0) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO users (username, password_hash, name, role, is_admin) VALUES (?, ?, ?, ?, ?)').run('admin', hash, '管理员', 'teacher', 1);
  console.log('[DB] 已创建默认管理员账号: admin / admin123');
}

module.exports = db;
