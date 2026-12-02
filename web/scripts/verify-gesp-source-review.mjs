import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { gespPapers, listGespQuestions } from '../src/data/gespPapers.js';

const read = file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));
const fixes = read('./gesp_verified_corrections.json');
const disputes = read('./gesp_source_disputes.json');
const audit = read('./gesp_explanation_audit.json');
const progress = read('./gesp_explanation_review_progress.json');
const cache = read('./gesp_explanations.json');
const qs = new Map(listGespQuestions().map(q => [q.id, q]));
const sha = s => createHash('sha256').update(s).digest('hex');
assert.ok(Object.keys(fixes).length >= 152, 'Previous verified repairs must remain present');
assert.ok(Object.keys(disputes).length >= 5, 'Previously recorded source disputes must remain present');
assert.deepEqual(Object.keys(audit.warnings).sort(), Object.keys(disputes).sort());
assert.equal(audit.sourceReview.count, Object.keys(fixes).length + Object.keys(disputes).length);
assert.equal(audit.sourceReview.confirmed, Object.keys(fixes).length);
const recentlyImported = ['GESP-6', 'GESP-7', 'GESP-8'];
for (const level of recentlyImported) {
  assert.equal(audit.byLevel[level], [...qs.values()].filter(q => q.source.level === level).length);
}
for (const q of qs.values()) {
  if (!recentlyImported.includes(q.source.level)) continue;
  const record = progress.reviewed[q.id];
  assert.equal(record.sourceReview, 'markdown', q.id);
  assert.equal(record.status, disputes[q.id] ? 'source-dispute' : 'ok', q.id);
  assert.equal(record.questionHash,
    sha(JSON.stringify([q.id, q.source.questionType, q.question, q.options, q.answer])), q.id);
  assert.equal(record.explanationHash, sha(q.explanation.trim()), q.id);
  assert.equal(progress.fingerprints[q.id], record.questionHash, q.id);
  assert.equal(cache[q.id], q.explanation, q.id);
}
for (const [id, fix] of Object.entries({ ...fixes, ...disputes })) {
  const q = qs.get(id);
  assert.ok(q, id);
  const fromIndexedMarkdown = ['GESP-2', 'GESP-3', 'GESP-5', 'GESP-6', 'GESP-7', 'GESP-8'].includes(q.source.level)
    && gespPapers[q.source.level][q.source.session].sourceMarkdown;
  if (fromIndexedMarkdown) {
    assert.equal(progress.reviewed[id].sourceReview, 'markdown', `${id}: Markdown provenance`);
  } else if (fix.question && !fix.replace && !fix.copyCodeFrom) {
    assert.equal(q.question, fix.question + (fix.append || ''), `${id}: verified stem`);
  }
  assert.equal(q.explanation, fix.explanation.replace(/(?:因此)?应选 ([A-D])。$/, '因此应选 $1。'), id);
  assert.equal(cache[id], q.explanation, `${id}: regeneration cache`);
  assert.equal(progress.reviewed[id].questionHash,
    sha(JSON.stringify([id, q.source.questionType, q.question, q.options, q.answer])), `${id}: question fingerprint`);
  assert.equal(progress.reviewed[id].explanationHash, sha(q.explanation.trim()), `${id}: explanation fingerprint`);
  for (const text of [q.question, ...Object.values(q.options)]) {
    for (const [, asset] of text.matchAll(/\]\((\/gesp-assets\/[^)]+)\)/g)) {
      assert.ok(fs.existsSync(new URL(`../public${asset}`, import.meta.url)), `${id}: figure ${asset}`);
    }
  }
}

