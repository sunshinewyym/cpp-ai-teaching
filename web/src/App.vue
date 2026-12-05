<template>
  <ClassFeedback v-if="isFeedbackPortal && feedbackReady" />
  <main v-else-if="isFeedbackPortal" class="feedback-portal-gate">
    <h1>课后反馈</h1>
    <p>{{ feedbackAccessError || '正在验证教师专属链接……' }}</p>
  </main>
  <LoginPanel v-else-if="!isLoggedIn" @login-success="onLoginSuccess" />
  <div v-else class="app-container" :class="{ 'courseware-compact': coursewareCompact }">
    <Sidebar
      v-if="!coursewareCompact"
      :activeTool="activeTool"
      @select-tool="switchTool"
      @logout="handleLogout"
    />
    <div class="main-content">
      <header v-if="!coursewareCompact && activeTool !== 'gesp-knowledge-map'" class="app-header">
        <h1>🎓 C++ AI 教学助手</h1>
        <span class="course-label" v-if="courseTopic">📚 {{ courseTopic }}</span>
      </header>

      <CoursewareStatic
        v-if="coursewareView"
        :mode="coursewareView"
        :config="whileCourseware"
        @return="leaveCourseware"
        @coach="openCoursewareCoach"
      />
      <div v-else-if="coursewareMessage" class="courseware-entry-error">
        <h2>课件链接无法打开</h2>
        <p>{{ coursewareMessage }}</p>
        <button type="button" @click="leaveCourseware">返回系统</button>
      </div>

      <!-- Chat mode -->
      <ChatPanel
        v-else-if="activeTool === 'chat'"
      />

      <!-- Algorithm quick card -->
      <div v-else-if="activeTool === 'opener'" class="tool-panel">
        <h2>⚡ 算法速懂卡</h2>
        <div class="input-row">
          <input
            v-model="courseTopic"
            placeholder="输入算法或题型，例如：单调栈、BFS、DP 背包"
            @keydown.enter="generateOpener"
          />
          <button @click="generateOpener" :disabled="loading">
            {{ loading ? '生成中……' : '⚡ 生成速懂卡' }}
          </button>
        </div>
        <div v-if="loading && !brainstormData" class="loading-card">
          <div class="loading-orbit">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <div class="loading-copy">
            <strong>AI 正在把算法整理成一张速懂卡……</strong>
            <div class="tip-window">
              <div class="tip-track">
                <p v-for="tip in loadingTips" :key="tip">{{ tip }}</p>
              </div>
            </div>
          </div>
        </div>
        <section v-if="!loading && !brainstormData && !result" class="quick-card-empty" aria-label="算法速懂卡使用提示">
          <div class="quick-card-empty-mark" aria-hidden="true">⚡</div>
          <h3>一起把算法讲明白</h3>
          <p>输入一个算法或题型，我会把它整理成适合课堂观看的算法速懂卡。</p>
          <div class="quick-card-empty-suggestions">
            <button type="button" @click="useQuickCardExample('BFS 广度优先搜索')">🗺️ BFS</button>
            <button type="button" @click="useQuickCardExample('二分查找')">🔎 二分查找</button>
            <button type="button" @click="useQuickCardExample('背包 DP')">🎒 背包 DP</button>
          </div>
        </section>
        <div v-if="brainstormData" class="brainstorm-result">
          <div class="quick-card-actions">
            <button @click="exportAlgorithmCards" :disabled="exportingCard" class="export-card-button">
              {{ exportingCard ? '正在导出……' : '🖼️ 导出全部卡牌' }}
            </button>
          </div>
          <div ref="quickCardExport" class="brainstorm-card group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 border-l-4 border-l-indigo-500">
            <div class="px-8 py-5 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-cyan-50">
              <h3 class="text-4xl font-bold tracking-wide flex items-center gap-4">
                <span class="text-5xl">⚡</span>
                <span class="text-indigo-600">{{ brainstormData.title || '算法速懂卡' }}</span>
              </h3>
            </div>
            <div class="quick-card-grid px-8 py-6">
              <section
                v-for="section in algorithmCardSections"
                :key="section.title"
                class="quick-card-section"
                :class="{ wide: section.wide }"
              >
                <h4>
                  <span>{{ section.icon }}</span>
                  {{ section.title }}
                </h4>
                <div class="brainstorm-content" v-html="renderMd(section.content)"></div>
              </section>
            </div>
          </div>
        </div>
        <div v-else-if="result" class="result-area" v-html="renderedResult"></div>
      </div>

      <AlgorithmVisualizer v-else-if="activeTool === 'visualizer'" />

      <SyntaxVisualizer v-else-if="activeTool === 'syntax-visualizer'" />

      <CspPractice v-else-if="activeTool === 'csp-practice'" />

      <GespPractice
        v-else-if="activeTool === 'gesp-practice'"
        :initial-paper="linkedGespPaper"
      />
      <GespKnowledgeMap
        v-else-if="activeTool === 'gesp-knowledge-map'"
        v-model:level="gespMapLevel"
        v-model:topic="gespMapTopic"
      />

      <Leaderboard v-else-if="activeTool === 'leaderboard'" />

      <MyRecords v-else-if="activeTool === 'my-records'" />

      <WrongQuestions v-else-if="activeTool === 'wrong-questions'" />

      <TeacherDashboard v-else-if="activeTool === 'teacher-dashboard'" />

      <StudentManage v-else-if="activeTool === 'student-manage'" />

      <TeacherManage v-else-if="activeTool === 'teacher-manage'" />

      <ClassFeedback v-else-if="activeTool === 'class-feedback'" />

      <TrainingCourse v-else-if="activeTool === 'training-course'" />

      <StudentTraining v-else-if="activeTool === 'student-training'" />

      <CspPaperAssignments v-else-if="activeTool === 'csp-paper-assignments'" />
      <StudentCspPapers v-else-if="activeTool === 'student-csp-papers'" />
      <HomeworkAssignments v-else-if="activeTool === 'homework-assignments'" />
      <StudentHomework v-else-if="activeTool === 'student-homework'" />

      <!-- Edge case mode -->
      <div v-else-if="activeTool === 'edge-case'" class="tool-panel">
        <h2>🧨 边界盲盒</h2>
        <div class="module-note">
          <strong>解决「样例通过，提交显示解答错误」的问题</strong>
          <span>自动挖出隐藏测试里最容易卡人的最大值、最小值、重复值、不可达、多个最优等边界数据。</span>
        </div>
        <div class="input-row">
          <input
            v-model="problemId"
            placeholder="输入 4 位题号，例如：1000"
            maxlength="4"
            @keydown.enter="fetchProblemById"
          />
          <button @click="fetchProblemById" :disabled="fetchingProblem || !/^\d{4}$/.test(problemId)">
            {{ fetchingProblem ? '获取中……' : '🔎 获取题面' }}
          </button>
        </div>
        <p class="helper-text" v-if="problemFetchMessage">{{ problemFetchMessage }}</p>
        <textarea v-model="problemDesc" placeholder="粘贴题目描述" rows="4"></textarea>
        <textarea v-model="studentCode" placeholder="粘贴学生代码（可选）" rows="6"></textarea>
        <button @click="generateEdgeCases" :disabled="loading">
          {{ loading ? '生成中……' : '🧨 生成边界测试点' }}
        </button>
        <div v-if="loading && !edgeCases.length" class="loading-card compact">
          <div class="loading-orbit"><span></span><span></span><span></span></div>
          <div class="loading-copy">
            <strong>AI 正在检查容易遗漏的边界……</strong>
            <div class="tip-window"><div class="tip-track"><p v-for="tip in loadingTips" :key="tip">{{ tip }}</p></div></div>
          </div>
        </div>
        <div v-if="edgeCases.length" class="edge-case-grid">
          <section v-for="(item, index) in edgeCases" :key="index" class="edge-case-card">
            <h4>{{ item.title || `测试点 ${index + 1}` }}</h4>
            <p class="edge-tag">{{ item.boundaryType }}</p>
            <div class="io-grid">
              <div>
                <strong>测试点输入</strong>
                <pre>{{ item.testInput }}</pre>
              </div>
              <div>
                <strong>测试点输出</strong>
                <pre>{{ item.expectedOutput }}</pre>
              </div>
            </div>
            <p class="edge-reason">{{ item.reason }}</p>
          </section>
        </div>
        <div v-else-if="result && !(loading && teachingAction === 'generate-exercise')" class="result-area" v-html="renderedResult"></div>
      </div>

      <!-- Teaching tools -->
      <div v-else-if="activeTool === 'teaching' || activeTool === 'algorithm-coach'" class="tool-panel">
        <h2>{{ activeTool === 'algorithm-coach' ? '🧠 算法教练' : '🧑‍🏫 教学工具箱' }}</h2>
        <div v-if="activeTool === 'teaching'" class="input-row">
          <input v-model="courseTopic" placeholder="课程主题，例如：单调栈、BFS、DP 背包" />
        </div>
        <PromptButtons v-if="activeTool === 'teaching'" @action="handleTeachingAction" :loading="loading" />
        <section v-if="teachingAction === 'algorithm-coach'" class="coach-tool">
          <details class="coach-inputs" :open="!hintInputsCollapsed" @toggle="hintInputsCollapsed = !$event.target.open">
            <summary>题目设置</summary>
            <div class="hint-tool-card">
              <div class="module-note">
                <strong>从题目本身出发，完整讲清解题思路</strong>
                <span>一次生成题意翻译、直观做法、关键突破、样例推演、实现步骤和迁移规律，不连续追问，也不提供可直接提交的完整代码。</span>
              </div>
              <div class="input-row">
                <input
                  v-model="hintProblemId"
                  placeholder="输入 4 位题号，例如：1000"
                  maxlength="4"
                  inputmode="numeric"
                  @keydown.enter="fetchHintProblemById"
                />
                <button @click="fetchHintProblemById" :disabled="fetchingHintProblem || !/^\d{4}$/.test(hintProblemId)">
                  {{ fetchingHintProblem ? '获取中……' : '🔎 获取题面' }}
                </button>
              </div>
              <p class="helper-text" v-if="hintProblemFetchMessage">{{ hintProblemFetchMessage }}</p>
              <textarea v-model="hintProblem" placeholder="也可以直接粘贴题目描述" rows="9"></textarea>
              <button @click="startAlgorithmCoach" :disabled="loading || !hintProblem">
                {{ loading ? '整理中……' : '🧭 生成解题思路讲义' }}
              </button>
            </div>
          </details>

          <p v-if="coachError" class="coach-error">{{ coachError }}</p>
          <article v-if="coachMarkdown" class="coach-article">
            <header class="coach-article-toolbar">
              <div>
                <span>解题思路讲义</span>
                <small>{{ loading ? '正在继续整理……' : '已生成完整讲义' }}</small>
              </div>
              <button type="button" @click="resetAlgorithmCoach">换一道题</button>
            </header>
            <div class="coach-article-content" v-html="renderMd(coachMarkdown)"></div>
            <div v-if="loading" class="coach-streaming-status"><i></i>AI 正在继续生成后面的内容……</div>
          </article>
        </section>
        <div v-if="loading && !result && !coachMarkdown" class="loading-card compact">
          <div class="loading-orbit"><span></span><span></span><span></span></div>
          <div class="loading-copy">
            <strong>AI 正在整理课堂节奏……</strong>
            <div class="tip-window"><div class="tip-track"><p v-for="tip in loadingTips" :key="tip">{{ tip }}</p></div></div>
          </div>
        </div>
        <ProblemList v-if="teachingAction === 'show-problem-list'" />
        <div v-else-if="quizQuestions.length" class="quiz-shell">
          <header class="quiz-header">
            <div>
              <h3>{{ quizTitle }}</h3>
            <p>共 {{ quizQuestions.length }} 道单项选择题，点击选项后立即显示对错和解析；题目有问题可单独换题。</p>
            </div>
            <div class="quiz-score">
              <span>进度 {{ answeredCount }}/{{ quizQuestions.length }}</span>
              <strong>{{ quizScore }} 分</strong>
            </div>
          </header>
          <section
            v-for="(q, index) in quizQuestions"
            :key="q.id || index"
            class="quiz-card"
            :class="quizCardClass(q, index)"
          >
            <div class="quiz-question">
              <span>第 {{ index + 1 }} 题</span>
              <div class="quiz-question-content" v-html="renderMd(q.question)"></div>
              <button
                type="button"
                class="quiz-regenerate"
                :disabled="loading || quizRegenerating[index]"
                @click.stop="regenerateQuizQuestion(q, index)"
              >
                {{ quizRegenerating[index] ? '生成中……' : '↻ 换一道题' }}
              </button>
            </div>
            <div class="quiz-options">
              <button
                v-for="opt in q.options"
                :key="opt.id"
                class="quiz-option"
                :class="quizOptionClass(q, opt)"
                :disabled="quizAnswers[q.id || index]"
                @click="selectQuizAnswer(q, index, opt.id)"
              >
                <b>{{ opt.id }}</b>
                <span class="quiz-option-content" v-html="renderMd(opt.text)"></span>
              </button>
            </div>
            <div v-if="quizAnswers[q.id || index]" class="quiz-explain" :class="{ wrong: quizAnswers[q.id || index] !== q.correctAnswer }">
              <strong>{{ quizAnswers[q.id || index] === q.correctAnswer ? '✅ 回答正确' : `❌ 回答错误，正确答案是 ${q.correctAnswer}` }}</strong>
              <p><b>📌 题目解析：</b>{{ q.explanation }}</p>
            </div>
          </section>
        </div>
        <div v-else-if="teachingAction !== 'algorithm-coach'" class="result-area" v-html="renderedResult"></div>
      </div>

      <!-- Debug mode -->
      <div v-else-if="activeTool === 'debug'" class="tool-panel">
        <h2>🔍 代码调试</h2>
        <details class="debug-inputs" :open="!debugInputsCollapsed" @toggle="debugInputsCollapsed = !$event.target.open">
          <summary>题目描述与学生代码</summary>
        <div class="input-row">
          <input
            v-model="debugProblemId"
            placeholder="输入 4 位题号，例如：1000"
            maxlength="4"
            inputmode="numeric"
            @keydown.enter="fetchDebugProblemById"
          />
          <button
            @click="fetchDebugProblemById"
            :disabled="fetchingDebugProblem || !/^\d{4}$/.test(debugProblemId)"
          >
            {{ fetchingDebugProblem ? '获取中……' : '🔎 获取题面' }}
          </button>
        </div>
        <p class="helper-text" v-if="debugProblemFetchMessage">{{ debugProblemFetchMessage }}</p>
        <textarea v-model="debugProblem" @input="debugSamples = []" placeholder="题目描述（可选）" rows="8"></textarea>
        <textarea v-model="debugCode" placeholder="粘贴学生 C++ 代码" rows="10" class="code-input"></textarea>
        <button @click="debugCodeAction" :disabled="loading || !debugCode">
          {{ loading ? '分析中……' : '🔍 分析代码' }}
        </button>
        </details>
        <div class="result-area" v-html="renderedResult"></div>
        <div v-if="loading" class="loading-card compact">
          <div class="loading-orbit"><span></span><span></span><span></span></div>
          <div class="loading-copy">
            <strong>{{ debugPhaseText }}</strong>
            <div class="tip-window"><div class="tip-track"><p v-for="tip in loadingTips" :key="tip">{{ tip }}</p></div></div>
          </div>
          <button type="button" class="debug-cancel" @click="cancelDebugRequest">取消</button>
        </div>
        <div v-if="debugCanAnalyze" class="debug-hint-action">
          <button @click="requestDebugAnalysis" :disabled="loading || debugAnalysisLoading">
            {{ debugAnalysisLoading ? 'AI 分析中……' : '💡 可选：让 AI 分析调试路径' }}
          </button>
          <span>本地验证结果优先；AI 暂时不可用时不会影响本地结果。</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import html2canvas from 'html2canvas';
