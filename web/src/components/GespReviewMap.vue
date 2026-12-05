<template>
  <dialog ref="viewer" class="review-viewer" aria-labelledby="gesp-review-title" @cancel.prevent="closeMap">
    <header class="review-header">
      <h1 id="gesp-review-title">{{ reviewTitle }}</h1>
      <div class="review-file-actions">
        <button type="button" class="btn secondary" :disabled="!!exporting" @click="exportMap('png')">
          {{ exporting === 'png' ? '正在生成图片…' : '下载图片' }}
        </button>
        <button type="button" class="btn secondary" :disabled="!!exporting" @click="exportMap('pdf')">
          {{ exporting === 'pdf' ? '正在生成 PDF…' : '下载 PDF' }}
        </button>
        <button type="button" class="btn secondary" @click="closeMap">关闭</button>
      </div>
    </header>

    <div class="review-toolbar">
      <div class="review-zoom" role="group" aria-label="导图缩放">
        <button type="button" aria-label="缩小" :disabled="camera.scale <= minScale" @click="zoomTo(camera.scale / zoomStep)">−</button>
        <output aria-label="缩放比例">{{ Math.round(camera.scale * 100) }}%</output>
        <button type="button" aria-label="放大" :disabled="camera.scale >= maxScale" @click="zoomTo(camera.scale * zoomStep)">+</button>
        <button type="button" class="fit-map" @click="fitMap">适应窗口</button>
      </div>
      <span>滚轮缩放 · 拖动浏览</span>
      <span v-if="exportError" class="review-export-error" role="alert">{{ exportError }}</span>
    </div>

    <div
      ref="viewport"
      class="review-viewport"
      :class="{ 'is-dragging': dragging }"
      aria-label="导图画布"
      tabindex="0"
      @wheel.prevent="wheelZoom"
      @keydown="handleKey"
      @pointerdown="beginDrag"
      @pointermove="dragMap"
      @pointerup="endDrag"
      @pointercancel="endDrag"
      @lostpointercapture="endDrag"
    >
      <div ref="sheet" class="review-sheet" :style="{ transform: sheetTransform }">
        <canvas class="review-curves" aria-hidden="true"></canvas>
        <div class="review-root">{{ rootTitle }}</div>
        <ul class="review-topics">
          <li v-for="topic in topics" :key="topic.id" class="review-topic">
            <h2>
              <button type="button" class="review-topic-button" @click="openTopic(topic.id)">
                {{ topic.title }} <span aria-hidden="true">↗</span>
              </button>
            </h2>
            <ul class="review-points">
              <li
                v-for="point in topic.points"
                :key="point.title"
                class="review-point"
                :class="{ 'review-point-group': point.branches }"
              >
                <strong>{{ point.title }}</strong>
                <ul v-if="point.branches" class="review-points review-branches">
                  <li v-for="branch in point.branches" :key="branch.title" class="review-point">
                    <strong>{{ branch.title }}</strong><span>{{ branch.note }}</span>
                  </li>
                </ul>
                <span v-else>{{ point.note }}</span>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </div>

    <footer class="review-source">
      <span>默认使用 C++11，遇到特别说明时以题目为准。</span>
      <a :href="syllabusUrl" target="_blank" rel="noopener noreferrer">CCF {{ levelName }}大纲</a>
    </footer>
  </dialog>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import html2canvas from 'html2canvas';

const props = defineProps({
  levelName: { type: String, required: true },
  mindMap: { type: String, required: true },
  syllabusPage: { type: Number, required: true },
});
const emit = defineEmits(['close', 'open-topic']);
const reviewTitle = `${props.levelName}考点思维导图`;
const exportTitle = `GESP C++ ${reviewTitle}`;
const syllabusUrl = `https://gesp.ccf.org.cn/101/attach/1725701770182688.pdf#page=${props.syllabusPage}`;
const root = new DOMParser().parseFromString(props.mindMap, 'application/xml').querySelector('map > node');
const nodes = parent => [...parent.children].filter(child => child.localName === 'node');
function readPoint(node) {
  const title = node.getAttribute('TEXT');
  const children = nodes(node);
  if (children.length > 1) return { title, branches: children.map(readPoint) };
  return { title, note: children[0]?.getAttribute('TEXT') };
}

