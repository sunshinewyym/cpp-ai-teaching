<template>
  <div class="dashboard-page">
    <header class="dash-head">
      <h2>📋 学生练习记录</h2>
      <div class="filters">
        <select v-model="filterStudent"><option value="">全部学生</option><option v-for="s in studentList" :key="s.id" :value="s.id">{{ s.name }}（{{ s.username }}）</option></select>
        <select v-model="filterClass"><option value="">全部班级</option><option v-for="c in classes" :key="c" :value="c">{{ c }}</option></select>
        <select v-model="filterLevel"><option value="">全部级别</option><option value="CSP-J">CSP-J</option><option value="CSP-S">CSP-S</option><option value="GESP-1">GESP C++ 一级</option><option value="GESP-2">GESP C++ 二级</option><option value="GESP-3">GESP C++ 三级</option><option value="GESP-4">GESP C++ 四级</option><option value="GESP-5">GESP C++ 五级</option><option value="GESP-6">GESP C++ 六级</option><option value="GESP-7">GESP C++ 七级</option><option value="GESP-8">GESP C++ 八级</option></select>
        <select v-model="filterType"><option value="">全部题型</option><option value="choice">选择题</option><option value="judgment">判断题</option><option value="reading">阅读程序</option><option value="completion">完善程序</option></select>
        <label class="export-filter"><input v-model="excludeCspPaperRecords" type="checkbox"> 排除整卷测评</label>
        <button class="export-button" @click="exportRecords" :disabled="loading || !exportableRecords.length">导出集训记录<span v-if="excludeCspPaperRecords">（不含整卷测评）</span></button>
      </div>
    </header>

    <div class="stats-row" v-if="stats">
      <div class="stat-card"><b>{{ stats.totalStudents }}</b><span>学生总数</span></div>
      <div class="stat-card"><b>{{ stats.totalRecords }}</b><span>练习总次数</span></div>
      <div class="stat-card" v-for="cs in stats.classStats" :key="cs.class_name">
        <b>{{ cs.avg_score_rate }}%</b><span>{{ cs.class_name || '未分班' }} 平均得分率</span>
      </div>
    </div>

    <div v-if="loading" class="loading">加载中……</div>
    <div v-else class="table-wrap">
      <table class="records-table">
        <thead><tr><th></th><th>学生</th><th>班级</th><th>时间</th><th>级别</th><th>考期</th><th>题型</th><th>得分</th><th>得分率</th></tr></thead>
        <tbody>
          <template v-for="r in filteredRecords" :key="r.id">
            <tr class="record-row" @click="toggle(r.id)">
              <td class="expand-icon">{{ expanded === r.id ? '▼' : '▶' }}</td>
              <td><b>{{ r.student_name }}</b></td>
              <td>{{ r.class_name || '-' }}</td>
              <td>{{ formatTime(r.created_at) }}</td>
              <td><span class="tag" :class="levelClass(r.level)">{{ levelLabel(r.level) }}</span></td>
              <td>{{ recordSession(r) }}</td>
              <td>{{ typeLabel(r.question_type) }}</td>
              <td><b>{{ r.total_score }}/{{ r.max_score }}</b></td>
              <td><span :class="rateClass(r)">{{ rate(r) }}%</span></td>
            </tr>
            <tr v-if="expanded === r.id" class="detail-row">
              <td colspan="9">
                <div class="detail-content">
                  <div class="ai-section">
                    <button class="ai-btn" @click.stop="analyzeRecord(r)" :disabled="analyzingId === r.id">
                      {{ analyzingId === r.id ? 'AI 分析中……' : '🤖 AI 分析' }}
                    </button>
                    <div v-if="aiResults[r.id]" class="ai-result" v-html="renderMd(aiResults[r.id])"></div>
                  </div>
                  <div class="detail-meta">用时：{{ r.duration_seconds ? formatDuration(r.duration_seconds) : '未记录' }}　|　提交时间：{{ r.created_at }}</div>
                  <table class="detail-table">
                    <thead><tr><th>题号</th><th>学生答案</th><th>正确答案</th><th>结果</th><th>得分</th></tr></thead>
                    <tbody>
                      <tr v-for="q in (r.answers?.questions || [])" :key="q.id" :class="q.correct ? 'row-correct' : 'row-wrong'">
                        <td>第 {{ q.number || q.id }} 题</td>
                        <td>{{ q.user_answer_label || q.user_answer || '未作答' }}</td>
                        <td>{{ q.correct_answer_label || q.correct_answer }}</td>
                        <td>{{ q.correct ? '✓' : '✗' }}</td>
                        <td>{{ q.score }} 分</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </td>
            </tr>
          </template>
          <tr v-if="!filteredRecords.length"><td colspan="9" class="empty-cell">暂无记录</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
