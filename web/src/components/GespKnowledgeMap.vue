<template>
  <div ref="handbook" class="gesp-handbook light-code-blocks">
    <header class="top">
      <div class="wrap top-inner">
        <button type="button" class="brand" aria-label="GESP 学习手册首页" @click="openHome">
          <span class="logo" aria-hidden="true">&lt;/&gt;</span>
          <b>GESP</b><span class="brand-cn">学习手册</span>
        </button>
        <nav class="main-nav" aria-label="手册导航">
          <button type="button" :aria-current="view !== 'quiz' ? 'page' : undefined" @click="openHome">知识总览</button>
          <button type="button" aria-haspopup="dialog" @click="reviewOpen = true">思维导图</button>
          <button type="button" :aria-current="view === 'quiz' ? 'page' : undefined" @click="openQuiz">随堂自测</button>
        </nav>
        <div class="top-tools">
          <select class="level-select" aria-label="切换图谱级别" :value="level" @change="selectLevel">
            <option :value="2">二级</option>
            <option :value="4">四级</option>
          </select>
          <button type="button" class="search-btn" aria-label="搜索知识点" @click="openSearch">
            <span class="lens" aria-hidden="true"></span><span class="search-label">搜索知识点</span><kbd>Ctrl K</kbd>
          </button>
        </div>
      </div>
    </header>

    <main ref="content" class="wrap handbook-content" tabindex="-1">
      <template v-if="view === 'home'">
        <section class="hero" aria-labelledby="gesp-hero-title">
          <div class="hero-copy">
            <div class="hero-meta">编程等级考试复习手册</div>
            <h1 id="gesp-hero-title">GESP C++ {{ course.name }}<span>知识图谱</span></h1>
            <p>{{ course.intro }}</p>
            <div class="hero-actions">
              <button type="button" class="btn primary" @click="openTopic(topics[0].id)"><i class="book" aria-hidden="true"></i>开始学习</button>
              <button type="button" class="btn secondary" @click="openQuiz">随堂自测</button>
            </div>
          </div>
          <figure class="hero-figure">
            <GespHandbookArt class="hero-art" :level="level" :selection="demoSelection" :label="demoResult" />
            <figcaption class="hero-controls">
              <span>{{ course.demoLabel }}</span>
              <button
                v-for="(label, index) in course.demoOptions"
                :key="label"
                type="button"
                :aria-pressed="index === demoSelection"
                @click="demoSelection = index"
              >{{ label }}</button>
              <span class="sr-only" aria-live="polite">{{ demoResult }}</span>
            </figcaption>
          </figure>
        </section>

        <section class="catalog" aria-labelledby="gesp-catalog-title">
          <div class="catalog-head">
            <div class="catalog-title">
              <h2 id="gesp-catalog-title">专题目录</h2>
              <span class="catalog-count" aria-live="polite">{{ visibleTopics.length }} 个专题</span>
            </div>
            <div class="filters" role="group" aria-label="按专题分类">
              <button
                v-for="group in groups"
                :key="group"
                type="button"
                :aria-pressed="group === selectedGroup"
                @click="selectedGroup = group"
              >{{ group }}</button>
            </div>
          </div>
          <div class="cards">
            <button
              v-for="item in visibleTopics"
              :key="item.id"
              type="button"
              class="card"
              :style="categoryStyles[item.group]"
              :aria-label="item.title"
              @click="openTopic(item.id)"
            >
              <span class="card-visual" aria-hidden="true">
                <GespHandbookArt class="card-art" :topic="item.id" />
                <span class="chapter-code">{{ chapterNumber(topics.indexOf(item) + 1) }} / {{ topics.length }}</span>
              </span>
              <span class="card-body">
                <span class="card-title">{{ item.title }}</span>
                <span class="card-description">{{ item.description }}</span>
                <span class="card-foot">
                  <span class="category">{{ item.group }}</span><i class="sep" aria-hidden="true"></i>
                  <span>{{ item.pointCount ?? item.sections.length }} 个知识点</span>
                </span>
              </span>
            </button>
          </div>
        </section>
      </template>

      <template v-else-if="view === 'topic' && topic">
        <div class="crumb">
          <button type="button" @click="openHome">知识总览</button><i>/</i><span>{{ topic.group }}</span><i>/</i><span>{{ topic.title }}</span>
        </div>
        <div class="reader">
          <aside class="side">
            <div class="side-title">专题目录</div>
            <nav aria-label="专题目录">
              <button
                v-for="(item, index) in topics"
                :key="item.id"
                type="button"
                :aria-current="item.id === topic.id ? 'page' : undefined"
                @click="openTopic(item.id)"
              ><small>{{ chapterNumber(index + 1) }}</small>{{ item.title }}</button>
            </nav>
          </aside>
          <article :key="topic.id" class="article">
            <details class="mobile-list">
              <summary>切换专题</summary>
              <div>
                <button v-for="item in topics" :key="item.id" type="button" @click="openTopic(item.id)">{{ item.title }}</button>
              </div>
            </details>
            <header class="article-head">
              <div class="meta">专题 {{ chapterNumber(topicIndex + 1) }} / {{ chapterNumber(topics.length) }} · {{ topic.group }}</div>
              <h1 class="article-title">{{ topic.title }}</h1>
              <p v-html="handbookInline(topic.intro)"></p>
            </header>

            <nav v-if="topic.sections.length > 4 || topic.practice?.length" class="lesson-nav" aria-label="本页目录">
              <b>本页目录</b>
              <div>
                <button v-for="(part, index) in topic.sections" :key="part.title" type="button" @click="jumpToSection(index)">{{ part.title }}</button>
                <button v-if="topic.practice?.length" type="button" class="practice-jump" @click="jumpToPractice">专项自测</button>
              </div>
            </nav>

            <section v-for="(part, index) in topic.sections" :id="'gesp-handbook-part-' + index" :key="part.title" class="lesson" tabindex="-1">
              <h2>{{ part.title }}<small v-if="part.extra">导图拓展</small></h2>
              <p v-if="part.text" v-html="handbookInline(part.text)"></p>
              <div v-if="part.code" class="codebox">
                <div class="code-head">
                  <span>C++</span>
                  <button type="button" class="copy" aria-live="polite" @click="copyCode(part.code, index)">{{ copyFeedback?.index === index ? copyFeedback.text : '复制代码' }}</button>
                </div>
                <div v-html="handbookCode(part.code)"></div>
              </div>
              <div v-if="part.matrix" class="row-demo">
                <h3>点选一个格子，追踪行指针</h3>
                <div class="row-demo-layout">
                  <table :aria-label="'二维数组 goods'">
                    <thead><tr><th scope="col">行 / 列</th><th v-for="(_, col) in part.matrix[0]" :key="col" scope="col" :data-axis="selectedCell.col === col || undefined">{{ col }}</th></tr></thead>
                    <tbody>
                      <tr v-for="(row, rowIndex) in part.matrix" :key="rowIndex">
                        <th scope="row" :data-axis="selectedCell.row === rowIndex || undefined">{{ rowIndex }}</th>
                        <td v-for="(value, colIndex) in row" :key="colIndex">
                          <button
                            type="button"
                            :aria-label="'第 ' + rowIndex + ' 行第 ' + colIndex + ' 列，值为 ' + value"
                            :data-axis="selectedCell.row === rowIndex || selectedCell.col === colIndex || undefined"
                            :aria-pressed="selectedCell.row === rowIndex && selectedCell.col === colIndex"
                            @click="selectedCell = { row: rowIndex, col: colIndex }"
                          >{{ value }}</button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <ol>
                    <li v-for="step in matrixSteps(part.matrix)" :key="step.label"><span>{{ step.label }}</span><code>{{ step.value }}</code></li>
                  </ol>
                </div>
                <output aria-live="polite"><span>等价下标式</span><code>{{ matrixResult(part.matrix) }}</code></output>
              </div>
              <div v-if="part.table" class="table-wrap" :class="{ 'table-wrap-text': part.table.wrap }">
                <table :aria-label="part.title">
                  <thead><tr><th v-for="(heading, cell) in part.table.headers" :key="cell" scope="col" v-html="handbookInline(heading)"></th></tr></thead>
                  <tbody><tr v-for="(row, rowIndex) in part.table.rows" :key="rowIndex"><td v-for="(cell, col) in row" :key="col" v-html="handbookInline(cell)"></td></tr></tbody>
                </table>
              </div>
              <p v-if="part.note" class="tip"><b>提示</b><span v-html="handbookInline(part.note)"></span></p>
              <button v-if="part.link" type="button" class="lesson-link" @click="followSectionLink(part.link.href)">{{ part.link.label }}</button>
              <div v-if="part.drill" class="drill">
                <b>补全代码</b><p v-html="handbookInline(part.drill.question)"></p>
                <details><summary>查看答案</summary><p v-html="handbookInline(part.drill.answer)"></p></details>
              </div>
            </section>

            <section v-if="topic.pitfall" class="lesson"><h2>易错点</h2><p class="tip">{{ topic.pitfall }}</p></section>
            <section v-if="topicQuestions.length" class="evidence" aria-label="历年真题">
              <h2>典型真题</h2>
              <ul class="example-links">
                <li v-for="{ question, label } in examples" :key="question.id">
                  <button type="button" aria-haspopup="dialog" @click="openRelatedQuestion(question)">
                    <small>{{ sessionLabel(question.source.session) }} · {{ question.source.typeLabel }} {{ question.number }}</small>
                    <strong>{{ label }}</strong>
                  </button>
                </li>
              </ul>
              <details class="question-archive">
                <summary>查看全部 {{ topicQuestions.length }} 道关联题</summary>
                <p class="archive-caption">每道题按主要考点归入一个专题。</p>
                <section v-for="[session, questions] in questionsBySession" :key="session" class="archive-session">
                  <h4>{{ sessionLabel(session) }}</h4>
                  <div>
                    <button v-for="question in questions" :key="question.id" type="button" aria-haspopup="dialog" @click="openRelatedQuestion(question)">{{ question.source.typeLabel }} {{ question.number }}</button>
                  </div>
                </section>
              </details>
              <div v-if="prerequisites.length || followUps.length" class="connections">
                <div v-if="prerequisites.length">
                  <h4>先学</h4>
                  <button v-for="item in prerequisites" :key="item.id" type="button" @click="openTopic(item.id)">{{ item.title }}</button>
                </div>
                <div v-if="followUps.length">
                  <h4>可接着学</h4>
                  <button v-for="item in followUps" :key="item.id" type="button" @click="openTopic(item.id)">{{ item.title }}</button>
                </div>
              </div>
            </section>

            <div class="qa-topic">
              <GespQuizCard :quiz="topic.quiz" label="随堂自测" :choice="choiceFor(topic)" @answer="answer(topic, $event)" />
            </div>
            <section v-if="topic.practice?.length" ref="specialPractice" class="topic-practice" tabindex="-1">
              <header>
                <h2>专项自测</h2>
                <button type="button" class="btn secondary" :disabled="!topic.practice.some(hasAnswer)" @click="resetAnswers(topic.practice)">重做专项题</button>
              </header>
              <div v-for="item in topic.practice" :key="item.id" class="qa-topic">
                <GespQuizCard :quiz="item.quiz" :label="item.label" :choice="choiceFor(item)" @answer="answer(item, $event)" />
              </div>
            </section>
            <nav class="next-topic" aria-label="相邻专题">
              <button v-if="topicIndex > 0" type="button" @click="openTopic(topics[topicIndex - 1].id)">上一专题 · {{ topics[topicIndex - 1].title }}</button>
              <button v-else type="button" @click="openHome">返回知识总览</button>
              <button v-if="topicIndex + 1 < topics.length" type="button" @click="openTopic(topics[topicIndex + 1].id)">下一专题 · {{ topics[topicIndex + 1].title }}</button>
              <button v-else type="button" @click="openQuiz">进入随堂自测</button>
            </nav>
          </article>
        </div>
      </template>

      <section v-else-if="view === 'quiz'" class="qa-page" aria-labelledby="gesp-quiz-title">
        <header class="qa-heading">
          <h1 id="gesp-quiz-title">{{ quizFinished ? '自测结果' : '随堂自测' }}</h1>
          <p v-if="quizFinished">共完成 {{ topics.length }} 道题，答对 <b>{{ correctCount }}</b> 道。</p>
          <p v-else>{{ course.name }}共 {{ topics.length }} 道题，每个专题一题。选择答案后可以查看解析。</p>
        </header>
        <div v-if="quizFinished">
          <section class="qa-results">
            <h2>逐题回顾</h2>
            <ul>
              <li v-for="(item, index) in topics" :key="item.id">
                <span class="qa-row-result" :class="isCorrect(item) ? 'is-correct' : 'is-wrong'">{{ isCorrect(item) ? '答对' : '答错' }}</span>
                <button class="qa-review" type="button" @click="showQuizQuestion(index)">{{ index + 1 }}. {{ item.title }}</button>
                <button type="button" @click="openTopic(item.id)">复习知识点</button>
              </li>
            </ul>
          </section>
          <button type="button" class="qa-btn qa-primary" @click="restartQuiz">重做自测</button>
        </div>
        <div v-else class="qa-layout">
          <section class="qa-paper">
            <GespQuizCard
              :key="quizTopic.id"
              :quiz="quizTopic.quiz"
              :label="'第 ' + (quizIndex + 1) + ' 题 · ' + quizTopic.title"
              :choice="choiceFor(quizTopic)"
              @answer="answer(quizTopic, $event)"
            />
            <div class="qa-actions">
              <button type="button" class="qa-btn" :disabled="quizIndex === 0" @click="showQuizQuestion(quizIndex - 1)">上一题</button>
              <button v-if="quizIndex < topics.length - 1" type="button" class="qa-btn qa-primary" @click="showQuizQuestion(quizIndex + 1)">下一题</button>
              <button v-else type="button" class="qa-btn qa-primary" :disabled="answeredCount !== topics.length" @click="finishQuiz">查看自测结果</button>
              <button type="button" class="qa-return" @click="openHome">返回知识总览</button>
            </div>
          </section>
          <aside class="qa-index-card" aria-label="答题卡">
            <div class="qa-index-head"><h3>答题卡</h3><span>已答 {{ answeredCount }} / {{ topics.length }}</span></div>
            <progress class="qa-progress" :value="answeredCount" :max="topics.length" aria-label="自测进度"></progress>
            <div class="qa-indices">
              <button
                v-for="(item, index) in topics"
                :key="item.id"
                type="button"
                class="qa-index"
                :class="{ 'qa-correct': hasAnswer(item) && isCorrect(item), 'qa-incorrect': hasAnswer(item) && !isCorrect(item) }"
                :aria-current="index === quizIndex ? 'step' : undefined"
                :aria-label="'第 ' + (index + 1) + ' 题 · ' + item.title + ' · ' + (hasAnswer(item) ? (isCorrect(item) ? '答对' : '答错') : '未答')"
                @click="showQuizQuestion(index)"
              >{{ index + 1 }}<small v-if="hasAnswer(item)" aria-hidden="true">{{ isCorrect(item) ? '✓' : '×' }}</small></button>
            </div>
            <button v-if="answeredCount === topics.length && quizIndex < topics.length - 1" type="button" class="qa-btn qa-finish" @click="finishQuiz">查看自测结果</button>
          </aside>
        </div>
      </section>
    </main>

    <footer class="wrap footer">
      <span><b>GESP</b> C++ {{ course.name }}学习手册</span>
      <span v-if="level === 4">依据所附四级知识点表与思维导图整理</span>
      <span v-else>
        <a class="coverage" href="https://gesp.ccf.org.cn/101/1008/10012.html" target="_blank" rel="noopener noreferrer">CCF 二级大纲</a>
        · {{ sessions.length }} 套历年试卷 · {{ questionsById.size }} 道客观题
      </span>
    </footer>

    <GespReviewMap
      v-if="reviewOpen"
      :key="level"
      :level-name="course.name"
      :mind-map="course.reviewMap"
      :syllabus-page="course.syllabusPage"
      @close="reviewOpen = false"
      @open-topic="openTopic"
    />

    <dialog ref="questionDialog" class="related-question-dialog" aria-labelledby="gesp-related-question-title" @cancel.prevent="closeRelatedQuestion">
      <div class="dialog-head">
        <h2 id="gesp-related-question-title">
          <template v-if="relatedQuestion">{{ sessionLabel(relatedQuestion.source.session) }} · {{ relatedQuestion.source.typeLabel }} {{ relatedQuestion.number }}</template>
        </h2>
        <button type="button" class="close" aria-label="关闭真题" @click="closeRelatedQuestion">×</button>
      </div>
      <GespPractice v-if="relatedQuestion" :key="relatedQuestion.id" :single-question="relatedQuestion" />
    </dialog>

    <dialog ref="searchDialog" aria-labelledby="gesp-search-title" @click.self="closeSearch" @keydown.esc.stop.prevent="closeSearch">
      <div class="dialog-head">
        <h2 id="gesp-search-title">搜索知识点</h2>
        <button type="button" class="close" aria-label="关闭搜索" @click="closeSearch">×</button>
      </div>
      <label class="search-field">
        <span class="lens" aria-hidden="true"></span>
        <input ref="searchInput" v-model="query" type="search" aria-label="考点或代码" autocomplete="off" placeholder="输入考点或代码" @keydown.enter.prevent="openFirstResult">
      </label>
      <div class="search-results">
        <button
          v-for="result in searchResults"
          :key="result.id + ':' + result.part"
          type="button"
          class="search-result"
          @click="openSearchResult(result)"
        ><b>{{ result.title }}</b><small>{{ result.subtitle }}</small></button>
        <p v-if="!searchResults.length" class="search-empty">没有找到相关考点。</p>
      </div>
    </dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import GespHandbookArt from './GespHandbookArt.vue';