import { marked } from 'marked';
import hljs from 'highlight.js';
import 'highlight.js/styles/github-dark.css';
import Sidebar from './components/Sidebar.vue';
import ChatPanel from './components/ChatPanel.vue';
import AlgorithmVisualizer from './components/AlgorithmVisualizer.vue';
import SyntaxVisualizer from './components/SyntaxVisualizer.vue';
import CspPractice from './components/CspPractice.vue';
import GespPractice from './components/GespPractice.vue';
import GespKnowledgeMap from './components/GespKnowledgeMap.vue';
import { gespPapers } from './data/gespPapers';
import Leaderboard from './components/Leaderboard.vue';
import ProblemList from './components/ProblemList.vue';
import PromptButtons from './components/PromptButtons.vue';
import LoginPanel from './components/LoginPanel.vue';
import MyRecords from './components/MyRecords.vue';
import WrongQuestions from './components/WrongQuestions.vue';
import TeacherDashboard from './components/TeacherDashboard.vue';
import StudentManage from './components/StudentManage.vue';
import TeacherManage from './components/TeacherManage.vue';
import ClassFeedback from './components/ClassFeedback.vue';
import { isFeedbackPortal, initializeFeedbackAccess } from './utils/feedbackAccess';
import TrainingCourse from './components/TrainingCourse.vue';
import StudentTraining from './components/StudentTraining.vue';
import CspPaperAssignments from './components/CspPaperAssignments.vue';
import StudentCspPapers from './components/StudentCspPapers.vue';
import HomeworkAssignments from './components/HomeworkAssignments.vue';
import StudentHomework from './components/StudentHomework.vue';
import CoursewareStatic from './components/CoursewareStatic.vue';
import { streamPost } from './utils/api';
import { isLoggedIn, isTeacher, clearAuth, authHeaders } from './utils/auth';
import { whileCourseware } from './data/coursewareWhile';
import { parseCoursewareEntry } from './utils/courseware';

