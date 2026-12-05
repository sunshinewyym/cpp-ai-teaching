import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gespPapers, listGespQuestions } from '../src/data/gespPapers.js';
import { knowledgeGroups, knowledgeTopics, questionTopics } from '../src/data/gespLevel2Knowledge.js';
import { renderCspMarkdown } from '../src/utils/cspMarkdown.js';

const sourceDisputes = JSON.parse(fs.readFileSync(new URL('./gesp_source_disputes.json', import.meta.url), 'utf8'));

const projectRoot = new URL('../../', import.meta.url);
const markdownSources = JSON.parse(fs.readFileSync(new URL('sources/gesp/index.json', projectRoot), 'utf8'));
for (const [id, file] of Object.entries(markdownSources)) {
  assert.ok(fs.statSync(new URL(file, projectRoot)).isFile(), `${id} 的 Markdown 题源缺失`);
  const [, level] = /^gesp-cpp([1-8])-20\d{2}-\d{2}$/u.exec(id);
  const paper = gespPapers[`GESP-${level}`]?.[id.slice(-7)];
  assert.ok(paper, `${id} 未导入`);
  assert.deepEqual(Object.keys(paper.sections).sort(), ['choice', 'judgment']);
  const markdown = fs.readFileSync(new URL(file, projectRoot), 'utf8');
  const objective = markdown.split(/^#{2,3} [^\r\n]*?编程题 *(?=[（(]|\r?$)/mu)[0];
  const answerRows = objective.split(/\r?\n/u).filter(line => /^\| *(?:\*\*)?答案(?:\*\*)? *\|/u.test(line));
  assert.equal(answerRows.length, 2, `${id} 必须包含两张客观题答案表`);
  for (const [index, type] of ['choice', 'judgment'].entries()) {
    const entries = answerRows[index].split('|').slice(2, -1)
      .map(cell => cell.replace(/<[^>]+>|[\s*$]/gu, ''));
    const key = type === 'choice' ? entries : entries.map(symbol => {
      if (['√', '✓', '\\checkmark', '\\surd'].includes(symbol)) return 'A';
      if (['×', '✗', '\\times'].includes(symbol)) return 'B';
      assert.fail(`${id} 判断答案符号异常 ${symbol}`);
    });
    const { questions, scorePerQuestion } = paper.sections[type];
    assert.equal(scorePerQuestion, 2, `${id} ${type} 每题应为 2 分`);
    assert.equal(key.length, type === 'choice' ? 15 : 10);
    assert.deepEqual(questions.map(q => q.answer), key, `${id} ${type} 判分答案与 Markdown 不一致`);
    questions.forEach((q, i) => {
      assert.equal(q.id, `${id}-${type}-${i + 1}`);
      assert.equal(q.number, i + 1);
      assert.ok(q.question.trim(), `${q.id} 缺少题干`);
      assert.deepEqual(Object.keys(q.options), type === 'choice' ? ['A', 'B', 'C', 'D'] : ['A', 'B']);
      assert.ok(Object.values(q.options).every(value => value.trim()), `${q.id} 存在空选项`);
      assert.doesNotMatch(q.question, /(?:\*+答案|[-*] \[[xX]\]|[（(]\s*\**[✓√×✗]\**\s*[)）])/u);
    });
  }
}
for (const sessions of Object.values(gespPapers)) {
  for (const paper of Object.values(sessions)) {
    assert.equal(paper.sourceMarkdown, markdownSources[paper.id], `${paper.id} 的 Markdown 题源索引不一致`);
  }
}

const paper = gespPapers['GESP-2']?.['2026-06'];
assert.ok(paper, '缺少 GESP C++ 二级 2026-06 试卷');
assert.deepEqual(Object.keys(paper.sections).sort(), ['choice', 'judgment']);

const choice = paper.sections.choice.questions;
const judgment = paper.sections.judgment.questions;
assert.equal(choice.length, 15, '单选题必须为 15 道');
assert.equal(judgment.length, 10, '判断题必须为 10 道');
assert.equal(choice.map(q => q.answer).join(''), 'CBDCBBAAADABDBA', '单选题官方答案不一致');
assert.equal(judgment.map(q => q.answer).join(''), 'AAAABBBAAA', '判断题官方答案不一致');

const questions = [...choice, ...judgment];
const septemberLevel2 = gespPapers['GESP-2']?.['2026-09'];
assert.ok(septemberLevel2, '缺少 GESP C++ 二级 2026-09 试卷');
assert.equal(septemberLevel2.sections.choice.questions.map(q => q.answer).join(''), 'CBADACBDBDDCAAA');
assert.equal(septemberLevel2.sections.judgment.questions.map(q => q.answer).join(''), 'AABBBABABB');
const september = gespPapers['GESP-4']['2026-09'];
assert.deepEqual(Object.keys(september.sections).sort(), ['choice', 'judgment']);
for (const [type, answerKey] of [['choice', 'CBBCADCCCCBDBCA'], ['judgment', 'ABABABABAB']]) {
  const section = september.sections[type];
  assert.equal(section.scorePerQuestion, 2);
  assert.equal(section.questions.map(q => q.answer).join(''), answerKey, `2026-09 四级 ${type} 原卷答案`);
  section.questions.forEach((q, i) => {
    assert.equal(q.number, i + 1);
    assert.equal(q.id, `gesp-cpp4-2026-09-${type}-${i + 1}`);
    assert.deepEqual(Object.keys(q.options), type === 'choice' ? ['A', 'B', 'C', 'D'] : ['A', 'B']);
  });
}
assert.match(september.sections.choice.questions[12].question, /```text\nBlue Sky\n```/u);
assert.match(september.sections.choice.questions[14].question, /\n {16}changed = _+;\n {12}\}/u);
assert.equal(new Set(questions.map(q => q.id)).size, questions.length, '题目 ID 必须唯一');
const indexedQuestions = listGespQuestions();
assert.equal(Object.keys(gespPapers['GESP-1']).length, 15, '一级必须包含 15 份试卷');
assert.equal(indexedQuestions.filter(q => q.source.level === 'GESP-1').length, 375, '一级必须包含 375 道客观题');
const septemberLevel1 = gespPapers['GESP-1']['2026-09'];
assert.equal(septemberLevel1.sections.choice.questions.map(q => q.answer).join(''), 'CDAABCDACDDBAAD');
assert.equal(septemberLevel1.sections.judgment.questions.map(q => q.answer).join(''), 'ABBAAAABBB');
assert.equal(Object.keys(gespPapers['GESP-3']).length, 14, '三级必须包含 14 份试卷');
assert.equal(Object.keys(markdownSources).filter(id => id.startsWith('gesp-cpp3-')).length, 14);
assert.equal(indexedQuestions.filter(q => q.source.level === 'GESP-3').length, 350, '三级必须包含 350 道客观题');
const septemberLevel3 = gespPapers['GESP-3']['2026-09'];
assert.equal(Object.keys(gespPapers['GESP-5']).length, 13);
assert.equal(Object.keys(markdownSources).filter(id => id.startsWith('gesp-cpp5-')).length, 13);
assert.equal(indexedQuestions.filter(q => q.source.level === 'GESP-5').length, 325);
assert.match(gespPapers['GESP-5']['2025-12'].sections.choice.questions[0].question.split('\n')[34], /_+.*在此处填入代码/u);
assert.ok(septemberLevel3, '缺少 GESP C++ 三级 2026-09 试卷');
assert.equal(septemberLevel3.sections.choice.questions.map(q => q.answer).join(''), 'DDACBCDCAADCDBB');
assert.equal(septemberLevel3.sections.judgment.questions.map(q => q.answer).join(''), 'BBBBBBBAAB');
const sourceQuestionCount = Object.values(gespPapers).reduce((levelTotal, sessions) =>
  levelTotal + Object.values(sessions).reduce((sessionTotal, item) =>
    sessionTotal + Object.values(item.sections).reduce((total, section) =>
      total + section.questions.length, 0), 0), 0);