import GespPractice from './GespPractice.vue';
import GespQuizCard from './GespQuizCard.vue';
import GespReviewMap from './GespReviewMap.vue';
import { listGespQuestions } from '../data/gespPapers';
import { knowledgeGroups, knowledgeTopics, questionTopics, level2SelfChecks } from '../data/gespLevel2Knowledge';
import { level4Topics } from '../data/gespLevel4Knowledge';
import level2ReviewMap from '../data/二级考点思维导图-速览版.mm?raw';
import level4ReviewMap from '../data/四级考点思维导图-速览版.mm?raw';
import { currentUser } from '../utils/auth';
import { handbookCode, handbookInline } from '../utils/gespHandbookText';
import '../styles/gesp-handbook.css';

const level = defineModel('level', { type: Number, default: 2 });
const topicId = defineModel('topic', { type: String });

const level2Topics = knowledgeTopics.map(item => ({
  ...item,
  group: knowledgeGroups.find(group => group.id === item.group).title,
  intro: item.description,
  pointCount: item.points.length,
  sections: [
    ...item.points.map(([title, text]) => ({ title, text })),
    ...(item.code ? [{ title: '代码示例', code: item.code }] : []),
    ...(item.application ? [{ title: '历年应用', text: item.application }] : []),
  ],
  quiz: level2SelfChecks[item.id],
}));
const courses = {
  2: {
    name: '二级',
    reviewMap: level2ReviewMap,
    syllabusPage: 12,
    intro: '从存储与 ASCII 到分支和循环，用代码示例串起二级考点。',
    groups: knowledgeGroups.map(group => group.title),
    topics: level2Topics,
    demoLabel: '查看字符编码',
    demoOptions: ["'0'", "'A'", "'a'"],
    demoValues: [48, 65, 97],
  },
  4: {
    name: '四级',
    reviewMap: level4ReviewMap,
    syllabusPage: 20,
    intro: '从指针与函数到递推与排序，用代码示例串起四级考点。',
    groups: ['语言基础', '算法思维', '程序实践'],
    topics: level4Topics,
    demoLabel: '让指针指向',
    demoOptions: ['a[0]', 'a[1]', 'a[2]'],
    demoValues: [10, 20, 30],
  },
};
const categoryStyles = {
  计算机基础: { '--c': '#5945a1', '--tag': '#f0ebfa' },
  编码与表达: { '--c': '#28528a', '--tag': '#e8f0fa' },
  流程与控制: { '--c': '#28684f', '--tag': '#e3f2e9' },
  数学与应用: { '--c': '#82521f', '--tag': '#f8edda' },
  语言基础: { '--c': '#5945a1', '--tag': '#f0ebfa' },
  算法思维: { '--c': '#28684f', '--tag': '#e3f2e9' },
  程序实践: { '--c': '#82521f', '--tag': '#f8edda' },
};
const course = computed(() => courses[level.value] || courses[2]);
const topics = computed(() => course.value.topics);
const groups = computed(() => ['全部', ...course.value.groups]);
const selectedGroup = ref('全部');
const visibleTopics = computed(() => topics.value.filter(item => selectedGroup.value === '全部' || item.group === selectedGroup.value));
const topicIndex = computed(() => topics.value.findIndex(item => item.id === topicId.value));
const topic = computed(() => topics.value[topicIndex.value]);
const view = ref(topic.value ? 'topic' : 'home');
const reviewOpen = ref(false);

