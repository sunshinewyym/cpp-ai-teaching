import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { gespPapers, listGespQuestions } from '../src/data/gespPapers.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const path = name => `${root}${name}`;
const read = name => JSON.parse(fs.readFileSync(path(name), 'utf8'));
const write = (name, value) => fs.writeFileSync(path(name), `${JSON.stringify(value, null, 2)}\n`);
const corrections = read('web/scripts/gesp_verified_corrections.json');
const disputes = read('web/scripts/gesp_source_disputes.json');
assert.ok(Object.keys(disputes).every(id => !corrections[id]), 'Confirmed and disputed IDs must not overlap');
const questions = new Map(listGespQuestions().map(q => [q.id, q]));
const cache = read('web/scripts/gesp_explanations.json');
const audit = read('web/scripts/gesp_explanation_audit.json');
const progress = read('web/scripts/gesp_explanation_review_progress.json');
const sha = value => createHash('sha256').update(value).digest('hex');
const reviewedAt = new Date().toISOString();
const records = [];

for (const [id, correction] of Object.entries({ ...corrections, ...disputes })) {
  const disputed = Boolean(disputes[id]);
  const q = questions.get(id);
  assert.ok(q, `Unknown question: ${id}`);
  const paper = gespPapers[q.source.level][q.source.session];
  const indexedMarkdown = [2, 3, 5, 6, 7, 8].includes(paper.level) && Boolean(paper.sourceMarkdown);
  if (indexedMarkdown) {
    if (correction.answer) assert.equal(q.answer, correction.answer, `${id}: Markdown answer differs from source review`);
  } else {
    if (correction.question) q.question = correction.question;
    for (const [before, after] of correction.replace || []) {
      if (after && q.question.includes(after)) continue;
      if (q.question.includes(before)) q.question = q.question.replace(before, after);
      else assert.fail(`${id}: replacement not found`);
    }
    if (correction.copyCodeFrom) {
      const related = questions.get(correction.copyCodeFrom);
      assert.ok(related, `${id}: missing related question`);
      const code = [...related.question.matchAll(/```cpp\n[\s\S]*?```/g)].map(m => m[0]).join('\n\n');
      assert.ok(code, `${id}: missing related code`);
      if (!q.question.includes(code)) q.question += `\n\n关联代码（原卷上一题）：\n\n${code}`;
    }
    if (correction.append && !q.question.includes(correction.append)) q.question += correction.append;
    Object.assign(q.options, correction.options || {});
    if (correction.answer) q.answer = correction.answer;
  }
  q.explanation = correction.explanation.replace(/(?:因此)?应选 ([A-D])。$/, '因此应选 $1。');
  assert.ok(q.options[q.answer], `${id}: invalid answer`);
  assert.doesNotMatch(q.explanation, /参考答案为|本题考查|先提取题干|逐项核对|解题技巧：|易错点：/u);
  if (disputed) assert.match(q.explanation, /原卷疑点/u, `${id}: missing explicit dispute notice`);
  else assert.ok(q.explanation.endsWith(`应选 ${q.answer}。`), `${id}: inconsistent conclusion`);
  for (const match of q.question.matchAll(/\]\((\/gesp-assets\/[^)]+)\)/g)) {
    assert.ok(fs.existsSync(path(`web/public${match[1]}`)), `${id}: missing figure`);
  }
  cache[id] = q.explanation;
  if (disputed) audit.warnings[id] = progress.warnings[id] = correction.issue;
  else {
    delete audit.warnings[id];
    delete progress.warnings[id];
  }
  const questionHash = sha(JSON.stringify([id, q.source.questionType, q.question, q.options, q.answer]));
  progress.fingerprints[id] = questionHash;
  const sourceMarkdown = indexedMarkdown ? paper.sourceMarkdown : correction.sourceMarkdown;
  progress.reviewed[id] = { status: disputed ? 'source-dispute' : 'ok', issue: correction.issue || '', questionHash,
    explanationHash: sha(q.explanation.trim()), sourceReview: sourceMarkdown ? 'markdown' : 'original-pdf', reviewedAt };
  const target = paper.sections[q.source.questionType].questions.find(item => item.id === id);
  Object.assign(target, { question: q.question, options: q.options, answer: q.answer, explanation: q.explanation });
  if (disputed) target.sourceReview = { status: 'needs-confirmation', issue: correction.issue };
  records.push({ id, sourceFile: paper.sourceFile, status: disputed ? 'needs-confirmation' : 'verified',
    note: correction.issue || (indexedMarkdown ? '保留已核对的题目解析，题干和选项来自 Markdown' : correction.note)
      || (sourceMarkdown ? '按 Markdown 题源校对' : '原卷图文核对并独立推导'), answer: q.answer,
    ...(sourceMarkdown ? { sourceMarkdown } : {}),
    ...(correction.sourceUrl ? { sourceUrl: correction.sourceUrl } : {}) });
}

const dataFile = path('web/src/data/gespPapers.js');
const source = fs.readFileSync(dataFile, 'utf8');
const token = 'export const gespPapers = ';
const start = source.indexOf(token) + token.length;
const end = source.indexOf('\n};', start) + 2;
assert.ok(start >= token.length && end > start);
fs.writeFileSync(dataFile, source.slice(0, start) + JSON.stringify(gespPapers, null, 2) + source.slice(end));
audit.sourceReview = { reviewedAt, count: records.length, confirmed: Object.keys(corrections).length,
  remaining: Object.keys(audit.warnings).length, records };
write('web/scripts/gesp_explanations.json', cache);
write('web/scripts/gesp_explanation_audit.json', audit);
write('web/scripts/gesp_explanation_review_progress.json', progress);
const rows = Object.entries(audit.warnings).map(([id, warning], i) => {
  const q = questions.get(id);
  return `| ${i + 1} | ${q.source.level} | ${q.source.session} | ${q.source.typeLabel}第 ${q.number} 题 | ${q.answer} | ${warning.replace(/\|/g, '／')} |`;
});
fs.writeFileSync(path('web/scripts/gesp_incomplete_questions.md'),
  `# GESP 原卷疑点清单\n\n原待核对 157 道已全部检查；后续二级图文检查的修订也合并在同一修订表中。目前累计 ${Object.keys(corrections).length} 道有确认修订，${rows.length} 道已恢复题干并写明原卷疑点，但暂保留原卷答案，不修改学生历史成绩。确认修订见 gesp_verified_corrections.json，疑点见 gesp_source_disputes.json；一级/二级专项检查范围见 gesp_level1_level2_audit.md。\n\n| 序号 | 级别 | 考期 | 类型/题号 | 保留原卷答案 | 待澄清原因 |\n|---:|---|---|---|---|---|\n${rows.join('\n')}\n`);
console.log(`Reviewed ${records.length}: ${Object.keys(corrections).length} corrected; ${rows.length} explicit source disputes.`);