assert.equal(indexedQuestions.length, sourceQuestionCount, '全题库索引必须覆盖所有级别、考期和题型');
assert.deepEqual(
  [...new Set(indexedQuestions.filter(q => q.tags.includes('分支与循环'))
    .map(q => q.source.questionType))].sort(),
  ['choice', 'judgment'],
  '知识点筛选必须能够跨题型匹配'
);
assert.ok(indexedQuestions.every(q => q.source.level && q.source.session && q.source.questionType));
for (const question of questions) {
  assert.ok(question.question.trim(), `${question.id} 缺少题干`);
  assert.ok(question.options[question.answer], `${question.id} 的答案不在选项中`);
  assert.ok(question.tags?.length, `${question.id} 缺少知识点标签`);
}

assert.equal(new Set(indexedQuestions.map(q => q.id)).size, indexedQuestions.length, '全题库题目 ID 必须唯一');
const questionById = new Map(indexedQuestions.map(q => [q.id, q]));
const levelSix = gespPapers['GESP-6'];
assert.equal(Object.keys(levelSix).length, 13);
assert.equal(Object.keys(markdownSources).filter(id => id.startsWith('gesp-cpp6-')).length, 13);
assert.equal(indexedQuestions.filter(q => q.source.level === 'GESP-6').length, 325);
for (const [session, choices, judgments] of [
  ['2026-06', 'DBCAABAABBDBABA', 'BBBABBABAA'],
  ['2026-09', 'BACBCBADCBBCBCA', 'BBBAAAABAB'],
]) {
  const sections = levelSix[session].sections;
  assert.equal(sections.choice.questions.map(q => q.answer).join(''), choices);
  assert.equal(sections.judgment.questions.map(q => q.answer).join(''), judgments);
}
assert.match(questionById.get('gesp-cpp6-2023-12-choice-3').question, /```cpp start=2\nusing namespace std;/u);
assert.match(questionById.get('gesp-cpp6-2025-06-choice-3').question, /原卷第 2 题的代码[\s\S]*class Animal/u);
assert.match(questionById.get('gesp-cpp6-2024-06-choice-15').question, /choice-13\.png[\s\S]*TreeNode\* dfs/u);
const traversalFigure = questionById.get('gesp-cpp6-2026-03-judgment-3');
assert.match(traversalFigure.question, /judgment-3\.png/u);
assert.doesNotMatch(traversalFigure.question, /题图结构说明/u);
const levelSeven = gespPapers['GESP-7'];
assert.equal(Object.keys(levelSeven).length, 12);
assert.equal(Object.keys(markdownSources).filter(id => id.startsWith('gesp-cpp7-')).length, 12);
assert.equal(indexedQuestions.filter(q => q.source.level === 'GESP-7').length, 300);
for (const [session, choices, judgments] of [
  ['2026-06', 'BACDCCDAACDBBBD', 'BBBABAABAA'],
  ['2026-09', 'CDCBABADCBADDBC', 'ABBAABABAB'],
]) {
  const sections = levelSeven[session].sections;
  assert.equal(sections.choice.questions.map(q => q.answer).join(''), choices);
  assert.equal(sections.judgment.questions.map(q => q.answer).join(''), judgments);
}
for (const session of ['2024-09', '2024-12']) {
  assert.match(questionById.get(`gesp-cpp7-${session}-choice-13`).question,
    /原卷第 12 题的代码[\s\S]*```cpp/u);
}
const graphChoices = questionById.get('gesp-cpp7-2024-06-choice-12');
for (const value of [graphChoices.question, ...Object.values(graphChoices.options)]) {
  const [, asset] = /!\[[^\]]+\]\((\/gesp-assets\/[^)]+)\)/u.exec(value);
  assert.ok(fs.existsSync(new URL(`web/public${asset}`, projectRoot)));
}
const explanationBoilerplate = /参考答案为|(?:详细解析|解题技巧|易错点)\s*[：:]|本题考查|先提取题干的关键条件|逐项核对题干中的定义、运算规则和适用条件|与题干条件完全一致|判断题先找绝对化表述|先圈出输入范围、循环边界|注意 C\+\+ 的整数除法、下标边界、短路求值|不要因为题干前半句正确/u;
const codeQuestionPattern = /```|#include|(?:for|while|if|switch)\s*\(|\b(?:cin|cout)\s*(?:>>|<<)|\b(?:int|long|double|float|char|bool|string|void|vector|struct|class)\s+[*&A-Za-z_]|[{};]|\+\+|--|->|[A-Za-z_]\w*\s*\[[^\]\n]*\]/u;
const explanationOwners = new Map();
for (const question of indexedQuestions) {
  const explanation = question.explanation?.trim() ?? '';
  assert.doesNotMatch(explanation, explanationBoilerplate, `${question.id} 的解析含无效套话`);

  if (sourceDisputes[question.id]) {
    // A source conflict must be explained, not dressed up as a proved answer.
    assert.equal(question.answer, sourceDisputes[question.id].answer, `${question.id} 应保留原卷答案`);
    assert.equal(question.sourceReview?.status, 'needs-confirmation');
    assert.match(explanation, /原卷疑点/u);
    assert.ok(explanation.includes(`原卷标答 ${question.answer}`));
    assert.equal(question.sourceReview.issue, sourceDisputes[question.id].issue);
  } else {
  // Only treat a standalone option letter as a conclusion; phrases such as
  // “选择 C++” must not be mistaken for option C.
  const conclusions = [...explanation.matchAll(/(?:应选|选择)\s*([A-D])(?=[。.!！？，,；;\s]|$)/gu)].map(match => match[1]);
  assert.ok(conclusions.includes(question.answer), `${question.id} 的解析缺少“应选 ${question.answer}”或“选择 ${question.answer}”`);
  assert.ok(conclusions.every(answer => answer === question.answer), `${question.id} 的解析出现与答案不一致的最终选项`);
  assert.match(explanation, new RegExp(`(?:应选|选择)\\s*${question.answer}(?=[。.!！？，,；;\\s]|$)[。.!！]?$`, 'u'), `${question.id} 的解析末尾缺少正确结论`);
  }

  const material = [question.question, ...Object.values(question.options)].join('\n');
  // Short concept judgments mentioning C++ or ++ are not program-tracing tasks.
  const tracesProgram = codeQuestionPattern.test(material.replace(/C\+\+/gu, ''))
    && (question.source.questionType !== 'judgment' || /```cpp/u.test(question.question));
  const minimumLength = tracesProgram
    ? (material.length > 300 ? 110 : 75)
    : 55;
  const substantiveLength = explanation
    .replace(/(?:应选|选择)\s*[A-D](?=[。.!！？，,；;\s]|$)[。.!！]?/gu, '')
    .replace(/\s/gu, '').length;
  assert.ok(substantiveLength >= minimumLength, `${question.id} 的实质解析少于 ${minimumLength} 个非空字符`);

  const previous = explanationOwners.get(explanation);
  const normalizedStem = question.question.replace(/\s+/gu, ' ').trim();
  assert.ok(
    !previous || previous.stem === normalizedStem,
    `${question.id} 与题干不同的 ${previous?.id} 使用了完全相同的解析`,
  );
  if (!previous) explanationOwners.set(explanation, { id: question.id, stem: normalizedStem });
}