const demoSelection = ref(1);
const demoResult = computed(() => {
  const label = course.value.demoOptions[demoSelection.value];
  const value = course.value.demoValues[demoSelection.value];
  return level.value === 4 ? 'p 指向 ' + label + '，解引用 *p 得到 ' + value : '字符 ' + label + ' 的 ASCII 编码是 ' + value;
});

const questionsByTopic = new Map(level2Topics.map(item => [item.id, []]));
for (const question of listGespQuestions()) {
  const { level: questionLevel, session, questionType } = question.source;
  if (questionLevel !== 'GESP-2') continue;
  questionsByTopic.get(questionTopics[session]?.[questionType]?.[question.number - 1])?.push(question);
}
const questionsById = new Map([...questionsByTopic.values()].flat().map(question => [question.id, question]));
const sessions = [...new Set([...questionsById.values()].map(question => question.source.session))].sort();
const topicQuestions = computed(() => level.value === 2 ? questionsByTopic.get(topicId.value) || [] : []);
const examples = computed(() => (topic.value?.examples || [])
  .map(([id, label]) => ({ question: questionsById.get(id), label }))
  .filter(({ question }) => question));
const questionsBySession = computed(() => {
  const grouped = new Map();
  for (const question of topicQuestions.value) {
    const session = question.source.session;
    if (!grouped.has(session)) grouped.set(session, []);
    grouped.get(session).push(question);
  }
  return [...grouped.entries()].sort(([a], [b]) => b.localeCompare(a));
});
const prerequisites = computed(() => (topic.value?.prerequisites || []).map(id => topics.value.find(item => item.id === id)).filter(Boolean));
const followUps = computed(() => topics.value.filter(item => item.prerequisites?.includes(topicId.value)));

