<script setup>
import { computed } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { useCoupleStore } from './stores/couple.js';

const route = useRoute();
const store = useCoupleStore();

const THEME_BY_SLUG = {
  benjamin: {
    bgClass: 'bg-green-50/80',
    accentText: 'text-green-600',
    borderClass: 'border-green-100',
  },
  camille: {
    bgClass: 'bg-purple-50/80',
    accentText: 'text-purple-600',
    borderClass: 'border-purple-100',
  },
};

const DEFAULT_THEME = {
  bgClass: 'bg-stone-100',
  accentText: 'text-rose-600',
  borderClass: 'border-stone-200',
};

const activeTheme = computed(() => {
  if (route.name === 'login' || !store.isAuthenticated) {
    return DEFAULT_THEME;
  }
  return THEME_BY_SLUG[store.activeSlug] || DEFAULT_THEME;
});
</script>

<template>
  <div
    class="min-h-screen text-stone-800 flex flex-col transition-colors duration-300"
    :class="activeTheme.bgClass"
  >
    <main class="flex-1 max-w-md w-full mx-auto px-4 pt-6 pb-24">
      <RouterView />
    </main>

    <nav
      v-if="store.isAuthenticated && route.name !== 'login'"
      class="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t z-20 transition-colors duration-300"
      :class="activeTheme.borderClass"
    >
      <div class="max-w-md mx-auto grid grid-cols-3 text-center">
        <RouterLink
          to="/us"
          class="py-3 text-sm font-medium text-stone-500 transition"
          :active-class="`${activeTheme.accentText} font-semibold`"
        >
          Nous
        </RouterLink>
        <RouterLink
          to="/"
          class="py-3 text-sm font-medium text-stone-500 transition"
          :active-class="`${activeTheme.accentText} font-semibold`"
        >
          Accueil
        </RouterLink>
        
        <RouterLink
          to="/todos"
          class="py-3 text-sm font-medium text-stone-500 transition"
          :active-class="`${activeTheme.accentText} font-semibold`"
        >
          Idées
        </RouterLink>
      </div>
    </nav>
  </div>
</template>