const markdownRenderer = new marked.Renderer();
markdownRenderer.code = (code, infoString) => {
  const language = (infoString || '').trim().split(/\s+/)[0];
  const startLine = /^cpp\s+start=([1-9]\d{0,5})$/.exec((infoString || '').trim())?.[1];
  const highlighted = language && hljs.getLanguage(language)
    ? hljs.highlight(code, { language }).value
    : hljs.highlightAuto(code).value;
  const startAttribute = startLine ? ` data-start-line="${startLine}"` : '';
  return `<pre><code class="hljs language-${language || 'plaintext'}"${startAttribute}>${highlighted}</code></pre>`;
};

// Code fences keep their indentation and use the existing highlight.js theme.
marked.setOptions({
  renderer: markdownRenderer,
  breaks: true,
});

const paperLink = /^#gesp-cpp([1-8])-(\d{4}-\d{2})$/.exec(window.location.hash);
const linkedGespPaper = paperLink ? gespPapers[`GESP-${paperLink[1]}`]?.[paperLink[2]] : null;
const defaultTool = 'gesp-practice';
const activeTool = ref(defaultTool);
const gespMapLevel = ref(2);
const gespMapTopic = ref('');
const feedbackReady = ref(false);
const feedbackAccessError = ref('');
const courseTopic = ref('');
const loading = ref(false);
const result = ref('');
const brainstormData = ref(null);
const quickCardExport = ref(null);
const exportingCard = ref(false);

const problemDesc = ref('');
const problemId = ref('');
const fetchingProblem = ref(false);
const problemFetchMessage = ref('');
const edgeCases = ref([]);
const studentCode = ref('');
const debugCode = ref('');
const debugProblem = ref('');
const debugProblemId = ref('');
const debugSamples = ref([]);
const fetchingDebugProblem = ref(false);
const debugProblemFetchMessage = ref('');
const debugInputsCollapsed = ref(false);
const debugAnalysisLoading = ref(false);
const debugCanAnalyze = ref(false);
const debugVerification = ref(null);
const debugPhase = ref('idle');
let activeDebugController = null;
let debugRunId = 0;
const hintProblemId = ref('');
const hintProblem = ref('');
const fetchingHintProblem = ref(false);
const hintProblemFetchMessage = ref('');
const hintProblemTitle = ref('');
const hintSamples = ref([]);
const hintInputsCollapsed = ref(false);
const coachMarkdown = ref('');
const coachError = ref('');
const teachingAction = ref('');
const newsTips = ref([]);
const quizTitle = ref('');
const quizQuestions = ref([]);
const quizBackupQuestions = ref([]);
const quizAnswers = ref({});
const quizRegenerating = ref({});
const quizDisplayCount = ref(10);
const coursewareEntry = ref(null);
const coursewareView = ref('');
const coursewareMessage = ref('');
const coursewareInitialized = ref(false);
const coursewareCompact = computed(() => Boolean(coursewareView.value && coursewareEntry.value?.view === 'compact'));

const fallbackTips = [
  '好算法像好口诀：先抓住题眼，再背模板。',
  '正在挑一个六年级也能听懂的比喻。',
  '把大段解释切成小卡片，眼睛会轻松很多。',
  '别急，AI 正在把复杂算法拆成小块。',
  '老师备课小秘诀：先讲题眼，再讲代码。',
];

const loadingTips = computed(() => {
  const items = [...newsTips.value, ...fallbackTips];
  return Array.from({ length: 8 }, (_, index) => items[index % items.length]);
});

const debugPhaseText = computed(() => ({
  verify: '正在本地编译并执行样例……',
  analyze: '本地验证已完成，AI 正在整理调试路线……',
}[debugPhase.value] || '正在准备调试……'));

const renderedResult = computed(() => {
  return result.value ? marked.parse(result.value) : '';
});

function switchTool(tool) {
  if (coursewareEntry.value || coursewareMessage.value) clearCoursewareQuery();
  coursewareView.value = '';
  coursewareMessage.value = '';
  coursewareEntry.value = null;
  if (activeTool.value === 'debug' && tool !== 'debug') cancelDebugRequest();
  activeTool.value = tool;
  result.value = '';
  brainstormData.value = null;
  edgeCases.value = [];
  quizTitle.value = '';
  quizQuestions.value = [];
  quizBackupQuestions.value = [];
  quizAnswers.value = {};
  quizRegenerating.value = {};
  teachingAction.value = tool === 'algorithm-coach' ? 'algorithm-coach' : '';
  debugAnalysisLoading.value = false;
  debugCanAnalyze.value = false;
  debugVerification.value = null;
  debugPhase.value = 'idle';
  fetchingHintProblem.value = false;
  hintInputsCollapsed.value = false;
  coachMarkdown.value = '';
  coachError.value = '';
}

function onLoginSuccess() {
  activeTool.value = defaultTool;
  initializeCourseware();
}

function handleLogout() {
  gespMapLevel.value = 2;
  gespMapTopic.value = '';
  clearAuth();
  coursewareInitialized.value = false;
  coursewareView.value = '';
  coursewareMessage.value = '';
  coursewareEntry.value = null;
  clearCoursewareQuery();
  activeTool.value = defaultTool;
}

const algorithmCardSections = computed(() => {
  return getAlgorithmCardSections(brainstormData.value);
});

const answeredCount = computed(() => Object.keys(quizAnswers.value).length);
const quizScore = computed(() => {
  if (!quizQuestions.value.length) return 0;
  const perQuestion = Math.round(100 / quizQuestions.value.length);
  return quizQuestions.value.reduce((score, q, index) => {
    const key = q.id || index;
    return score + (quizAnswers.value[key] === q.correctAnswer ? perQuestion : 0);
  }, 0);
});

function renderMd(text) {
  if (!text) return '';
  // 先让 marked 解析 markdown，再手动处理加粗（防止 marked 漏掉中文加粗）
  let html = marked.parse(text);
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  return html;
}

function getAlgorithmCardSections(card) {
  if (!card) return [];
  if (card.brainstorm) {
    return [{ title: '速懂内容', icon: '⚡', content: card.brainstorm, wide: true }];
  }

  const sections = [
    ['一句话讲清楚', '🎯', card.oneSentence],
    ['什么时候想到它', '🔎', card.whenToUse],
    ['生活比喻', '🎬', card.analogy],
    ['核心动作', '⚙️', card.coreSteps],
    ['算法小故事', '📚', card.story || card.quiz, true],
    ['C++ 最小模板', '💻', card.cppTemplate && `\`\`\`cpp\n${card.cppTemplate}\n\`\`\``, true],
    ['易错点', '⚠️', card.pitfalls, true],
  ];

  return sections
    .filter(([, , content]) => content)
    .map(([title, icon, content, wide]) => ({
      title,
      icon,
      wide: Boolean(wide),
      content: Array.isArray(content) ? content.map(item => `- ${item}`).join('\n') : content,
    }));
}

