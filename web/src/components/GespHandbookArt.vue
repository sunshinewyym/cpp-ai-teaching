<template>
  <canvas ref="canvas" :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="!label"></canvas>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { drawHero, drawTopicArt } from '../utils/gespHandbookArt';

const props = defineProps({
  topic: String,
  level: Number,
  selection: { type: Number, default: 1 },
  label: String,
});
const canvas = ref(null);
let observer;

function draw() {
  if (!canvas.value) return;
  if (props.topic) drawTopicArt(canvas.value, props.topic);
  else drawHero(canvas.value, props.selection, props.level);
}

onMounted(() => {
  draw();
  observer = new ResizeObserver(draw);
  observer.observe(canvas.value);
});
watch(() => [props.topic, props.level, props.selection], draw, { flush: 'post' });
onUnmounted(() => observer?.disconnect());
</script>
