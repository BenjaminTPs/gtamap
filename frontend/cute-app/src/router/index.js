import { createRouter, createWebHistory } from 'vue-router';
import { useCoupleStore } from '../stores/couple.js';

import LoginView from '../views/LoginView.vue';
import HomeView from '../views/HomeView.vue';
import TodosView from '../views/TodosView.vue';
import UsView from '@/views/UsView.vue';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true },
  },
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { requiresAuth: true },
  },
  {
    path: '/us',
    name: 'us',
    component: UsView,
    meta: {requiresAuth: true},
  },
  {
    path: '/todos',
    name: 'todos',
    component: TodosView,
    meta: { requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to) => {
  const store = useCoupleStore();

  if (to.meta.requiresAuth && !store.isAuthenticated) {
    return { name: 'login' };
  }

  if (to.meta.guestOnly && store.isAuthenticated) {
    return { name: 'home' };
  }

  return true;
});

export default router;