async function exportAlgorithmCards() {
  if (!quickCardExport.value || exportingCard.value) return;

  exportingCard.value = true;
  let exportNode;
  try {
    await document.fonts?.ready;
    const source = quickCardExport.value;
    const width = Math.ceil(source.getBoundingClientRect().width);
    exportNode = source.cloneNode(true);
    Object.assign(exportNode.style, {
      position: 'fixed',
      left: '-100000px',
      top: '0',
      width: `${width}px`,
      height: 'auto',
      maxHeight: 'none',
      overflow: 'visible',
      margin: '0',
    });
    document.body.append(exportNode);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const height = exportNode.scrollHeight;
    const canvas = await html2canvas(exportNode, {
      backgroundColor: '#f8fafc',
      scale: Math.min(2, 16000 / height),
      useCORS: true,
      logging: false,
      width,
      height,
      windowWidth: width,
      windowHeight: height,
      scrollX: 0,
      scrollY: 0,
    });
    const title = (brainstormData.value?.title || courseTopic.value || '算法速懂卡')
      .replace(/[\\/:*?"<>|]/g, '_');
    const link = document.createElement('a');
    link.download = `${title}-算法速懂卡.png`;
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('图片生成失败');
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 0);
  } finally {
    exportNode?.remove();
    exportingCard.value = false;
  }
}

function clearCoursewareQuery() {
  if (typeof window === 'undefined') return;
  const cleanUrl = `${window.location.pathname}${window.location.hash || ''}`;
  window.history.replaceState({}, document.title, cleanUrl);
}

function leaveCourseware() {
  coursewareView.value = '';
  coursewareMessage.value = '';
  coursewareEntry.value = null;
  activeTool.value = defaultTool;
  clearCoursewareQuery();
}

async function openCoursewareCoach() {
  const entry = coursewareEntry.value;
  coursewareView.value = '';
  coursewareMessage.value = '';
  clearCoursewareQuery();
  activeTool.value = 'algorithm-coach';
  teachingAction.value = 'algorithm-coach';
  hintProblemId.value = entry?.problemId || whileCourseware.problem1004.id;
  await fetchHintProblemById();
}

async function initializeCourseware() {
  if (coursewareInitialized.value || !isLoggedIn.value) return;
  coursewareInitialized.value = true;
  const parsed = parseCoursewareEntry();
  if (!parsed.matched) return;
  if (!parsed.ok) {
    coursewareMessage.value = parsed.message;
    return;
  }

  const entry = parsed.entry;
  coursewareEntry.value = entry;
  coursewareMessage.value = '';
  if (entry.module === 'card' || entry.module === 'summary' || entry.module === 'problem-summary') {
    coursewareView.value = entry.module;
    return;
  }

  if (entry.module === 'practice') {
    activeTool.value = 'teaching';
    courseTopic.value = whileCourseware.title;
    await handleTeachingAction('generate-exercise', {
      courseware: true,
      topicId: entry.topicId,
      count: entry.count,
    });
    return;
  }

  if (entry.module === 'coach') {
    activeTool.value = 'algorithm-coach';
    teachingAction.value = 'algorithm-coach';
    hintProblemId.value = entry.problemId;
    await fetchHintProblemById();
    return;
  }

  if (entry.module === 'debug') {
    activeTool.value = 'debug';
    debugProblemId.value = entry.problemId;
    debugCode.value = whileCourseware.debugTemplate;
    await fetchDebugProblemById();
    return;
  }

  if (entry.module === 'edge-case') {
    activeTool.value = 'edge-case';
    problemId.value = entry.problemId;
    await fetchProblemById();
  }
}
onMounted(() => {
  if (isFeedbackPortal) {
    initializeFeedbackAccess()
      .then(() => { feedbackReady.value = true; })
      .catch((error) => { feedbackAccessError.value = error.message || '教师链接无法使用'; });
    return;
  }
  loadNewsTips();
  initializeCourseware();
});
onUnmounted(cancelDebugRequest);

async function loadNewsTips() {
  try {
    const resp = await fetch('/api/news');
    const data = await resp.json();
    newsTips.value = (data.items || [])
      .filter(item => item.title)
      .slice(0, 8)
      .map(item => item.title);
  } catch (e) {
    newsTips.value = [];
  }
}

async function generateOpener() {
  if (!courseTopic.value) return;
  loading.value = true;
  result.value = '';
  brainstormData.value = null;
  let raw = '';

  await streamPost('/api/opener', { courseTopic: courseTopic.value }, (chunk) => {
    raw += chunk;
  });

  // 尝试解析 JSON（可能被 markdown 包裹，需清理）
  try {
    let cleaned = raw.trim();
    // 去掉可能的 ```json ... ``` 包裹
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
    }
    brainstormData.value = JSON.parse(cleaned);
  } catch (e) {
    // JSON 解析失败，作为纯文本展示
    result.value = raw;
  }

  loading.value = false;
}

function useQuickCardExample(topic) {
  courseTopic.value = topic;
}

async function generateEdgeCases() {
  if (!problemDesc.value) return;
  loading.value = true;
  result.value = '';
  edgeCases.value = [];
  await streamPost('/api/edge-case', { problem: problemDesc.value, code: studentCode.value }, (chunk) => {
    result.value += chunk;
  });
  parseEdgeCases();
  if (!edgeCases.value.length) {
    result.value = buildEdgeCaseAdvice();
  }
  loading.value = false;
}

function parseEdgeCases() {
  edgeCases.value = parseEdgeCasePayload(result.value);
  if (edgeCases.value.length) result.value = '';
}

function parseEdgeCasePayload(raw) {
  try {
    let cleaned = raw.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
    }
    if (!cleaned.trimStart().startsWith('{') && cleaned.includes('"cases"')) {
      cleaned = `{${cleaned}}`;
    }
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) cleaned = cleaned.slice(start, end + 1);
    const parsed = JSON.parse(cleaned);
    return Array.isArray(parsed) ? parsed : (parsed.cases || []);
  } catch (e) {
    return [];
  }
}

function buildEdgeCaseAdvice(title = '边界测试点暂时没有生成成功') {
  return `### ${title}

先不用急着改代码，可以按下面的顺序自己检查：

1. 重新阅读题目的数据范围，确认最小值、最大值以及是否允许出现 0、负数或空数据。
2. 手动准备一组最小规模数据，逐步记录循环变量、数组下标和关键变量的变化。
3. 再准备一组“刚好到达上限”的数据，重点检查循环结束条件、数组越界和整数溢出。
4. 如果题目涉及排序、去重、图或动态规划，再检查相同值、全相同、完全有序、孤立点和无解等特殊结构。

边界盲盒没有给出可验证的测试点，因此这次不展示模型原始内容。你可以修改代码后重新分析，或到“边界盲盒”模块手动生成测试点。`;
}

async function fetchProblemById() {
  if (!/^\d{4}$/.test(problemId.value)) {
    problemFetchMessage.value = '请输入 4 位数字题号。';
    return;
  }

  fetchingProblem.value = true;
  problemFetchMessage.value = '';
  try {
    const resp = await fetch(`/api/edge-case/problem/${problemId.value}`);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || '获取题目失败');
    problemDesc.value = data.description;
    problemFetchMessage.value = `已获取：${data.title}`;
  } catch (err) {
    problemFetchMessage.value = err.message;
  } finally {
    fetchingProblem.value = false;
  }
}

async function fetchDebugProblemById() {
  if (!/^\d{4}$/.test(debugProblemId.value)) {
    debugProblemFetchMessage.value = '请输入 4 位数字题号。';
    return;
  }

  fetchingDebugProblem.value = true;
  debugProblemFetchMessage.value = '';
  debugSamples.value = [];
  try {
    const resp = await fetch(`/api/edge-case/problem/${debugProblemId.value}`);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || '获取题目失败');
    debugProblem.value = data.description;
    debugSamples.value = data.samples || [];
    debugProblemFetchMessage.value = `已获取：${data.title}`;
  } catch (err) {
    debugProblemFetchMessage.value = err.message;
  } finally {
    fetchingDebugProblem.value = false;
  }
}

async function fetchHintProblemById() {
  if (!/^\d{4}$/.test(hintProblemId.value)) {
    hintProblemFetchMessage.value = '请输入 4 位数字题号。';
    return;
  }

  fetchingHintProblem.value = true;
  hintProblemFetchMessage.value = '';
  try {
    const resp = await fetch(`/api/edge-case/problem/${hintProblemId.value}`);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || '获取题目失败');
    hintProblem.value = data.description;
    hintProblemTitle.value = data.title || `${hintProblemId.value} 题`;
    hintSamples.value = data.samples || [];
    hintProblemFetchMessage.value = `已获取：${data.title}`;
  } catch (err) {
    hintProblemFetchMessage.value = err.message;
  } finally {
    fetchingHintProblem.value = false;
  }
}