const handbook = ref(null);
const content = ref(null);
const specialPractice = ref(null);
const searchDialog = ref(null);
const searchInput = ref(null);
const questionDialog = ref(null);
const relatedQuestion = ref(null);
const query = ref('');
const copyFeedback = ref(null);
const selectedCell = ref({ row: 1, col: 2 });
const normalize = value => value.normalize('NFKC').toLowerCase().trim();
const searchResults = computed(() => {
  const term = normalize(query.value);
  const results = [];
  for (const item of topics.value) {
    if (!term || normalize([item.title, item.group, item.intro].join(' ')).includes(term)) {
      results.push({ id: item.id, title: item.title, subtitle: item.group + ' · 专题' });
    }
    if (!term) continue;
    item.sections.forEach((section, part) => {
      if (normalize([section.title, section.text, section.note, section.code].filter(Boolean).join(' ')).includes(term)) {
        results.push({ id: item.id, part, title: section.title, subtitle: item.title });
      }
    });
  }
  return results;
});

const answerStorage = 'gesp-handbook:self-checks:v1:' + (currentUser.value?.id ?? 'local');
const answers = ref(readStoredAnswers());
const quizIndex = ref(0);
const quizFinished = ref(false);
const quizTopic = computed(() => topics.value[quizIndex.value] || topics.value[0]);
const answeredCount = computed(() => topics.value.filter(hasAnswer).length);
const correctCount = computed(() => topics.value.filter(isCorrect).length);