const labels = ['\u4e00', '\u4e8c', '\u4e09', '\u56db', '\u4e94', '\u516d', '\u4e03', '\u516b'];
import { ref, computed, onMounted, watch } from 'vue';
import { marked } from 'marked';
import { authFetch, authHeaders } from '../utils/auth';
import { downloadMarkdown } from '../utils/downloadMarkdown';

const records = ref([]);
const stats = ref(null);
const classes = ref([]);
const loading = ref(false);
const expanded = ref(null);
const analyzingId = ref(null);
const aiResults = ref({});
const studentList = ref([]);
const filterStudent = ref('');
const filterClass = ref('');
const filterLevel = ref('');
const filterType = ref('');
// 集训练习与 CSP 整卷测评分开导出，默认不把整卷成绩混入日常训练记录。
const excludeCspPaperRecords = ref(true);

const filteredRecords = computed(() => records.value);
const exportableRecords = computed(() => excludeCspPaperRecords.value
  ? filteredRecords.value.filter(record => !isCspPaperRecord(record))
  : filteredRecords.value);

function isCspPaperRecord(record) {
  if (record?.paper_submission_id !== null && record?.paper_submission_id !== undefined) return true;
  const source = String(record?.answers?.source || '').trim();
  return source === 'CSP整卷' || source === 'GESP整卷' || source.includes('整卷测评');
}

function toggle(id) { expanded.value = expanded.value === id ? null : id; }
function renderMd(text) { return text ? marked.parse(text) : ''; }

async function analyzeRecord(r) {
  if (analyzingId.value) return;
  analyzingId.value = r.id;
  aiResults.value = { ...aiResults.value, [r.id]: '' };
  try {
    const resp = await fetch('/api/practice/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ record_id: r.id }),
    });
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const payload = line.slice(6).trim();
          if (payload === '[DONE]') break;
          try {
            const json = JSON.parse(payload);
            if (json.content) aiResults.value = { ...aiResults.value, [r.id]: (aiResults.value[r.id] || '') + json.content };
            if (json.error) aiResults.value = { ...aiResults.value, [r.id]: '⚠️ ' + json.error };
          } catch {}
        }
      }
    }
  } catch (e) {
    aiResults.value = { ...aiResults.value, [r.id]: '⚠️ 分析请求失败' };
  }
  analyzingId.value = null;
}
function rate(r) { return Math.round(r.total_score / r.max_score * 100); }
function rateClass(r) { const v = rate(r); return v >= 80 ? 'good' : v >= 60 ? 'mid' : 'low'; }
function typeLabel(t) { return { choice: '选择题', judgment: '判断题', reading: '阅读程序', completion: '完善程序' }[t] || t; }
function levelClass(value) { return value === 'CSP-J' ? 'j' : value === 'CSP-S' ? 's' : 'gesp'; }
function levelLabel(value) { const match = /^GESP-([1-8])$/.exec(value); return match ? `GESP C++ ${labels[Number(match[1]) - 1]}级` : value; }
function recordSession(record) { return record.answers?.session || String(record.year); }
function formatTime(t) { return t ? t.replace('T', ' ').slice(0, 16) : ''; }
function formatDuration(s) { const m = Math.floor(s / 60); return m > 0 ? `${m}分${s % 60}秒` : `${s}秒`; }

function exportRecords() {
  const headers = ['学生', '账号', '班级', '提交时间', '级别', '考期', '题型', '得分', '满分', '得分率', '用时（秒）', '题目明细'];
  const rows = exportableRecords.value.map(record => [
    record.student_name,
    record.student_username || '',
    record.class_name || '',
    formatTime(record.created_at),
    levelLabel(record.level),
    recordSession(record),
    typeLabel(record.question_type),
    record.total_score,
    record.max_score,
    `${rate(record)}%`,
    record.duration_seconds || '',
    (record.answers?.questions || []).map(question => {
      const number = question.number || question.id || '';
      const answer = question.user_answer_label || question.user_answer || '未作答';
      const result = question.correct ? '正确' : '错误';
      return `第${number}题：${answer}（${result}，${question.score ?? 0}/${question.max_score ?? ''}）`;
    }).join('；'),
  ]);
  const suffix = excludeCspPaperRecords.value ? '（不含整卷测评）' : '（含整卷测评）';
  downloadMarkdown('学生集训练习记录' + (excludeCspPaperRecords.value ? '-不含整卷测评' : '') + '-' + new Date().toLocaleDateString('sv-SE') + '.md', '学生集训练习记录' + suffix, headers, rows);
}

async function loadStats() {
  try {
    const resp = await authFetch('/api/practice/stats');
    stats.value = await resp.json();
    classes.value = (stats.value.classStats || []).map(c => c.class_name).filter(Boolean);
  } catch (e) { stats.value = null; }
}

