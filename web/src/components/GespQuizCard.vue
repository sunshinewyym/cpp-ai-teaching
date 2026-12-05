<template>
  <div class="qa-card">
    <p class="qa-kicker">{{ label }}</p>
    <h3 class="qa-question" v-html="handbookInline(quiz.question)"></h3>
    <div v-if="quiz.code" class="codebox qa-code" v-html="handbookCode(quiz.code)"></div>
    <div class="qa-options" role="group" aria-label="答案选项">
      <button
        v-for="(option, index) in quiz.options"
        :key="index"
        type="button"
        class="qa-option"
        :class="{
          'qa-right': answered && index === quiz.answer,
          'qa-wrong': answered && index === choice && choice !== quiz.answer,
        }"
        :disabled="answered"
        @click="choose(index)"
      >
        <span class="qa-letter">{{ String.fromCharCode(65 + index) }}</span>
        <span class="qa-answer-text" v-html="handbookInline(option)"></span>
        <span v-if="answered && index === quiz.answer" class="qa-verdict">{{ index === choice ? '选择正确' : '正确答案' }}</span>
        <span v-else-if="answered && index === choice" class="qa-verdict">你的选择</span>
      </button>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div v-if="answered" ref="explanation" class="qa-explanation" tabindex="-1">
        <strong>{{ choice === quiz.answer ? '回答正确' : '再看一下' }} · 解析</strong>
        <p v-html="handbookInline(quiz.why)"></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue';
import { handbookCode, handbookInline } from '../utils/gespHandbookText';

const props = defineProps({ quiz: { type: Object, required: true }, label: String, choice: Number });
const emit = defineEmits(['answer']);
const answered = computed(() => Number.isInteger(props.choice));
const explanation = ref(null);

async function choose(index) {
  if (answered.value) return;
  emit('answer', index);
  await nextTick();
  explanation.value?.focus({ preventScroll: true });
}
</script>