function readStoredAnswers() {
  try {
    const stored = JSON.parse(localStorage.getItem(answerStorage));
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) return stored;
  } catch {}
  return {};
}

function saveAnswers() {
  try { localStorage.setItem(answerStorage, JSON.stringify(answers.value)); } catch {}
}

function choiceFor(item) {
  const choice = answers.value[level.value + ':' + item.id];
  if (Number.isInteger(choice) && choice >= 0 && choice < item.quiz.options.length) return choice;
}

function hasAnswer(item) {
  return Number.isInteger(choiceFor(item));
}

function isCorrect(item) {
  return choiceFor(item) === item.quiz.answer;
}

function answer(item, index) {
  if (hasAnswer(item)) return;
  answers.value[level.value + ':' + item.id] = index;
  saveAnswers();
}

function resetAnswers(items) {
  for (const item of items) delete answers.value[level.value + ':' + item.id];
  saveAnswers();
}

function chapterNumber(index) {
  return String(index).padStart(2, '0');
}

function sessionLabel(session) {
  const [year, month] = session.split('-');
  return year + ' 年 ' + Number(month) + ' 月';
}

function focusSection(section) {
  section?.focus({ preventScroll: true });
  section?.scrollIntoView({ block: 'start' });
}

function jumpToSection(part) {
  focusSection(document.getElementById('gesp-handbook-part-' + part));
}