// Independent traversal checks: adjacency lists transcribed from the PDF arrows.
function dfsValid(graph, order) {
  const visited = new Set(), stack = [];
  for (const v of order) {
    if (visited.has(v)) return false;
    while (stack.length && !(graph[stack.at(-1)] || []).includes(v)) {
      if ((graph[stack.at(-1)] || []).some(w => !visited.has(w))) return false;
      stack.pop();
    }
    stack.push(v);
    visited.add(v);
  }
  return order.length === Object.keys(graph).length;
}
function bfsValid(graph, order) {
  const rank = new Map(order.map((v, i) => [v, i]));
  const seen = new Set(), output = [];
  for (const root of order) {
    if (seen.has(root)) continue;
    const queue = [root]; seen.add(root);
    for (let i = 0; i < queue.length; i++) {
      const v = queue[i]; output.push(v);
      const next = (graph[v] || []).filter(w => !seen.has(w)).sort((a, b) => rank.get(a) - rank.get(b));
      for (const w of next) { seen.add(w); queue.push(w); }
    }
  }
  return output.join(',') === order.join(',');
}
function checkOrders(id, graph, valid, expected) {
  const q = qs.get(id);
  const outcomes = Object.values(q.options).map(s => valid(graph, s.match(/\d+/g).map(Number)));
  assert.deepEqual(outcomes, expected, id);
}
const march2024 = { 1:[5],2:[1,3],3:[4],4:[2,5],5:[3],6:[1,4],7:[8],8:[7,6,10],9:[10,11],10:[12],11:[12],12:[9,4] };
const june2024 = {1:[3,5],2:[1],3:[2,4,7],4:[2],5:[3],6:[8],7:[5,6],8:[9],9:[4,7]};
const december2024 = {1:[2,4,5],2:[3],3:[5,6],4:[7],5:[7],6:[8,9],7:[8],8:[5,9],9:[]};
const december2025 = {1:[4,5],2:[1,5,6],3:[2],4:[7],5:[4,6,8],6:[3,9],7:[],8:[4,7,9],9:[]};
const march2026 = {1:[4,5,7],2:[1,5,9],3:[1,2],4:[7],5:[4,8],6:[3],7:[],8:[4,7,9],9:[6]};
checkOrders('gesp-cpp7-2024-03-choice-10', march2024, dfsValid, [false,false,true,false]);
checkOrders('gesp-cpp7-2024-06-choice-15', june2024, dfsValid, [false,false,true,false]);
checkOrders('gesp-cpp7-2024-09-choice-15', june2024, bfsValid, [true,false,false,false]);
checkOrders('gesp-cpp7-2024-12-choice-15', december2024, dfsValid, [false,true,true,true]);
checkOrders('gesp-cpp7-2025-06-choice-15', december2024, bfsValid, [true,false,true,true]);
checkOrders('gesp-cpp7-2025-09-choice-15', december2024, dfsValid, [true,false,true,true]);
checkOrders('gesp-cpp7-2025-12-choice-14', december2025, dfsValid, [false,true,false,false]);
checkOrders('gesp-cpp7-2026-03-choice-10', march2026, dfsValid, [false,true,false,false]);

function scc(graph) {
  const reach = root => {
    const seen = new Set(), stack = [root];
    while (stack.length) {
      const v = stack.pop();
      if (seen.has(v)) continue;
      seen.add(v); stack.push(...(graph[v] || []));
    }
    return seen;
  };
  const ids = Object.keys(graph).map(Number), reachable = new Map(ids.map(v => [v, reach(v)]));
  const remaining = new Set(ids), groups = [];
  for (const v of ids) {
    if (!remaining.has(v)) continue;
    const group = ids.filter(w => reachable.get(v).has(w) && reachable.get(w).has(v));
    groups.push(group); for (const w of group) remaining.delete(w);
  }
  return groups;
}
assert.deepEqual(scc({1:[2,4],2:[1,3],3:[6,10],4:[7],5:[4],6:[10],7:[8],8:[4,5,9],9:[11],10:[9,11],11:[6],12:[9,11]}),
  [[1,2],[3],[4,5,7,8],[6,9,10,11],[12]]);
assert.deepEqual(scc({1:[2],2:[6],3:[2,4],4:[3,7],5:[1],6:[5,9],7:[8],8:[7],9:[10],10:[11,12],11:[9,15],12:[6,7,13],13:[14],14:[15,16],15:[13],16:[15]}),
  [[1,2,5,6,9,10,11,12],[3,4],[7,8],[13,14,15,16]]);

function huffmanCost(values) {
  let cost = 0;
  while (values.length > 1) {
    values.sort((a,b) => a-b);
    const merged = values.shift()+values.shift(); cost += merged; values.push(merged);
  }
  return cost;
}
assert.equal(huffmanCost([1,1,1,1,1,1,2,3]), 32);
assert.equal(huffmanCost([1,1,1,2,2,3]), 25);
const down = n => n <= 1 ? n : down(n-1)+down(n-2)+down(n-3);
assert.equal(down(6), 6);
const path = Array.from({length:10}, () => Array(10).fill(0));
for (let i=1;i<10;i++) path[i][0]=path[0][i]=i;
for (let i=1;i<10;i++) for(let j=1;j<10;j++) path[i][j]=path[i-1][j]+path[i][j-1];
assert.equal(path[8][4],1012);
assert.equal(Array.from({length:2025},(_,i)=>String(i+1)).join('').match(/5/g).length,603);
assert.equal(Array.from({length:2025},(_,i)=>String(i+1)).filter(s=>s.includes('5')).length,545);
assert.equal(28*27*30*29,30*29*28*27);
assert.equal(28*27*30*29,657720);
assert.equal(56*32*(-1),-1792);
assert.equal(65 & 0o1111,65);
console.log(`GESP source review passed: ${Object.keys(fixes).length} corrected, ${Object.keys(disputes).length} explicitly disputed; figures, fingerprints, graphs and numerical checks passed.`);