const rootTitle = root.getAttribute('TEXT');
const topics = nodes(root).map(topic => ({
  id: topic.getAttribute('ID').slice(3),
  title: topic.getAttribute('TEXT'),
  points: nodes(topic).map(readPoint),
}));

const viewer = ref(null);
const viewport = ref(null);
const sheet = ref(null);
const exporting = ref('');
const exportError = ref('');

const minScale = 0.12;
const maxScale = 2.5;
const zoomStep = 1.2;
const camera = ref({ scale: 1, x: 0, y: 0 });
const sheetTransform = computed(() => {
  const { scale, x, y } = camera.value;
  return 'translate(' + x + 'px, ' + y + 'px) scale(' + scale + ')';
});
const dragging = ref(false);
let drag;
let fitted = true;
let observer;

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

function placeMap(x, y, scale) {
  const visibleX = Math.min(60, viewport.value.clientWidth / 2, sheet.value.offsetWidth * scale / 2);
  const visibleY = Math.min(60, viewport.value.clientHeight / 2, sheet.value.offsetHeight * scale / 2);
  camera.value = {
    scale,
    x: clamp(x, visibleX - sheet.value.offsetWidth * scale, viewport.value.clientWidth - visibleX),
    y: clamp(y, visibleY - sheet.value.offsetHeight * scale, viewport.value.clientHeight - visibleY),
  };
}

function fitMap() {
  const width = viewport.value.clientWidth;
  const height = viewport.value.clientHeight;
  const scale = clamp(Math.min((width - 32) / sheet.value.offsetWidth, (height - 24) / sheet.value.offsetHeight), minScale, 1);
  fitted = true;
  placeMap((width - sheet.value.offsetWidth * scale) / 2, (height - sheet.value.offsetHeight * scale) / 2, scale);
}

function zoomTo(scale, x = viewport.value.clientWidth / 2, y = viewport.value.clientHeight / 2) {
  const next = clamp(scale, minScale, maxScale);
  const previous = camera.value;
  if (next === previous.scale) return;
  fitted = false;
  const ratio = next / previous.scale;
  placeMap(x - (x - previous.x) * ratio, y - (y - previous.y) * ratio, next);
}

function wheelZoom(event) {
  const rect = viewport.value.getBoundingClientRect();
  const units = [1, 16, viewport.value.clientHeight];
  zoomTo(camera.value.scale * Math.exp(-event.deltaY * units[event.deltaMode] * 0.002), event.clientX - rect.left, event.clientY - rect.top);
}

function handleKey(event) {
  if (event.target !== viewport.value) return;
  const direction = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[event.key];
  if (direction) {
    fitted = false;
    placeMap(camera.value.x + direction[0], camera.value.y + direction[1], camera.value.scale);
  } else if (event.key === '+' || event.key === '=') zoomTo(camera.value.scale * zoomStep);
  else if (event.key === '-') zoomTo(camera.value.scale / zoomStep);
  else if (event.key === '0') fitMap();
  else return;
  event.preventDefault();
}

function beginDrag(event) {
  if (!event.isPrimary || event.button !== 0) return;
  drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: camera.value.x, y: camera.value.y };
}

function dragMap(event) {
  if (event.pointerId !== drag?.id) return;
  const dx = event.clientX - drag.startX;
  const dy = event.clientY - drag.startY;
  if (!dragging.value) {
    if (Math.hypot(dx, dy) < 4) return;
    viewport.value.setPointerCapture(event.pointerId);
    dragging.value = true;
  }
  fitted = false;
  placeMap(drag.x + dx, drag.y + dy, camera.value.scale);
}