function jumpToPractice() {
  focusSection(specialPractice.value);
}

async function focusTop() {
  await nextTick();
  handbook.value?.scrollTo({ top: 0 });
  content.value?.focus({ preventScroll: true });
}

function openHome() {
  view.value = 'home';
  topicId.value = '';
  return focusTop();
}

function selectLevel(event) {
  level.value = Number(event.target.value);
  selectedGroup.value = '全部';
  demoSelection.value = 1;
  return openHome();
}

async function openTopic(id, part) {
  if (!topics.value.some(item => item.id === id)) return;
  topicId.value = id;
  view.value = 'topic';
  selectedCell.value = { row: 1, col: 2 };
  copyFeedback.value = null;
  await focusTop();
  if (Number.isInteger(part)) jumpToSection(part);
}

function followSectionLink(href) {
  const target = /^#topic\/([^/]+)\/(\d+)$/.exec(href);
  if (target) openTopic(target[1], Number(target[2]));
}

function matrixSteps(matrix) {
  const { row, col } = selectedCell.value;
  const rowPointer = 'p + ' + row;
  const columnPointer = '*(' + rowPointer + ') + ' + col;
  return [
    { label: '找行', value: rowPointer + ' → &goods[' + row + ']' },
    { label: '取行首', value: '*(' + rowPointer + ') → goods[' + row + ']' },
    { label: '找列', value: columnPointer + ' → &goods[' + row + '][' + col + ']' },
    { label: '读取', value: '*(' + columnPointer + ') → ' + matrix[row][col] },
  ];
}

