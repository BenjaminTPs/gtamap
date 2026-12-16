import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import {
  getHomeData,
  getTodos,
  loginWithPin,
  updateMood as apiUpdateMood,
  sendLove as apiSendLove,
  sendGoodnight as apiSendGoodnight,
  createTodo as apiCreateTodo,
  toggleTodo as apiToggleTodo,
  deleteTodo as apiDeleteTodo,
} from '../services/api.js';
import { socket } from '../services/socket.js';

const STORAGE_KEY = 'cute_app_active_slug';

export const useCoupleStore = defineStore('couple', () => {
  const activeSlug = ref(localStorage.getItem(STORAGE_KEY) || '');
  const config = ref({ start_date: '2026-03-07', app_title: 'Cute App' });
  const users = ref([]);
  const love = ref({ last: null, total: 0 });
  const goodnight = ref({ last: null, total: 0 });
  const todos = ref([]);
  const loading = ref(false);
  const error = ref('');
  const socketConnected = ref(false);

  let realtimeInitialized = false;

  const isAuthenticated = computed(() => Boolean(activeSlug.value));

  const currentUser = computed(
    () => users.value.find((u) => u.slug === activeSlug.value) || null
  );

  const partnerUser = computed(
    () => users.value.find((u) => u.slug !== activeSlug.value) || null
  );

  const daysTogether = computed(() => {
    if (!config.value?.start_date) return 0;
    const [year, month, day] = String(config.value.start_date)
      .slice(0, 10)
      .split('-')
      .map(Number);

    const start = new Date(year, month - 1, day);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const diffMs = today - start;
    return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  });

  function setActiveUser(slug) {
    activeSlug.value = slug;
    if (slug) {
      localStorage.setItem(STORAGE_KEY, slug);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  function logout() {
    setActiveUser('');
  }

  async function verifyPin(pin) {
    error.value = '';
    const data = await loginWithPin(pin);
    if (Array.isArray(data.users) && data.users.length > 0) {
      users.value = data.users;
    }
    return data.users || [];
  }

  async function fetchHome() {
    loading.value = true;
    error.value = '';
    try {
      const data = await getHomeData();
      if (data.config) config.value = data.config;
      if (Array.isArray(data.users)) users.value = data.users;
      if (data.love) love.value = data.love;
      if (data.goodnight) goodnight.value = data.goodnight;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function saveMood({ mood, mood_note }) {
    if (!activeSlug.value) return;
    error.value = '';
    const data = await apiUpdateMood({
      slug: activeSlug.value,
      mood,
      mood_note,
    });
    if (data.user) {
      const index = users.value.findIndex((u) => u.slug === data.user.slug);
      if (index !== -1) {
        users.value[index] = data.user;
      }
    }
  }

  async function triggerLove() {
    if (!activeSlug.value) return;
    error.value = '';
    const data = await apiSendLove(activeSlug.value);
    love.value = {
      last: {
        id: data.id,
        sender_slug: data.sender_slug,
        sender_name: data.sender_name,
        created_at: data.created_at,
      },
      total: Number(data.total) || 0,
    };
    return data;
  }

  async function triggerGoodnight() {
    if (!activeSlug.value) return;
    error.value = '';
    const data = await apiSendGoodnight(activeSlug.value);
    goodnight.value = {
      last: data.last || {
        id: data.id,
        sender_slug: data.sender_slug || activeSlug.value,
        sender_name: data.sender_name,
        created_at: data.created_at,
      },
      total: Number(data.total) || 0,
    };
    return data;
  }

  async function fetchTodos() {
    loading.value = true;
    error.value = '';
    try {
      const data = await getTodos();
      todos.value = data.todos || [];
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function addTodo(title) {
    if (!title?.trim()) return;
    const data = await apiCreateTodo({
      title: title.trim(),
      created_by_slug: activeSlug.value,
    });
    if (data.todo && !todos.value.some((t) => t.id === data.todo.id)) {
      todos.value.unshift(data.todo);
    }
  }

  async function setTodoDone(id, is_done) {
    const data = await apiToggleTodo(id, is_done);
    const item = todos.value.find((t) => t.id === id);
    if (item) {
      item.is_done = data.is_done;
    }
  }

  async function removeTodo(id) {
    await apiDeleteTodo(id);
    todos.value = todos.value.filter((t) => t.id !== id);
  }

  function initRealtime() {
    if (realtimeInitialized) return;
    realtimeInitialized = true;

    socket.on('connect', () => {
      socketConnected.value = true;
      fetchHome().catch(() => {});
    });

    socket.on('disconnect', () => {
      socketConnected.value = false;
    });

    socket.on('love:sent', (data) => {
      if (!data) return;
      love.value = {
        last: data.last || {
          id: data.id,
          sender_slug: data.sender_slug,
          sender_name: data.sender_name,
          created_at: data.created_at,
        },
        total: Number(data.total) || 0,
      };
    });

    socket.on('goodnight:sent', (data) => {
      if (!data) return;
      goodnight.value = {
        last: data.last || {
          id: data.id,
          sender_slug: data.sender_slug,
          sender_name: data.sender_name,
          created_at: data.created_at,
        },
        total: Number(data.total) || 0,
      };
    });

    socket.on('mood:updated', ({ user: updatedUser }) => {
      if (!updatedUser?.slug) return;
      const index = users.value.findIndex((u) => u.slug === updatedUser.slug);
      if (index !== -1) {
        users.value[index] = updatedUser;
      } else {
        users.value.push(updatedUser);
      }
    });

    socket.on('todo:created', ({ todo }) => {
      if (!todo?.id) return;
      if (!todos.value.some((t) => t.id === todo.id)) {
        todos.value.unshift(todo);
      }
    });

    socket.on('todo:toggled', ({ id, is_done }) => {
      const item = todos.value.find((t) => t.id === id);
      if (item) {
        item.is_done = is_done;
      }
    });

    socket.on('todo:deleted', ({ id }) => {
      todos.value = todos.value.filter((t) => t.id !== id);
    });

    if (!socket.connected) {
      socket.connect();
    }
  }

  return {
    activeSlug,
    config,
    users,
    love,
    goodnight,
    todos,
    loading,
    error,
    socketConnected,
    isAuthenticated,
    currentUser,
    partnerUser,
    daysTogether,
    setActiveUser,
    logout,
    verifyPin,
    fetchHome,
    saveMood,
    triggerLove,
    triggerGoodnight,
    fetchTodos,
    addTodo,
    setTodoDone,
    removeTodo,
    initRealtime,
  };
});