const tagMinimumLevels = {
  动态规划: 6,
  图论: 7,
  树与二叉树: 6,
  哈希表: 7,
  栈与队列: 6,
  面向对象: 6,
  链表: 5,
  高精度: 5,
  二分查找: 5,
  贪心算法: 5,
  分治算法: 5,
  搜索与递归: 5,
  组合数学: 8,
  几何与代数: 8,
  算法优化: 8,
  数学与数论: 5,
  排序算法: 4,
  复杂度分析: 4,
  文件操作: 4,
  异常处理: 4,
  结构体: 4,
  指针与引用: 4,
  函数: 4,
  递推: 4,
  数组: 3,
  字符串: 3,
  位运算: 3,
  枚举与模拟: 3,
  流程图: 2,
  进制与编码: 2,
  数学函数: 2,
  多层循环语句: 2,
};
for (const question of indexedQuestions) {
  const level = Number(String(question.source.level).replace(/\D/gu, ''));
  for (const tag of question.tags) {
    const minimumLevel = tagMinimumLevels[tag];
    if (minimumLevel) {
      assert.ok(
        level >= minimumLevel,
        `${question.id} 的“${tag}”标签低于 GESP 大纲 ${minimumLevel} 级范围`,
      );
    }
  }
}

const tcpQuestion = questionById.get('gesp-cpp5-2023-09-judgment-1');
assert.ok(tcpQuestion?.tags.includes('计算机基础'), 'TCP/IP 题应标记为计算机基础');
assert.ok(!tcpQuestion?.tags.includes('动态规划'), 'UDP 不得误匹配为 DP/动态规划');

const mergeSortQuestion = questionById.get('gesp-cpp5-2024-03-choice-12');
assert.ok(mergeSortQuestion?.tags.includes('排序算法'), '归并排序题应标记为排序算法');
assert.ok(mergeSortQuestion?.tags.includes('分治算法'), '归并排序题应标记为分治算法');
assert.ok(!mergeSortQuestion?.tags.includes('动态规划'), '错误选项不得污染归并排序题标签');
assert.ok(!mergeSortQuestion?.tags.includes('搜索与递归'), '错误选项不得污染归并排序题标签');

const pageNoise = /第\s*\d+\s*页\s*\/\s*共\s*\d+\s*页|题号(?:\s+\d+){3,}|答案(?:\s+[A-D×√]){3,}/u;