function matrixResult(matrix) {
  const { row, col } = selectedCell.value;
  return 'p[' + row + '][' + col + '] = goods[' + row + '][' + col + '] = ' + matrix[row][col];
}

async function copyCode(code, index) {
  const currentTopic = topicId.value;
  let text;
  try {
    await navigator.clipboard.writeText(code);
    text = '已复制';
  } catch {
    text = '请选中代码复制';
  }
  if (topicId.value === currentTopic) copyFeedback.value = { index, text };
}

function openQuiz() {
  if (view.value === 'quiz') return;
  topicId.value = '';
  const next = topics.value.findIndex(item => !hasAnswer(item));
  return showQuizQuestion(next < 0 ? 0 : next);
}

function showQuizQuestion(index) {
  quizIndex.value = index;
  quizFinished.value = false;
  view.value = 'quiz';
  return focusTop();
}

function finishQuiz() {
  if (answeredCount.value !== topics.value.length) return;
  quizFinished.value = true;
  return focusTop();
}

function restartQuiz() {
  resetAnswers(topics.value);
  return showQuizQuestion(0);
}

async function openRelatedQuestion(question) {
  relatedQuestion.value = question;
  await nextTick();
  questionDialog.value?.showModal();
}

function closeRelatedQuestion() {
  questionDialog.value?.close();
  relatedQuestion.value = null;
}

async function openSearch() {
  if (!searchDialog.value.open) {
    query.value = '';
    searchDialog.value.showModal();
  }
  await nextTick();
  searchInput.value?.focus();
}

function closeSearch() {
  searchDialog.value?.close();
}

function openSearchResult(result) {
  closeSearch();
  return openTopic(result.id, result.part);
}

function openFirstResult() {
  const first = searchResults.value[0];
  if (first) openSearchResult(first);
}

function handleSearchShortcut(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (!relatedQuestion.value && !reviewOpen.value) openSearch();
  }
}

onMounted(() => window.addEventListener('keydown', handleSearchShortcut));
onUnmounted(() => window.removeEventListener('keydown', handleSearchShortcut));
</script>
