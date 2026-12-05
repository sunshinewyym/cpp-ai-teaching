import hljs from 'highlight.js';

export function handbookInline(value) {
  const escaped = String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return escaped.replace(/\x60([^\x60\r\n]+)\x60/g, '<code class="inline">$1</code>');
}

export function handbookCode(code) {
  const highlighted = hljs.highlight(code, { language: 'cpp' }).value;
  return '<pre tabindex="0"><code class="hljs language-cpp">' + highlighted + '</code></pre>';
}