function endDrag(event) {
  if (event.pointerId !== drag?.id) return;
  drag = null;
  dragging.value = false;
}

function drawCurves(map = sheet.value, dpr = Math.min(window.devicePixelRatio || 1, 2)) {
  const canvas = map.querySelector('.review-curves');
  const area = canvas.getBoundingClientRect();
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!area.width || !width || !height) return;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.strokeStyle = '#4e5657';
  ctx.lineWidth = 1.45;

  // The sheet is already transformed when measured. Project positions back into canvas units.
  const scale = area.width / width;
  const rootBox = map.querySelector('.review-root').getBoundingClientRect();
  const startX = (rootBox.left + rootBox.width * 0.54 - area.left) / scale;
  const startY = (rootBox.top + rootBox.height / 2 - area.top) / scale;
  ctx.beginPath();
  for (const button of map.querySelectorAll('.review-topic-button')) {
    const box = button.getBoundingClientRect();
    const x = (box.left - area.left) / scale;
    const y = (box.top + box.height / 2 - area.top) / scale;
    const gap = x - startX;
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(startX + gap * 0.18, startY, startX + gap * 0.24, y, x, y);
  }
  ctx.stroke();
}

async function makePdf(png) {
  const { PDFDocument, PageSizes } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setTitle(exportTitle);
  const page = pdf.addPage(PageSizes.A3);
  const image = await pdf.embedPng(await png.arrayBuffer());
  const margin = 24;
  const { width, height } = image.scaleToFit(page.getWidth() - 2 * margin, page.getHeight() - 2 * margin);
  page.drawImage(image, {
    x: (page.getWidth() - width) / 2,
    y: (page.getHeight() - height) / 2,
    width,
    height,
  });
  return new Blob([await pdf.save()], { type: 'application/pdf' });
}

async function exportMap(format) {
  if (exporting.value) return;
  exporting.value = format;
  exportError.value = '';
  let exportNode;
  try {
    exportNode = sheet.value.cloneNode(true);
    exportNode.inert = true;
    Object.assign(exportNode.style, {
      position: 'fixed',
      left: '-10000px',
      transform: 'none',
      fontFamily: getComputedStyle(sheet.value).fontFamily,
    });
    document.body.append(exportNode);
    await document.fonts?.ready;
    const width = exportNode.offsetWidth;
    const height = exportNode.offsetHeight;
    const scale = 2;
    drawCurves(exportNode, scale);
    const canvas = await html2canvas(exportNode, { width, height, scale, backgroundColor: '#fff', logging: false });
    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('导图图片生成失败');

    const file = format === 'pdf' ? await makePdf(png) : png;
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${exportTitle}.${format}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error('导图导出失败', error);
    exportError.value = '导出失败，请重试。';
  } finally {
    exportNode?.remove();
    exporting.value = '';
  }
}

function closeMap() {
  viewer.value.close();
  emit('close');
}

function openTopic(id) {
  closeMap();
  emit('open-topic', id);
}

onMounted(() => {
  viewer.value.showModal();
  fitMap();
  drawCurves();
  observer = new ResizeObserver(() => {
    if (fitted) fitMap();
    drawCurves();
  });
  observer.observe(viewport.value);
  observer.observe(sheet.value);
});
onUnmounted(() => observer?.disconnect());
</script>