for (const question of indexedQuestions) {
  const fields = [question.question, ...Object.values(question.options)];
  for (const field of fields) {
    assert.doesNotMatch(field, pageNoise, `${question.id} 混入页码、题号表或答案表`);
    assert.equal((field.match(/```/gu) ?? []).length % 2, 0, `${question.id} 的代码块没有闭合`);
  }
}

for (const id of [
  'gesp-cpp3-2026-03-choice-11',
  'gesp-cpp3-2026-03-choice-12',
  'gesp-cpp3-2026-03-choice-15',
  'gesp-cpp2-2023-09-choice-9',
  'gesp-cpp2-2023-12-choice-10',
  'gesp-cpp4-2023-12-judgment-5',
]) {
  assert.match(questionById.get(id)?.question ?? '', /```cpp/u, `${id} 缺少 C++ 代码块`);
}

const compatibilityRadical = /[\u2F00-\u2FD5]/u;
for (const question of indexedQuestions) {
  for (const field of [question.question, ...Object.values(question.options)]) {
    assert.doesNotMatch(field, compatibilityRadical, `${question.id} 仍含会触发备用字体的兼容部首`);
  }
}
assert.match(
  questionById.get('gesp-cpp2-2024-12-choice-10')?.question ?? '',
  /\n {2,}for \(j=0;/u,
  'PDF 行号移除后必须保留代码层级缩进'
);

const matrixQuestion = questionById.get('gesp-cpp2-2026-06-choice-12')?.question ?? '';
assert.match(matrixQuestion, /```text\n1 1 1 1 1 1 1 1 1 1/u, '2026-06 二级第 12 题缺少数字图形');
assert.match(matrixQuestion, /```cpp\nint N;/u, '2026-06 二级第 12 题缺少 C++ 代码');
assert.doesNotMatch(matrixQuestion, /3\s*\/\s*10/u, '2026-06 二级第 12 题混入 PDF 页码');

for (const question of indexedQuestions) {
  for (const [key, value] of Object.entries(question.options)) {
    if (value.includes('```')) {
      assert.match(value, /^```(?:cpp|text)\n[\s\S]+?\n```$/mu,
        `${question.id} 的选项 ${key} 必须使用完整代码或等宽图形块`);
      assert.equal((value.match(/```/gu) || []).length, 2,
        `${question.id} 的选项 ${key} 不得混入多余代码框`);
    }
  }
}

const multilineOption = questionById.get('gesp-cpp2-2026-06-choice-15')?.options.D ?? '';
assert.match(
  multilineOption,
  /可修改如下[：:]\s*```cpp\nint total = total_score - max_score - min_score;\ntotal_score = total;\n```/u,
  '选项中的代码必须保留换行和代码符号',
);


const gesp8RecoveredIds = [
  'gesp-cpp8-2023-12-choice-4',
  'gesp-cpp8-2023-12-choice-6',
  'gesp-cpp8-2023-12-choice-8',
  'gesp-cpp8-2023-12-choice-9',
  'gesp-cpp8-2023-12-choice-10',
  'gesp-cpp8-2023-12-choice-11',
  'gesp-cpp8-2023-12-choice-12',
  'gesp-cpp8-2024-03-choice-5',
  'gesp-cpp8-2024-03-choice-10',
  'gesp-cpp8-2024-03-choice-11',
  'gesp-cpp8-2024-03-choice-12',
  'gesp-cpp8-2024-06-choice-4',
  'gesp-cpp8-2024-06-choice-5',
  'gesp-cpp8-2024-06-choice-13',
  'gesp-cpp8-2024-06-choice-14',
  'gesp-cpp8-2024-09-choice-2',
  'gesp-cpp8-2024-09-choice-5',
  'gesp-cpp8-2024-09-choice-6',
  'gesp-cpp8-2024-09-choice-14',
  'gesp-cpp8-2024-09-choice-15',
  'gesp-cpp8-2024-12-choice-4',
  'gesp-cpp8-2024-12-choice-13',
  'gesp-cpp8-2024-12-choice-15',
  'gesp-cpp8-2025-03-choice-7',
  'gesp-cpp8-2025-03-choice-10',
  'gesp-cpp8-2025-03-choice-13',
  'gesp-cpp8-2025-03-choice-15',
  'gesp-cpp8-2025-06-choice-5',
  'gesp-cpp8-2025-06-choice-7',
  'gesp-cpp8-2025-06-choice-9',
  'gesp-cpp8-2025-06-choice-11',
  'gesp-cpp8-2025-06-choice-14',
  'gesp-cpp8-2025-09-choice-5',
  'gesp-cpp8-2025-09-choice-7',
  'gesp-cpp8-2025-09-choice-10',
  'gesp-cpp8-2025-09-choice-11',
  'gesp-cpp8-2025-09-choice-12',
  'gesp-cpp8-2025-12-choice-9',
  'gesp-cpp8-2026-03-choice-3',
  'gesp-cpp8-2026-03-choice-6',
  'gesp-cpp8-2026-03-choice-7',
];
for (const id of gesp8RecoveredIds) {
  const question = questionById.get(id);
  assert.ok(question, `${id} 必须存在`);
  for (const value of Object.values(question.options)) {
    assert.doesNotMatch(value, /PDF 中的图示或代码未提取/u, `${id} 仍含占位选项`);
  }
}
assert.doesNotMatch(JSON.stringify(gespPapers), /PDF 中的图示或代码未提取/u, '完整 GESP 题库不得再包含 PDF 提取占位符');
const gesp8GraphQuestion = questionById.get('gesp-cpp8-2023-12-choice-12');
assert.match(gesp8GraphQuestion?.question ?? '', /Edge e\[5\][\s\S]*Node n\[4\]/u, '八级 2023-12 第 12 题代码必须完整');
for (const key of 'ABCD') {
  assert.match(gesp8GraphQuestion?.options[key] ?? '', new RegExp(`/gesp-assets/gesp-cpp8-2023-12/choice-12/${key}\\.png`), `八级图论题选项 ${key} 缺少图片`);
}
assert.equal(Object.keys(gespPapers['GESP-8']).length, 12);
assert.equal(Object.keys(markdownSources).filter(id => id.startsWith('gesp-cpp8-')).length, 12);
assert.equal(indexedQuestions.filter(q => q.source.level === 'GESP-8').length, 300);
for (const [session, choices, judgments] of [
  ['2026-06', 'BBCACDAADACBBCD', 'AABBABAABA'],
  ['2026-09', 'BCBABBCDABAACDD', 'AABABAABAA'],
]) {
  const sections = gespPapers['GESP-8'][session].sections;
  assert.equal(sections.choice.questions.map(q => q.answer).join(''), choices);
  assert.equal(sections.judgment.questions.map(q => q.answer).join(''), judgments);
}
assert.match(questionById.get('gesp-cpp8-2024-09-choice-8').question,
  /int main\(\)[\s\S]*原卷第 7 题的代码[\s\S]*void pailie/u);
assert.match(questionById.get('gesp-cpp8-2024-12-choice-13').question,
  /原卷第 12 题的代码[\s\S]*visited\[start\] = 1/u);
assert.match(questionById.get('gesp-cpp8-2023-12-choice-15').question,
  /choice-15\.png[\s\S]*int shortest_path/u);
for (const q of indexedQuestions.filter(q => q.source.level === 'GESP-8')) {
  for (const field of [q.question, ...Object.values(q.options)]) {
    assert.doesNotMatch(field, /<!-- 第 \d+ \/ \d+ 页/u, q.id);
    for (const [, asset] of field.matchAll(/!\[[^\]]+\]\((\/gesp-assets\/[^)]+)\)/gu)) {
      assert.ok(fs.existsSync(new URL(`web/public${asset}`, projectRoot)), q.id);
    }
  }
}

const gesp7RecoveredIds = [
  'gesp-cpp7-2023-12-choice-13', 'gesp-cpp7-2024-03-choice-11', 'gesp-cpp7-2024-03-choice-12', 'gesp-cpp7-2024-03-choice-13',
  'gesp-cpp7-2024-06-choice-11', 'gesp-cpp7-2024-06-choice-12', 'gesp-cpp7-2024-06-choice-14', 'gesp-cpp7-2024-09-choice-13',
  'gesp-cpp7-2024-09-choice-14', 'gesp-cpp7-2024-12-choice-13', 'gesp-cpp7-2024-12-choice-14', 'gesp-cpp7-2025-03-choice-11',
  'gesp-cpp7-2025-06-choice-5', 'gesp-cpp7-2025-06-choice-12', 'gesp-cpp7-2025-06-choice-13', 'gesp-cpp7-2025-06-choice-14',
  'gesp-cpp7-2025-09-choice-8', 'gesp-cpp7-2025-09-choice-12', 'gesp-cpp7-2025-09-choice-13', 'gesp-cpp7-2025-09-choice-14',
  'gesp-cpp7-2025-12-choice-3', 'gesp-cpp7-2025-12-choice-8', 'gesp-cpp7-2025-12-choice-13',
  'gesp-cpp7-2026-03-choice-1', 'gesp-cpp7-2026-03-choice-4', 'gesp-cpp7-2026-03-choice-8',
];
for (const id of gesp7RecoveredIds) {
  const question = questionById.get(id);
  assert.ok(question, `${id} 必须存在`);
  for (const value of Object.values(question.options)) assert.doesNotMatch(value, /PDF 中的图示或代码未提取/u, `${id} 仍含占位选项`);
}
assert.match(renderCspMarkdown(questionById.get('gesp-cpp7-2025-12-choice-3').question),
  /h\(x\) = \(x<sup>2<\/sup> \+ x\) mod 11/u);
assert.match(renderCspMarkdown(questionById.get('gesp-cpp7-2025-12-choice-13').question),
  /T\(n\) = 8T\(<span class="math-fraction"><span>n<\/span><span>4<\/span><\/span>\) \+ n<span class="math-radical">√<span>n<\/span>/u);
assert.match(renderCspMarkdown(questionById.get('gesp-cpp7-2024-09-choice-14').options.B),
  /φ<sup>n<\/sup>[\s\S]*math-fraction[\s\S]*math-radical[\s\S]*[-−]1/u);

const gesp6RecoveredOptions = new Map([
  ['gesp-cpp6-2023-09-choice-12', { A: 'O(1)', B: 'O(N)', C: 'O(log N)', D: 'O(N²)' }],
  ['gesp-cpp6-2023-09-choice-14', { A: 'O(1)', B: 'O(N)', C: 'O(log N)', D: 'O(N²)' }],
  ['gesp-cpp6-2023-12-choice-4', { A: '上列C++代码适用于构造各种二叉树', B: '代码 struct BiNode 用于构造二叉树的节点', C: '代码 BiTree(){root=Creat();} 用于构造二叉树', D: '析构函数不可以省略' }],
  ['gesp-cpp6-2024-09-choice-13', { A: '5 3 7 2 4 6 8', B: '2 3 4 5 6 7 8', C: '2 4 3 6 8 7 5', D: '2 4 3 5 6 7 8' }],
  ['gesp-cpp6-2024-12-choice-5', { A: 'O(1)', B: 'O(N)', C: 'O(log N)', D: 'O(N³)' }],
  ['gesp-cpp6-2024-12-choice-10', { A: '5 3 7', B: '5 7', C: '2 3 4 5 6 7', D: '8 7' }],
  ['gesp-cpp6-2024-12-choice-13', { A: '1 2 8 9 4 5 3 6 7', B: '1 2 3 4 5 6 6 8 9', C: '1 2 3 8 9 6 4 5 7', D: '8 4 5 9 2 1 3 6 7' }],
  ['gesp-cpp6-2025-06-choice-7', { A: '(i - 1) / 2', B: 'i + 1', C: 'i * 2', D: '2 * i + 1' }],
  ['gesp-cpp6-2025-09-choice-12', { A: 'O(n)', B: 'O(log n)', C: 'O(n²)', D: 'O(2ⁿ)' }],
]);
for (const [id, expected] of gesp6RecoveredOptions) {
  const options = questionById.get(id).options;
  for (const [key, value] of Object.entries(expected)) {
    if (!options[key].startsWith('$')) {
      assert.equal(options[key], value, `${id} 选项 ${key} 的原卷文本`);
      continue;
    }
    const rendered = renderCspMarkdown(options[key])
      .replace(/<sup>([23n])<\/sup>/gu, (_, n) => ({2: '²', 3: '³', n: 'ⁿ'})[n])
      .replace(/<[^>]+>/gu, '').trim();
    assert.equal(rendered, value, `${id} 选项 ${key} 的公式`);
  }
}
assert.match(questionById.get('gesp-cpp6-2023-12-choice-4')?.question ?? '', /struct BiNode[\s\S]*~BiTree\(\)[\s\S]*Release\(root\);/u);

const gesp5RecoveredOptions = new Map([
  ['gesp-cpp5-2023-12-choice-10', { A: 'O(N)', B: 'O(log N)', C: 'O(N log N)', D: 'O(N²)' }],
  ['gesp-cpp5-2024-03-choice-6', { A: 'O(1)', B: 'O(n)', C: 'O(2ⁿ)', D: 'O(log n)' }],
  ['gesp-cpp5-2024-03-choice-11', { A: 'O(n)', B: 'O(n log log n)', C: 'O(n log n)', D: 'O(n²)' }],
  ['gesp-cpp5-2024-06-choice-3', { A: 'O(1)', B: 'O(n)', C: 'O(log n)', D: 'O(n²)' }],
  ['gesp-cpp5-2024-06-choice-8', { A: 'O(n²)', B: 'O(n log n)', C: 'O(n log log n)', D: 'O(n)' }],
  ['gesp-cpp5-2024-06-choice-13', { A: 'n²', B: 'n log n', C: '2n − 1', D: 'n' }],
  ['gesp-cpp5-2024-09-choice-7', { A: 'O(n²)', B: 'O(n log n)', C: 'O(√n log n)', D: 'O(n)' }],
  ['gesp-cpp5-2024-09-choice-8', { A: 'O(n)', B: 'O(n²)', C: 'O(log n)', D: 'O(n log n)' }],
  ['gesp-cpp5-2024-09-choice-10', { A: 'O(1)', B: 'O(n)', C: 'O(log n)', D: 'O(n log n)' }],
  ['gesp-cpp5-2025-12-choice-10', { A: 'O(n)', B: 'O(log n)', C: 'O(n²)', D: 'O(n log n)' }],
  ['gesp-cpp5-2026-03-choice-11', { A: 'O(n²)', B: 'O(n log n)', C: 'O(log n)', D: 'O(n)' }],
  ['gesp-cpp5-2026-03-choice-13', { A: 'O(n)', B: 'O(n log n)', C: 'O(n²)', D: 'O(log n)' }],
]);

const gesp4ComplexityOptions = new Map([
  ['gesp-cpp4-2023-09-choice-3', { A: 'O(n)', B: 'O(n log n)', C: 'O(n²)', D: '以上都不正确' }],
  ['gesp-cpp4-2024-03-choice-9', { A: 'O(1)', B: 'O(N/2)', C: 'O(N)', D: 'O(N²)' }],
  ['gesp-cpp4-2024-09-choice-12', { A: 'O(n²)', B: 'O(2ⁿ)', C: 'O(1)', D: 'O(n)' }],
  ['gesp-cpp4-2024-12-choice-12', { A: 'O(n²)', B: 'O(2ⁿ)', C: 'O(1)', D: 'O(n)' }],
  ['gesp-cpp4-2025-03-choice-11', { A: 'O(n²)', B: 'O(n × 2ⁿ)', C: 'O(1)', D: 'O(n³)' }],
  ['gesp-cpp4-2025-06-choice-11', { A: 'O(n)', B: 'O(n²)', C: 'O(n³)', D: 'O(2ⁿ)' }],
  ['gesp-cpp4-2025-06-choice-12', { A: 'O(n)', B: 'O(n²)', C: 'O(n³)', D: 'O(2ⁿ)' }],
  ['gesp-cpp4-2025-09-choice-14', { A: 'O(n)', B: 'O(n²)', C: 'O(n³)', D: 'O(2ⁿ)' }],
  ['gesp-cpp4-2025-12-choice-13', { A: 'O(n)', B: 'O(n²)', C: 'O(n³)', D: 'O(2ⁿ)' }],
  ['gesp-cpp4-2026-03-choice-12', { A: 'O(n)', B: 'O(n log n)', C: 'O(n²)', D: 'O(2ⁿ)' }],
]);
for (const [id, expected] of [...gesp4ComplexityOptions, ...gesp5RecoveredOptions]) {
  for (const [key, value] of Object.entries(expected)) {
    const html = renderCspMarkdown(questionById.get(id).options[key]);
    const renderedText = html.replace(/<sup>([23n])<\/sup>/gu, (_, power) => ({ 2: '²', 3: '³', n: 'ⁿ' })[power])
      .replace(/<[^>]+>/gu, '').trim();
    const normalize = formula => formula.replace(/\s+/gu, '').replace(/−/gu, '-');
    assert.equal(normalize(renderedText), normalize(value), `${id} 选项 ${key} 的复杂度公式`);
  }
}

const matrixOptions = questionById.get('gesp-cpp4-2023-12-choice-4')?.options ?? {};
assert.deepEqual(
  Object.fromEntries(Object.entries(matrixOptions).map(([key, value]) => [key, value.replace(/ +\n/gu, '\n')])),
  {
    A: '1 2 3\n4 5 6\n7 8 9',
    B: '1 2 3 4 5 6 7 8 9',
    C: '3 2 1\n6 5 4\n9 8 7',
    D: '9 8 7 6 5 4 3 2 1',
  },
  'GESP-4 2023-12 第 4 题必须使用可复制的文字选项并保留矩阵换行',
);



for (const [id, required] of [
  ['gesp-cpp2-2023-12-choice-3', /cin >> N;[\s\S]*cout << i << " ";/u],
  ['gesp-cpp2-2023-12-choice-6', /N\s*=\s*4;[\s\S]*if\s*\(i\s*\*\s*j\s*%\s*2\s*==\s*0\)/u],
  ['gesp-cpp2-2023-12-choice-8', /N\s*=\s*100;[\s\S]*if \(N % 2\)[\s\S]*cout << N;/u],
  ['gesp-cpp4-2023-12-choice-3', /int fun1\(int \*n\)[\s\S]*cout\s*<<\s*arr\[1\]\s*<<\s*endl;/u],
  ['gesp-cpp4-2023-12-choice-5', /p\s*=\s*arr;[\s\S]*p\+\+;[\s\S]*cout\s*<<\s*\*p\s*<<\s*endl;/u],
  ['gesp-cpp4-2024-06-choice-8', /int n,\s*a\[10001\];[\s\S]*if\s*\(a\[j\]\s*>\s*a\[j\s*\+\s*1\]\)/u],
  ['gesp-cpp2-2025-12-judgment-10', /```text\n +1  2  3[\s\S]*\n +9 18 27 36 45 54 63 72 81[\s\S]*```cpp/u],
]) {
  assert.match(questionById.get(id)?.question ?? '', required, `${id} 仍未修正明显 OCR/混排问题`);
}

for (const [id, corrupted] of [
  ['gesp-cpp2-2023-12-choice-3', /\bNj\b|cout << 1 << " "/u],
  ['gesp-cpp2-2023-12-choice-4', /\bNj\b/u],
  ['gesp-cpp2-2023-12-choice-5', /\bNj\b|质数癨/u],
  ['gesp-cpp2-2023-12-choice-6', /1 < N|i\* J/u],
  ['gesp-cpp2-2023-12-choice-8', /NS 2|Ny/u],
  ['gesp-cpp4-2023-12-choice-2', /\bnt\s+arr|\btring\s+strArr|\bout<</u],
  ['gesp-cpp4-2023-12-choice-3', /\bnt funl|arr\[l\]|芦<endl/u],
  ['gesp-cpp4-2023-12-choice-5', /\)=arr|鈥|攐ut/u],
  ['gesp-cpp4-2023-12-choice-6', /p=8&x|ptt/u],
  ['gesp-cpp4-2024-06-choice-8', /qn\s+main|i1i|af\[|aliDali|iz1/u],
  ['gesp-cpp2-2025-12-judgment-10', /\)\s*1 1 2 3 4 5 6 7 8 9/u],
]) {
  assert.doesNotMatch(questionById.get(id)?.question ?? '', corrupted, `${id} 仍含明显 OCR/混排残留`);
}

for (const [id, required] of [
  ['gesp-cpp2-2023-12-choice-12', /```text\n(?:12\n)?0\n01\n012[\s\S]*```cpp\ncin >> N;[\s\S]*cout << nowNum/u],
  ['gesp-cpp2-2024-06-choice-13', /```text\n1\n2 4\n3 6 9[\s\S]*```cpp\nfor \(int i = 1; i < 6; i\+\+\)/u],
  ['gesp-cpp2-2024-09-choice-11', /```text\n7\n1\n2 3[\s\S]*7 8 9 10 11 12 13[\s\S]*```cpp\n\/{10,}/u],
]) {
  assert.match(questionById.get(id)?.question ?? '', required, `${id} 输出图示和代码块未按原卷拆分`);
}

for (const [id, corrupted] of [
  ['gesp-cpp2-2023-12-choice-12', /cin >> Nj|i\+l/u],
  ['gesp-cpp2-2024-06-choice-13', /```\w*\n\}\s+6 9|```\w*\nL\s+8 12 16|```\w*\ny\s+10 15/u],
  ['gesp-cpp2-2024-09-choice-11', /题是（ ）\.?\s*1 7 2 1 3|功能，横线处应填入代码是（ ）\s*1 7/u],
]) {
  assert.doesNotMatch(questionById.get(id)?.question ?? '', corrupted, `${id} 仍含输出图示 OCR 混排`);
}

for (const [id, required] of [
  ['gesp-cpp5-2023-12-choice-1', /int last2 = 1, last1 = 1;[\s\S]*nowVal = last1 \+ last2;/u],
  ['gesp-cpp5-2023-12-choice-2', /void mergeSort\(int SList\[\], int TList\[\], int s, int t, int len\)[\s\S]*merge\(T2, SList, s, m, t\);/u],
  ['gesp-cpp5-2023-12-choice-4', /void swap\(int &a, int &b\)[\s\S]*void sortA\(int lstA\[\], int n\)/u],
  ['gesp-cpp5-2023-12-choice-9', /int _binarySearch\(vector<int>\s*lst, int Low, int High,\s*int Target\)[\s\S]*return _binarySearch\(lst, 0, lst\.size\(\), Val\);/u],
]) {
  assert.match(questionById.get(id)?.question ?? '', required, `${id} 代码块未按官方 PDF 修正`);
}

for (const [id, corrupted] of [
  ['gesp-cpp5-2023-12-choice-1', /lastl/u],
  ['gesp-cpp5-2023-12-choice-2', /»id|禄id|SList\(\[s\]|mr t/u],
  ['gesp-cpp5-2023-12-choice-4', /\nL\n|\broid\b|\brold\b|1lstA|int 1/u],
  ['gesp-cpp5-2023-12-choice-9', /'t binarySearch|涓.bSearch|vector<int>1lst|lst \[Mid\]/u],
]) {
  assert.doesNotMatch(questionById.get(id)?.question ?? '', corrupted, `${id} 仍含 2023-12 5级 OCR 错字`);
}

for (const [id, corrupted] of [
  ['gesp-cpp3-2023-06-choice-13', /a\s*=a"|return 9/u],
  ['gesp-cpp3-2023-06-choice-14', /int 1|©/u],
  ['gesp-cpp4-2023-06-choice-13', /\*\s*%|\*ys/u],
  ['gesp-cpp5-2023-09-choice-12', /int 1|©|\bJ\+\+/u],
  ['gesp-cpp8-2023-12-choice-9', /81int|LC\}/u],
]) {
  assert.doesNotMatch(questionById.get(id)?.question ?? '', corrupted, `${id} 仍含 OCR 乱码`);
}

assert.equal(
  choice.length * paper.sections.choice.scorePerQuestion
    + judgment.length * paper.sections.judgment.scorePerQuestion,
  50,
  '客观题总分必须为 50 分'
);

// Level 2 original-paper audit regressions: retain actual rows, operators and figures.
const level2 = indexedQuestions.filter(q => q.source.level === 'GESP-2');
assert.equal(level2.length, 375);
assert.equal(new Set(level2.map(q => q.source.session)).size, 15);
assert.equal(Object.keys(markdownSources).filter(id => id.startsWith('gesp-cpp2-')).length, 15);
for (const q of level2) {
  const paperQuestions = gespPapers[q.source.level][q.source.session].sections[q.source.questionType].questions;
  assert.equal(paperQuestions.length, q.source.questionType === 'choice' ? 15 : 10);
  for (const field of [q.question, ...Object.values(q.options)]) {
    const prose = field.replace(/```[\s\S]*?```|`[^`\n]*`/gu, '');
    assert.doesNotMatch(prose, /(?:^|\s)[1-7]\s*\/\s*10(?=\s*(?:$|\n))/u, `${q.id}: page footer`);
    for (const [, asset] of field.matchAll(/\]\((\/gesp-assets\/[^)]+)\)/gu)) {
      assert.ok(fs.existsSync(new URL(`../public${asset}`, import.meta.url)), `${q.id}: missing asset`);
    }
  }
}
const q2 = id => questionById.get(`gesp-cpp2-${id}`);
const diagramRows = value => value.match(/```text\n([\s\S]*?)\n```/u)?.[1].split('\n');
assert.deepEqual(diagramRows(q2('2026-06-choice-14').options.B), ['1 2 3 4', '0 1 2 3', '0 0 1 2', '0 0 0 1']);
assert.notEqual(q2('2025-12-choice-14').options.C, q2('2025-12-choice-14').options.D);
assert.deepEqual(diagramRows(q2('2025-12-choice-14').options.D), ['    *', '   **', '  ***', ' ****', '*****']);
const matrixRows = diagramRows(q2('2023-09-choice-7').question);
const matrixPrompt = matrixRows[0].match(/^(?:请输入行列数量[:：]|N\s*=\s*)9$/u) ? 1 : 0;
assert.deepEqual(matrixRows.slice(matrixPrompt).map(row => row.trim().split(/\s+/u)),
  Array.from({ length: 9 }, (_, i) => Array.from({ length: 9 }, (_, j) => i === j ? '1' : '0')));
const triangleRows = diagramRows(q2('2023-12-choice-12').question);
assert.deepEqual(triangleRows.slice(triangleRows[0].trim() === '12' ? 1 : 0),
  Array.from({ length: 12 }, (_, i) => '012345678901'.slice(0, i + 1)));
assert.equal(q2('2023-12-choice-12').question.match(/```cpp\n([\s\S]*?)\n```/u)[1].split('\n').length, 10);
assert.match(renderCspMarkdown(q2('2023-03-choice-6').options.A), /<code>\\=<\/code>/u);
assert.match(renderCspMarkdown(q2('2023-06-judgment-3').question), /&lt;cmath&gt;/u);
for (const option of Object.values(q2('2023-12-choice-15').options)) {
  assert.match(renderCspMarkdown(option), /<code>for[\s\S]*printf\([^<]+,%d/u);
}
assert.match(renderCspMarkdown(q2('2024-03-choice-5').options.B), /min\(max\(8, 9\), 10\)/u);
assert.match(renderCspMarkdown(q2('2025-03-choice-14').options.D), /rand\(\)/u);
assert.match(renderCspMarkdown(q2('2025-12-choice-3').options.C), /<code>_tnt_<\/code>/u);
assert.match(q2('2026-06-choice-15').question, /8 位评委[\s\S]*0\s*[~～]\s*10[\s\S]*必须打分/u);
assert.match(q2('2025-09-choice-15').question, /\ni int N, G, R;/u);
assert.match(q2('2025-09-choice-15').explanation, /9 个环、重量 36 克/u);
assert.match(q2('2026-06-choice-8').explanation, /优先级高于/u);

// B and C both select the same squares: preserve the official key, expose ambiguity.
const squaresB = [], squaresC = [];
for (let i = 1; i <= 100; i++) {
  const root = Math.sqrt(i);
  if (Math.trunc(root) === root) squaresB.push(i);
  if (Math.trunc(root) ** 2 === i) squaresC.push(i);
}
assert.deepEqual(squaresB, squaresC);
assert.equal(q2('2023-12-choice-11').sourceReview?.status, 'needs-confirmation');

// Ensure knowledge map links resolve to the original numbered questions.
const mapTopics = new Set(knowledgeTopics.map(topic => topic.id));
const mapGroups = new Set(knowledgeGroups.map(group => group.id));
const classifiedQuestions = new Map();
assert.equal(mapTopics.size, knowledgeTopics.length);
for (const [session, mapSections] of Object.entries(questionTopics)) {
  const sourcePaper = gespPapers['GESP-2'][session];
  assert.ok(sourcePaper, session);
  for (const type of ['choice', 'judgment']) {
    const entries = sourcePaper.sections[type].questions;
    assert.equal(mapSections[type].length, entries.length, sourcePaper.id + ': ' + type);
    for (const item of entries) {
      const topic = mapSections[type][item.number - 1];
      assert.ok(mapTopics.has(topic), item.id);
      classifiedQuestions.set(item.id, topic);
    }
  }
}
assert.equal(new Set(classifiedQuestions.values()).size, mapTopics.size);
for (const topic of knowledgeTopics) {
  assert.ok(mapGroups.has(topic.group), topic.id);
  for (const prerequisite of topic.prerequisites || []) assert.ok(mapTopics.has(prerequisite), prerequisite);
  for (const [id] of topic.examples) assert.equal(classifiedQuestions.get(id), topic.id, id);
}

console.log(`GESP practice verified: ${indexedQuestions.length} questions; official answers, tags and explanations passed (${Object.keys(sourceDisputes).length} explicit source disputes).`);