async function loadRecords() {
  loading.value = true;
  try {
    const params = new URLSearchParams();
    if (filterClass.value) params.set('class_name', filterClass.value);
    if (filterLevel.value) params.set('level', filterLevel.value);
    if (filterType.value) params.set('question_type', filterType.value);
    if (filterStudent.value) params.set('student_id', filterStudent.value);
    params.set('limit', '5000');
    const resp = await authFetch(`/api/practice/all-records?${params}`);
    records.value = await resp.json();
  } catch (e) { records.value = []; }
  loading.value = false;
}

watch([filterClass, filterLevel, filterType, filterStudent], loadRecords);

async function loadStudents() {
  try {
    const resp = await authFetch('/api/auth/students');
    studentList.value = await resp.json();
  } catch (e) { studentList.value = []; }
}

onMounted(() => { loadStats(); loadRecords(); loadStudents(); });
</script>

<style scoped>
.dashboard-page { height: 100%; overflow-y: auto; padding: 24px 28px; background: #f7f9fc; }
.dash-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
.dash-head h2 { margin: 0; color: #4f46e5; font-size: 22px; }
.filters { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
.filters select { padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; }
.export-filter { display: inline-flex; align-items: center; gap: 6px; color: #475569; font-size: 13px; white-space: nowrap; cursor: pointer; }
.export-filter input { width: 15px; height: 15px; accent-color: #4f46e5; cursor: pointer; }
.export-button { padding: 8px 12px; border: 1px solid #c7d2fe; border-radius: 6px; background: #eef2ff; color: #4338ca; font-size: 14px; cursor: pointer; }
.export-button:hover:not(:disabled) { background: #e0e7ff; }
.export-button:disabled { opacity: 0.5; cursor: not-allowed; }

.loading { text-align: center; padding: 40px; color: #64748b; }
.stats-row { display: flex; gap: 14px; margin-bottom: 20px; flex-wrap: wrap; }
.stat-card { min-width: 140px; padding: 16px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; text-align: center; }
.stat-card b { display: block; font-size: 24px; color: #4f46e5; }
.stat-card span { color: #64748b; font-size: 12px; }
.table-wrap { background: #fff; border-radius: 10px; border: 1px solid #e2e8f0; overflow: hidden; }
.records-table { width: 100%; border-collapse: collapse; }
.records-table th { padding: 11px 12px; background: #f8fafc; color: #475569; font-size: 13px; text-align: left; border-bottom: 1px solid #e2e8f0; }
.records-table td { padding: 11px 12px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
.record-row { cursor: pointer; transition: background 0.15s; }
.record-row:hover { background: #f8fafc; }
.expand-icon { width: 30px; color: #94a3b8; font-size: 11px; text-align: center; }
.empty-cell { text-align: center; color: #94a3b8; padding: 40px !important; }
.tag { padding: 3px 8px; border-radius: 4px; font-size: 12px; font-weight: 700; }
.tag.j { background: #dbeafe; color: #1d4ed8; }
.tag.s { background: #fce7f3; color: #be185d; }
.tag.gesp { background: #fef3c7; color: #92400e; }
.good { color: #16a34a; font-weight: 700; }
.mid { color: #d97706; font-weight: 700; }
.low { color: #dc2626; font-weight: 700; }
.detail-row td { padding: 0 !important; border-bottom: 1px solid #e2e8f0; }
.detail-content { padding: 16px 20px; background: #f8fafc; }
.detail-meta { margin-bottom: 12px; color: #64748b; font-size: 13px; }
.detail-table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; }
.detail-table th { padding: 8px 12px; background: #eef2ff; color: #3730a3; font-size: 12px; text-align: left; }
.detail-table td { padding: 8px 12px; font-size: 13px; border-bottom: 1px solid #f1f5f9; }
.row-correct td { color: #166534; }
.row-wrong td { color: #991b1b; background: #fef2f2; }
.ai-section { margin-bottom: 14px; }
.ai-btn { padding: 8px 16px; border: 1px solid #c7d2fe; border-radius: 6px; background: #eef2ff; color: #4338ca; font-size: 13px; font-weight: 600; cursor: pointer; }
.ai-btn:hover:not(:disabled) { background: #e0e7ff; }
.ai-btn:disabled { opacity: 0.6; cursor: wait; }
.ai-result { margin-top: 12px; padding: 14px 16px; background: #fff; border: 1px solid #e2e8f0; border-left: 4px solid #6366f1; border-radius: 6px; font-size: 14px; line-height: 1.7; }
.ai-result :deep(strong) { color: #4338ca; }
.ai-result :deep(p) { margin: 6px 0; }
</style>