async function handleTeachingAction(action, options = {}) {
  if (action === 'show-problem-list') {
    teachingAction.value = action;
    result.value = '';
    quizTitle.value = '';
    quizQuestions.value = [];
    quizBackupQuestions.value = [];
    quizAnswers.value = {};
    quizRegenerating.value = {};
    return;
  }
  if (action === 'algorithm-coach') {
    teachingAction.value = action;
    result.value = '';
    quizTitle.value = '';
    quizQuestions.value = [];
    quizBackupQuestions.value = [];
    quizAnswers.value = {};
    quizRegenerating.value = {};
    coachError.value = '';
    coachMarkdown.value = '';
    hintInputsCollapsed.value = false;
    return;
  }
  if (!courseTopic.value) {
    result.value = '⚠️ 请先输入课程主题。';
    return;
  }
  teachingAction.value = action;
  loading.value = true;
  result.value = '';
  quizTitle.value = '';
  quizQuestions.value = [];
  quizBackupQuestions.value = [];
  quizAnswers.value = {};
  quizRegenerating.value = {};

  const endpoint = `/api/${action}`;
  const body = { courseTopic: courseTopic.value };

  if (action === 'generate-exercise') {
    const requestedCount = Number(options.count);
    const isCoursewarePractice = options.courseware === true;
    quizDisplayCount.value = isCoursewarePractice && [3, 5, 10].includes(requestedCount) ? requestedCount : 10;
    body.count = isCoursewarePractice ? quizDisplayCount.value : 12;
    if (isCoursewarePractice) {
      body.topicId = options.topicId;
      body.reserve = quizDisplayCount.value < 10 ? 2 : 0;
    }
  }
  if (action === 'generate-script') {
    body.duration = 135;
  }

  let streamed = '';
  await streamPost(endpoint, body, (chunk) => {
    streamed += chunk;
    if (action !== 'generate-exercise') {
      result.value += chunk;
    }
  });
  if (action === 'generate-exercise') {
    result.value = streamed;
    parseQuizResult(quizDisplayCount.value);
  }
  loading.value = false;
}

async function startAlgorithmCoach() {
  if (!hintProblem.value || loading.value) return;
  teachingAction.value = 'algorithm-coach';
  hintInputsCollapsed.value = true;
  loading.value = true;
  result.value = '';
  coachError.value = '';
  coachMarkdown.value = '';
  let streamError = '';
  await streamPost('/api/coach/article', {
    problem: {
      title: hintProblemTitle.value || `${hintProblemId.value || '自定义'} 题`,
      text: hintProblem.value,
      samples: hintSamples.value,
    },
  }, (chunk) => {
    if (chunk.includes('⚠️')) {
      streamError = chunk.replace(/\n|⚠️|错误：|错误:|网络错误：|网络错误:/g, '').trim();
    } else {
      coachMarkdown.value += chunk;
    }
  });
  if (streamError) coachError.value = streamError;
  if (!coachMarkdown.value) {
    hintInputsCollapsed.value = false;
    if (!coachError.value) coachError.value = '算法教练没有返回内容，请重新生成。';
  }
  loading.value = false;
}

function resetAlgorithmCoach() {
  coachMarkdown.value = '';
  coachError.value = '';
  hintInputsCollapsed.value = false;
}

function parseQuizPayload(raw) {
  let cleaned = String(raw || '').trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
  }
  return JSON.parse(cleaned);
}

function parseQuizResult(displayCount = 10) {
  try {
    const data = parseQuizPayload(result.value);
    quizTitle.value = data.title || `${courseTopic.value} 选择题自测`;
    const questions = Array.isArray(data.questions) ? data.questions : [];
    const visibleCount = Number.isInteger(displayCount) && displayCount > 0 ? displayCount : 10;
    quizQuestions.value = questions.slice(0, visibleCount);
    quizBackupQuestions.value = questions.slice(visibleCount, visibleCount + 2);
    if (quizQuestions.value.length) result.value = '';
  } catch (e) {
    quizQuestions.value = [];
    quizBackupQuestions.value = [];
    result.value = '⚠️ 练习题格式解析失败，请重试。';
  }
}

async function regenerateQuizQuestion(question, index) {
  if (loading.value || quizRegenerating.value[index]) return;

  quizRegenerating.value = { ...quizRegenerating.value, [index]: true };
  const oldKey = question.id || index;
  let replacement = quizBackupQuestions.value.shift();

  try {
    if (!replacement) {
      let raw = '';
      const existingQuestions = [...quizQuestions.value, ...quizBackupQuestions.value]
        .map(item => item.question)
        .filter(Boolean)
        .slice(0, 12);
      await streamPost('/api/generate-exercise', {
        courseTopic: courseTopic.value,
        count: 1,
        excludeQuestions: existingQuestions,
      }, (chunk) => {
        raw += chunk;
      });
      const data = parseQuizPayload(raw);
      replacement = Array.isArray(data.questions) ? data.questions[0] : null;
    }

    if (!replacement) throw new Error('没有生成可用的新题目');
    replacement = { ...replacement, id: question.id || index + 1 };
    quizQuestions.value = quizQuestions.value.map((item, itemIndex) => (
      itemIndex === index ? replacement : item
    ));
    const nextAnswers = { ...quizAnswers.value };
    delete nextAnswers[oldKey];
    quizAnswers.value = nextAnswers;
  } catch (error) {
    if (replacement) quizBackupQuestions.value.unshift(replacement);
    result.value = `⚠️ 单题重新生成失败：${error.message || '请稍后重试。'}`;
  } finally {
    const nextRegenerating = { ...quizRegenerating.value };
    delete nextRegenerating[index];
    quizRegenerating.value = nextRegenerating;
  }
}

function selectQuizAnswer(question, index, optionId) {
  const key = question.id || index;
  if (quizAnswers.value[key]) return;
  quizAnswers.value = { ...quizAnswers.value, [key]: optionId };
}

function quizOptionClass(question, option) {
  const key = question.id || quizQuestions.value.indexOf(question);
  const selected = quizAnswers.value[key];
  if (!selected) return '';
  if (option.id === question.correctAnswer) return 'correct';
  if (option.id === selected) return 'wrong';
  return 'muted';
}

function quizCardClass(question, index) {
  const key = question.id || index;
  const selected = quizAnswers.value[key];
  if (!selected) return '';
  return selected === question.correctAnswer ? 'answered-correct' : 'answered-wrong';
}

function formatDebugVerification(verification) {
  const textFence = '```text';
  const fence = '```';
  if (verification?.mode === 'static' || verification?.status === 'runner_unavailable') {
    return `## 静态分析模式\n\n### 生产代码执行 runner 当前不可用\n\n本次未执行 C++ 编译和样例运行，下面的分析只依据题目描述与学生代码进行。修复 runner 后重新点击“分析代码”，才能获得真实的编译错误、运行结果和超时信息。`;
  }
  if (!verification?.compiled) {
    return `## 本地验证结果\n\n### 编译未通过\n\n${textFence}\n${verification?.compilerError || '未收到编译器报错。'}\n${fence}`;
  }
  const results = Array.isArray(verification.results) ? verification.results : [];
  if (!results.length) {
    return '## 本地验证结果\n\n### 编译通过，但没有可运行的样例输入。\n\n可以继续检查题目要求、边界条件和算法假设；如需 AI 协助，请点击下方按钮。';
  }
  const failed = results.find((item) => !item.passed);
  if (!failed) {
    const skipped = results.filter((item) => item.skipped).length;
    return `## 本地验证结果\n\n### 样例验证通过\n\n已通过 ${results.filter((item) => !item.skipped).length} 个可运行样例${skipped ? `，${skipped} 个样例被跳过` : ''}。\n\n样例通过不代表所有数据都正确，可以继续检查题目要求、边界条件和算法假设；如需 AI 协助，请点击下方按钮。`;
  }
  const reason = failed.timedOut
    ? '程序运行超时，可能存在死循环或复杂度过高。'
    : failed.outputLimitExceeded
      ? '程序输出超过限制，可能存在死循环输出。'
      : failed.runtimeError || '实际输出与预期输出不一致。';
  return `## 本地验证结果\n\n### 样例 ${failed.index} 未通过\n\n**样例输入**\n\n${textFence}\n${failed.input}\n${fence}\n\n**预期输出**\n\n${textFence}\n${failed.expectedOutput}\n${fence}\n\n**实际输出**\n\n${textFence}\n${failed.actualOutput || '（没有输出）'}\n${fence}\n\n${reason}\n\n可以先根据上面的差异定位问题；如需 AI 协助，请点击下方按钮。`;
}

function cancelDebugRequest() {
  debugRunId += 1;
  if (activeDebugController) activeDebugController.abort();
  activeDebugController = null;
  debugAnalysisLoading.value = false;
  if (loading.value) loading.value = false;
  debugPhase.value = 'idle';
}

