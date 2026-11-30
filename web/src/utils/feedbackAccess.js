import { authFetch } from './auth';

export const isFeedbackPortal = /^\/feedback\/?$/.test(window.location.pathname);
let feedbackToken = sessionStorage.getItem('feedback_session') || '';

export async function initializeFeedbackAccess() {
  const invite = new URLSearchParams(window.location.hash.slice(1)).get('access');
  if (invite) {
    const response = await fetch('/api/feedback/access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: invite }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || '教师链接无效');
    feedbackToken = data.token;
    sessionStorage.setItem('feedback_session', feedbackToken);
    window.history.replaceState(null, '', window.location.pathname);
  }
  if (!feedbackToken) throw new Error('请使用教师专属链接打开课后反馈');
  const response = await feedbackFetch('/api/feedback/me');
  if (!response.ok) throw new Error('教师链接已失效');
}

export async function feedbackFetch(url, options = {}) {
  if (!isFeedbackPortal) return authFetch(url, options);
  if (!feedbackToken) throw new Error('请重新打开教师专属链接');
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${feedbackToken}`,
      ...(options.headers || {}),
    },
  });
  if (response.status === 401) {
    feedbackToken = '';
    sessionStorage.removeItem('feedback_session');
    throw new Error('教师链接已失效，请重新打开专属链接');
  }
  return response;
}
