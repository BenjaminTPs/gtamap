<script setup>
import { computed } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { useCoupleStore } from './stores/couple.js';

const route = useRoute();
const store = useCoupleStore();

const THEME_BY_SLUG = {
  benjamin: {
    bgClass: 'bg-sky-50/85',
    activeClass: 'bg-stone-900 text-sky-200 font-semibold',
  },
  camille: {
    bgClass: 'bg-rose-50/85',
    activeClass: 'bg-stone-900 text-rose-200 font-semibold',
  },
};

const LOGIN_THEME = {
  bgClass: 'bg-stone-100',
  activeClass: 'bg-stone-900 text-white font-semibold',
};

const activeTheme = computed(() => {
  if (route.name === 'login' || !store.isAuthenticated) {
    return LOGIN_THEME;
  }
  return THEME_BY_SLUG[store.activeSlug] || LOGIN_THEME;
});
</script>

<template>
  <div
    class="min-h-screen text-stone-900 flex flex-col transition-colors duration-300"
    :class="activeTheme.bgClass"
  >
    <main class="flex-1 max-w-md w-full mx-auto px-4 pt-6 pb-24">
      <RouterView />
    </main>

    <nav
      v-if="store.isAuthenticated && route.name !== 'login'"
      class="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t-[1.5px] border-stone-800 z-20"
    >
      <div class="max-w-md mx-auto grid grid-cols-3 divide-x divide-stone-200 text-center">
        <RouterLink
          to="/us"
          class="py-3.5 font-mono text-xs uppercase tracking-wider text-stone-600 transition-colors"
          :active-class="activeTheme.activeClass"
        >
          Nous
        </RouterLink>
        <RouterLink
          to="/"
          class="py-3.5 font-mono text-xs uppercase tracking-wider text-stone-600 transition-colors"
          :active-class="activeTheme.activeClass"
        >
          Accueil
        </RouterLink>
        
        <RouterLink
          to="/todos"
          class="py-3.5 font-mono text-xs uppercase tracking-wider text-stone-600 transition-colors"
          :active-class="activeTheme.activeClass"
        >
          À faire
        </RouterLink>
      </div>
    </nav>
  </div>
</template>