async function debugCodeAction() {
  if (!debugCode.value || loading.value) return;
  cancelDebugRequest();
  const controller = new AbortController();
  activeDebugController = controller;
  const runId = ++debugRunId;
  debugInputsCollapsed.value = true;
  loading.value = true;
  result.value = '';
  debugCanAnalyze.value = false;
  debugVerification.value = null;
  debugPhase.value = 'verify';

  try {
    const response = await fetch('/api/debug-code/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ code: debugCode.value, samples: debugSamples.value }),
      signal: controller.signal,
    });
    const verification = await response.json().catch(() => ({}));
    const compilerUnavailable = response.ok
      && verification.runner === 'local'
      && verification.compiled === false
      && /(?:未找到.*(?:g\+\+|C\+\+|编译器)|(?:g\+\+|C\+\+|编译器).*(?:不存在|ENOENT|not found))/i.test(String(verification.compilerError || ''));
    if ((!response.ok && response.status === 503) || compilerUnavailable) {
      if (runId !== debugRunId) return;
      const staticVerification = {
        mode: 'static',
        runner: 'static',
        status: 'runner_unavailable',
        message: verification.error || '生产代码执行 runner 当前不可用。',
      };
      result.value = formatDebugVerification(staticVerification);
      debugVerification.value = staticVerification;
      debugCanAnalyze.value = true;
      loading.value = false;
      debugPhase.value = 'idle';
      await requestDebugAnalysis();
      return;
    }
    if (!response.ok) throw new Error(verification.error || `本地验证失败（${response.status}）。`);
    if (runId !== debugRunId) return;

    result.value = formatDebugVerification(verification);
    debugVerification.value = verification;
    debugCanAnalyze.value = Boolean(verification.compiled);
  } catch (error) {
    if (runId !== debugRunId) return;
    if (error.name === 'AbortError') {
      result.value += '\n\n⚠️ 本次调试已取消。';
    } else {
      result.value += `\n\n⚠️ ${error.message || '本地验证失败，请稍后重试。'}`;
    }
    debugCanAnalyze.value = false;
  } finally {
    if (runId === debugRunId) {
      activeDebugController = null;
      loading.value = false;
      debugPhase.value = 'idle';
    }
  }
}

async function requestDebugAnalysis() {
  if (!debugCode.value || debugAnalysisLoading.value || loading.value || !debugCanAnalyze.value) return;
  const controller = new AbortController();
  activeDebugController = controller;
  const runId = ++debugRunId;
  debugAnalysisLoading.value = true;
  loading.value = true;
  debugPhase.value = 'analyze';
  try {
    const response = await fetch('/api/debug-code/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({
        code: debugCode.value,
        problem: debugProblem.value,
        verification: debugVerification.value,
      }),
      signal: controller.signal,
    });
    const analysis = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(analysis.error || `AI 分析请求失败（${response.status}）。`);
    if (runId !== debugRunId) return;

    if (analysis.ok && analysis.content) {
      result.value += `\n\n---\n\n${analysis.content}`;
      debugCanAnalyze.value = false;
    } else {
      const preservedResult = debugVerification.value?.mode === 'static'
        ? '静态分析模式提示仍然保留'
        : '本地验证结果仍然有效';
      result.value += `\n\n### AI 分析暂不可用\n\n${analysis.message || 'AI 没有返回可展示的分析。'}\n\n${preservedResult}，可以稍后重试。`;
      debugCanAnalyze.value = Boolean(analysis.retryable);
    }
  } catch (error) {
    if (runId !== debugRunId) return;
    if (error.name === 'AbortError') {
      const preservedResult = debugVerification.value?.mode === 'static'
        ? '静态分析模式提示仍然保留'
        : '本地验证结果仍然保留';
      result.value += `\n\n⚠️ AI 分析已取消，${preservedResult}。`;
    } else {
      const preservedResult = debugVerification.value?.mode === 'static'
        ? '静态分析模式提示仍然保留'
        : '本地验证结果仍然保留';
      result.value += `\n\n### AI 分析暂时不可用\n\n${error.message || '请稍后重试。'}\n\n${preservedResult}。`;
    }
    debugCanAnalyze.value = true;
  } finally {
    if (runId === debugRunId) {
      activeDebugController = null;
      debugAnalysisLoading.value = false;
      loading.value = false;
      debugPhase.value = 'idle';
    }
  }
}
</script>

<style>
.feedback-portal-gate { min-height: 100vh; display: grid; place-content: center; text-align: center; gap: 12px; padding: 24px; color: #334155; background: #f7f9fc; }
.feedback-portal-gate h1 { margin: 0; color: #4338ca; }
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: #f8fafc;
  color: #1e293b;
}

html,
body,
#app {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.app-container {
  display: flex;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.main-content {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f8fafc;
}

.app-header {
  padding: 12px 24px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  gap: 16px;
}

.app-header h1 {
  font-size: 18px;
  color: #4f46e5;
}

.course-label {
  font-size: 13px;
  color: #64748b;
  background: #f1f5f9;
  padding: 4px 12px;
  border-radius: 12px;
}

.courseware-entry-error {
  flex: 1;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 12px;
  padding: 32px;
  color: #475569;
  text-align: center;
}

.courseware-entry-error h2 { color: #b91c1c; }
.courseware-entry-error button {
  padding: 9px 16px;
  border: 1px solid #c7d2fe;
  border-radius: 8px;
  background: #eef2ff;
  color: #4338ca;
  cursor: pointer;
}
.tool-panel {
  flex: 1;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
}

.tool-panel h2 {
  font-size: 16px;
  color: #4f46e5;
}

.tool-panel input,
.tool-panel textarea {
  width: 100%;
  padding: 10px 14px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  color: #1e293b;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
}

.tool-panel input:focus,
.tool-panel textarea:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.1);
}

.code-input {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace !important;
  font-size: 13px !important;
  line-height: 1.5;
}

.tool-panel button {
  padding: 10px 20px;
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.tool-panel button:hover:not(:disabled) {
  opacity: 0.85;
}

.tool-panel button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.result-area {
  flex: 1;
  padding: 16px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow-y: auto;
  line-height: 1.7;
  font-size: 14px;
}

.result-area h1, .result-area h2, .result-area h3 {
  color: #4f46e5;
  margin: 16px 0 8px;
}

.result-area pre {
  background: #f1f5f9;
  padding: 14px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 10px 0;
  border: 1px solid #e2e8f0;
}

.result-area code {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
}

.result-area p {
  margin: 6px 0;
}

.result-area strong {
  color: #d97706;
}

.input-row {
  display: flex;
  gap: 10px;
}

.input-row input {
  flex: 1;
}

.helper-text {
  color: #64748b;
  font-size: 13px;
}

.module-note {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  border-left: 4px solid #f97316;
  border-radius: 8px;
  color: #7c2d12;
}

.module-note strong {
  font-size: 15px;
}

.module-note span {
  color: #9a3412;
  font-size: 13px;
  line-height: 1.5;
}

.hint-tool-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.hint-tool-card textarea {
  min-height: 180px;
}

.coach-tool {
   width: 100%;
   margin: 0;
   display: flex;
   flex-direction: column;
   gap: 16px;
}

.coach-inputs {
  background: #fff;
  border: 1px solid #dbe4f0;
  border-radius: 8px;
  overflow: hidden;
}

.coach-inputs > summary {
  padding: 13px 16px;
  color: #334155;
  font-weight: 700;
  cursor: pointer;
  list-style-position: inside;
}

.coach-inputs[open] > summary {
  border-bottom: 1px solid #e2e8f0;
}

.coach-inputs .hint-tool-card {
  border: 0;
  border-radius: 0;
}

.coach-error {
  padding: 12px 14px;
  color: #b91c1c;
  background: #fff;
  border: 1px solid #fecaca;
  border-left: 4px solid #ef4444;
  border-radius: 8px;
}

.coach-article {
  width: 100%;
  margin-top: 18px;
  overflow: hidden;
  color: #1e293b;
  background: #fff;
  border: 1px solid #dbe2ea;
  border-radius: 8px;
}

.coach-article-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 15px 22px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.coach-article-toolbar > div {
  display: flex;
  align-items: center;
  gap: 12px;
}

.coach-article-toolbar span {
  color: #3730a3;
  font-size: 17px;
  font-weight: 800;
}

.coach-article-toolbar small {
  color: #64748b;
  font-size: 14px;
}

.tool-panel .coach-article-toolbar button {
  width: auto;
  flex: 0 0 auto;
  padding: 8px 14px;
  color: #334155;
  background: #fff;
  border: 1px solid #cbd5e1;
}

.coach-article-content {
  max-width: 1180px;
  margin: 0 auto;
  padding: 30px 42px 46px;
  font-size: 18px;
  line-height: 1.9;
}

.coach-article-content h1 {
  margin: 0 0 20px;
  color: #172033;
  font-size: 30px;
  line-height: 1.35;
}

.coach-article-content h2 {
  margin: 34px 0 14px;
  padding-top: 26px;
  color: #172033;
  font-size: 23px;
  line-height: 1.45;
  border-top: 1px solid #e2e8f0;
}

.coach-article-content p {
  margin: 10px 0;
}

.coach-article-content blockquote {
  margin: 18px 0 24px;
  padding: 15px 18px;
  color: #312e81;
  background: #eef2ff;
  border-left: 5px solid #4f46e5;
}

.coach-article-content blockquote p {
  margin: 0;
  font-weight: 700;
}

.coach-article-content ol,
.coach-article-content ul {
  margin: 12px 0;
  padding-left: 30px;
}

.coach-article-content li {
  margin: 8px 0;
}

.coach-article-content code {
  padding: 2px 6px;
  color: #312e81;
  background: #eef2ff;
  border-radius: 4px;
}

.coach-article-content pre {
  overflow: auto;
  padding: 18px;
  color: #e2e8f0;
  background: #111827;
  border-radius: 6px;
}

.coach-article-content pre code {
  padding: 0;
  color: inherit;
  background: transparent;
}

.coach-article-content details {
  margin-top: 14px;
  padding: 12px 15px;
  background: #f8fafc;
  border: 1px solid #dbe2ea;
  border-radius: 6px;
}

.coach-article-content summary {
  color: #3730a3;
  font-weight: 700;
  cursor: pointer;
}

.coach-streaming-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 13px 20px;
  color: #4f46e5;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

.coach-streaming-status i {
  width: 9px;
  height: 9px;
  background: #4f46e5;
  border-radius: 50%;
  animation: coach-pulse 1.2s ease-in-out infinite;
}

@keyframes coach-pulse {
  50% {
    opacity: 0.35;
    transform: scale(0.75);
  }
}

.coach-guide {
  display: flex;
  flex-direction: column;
  gap: 0;
  width: 100%;
  color: #172033;
}

.coach-guide-hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  padding: 26px 30px;
  color: #fff;
  background: #172033;
  border-radius: 8px 8px 0 0;
}

