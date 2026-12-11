<script setup>
import { RouterLink, RouterView } from 'vue-router';
import { useCoupleStore } from './stores/couple.js';

const store = useCoupleStore();
</script>

<template>
  <div class="min-h-screen bg-rose-50/60 text-stone-800 flex flex-col">
    <main class="flex-1 max-w-md w-full mx-auto px-4 pt-6 pb-24">
      <RouterView />
    </main>

    <nav
      v-if="store.isAuthenticated"
      class="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-rose-100 z-20"
    >
      <div class="max-w-md mx-auto grid grid-cols-3 text-center">
        <RouterLink
          to="/us"
          class="py-3 text-sm font-medium transition"
          active-class="text-rose-600 font-semibold"
        >
          Nous
        </RouterLink>
        <RouterLink
          to="/"
          class="py-3 text-sm font-medium transition"
          active-class="text-rose-600 font-semibold"
        >
          Accueil
        </RouterLink>
        <RouterLink
          to="/todos"
          class="py-3 text-sm font-medium transition"
          active-class="text-rose-600 font-semibold"
        >
          Idées
        </RouterLink>
      </div>
    </nav>
  </div>
</template>