<style scoped>
.review-viewer {
  position: fixed;
  inset: 0;
  width: min(calc(100vw - 24px), 1560px);
  height: calc(100dvh - 24px);
  max-width: none;
  max-height: none;
  padding: 0;
  overflow: hidden;
  background: #fff;
  color: #222829;
  border-radius: 12px;
}
.review-viewer[open] {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
}
.review-header, .review-toolbar, .review-source {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px 14px;
  padding: 10px 16px;
}
.review-header, .review-toolbar { border-bottom: 1px solid #e3e7e7; }
.review-header { justify-content: space-between; }
.review-header h1 { font-size: clamp(18px, 2.1vw, 25px); line-height: 1.3; }
.review-file-actions, .review-zoom { display: flex; align-items: center; gap: 6px; }
.review-header .btn { min-height: 34px; padding: 6px 10px; font-size: 13px; }
.review-toolbar { color: #515d5d; font-size: 13px; }
.review-export-error { color: #a01d21; }
.review-zoom button {
  min-width: 34px;
  min-height: 32px;
  padding: 2px 8px;
  border: 1px solid #cbd8d7;
  border-radius: 6px;
  background: #fff;
  color: #174e49;
  font: inherit;
  font-weight: 700;
}
.review-zoom button:hover:not(:disabled) { background: #e7f7f4; }
.review-zoom button:disabled { opacity: .45; }
.review-zoom output { min-width: 44px; text-align: center; font-variant-numeric: tabular-nums; }
.review-viewport {
  position: relative;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #fff;
  touch-action: none;
  user-select: none;
  cursor: grab;
}
.review-viewport:focus-visible { outline: 2px solid #008378; outline-offset: -2px; }
.review-viewport.is-dragging, .review-viewport.is-dragging button { cursor: grabbing; }
.review-sheet {
  position: absolute;
  top: 0;
  left: 0;
  width: 1200px;
  display: grid;
  grid-template-columns: max-content 104px minmax(0, 1fr);
  align-items: center;
  padding: 16px 22px;
  transform-origin: top left;
}
.review-curves { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.review-root, .review-topics { position: relative; z-index: 1; }
.review-root {
  grid-column: 1;
  padding: 9px 13px;
  border-radius: 8px;
  background: #008378;
  color: white;
  font-size: 18px;
  font-weight: 800;
  white-space: nowrap;
}
.review-topics {
  grid-column: 3;
  display: grid;
  gap: 12px;
  list-style: none;
}
.review-topic {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  align-items: center;
  gap: 16px;
}
.review-topic-button {
  display: block;
  padding: 6px 9px;
  border-radius: 7px;
  background: #eeeeee;
  color: #262c2c;
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}
.review-topic-button:hover { background: #def2ef; }
.review-topic-button span { margin-left: 3px; color: #23675e; font-size: 12px; }
.review-points { position: relative; list-style: none; }
.review-points::before {
  position: absolute;
  top: 50%;
  left: -16px;
  width: 16px;
  border-top: 1px solid #4e5657;
  content: "";
}
.review-point {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-height: 25px;
  padding: 3px 0 3px 15px;
  font-size: 14px;
  line-height: 1.45;
}
.review-point::before {
  position: absolute;
  inset: 0 auto 0 0;
  border-left: 1px solid #4e5657;
  content: "";
}
.review-point::after {
  position: absolute;
  top: 50%;
  left: 0;
  width: 9px;
  border-top: 1px solid #4e5657;
  content: "";
}
.review-point:first-child::before { top: 50%; }
.review-point:last-child::before { bottom: 50%; }
.review-point strong { flex: none; }
.review-point strong::after {
  display: inline-block;
  width: 13px;
  height: 1px;
  margin-left: 8px;
  background: #818b8a;
  vertical-align: middle;
  content: "";
}
.review-point > span { min-width: 0; color: #384545; overflow-wrap: anywhere; }
.review-point-group { align-items: center; gap: 16px; }
.review-point-group > strong::after { display: none; }
.review-branches { min-width: 0; }
.review-branches > .review-point { min-height: 22px; padding-block: 1px; }
.review-source {
  border-top: 1px solid #e3e7e7;
  color: #515d5d;
  font-size: 12px;
}
.review-source a { color: #006e65; text-decoration: underline; text-underline-offset: 3px; }
</style>