.coach-guide-hero span {
  color: #a5b4fc;
  font-size: 14px;
  font-weight: 700;
}

.coach-guide-hero h3 {
  margin: 7px 0 8px;
  color: #fff;
  font-size: 28px;
  letter-spacing: 0;
}

.coach-guide-hero p {
  max-width: 980px;
  color: #dbe4f0;
  font-size: 17px;
  line-height: 1.75;
}

.tool-panel .coach-guide-hero button {
  width: auto;
  flex: 0 0 auto;
  padding: 9px 14px;
  color: #172033;
  background: #fff;
}

.coach-guide-core {
  padding: 22px 30px;
  background: #eef2ff;
  border: 1px solid #c7d2fe;
  border-top: 0;
}

.coach-guide-core strong {
  display: block;
  margin-bottom: 6px;
  color: #4338ca;
  font-size: 15px;
}

.coach-guide-core p {
  color: #1e293b;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.7;
}

.coach-guide-sections {
  padding: 8px 30px 0;
  background: #fff;
  border-right: 1px solid #dbe4f0;
  border-left: 1px solid #dbe4f0;
}

.coach-guide-section {
  display: grid;
  grid-template-columns: 54px minmax(0, 1fr);
  gap: 16px;
  padding: 26px 0;
  border-bottom: 1px solid #e2e8f0;
}

.coach-section-index {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  border-right: 3px solid #c7d2fe;
}

.coach-section-index b {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  color: #fff;
  background: #4f46e5;
  border-radius: 50%;
}

.coach-section-index span {
  font-size: 20px;
}

.coach-section-body h3 {
  margin: 0 0 12px;
  color: #3730a3;
  font-size: 22px;
}

.coach-section-summary p,
.coach-step-list p,
.coach-example,
.coach-note {
  color: #26344a;
  font-size: 17px;
  line-height: 1.85;
}

.coach-section-summary p + p {
  margin-top: 10px;
}

.coach-step-list {
  display: grid;
  gap: 10px;
  margin: 18px 0 0;
  padding-left: 24px;
}

.coach-step-list b {
  color: #172033;
}

.coach-example {
  margin-top: 18px;
  padding: 18px 20px;
  background: #f8fafc;
  border: 1px solid #dbe4f0;
  border-radius: 8px;
}

.coach-example header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.coach-example code {
  padding: 5px 9px;
  color: #1e293b;
  background: #e2e8f0;
  border-radius: 4px;
}

.coach-example ol {
  display: grid;
  gap: 8px;
  margin: 0 0 12px;
  padding-left: 24px;
}

.coach-snippet {
  margin-top: 18px;
  padding: 18px 20px;
  overflow: auto;
  color: #dbeafe;
  background: #101827;
  border-radius: 8px;
  font-size: 16px;
  line-height: 1.7;
  white-space: pre-wrap;
}

.coach-note {
  margin-top: 16px;
  padding: 12px 14px;
  background: #fffbeb;
  border-left: 4px solid #f59e0b;
}

.coach-checkpoint {
  padding: 26px 30px 30px;
  background: #fff;
  border: 1px solid #dbe4f0;
  border-top: 0;
  border-radius: 0 0 8px 8px;
}

.coach-checkpoint header span {
  color: #4f46e5;
  font-weight: 700;
}

.coach-checkpoint h3 {
  margin: 6px 0 14px;
  font-size: 20px;
}

.coach-check-choices {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.tool-panel .coach-check-choices button {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 62px;
  padding: 12px 14px;
  color: #26344a;
  background: #fff;
  border: 1px solid #cbd5e1;
  text-align: left;
}

.coach-check-choices button b {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  flex: 0 0 auto;
  color: #4338ca;
  background: #eef2ff;
  border-radius: 50%;
}

.tool-panel .coach-check-choices button.selected {
  border-color: #818cf8;
  box-shadow: inset 0 0 0 1px #818cf8;
}

.tool-panel .coach-check-choices button.correct {
  color: #14532d;
  background: #dcfce7;
  border-color: #22c55e;
}

.tool-panel .coach-check-choices button.wrong {
  color: #7f1d1d;
  background: #fee2e2;
  border-color: #ef4444;
}

.coach-check-result {
  margin-top: 14px;
  padding: 14px 16px;
  color: #7f1d1d;
  background: #fff;
  border-left: 4px solid #ef4444;
}

.coach-check-result.success {
  color: #14532d;
  border-left-color: #22c55e;
}

.coach-check-result p {
  margin-top: 5px;
  color: #334155;
  line-height: 1.7;
}

@media (max-width: 760px) {
  .coach-article-toolbar {
    align-items: flex-start;
    padding: 13px 16px;
  }

  .coach-article-toolbar > div {
    align-items: flex-start;
    flex-direction: column;
    gap: 2px;
  }

  .coach-article-content {
    padding: 22px 18px 34px;
    font-size: 16px;
  }

  .coach-article-content h1 {
    font-size: 25px;
  }

  .coach-article-content h2 {
    font-size: 20px;
  }

  .coach-guide-hero {
    padding: 22px 18px;
  }

  .coach-guide-hero h3 {
    font-size: 23px;
  }

  .coach-guide-sections,
  .coach-checkpoint {
    padding-right: 18px;
    padding-left: 18px;
  }

  .coach-guide-section {
    grid-template-columns: 40px minmax(0, 1fr);
    gap: 10px;
  }

  .coach-check-choices {
    grid-template-columns: 1fr;
  }
}

.edge-case-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.debug-hint-action {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
}

.debug-hint-action button {
  width: auto;
  padding: 10px 18px;
  background: #0f766e;
}

.debug-hint-action span {
  color: #64748b;
  font-size: 14px;
}

.debug-cancel {
  width: auto;
  min-width: 72px;
  padding: 9px 14px;
  background: #64748b;
}

.edge-case-card {
  min-width: 0;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #f59e0b;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.06);
}

.edge-case-card h4 {
  color: #4f46e5;
  font-size: 16px;
  margin-bottom: 8px;
}

.edge-tag {
  display: inline-block;
  color: #92400e;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 12px;
  margin-bottom: 12px;
}

.io-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.io-grid strong {
  display: block;
  margin-bottom: 6px;
  color: #1e293b;
  font-size: 13px;
}

.io-grid pre {
  min-height: 74px;
  margin: 0;
  padding: 10px;
  background: #0f172a;
  color: #e2e8f0;
  border-radius: 8px;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.5;
}

.edge-reason {
  margin-top: 12px;
  color: #475569;
  font-size: 14px;
  line-height: 1.6;
}

.quiz-shell {
  display: flex;
  flex-direction: column;
  gap: 28px;
  max-width: 980px;
  width: 100%;
  align-self: center;
}

.quiz-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-top: 4px solid #3b82f6;
  border-radius: 8px;
  padding: 16px;
}

.quiz-header h3 {
  color: #1e293b;
  font-size: 18px;
  margin-bottom: 4px;
}

.quiz-header p {
  color: #64748b;
  font-size: 13px;
}

.quiz-score {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-shrink: 0;
}

