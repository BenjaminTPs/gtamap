<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { useCoupleStore } from './stores/couple.js';

const route = useRoute();
const store = useCoupleStore();

const THEME_BY_SLUG = {
  benjamin: {
    bgClass: 'bg-[#e6e3d8]/90',
    activeClass: 'bg-[#231f1a] text-[#d6e4e5] font-bold',
  },
  camille: {
    bgClass: 'bg-[#ece0d5]/90',
    activeClass: 'bg-[#231f1a] text-[#f3d9d6] font-bold',
  },
};

const LOGIN_THEME = {
  bgClass: 'bg-[#ebe3d3]/90',
  activeClass: 'bg-[#231f1a] text-[#f6efe0] font-bold',
};

const activeTheme = computed(() => {
  if (route.name === 'login' || !store.isAuthenticated) {
    return LOGIN_THEME;
  }
  return THEME_BY_SLUG[store.activeSlug] || LOGIN_THEME;
});

const centerPopup = ref(null);
let popupTimer = null;

const seenLoveId = ref(null);
const seenGoodnightId = ref(null);
const baselineReady = ref(false);

function showCenterPopup({ type, senderName }) {
  if (route.name === 'login' || !store.isAuthenticated) return;

  clearTimeout(popupTimer);
  centerPopup.value = {
    type,
    senderName: senderName || store.partnerUser?.display_name || 'Ton partenaire',
  };

  popupTimer = setTimeout(() => {
    centerPopup.value = null;
  }, 3400);
}

onMounted(async () => {
  if (store.isAuthenticated) {
    store.initRealtime();
    try {
      if (!store.users.length) {
        await store.fetchHome();
      }
    } catch {
      // Géré dans le store
    }
  }
  seenLoveId.value = store.love.last?.id ?? null;
  seenGoodnightId.value = store.goodnight?.last?.id ?? null;
  baselineReady.value = true;
});

onBeforeUnmount(() => {
  clearTimeout(popupTimer);
});

watch(
  () => store.isAuthenticated,
  async (isAuth) => {
    if (isAuth) {
      store.initRealtime();
      if (!baselineReady.value) {
        try {
          await store.fetchHome();
        } catch {
          // Géré dans le store
        }
        seenLoveId.value = store.love.last?.id ?? null;
        seenGoodnightId.value = store.goodnight?.last?.id ?? null;
        baselineReady.value = true;
      }
    } else {
      centerPopup.value = null;
    }
  }
);

watch(
  () => route.name,
  (newRouteName) => {
    if (newRouteName === 'login') {
      centerPopup.value = null;
    }
  }
);

watch(
  () => store.love.last,
  (newLast) => {
    if (!baselineReady.value || !newLast?.id) return;
    if (newLast.id === seenLoveId.value) return;
    seenLoveId.value = newLast.id;

    if (newLast.sender_slug && newLast.sender_slug !== store.activeSlug) {
      showCenterPopup({
        type: 'love',
        senderName: newLast.sender_name,
      });
    }
  },
  { deep: true }
);

watch(
  () => store.goodnight?.last,
  (newLast) => {
    if (!baselineReady.value || !newLast?.id) return;
    if (newLast.id === seenGoodnightId.value) return;
    seenGoodnightId.value = newLast.id;

    if (newLast.sender_slug && newLast.sender_slug !== store.activeSlug) {
      showCenterPopup({
        type: 'goodnight',
        senderName: newLast.sender_name,
      });
    }
  },
  { deep: true }
);
</script>

<template>
  <div
    class="min-h-screen text-[#1f1b16] flex flex-col transition-colors duration-300"
    :class="activeTheme.bgClass"
  >
    <main class="flex-1 max-w-md w-full mx-auto px-4 pt-6 pb-24">
      <RouterView />
    </main>

    <!-- Popup centré façon dépêche spéciale d'époque -->
    <div
      v-if="centerPopup && store.isAuthenticated && route.name !== 'login'"
      class="fixed inset-0 z-50 flex items-center justify-center px-6 pointer-events-none"
    >
      <div
        class="center-signal-popup pointer-events-auto max-w-xs w-full border-[4px] border-double p-6 text-center"
        :class="
          centerPopup.type === 'love'
            ? 'bg-[#8b2626] border-[#f6efe0] text-[#fbf6eb]'
            : 'bg-[#232634] border-[#e7dcc5] text-[#f3ead6]'
        "
      >
        <p class="font-mono text-[10px] uppercase tracking-[0.22em] opacity-85 border-b border-current/30 pb-1.5">
          {{ centerPopup.type === 'love' ? 'Nouveau signal' : 'Faut pas oublier...' }}
        </p>

        <div class="text-5xl my-3 leading-none">
          {{ centerPopup.type === 'love' ? '♥' : '🌙' }}
        </div>

        <p class="font-serif italic font-bold text-xl leading-snug">
          {{
            centerPopup.type === 'love'
              ? `${centerPopup.senderName} t’envoie un Je t’aime !`
              : `${centerPopup.senderName} te souhaite bonne nuit !`
          }}
        </p>

        <button
          type="button"
          @click="centerPopup = null"
          class="mt-4 inline-block font-mono text-[11px] uppercase tracking-widest underline underline-offset-4 opacity-85 hover:opacity-100 cursor-pointer"
        >
          fermer
        </button>
      </div>
    </div>

    <nav
      v-if="store.isAuthenticated && route.name !== 'login'"
      class="fixed bottom-0 inset-x-0 bg-[#f6efe0]/95 backdrop-blur border-t-[3px] border-double border-[#231f1a] z-20"
    >
      <div class="max-w-md mx-auto grid grid-cols-3 divide-x divide-[#231f1a]/40 text-center">
        <RouterLink
          to="/us"
          class="py-3.5 font-mono text-xs uppercase tracking-widest text-[#3b332a] transition-colors"
          :active-class="activeTheme.activeClass"
        >
          Nous
        </RouterLink>
        <RouterLink
          to="/"
          class="py-3.5 font-mono text-xs uppercase tracking-widest text-[#3b332a] transition-colors"
          :active-class="activeTheme.activeClass"
        >
          Accueil
        </RouterLink>
        <RouterLink
          to="/todos"
          class="py-3.5 font-mono text-xs uppercase tracking-widest text-[#3b332a] transition-colors"
          :active-class="activeTheme.activeClass"
        >
          À faire
        </RouterLink>
      </div>
    </nav>
  </div>
</template>