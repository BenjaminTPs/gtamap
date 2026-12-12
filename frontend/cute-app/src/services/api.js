const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Erreur HTTP ${response.status}`);
  }

  return data;
}

export function getHealth() {
  return request('/api/health');
}

export function loginWithPin(pin) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ pin }),
  });
}

export function getHomeData() {
  return request('/api/home');
}

export function updateMood({ slug, mood, mood_note }) {
  return request('/api/mood', {
    method: 'POST',
    body: JSON.stringify({ slug, mood, mood_note }),
  });
}

export function sendLove(sender_slug) {
  return request('/api/love', {
    method: 'POST',
    body: JSON.stringify({ sender_slug }),
  });
}

export function getTodos() {
  return request('/api/todos');
}

export function createTodo({ title, created_by_slug }) {
  return request('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title, created_by_slug }),
  });
}

export function toggleTodo(id, is_done) {
  return request(`/api/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ is_done }),
  });
}

export function deleteTodo(id) {
  return request(`/api/todos/${id}`, {
    method: 'DELETE',
  });
}

export function sendGoodnight(slug) {
  return request('/api/goodnight', {
    method: 'POST',
    body: JSON.stringify({ slug }),
  });
}