.quiz-score span,
.quiz-score strong {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 13px;
}

.quiz-score span {
  background: #eff6ff;
  color: #1d4ed8;
}

.quiz-score strong {
  background: #ecfdf5;
  color: #047857;
}

.quiz-card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 24px;
  box-shadow: none;
}

.quiz-card.answered-correct {
  background: #f2fbf5;
  border-color: #38c976;
}

.quiz-card.answered-wrong {
  background: #fff7f7;
  border-color: #ff4d4f;
}

.quiz-question {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: #1e293b;
  font-size: 20px;
  font-weight: 800;
  line-height: 1.6;
  margin-bottom: 20px;
}

.quiz-question > span {
  flex: 0 0 auto;
  color: #1e293b;
  font-size: 20px;
}

.quiz-question-content {
  min-width: 0;
  flex: 1;
}

.quiz-regenerate {
  flex: 0 0 auto;
  margin-left: 12px;
  padding: 7px 11px;
  color: #4f46e5;
  background: #fff;
  border: 1px solid #c7d2fe;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.quiz-regenerate:hover:not(:disabled) {
  background: #eef2ff;
}

.quiz-regenerate:disabled {
  color: #94a3b8;
  border-color: #cbd5e1;
  cursor: wait;
}

.quiz-question-content::after {
  content: '';
  display: block;
  clear: both;
}

.quiz-question-content p {
  margin: 0 0 14px;
}

.quiz-question-content pre {
  clear: both;
  margin: 14px 0 0;
  padding: 16px 20px;
  background: #1e293b;
  color: #d1d5db;
  border-radius: 6px;
  overflow-x: auto;
  font-size: 15px;
  line-height: 1.7;
  font-weight: 400;
}

.quiz-question-content pre code.hljs {
  padding: 0;
  background: transparent;
}

.quiz-options {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.tool-panel .quiz-option {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-height: 58px;
  padding: 14px 18px;
  background: #fff;
  border: 1.5px solid #cbd5e1;
  border-radius: 6px;
  color: #525252;
  text-align: left;
  cursor: pointer;
  font-size: 18px;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}

.tool-panel .quiz-option:hover:not(:disabled) {
  border-color: #3b82f6;
  background: #eff6ff;
}

.quiz-option b {
  width: auto;
  height: auto;
  display: inline;
  background: transparent;
  border: none;
  border-radius: 0;
  flex-shrink: 0;
}

.quiz-option-content {
  flex: 1;
  min-width: 0;
}

.quiz-option-content p {
  margin: 0;
}

.quiz-option-content pre {
  margin: 0;
  padding: 12px 14px;
  background: #1e293b;
  color: #d1d5db;
  border-radius: 5px;
  overflow-x: auto;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.7;
}

.quiz-option-content pre code.hljs {
  padding: 0;
  background: transparent;
}

.quiz-option.correct {
  border-color: #55cf89;
  background: #55cf89;
  color: #fff;
  font-weight: 700;
}

.quiz-option.wrong {
  border-color: #ef6a60;
  background: #ef6a60;
  color: #fff;
  font-weight: 700;
}

.tool-panel .quiz-option.muted {
  opacity: 1;
  background: #fff;
}

.tool-panel .quiz-option:disabled {
  opacity: 1;
}

.quiz-explain {
  margin-top: 28px;
  padding: 0;
  background: transparent;
  border-left: none;
  border-radius: 0;
  color: #22c55e;
  font-size: 18px;
}

.quiz-explain.wrong {
  background: transparent;
  border-left-color: transparent;
  color: #ef4444;
}

.quiz-explain p {
  margin-top: 12px;
  padding: 14px 18px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  color: #475569;
  line-height: 1.8;
  font-size: 17px;
}

.quiz-explain p b {
  color: #334155;
  margin-right: 6px;
}

.loading-card {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px 20px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #06b6d4;
  border-radius: 8px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.08);
}

.loading-card.compact {
  flex: 0 0 auto;
}

.loading-orbit {
  width: 54px;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-shrink: 0;
}

.loading-orbit span {
  width: 10px;
  height: 10px;
  background: #4f46e5;
  border-radius: 999px;
  animation: loading-bounce 0.9s ease-in-out infinite;
}

.loading-orbit span:nth-child(2) {
  animation-delay: 0.15s;
  background: #06b6d4;
}

.loading-orbit span:nth-child(3) {
  animation-delay: 0.3s;
  background: #f59e0b;
}

.loading-copy {
  min-width: 0;
  color: #1e293b;
}

.loading-copy strong {
  display: block;
  font-size: 15px;
  margin-bottom: 4px;
}

.tip-window {
  height: 24px;
  overflow: hidden;
  color: #64748b;
  font-size: 13px;
}

.tip-track {
  animation: tip-scroll 28s steps(8) infinite;
}

.tip-track p {
  height: 24px;
  line-height: 24px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@keyframes loading-bounce {
  0%, 80%, 100% {
    transform: translateY(0);
    opacity: 0.45;
  }
  40% {
    transform: translateY(-12px);
    opacity: 1;
  }
}

@keyframes tip-scroll {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-192px);
  }
}

/* 算法速懂卡 */
.quick-card-empty {
  display: flex;
  flex: 1;
  min-height: 320px;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  padding: 48px 20px;
  color: #475569;
  text-align: center;
}

.quick-card-empty-mark {
  display: grid;
  width: 58px;
  height: 58px;
  place-items: center;
  margin-bottom: 16px;
  border: 2px solid #a5b4fc;
  border-radius: 18px;
  background: #eef2ff;
  color: #4f46e5;
  font-size: 28px;
}

.quick-card-empty h3 {
  margin: 0 0 8px;
  color: #1e293b;
  font-size: 24px;
}

.quick-card-empty p {
  max-width: 440px;
  margin: 0;
  font-size: 15px;
  line-height: 1.7;
  white-space: nowrap;
}

.quick-card-empty-suggestions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
}

.quick-card-empty-suggestions button {
  padding: 8px 12px;
  border: 1px solid #c7d2fe;
  border-radius: 8px;
  background: #fff;
  color: #4338ca;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.quick-card-empty-suggestions button:hover {
  background: #fff;
  border-color: #818cf8;
}

.brainstorm-result {
  flex: 1;
  min-height: 0;
  width: 100%;
  overflow-y: auto;
  display: block;
  padding: 20px 24px 0;
}

.quick-card-actions {
  width: min(1080px, 100%);
  display: flex;
  justify-content: flex-end;
  margin: 0 auto 12px;
}

.tool-panel .export-card-button {
  padding: 9px 16px;
  background: #0f766e;
  box-shadow: 0 4px 12px rgba(15, 118, 110, 0.2);
}

.brainstorm-card {
  max-width: 1080px;
  width: 100%;
  margin: 0 auto 24px;
}

.quick-card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.quick-card-section {
  min-width: 0;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.06);
}

.quick-card-section.wide {
  grid-column: 1 / -1;
}

.quick-card-section h4 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  color: #4f46e5;
  font-size: 16px;
}

.brainstorm-content :deep(strong) {
  color: #d97706;
  font-weight: 800;
}

.brainstorm-content :deep(h3) {
  margin: 18px 0 10px;
  color: #4f46e5;
  font-size: 20px;
}

.brainstorm-content :deep(ul) {
  list-style: none;
  padding-left: 0;
}

.brainstorm-content :deep(li) {
  position: relative;
  padding: 10px 14px 10px 36px;
  margin: 8px 0;
  background: #f0f5ff;
  border-radius: 8px;
  border-left: 4px solid #6366f1;
  font-size: 15px;
  line-height: 1.7;
  color: #1e293b;
}

.brainstorm-content :deep(li)::before {
  content: '⚡';
  position: absolute;
  left: 12px;
  top: 10px;
  font-size: 16px;
}

.brainstorm-content :deep(p) {
  font-size: 15px;
  line-height: 1.7;
  color: #1e293b;
}

.brainstorm-content :deep(pre) {
  background: #0f172a;
  color: #e2e8f0;
  padding: 14px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 10px 0 16px;
}

.brainstorm-content :deep(code) {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
}

.brainstorm-content :deep(em) {
  color: #ea580c;
  font-style: normal;
}

@media (max-width: 900px) {
  .quick-card-grid,
  .edge-case-grid,
  .io-grid,
  .quiz-options {
    align-items: flex-start;
    flex-direction: column;
  }

  .quiz-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .quick-card-empty h3 {
    font-size: 20px;
  }

  .quick-card-empty p {
    white-space: normal;
  }

  .quiz-question {
    flex-wrap: wrap;
  }

  .quiz-regenerate {
    margin-left: auto;
  }
}
</style>
